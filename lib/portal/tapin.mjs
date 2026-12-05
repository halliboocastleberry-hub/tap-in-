// Tap In by SiteStyles — business messenger + calling, as its own app inside SiteStyles.
// Conversations are either a 1:1 Tap In ("tap_…", made from an accepted request) or a group ("tpg_…").
// · Consent first: two people talk only after a request is accepted. We never reveal who has an account.
// · Regular messages/files: encrypted in transit (HTTPS) and at rest (Cloudflare D1/R2); kept as business history.
// · Confidential Lock: sealed in the sender's browser for each recipient (ECDH P-256 + AES-GCM); we hold only
//   scrambled text, one copy per recipient, deleted the moment that person opens it.
// · Calls & Conference Room: browser-to-browser (WebRTC, always encrypted); the server only passes connection notes.
// · Call log (Recents), voicemail (voice message left when nobody answers), Missy Stickies (private sticky notes).
// · Starting requests/groups is limited to testers while in testing; anyone can accept a request sent to them.
import { DeliveryError, json, first, run, rows, nowSeconds, sameOrigin, readJson, rateLimit, randomHex, EMAIL, normalizeEmail } from "./core.mjs";
// Tap In is one of the basics every SiteStyles HQ gets (with Schedule Q, Money and Customer Messages); Workflow stays testers-only.
const canStartConnectedTool = async (env, user) => !!user && !user.viewedByOwner && !user.suspended;

let ready = false;
async function ensure(env) {
  if (ready) return;
  await env.DB.batch([
    "CREATE TABLE IF NOT EXISTS tapin_links (id TEXT PRIMARY KEY, a_user TEXT NOT NULL, b_user TEXT, b_email TEXT, token TEXT NOT NULL UNIQUE, status TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL, accepted_at INTEGER)",
    "CREATE INDEX IF NOT EXISTS tapin_links_a ON tapin_links(a_user)",
    "CREATE INDEX IF NOT EXISTS tapin_links_b ON tapin_links(b_user)",
    "CREATE INDEX IF NOT EXISTS tapin_links_email ON tapin_links(b_email)",
    "CREATE TABLE IF NOT EXISTS tapin_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, link_id TEXT NOT NULL, sender TEXT NOT NULL, body TEXT NOT NULL, confidential INTEGER NOT NULL DEFAULT 0, iv TEXT, created_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS tapin_messages_link ON tapin_messages(link_id, id)",
    "CREATE TABLE IF NOT EXISTS tapin_reads (link_id TEXT NOT NULL, user_id TEXT NOT NULL, last_id INTEGER NOT NULL, PRIMARY KEY(link_id, user_id))",
    "CREATE TABLE IF NOT EXISTS tapin_keys (user_id TEXT PRIMARY KEY, pub TEXT NOT NULL, updated_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS tapin_signals (id INTEGER PRIMARY KEY AUTOINCREMENT, link_id TEXT NOT NULL, to_user TEXT NOT NULL, from_user TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT, created_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS tapin_signals_to ON tapin_signals(to_user, id)",
    "CREATE TABLE IF NOT EXISTS tapin_groups (id TEXT PRIMARY KEY, name TEXT NOT NULL, owner TEXT NOT NULL, created_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS tapin_group_members (group_id TEXT NOT NULL, user_id TEXT NOT NULL, joined_at INTEGER NOT NULL, PRIMARY KEY(group_id, user_id))",
    "CREATE INDEX IF NOT EXISTS tapin_gm_user ON tapin_group_members(user_id)",
    "CREATE TABLE IF NOT EXISTS tapin_room (conv_id TEXT NOT NULL, user_id TEXT NOT NULL, session TEXT NOT NULL, video INTEGER NOT NULL, last_seen INTEGER NOT NULL, PRIMARY KEY(conv_id, user_id))",
    "CREATE TABLE IF NOT EXISTS tapin_calls (id INTEGER PRIMARY KEY AUTOINCREMENT, conv_id TEXT NOT NULL, session TEXT NOT NULL UNIQUE, started_by TEXT NOT NULL, video INTEGER NOT NULL, started_at INTEGER NOT NULL, ended_at INTEGER, joined TEXT NOT NULL)",
    "CREATE INDEX IF NOT EXISTS tapin_calls_conv ON tapin_calls(conv_id, id)",
    "CREATE TABLE IF NOT EXISTS tapin_declines (session TEXT NOT NULL, user_id TEXT NOT NULL, PRIMARY KEY(session, user_id))",
    "CREATE TABLE IF NOT EXISTS tapin_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, conv_id TEXT, text TEXT NOT NULL, color TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS tapin_notes_user ON tapin_notes(user_id, id)",
  ].map(s => env.DB.prepare(s)));
  for (const col of ["kind TEXT NOT NULL DEFAULT 'text'", "file_key TEXT", "file_name TEXT", "file_type TEXT", "file_size INTEGER", "to_user TEXT"]) {
    try { await env.DB.prepare("ALTER TABLE tapin_messages ADD COLUMN " + col).run(); } catch { /* already there */ }
  }
  ready = true;
}

const nameOf = u => u ? (u.name || u.email.split("@")[0]).slice(0, 60) : "";
const userById = (env, id) => id ? first(env, "SELECT id,email,name FROM users WHERE id=?", id) : null;
const clean = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, n);

// Who is in a conversation (and may I see it)?
async function conv(env, user, id, { needLive = true } = {}) {
  id = String(id);
  if (id.startsWith("tap_")) {
    const l = await first(env, "SELECT * FROM tapin_links WHERE id=?", id);
    if (!l || (l.a_user !== user.id && l.b_user !== user.id)) throw new DeliveryError("That conversation isn’t yours.", 404);
    if (needLive && l.status !== "accepted") throw new DeliveryError("They haven’t accepted your Tap In yet.", 409);
    return { id, kind: "direct", link: l, members: [l.a_user, l.b_user].filter(Boolean) };
  }
  if (id.startsWith("tpg_")) {
    const g = await first(env, "SELECT * FROM tapin_groups WHERE id=?", id);
    const mem = g ? (await rows(env, "SELECT user_id FROM tapin_group_members WHERE group_id=?", id)).map(r => r.user_id) : [];
    if (!g || !mem.includes(user.id)) throw new DeliveryError("That group isn’t yours.", 404);
    return { id, kind: "group", group: g, members: mem };
  }
  throw new DeliveryError("Not found.", 404);
}
async function myConvIds(env, user) {
  const l = await rows(env, "SELECT id FROM tapin_links WHERE (a_user=? OR b_user=?) AND status='accepted'", user.id, user.id);
  const g = await rows(env, "SELECT group_id id FROM tapin_group_members WHERE user_id=?", user.id);
  return [...l, ...g].map(x => x.id);
}
const visible = "(to_user IS NULL OR to_user=?)";

async function summary(env, c, user) {
  const last = await first(env, `SELECT id, sender, body, kind, confidential, created_at FROM tapin_messages WHERE link_id=? AND ${visible} ORDER BY id DESC LIMIT 1`, c.id, user.id);
  const read = await first(env, "SELECT last_id FROM tapin_reads WHERE link_id=? AND user_id=?", c.id, user.id);
  const unread = (await first(env, `SELECT COUNT(*) n FROM tapin_messages WHERE link_id=? AND sender<>? AND id>? AND ${visible}`, c.id, user.id, read?.last_id || 0, user.id))?.n || 0;
  const label = m => m.confidential ? "Confidential message" : m.kind === "photo" ? "Photo" : m.kind === "voice" ? "Voice note" : m.kind === "voicemail" ? "Voicemail" : m.kind === "file" ? "File: " + (m.body || "file") : m.body;
  return { last: last ? { mine: last.sender === user.id, text: String(label(last)).slice(0, 90), at: last.created_at } : null, unread };
}

const FILE_TYPES = [
  ["photo", /^image\/(jpeg|png|webp|gif)$/], ["voice", /^audio\/(webm|ogg|mp4|mpeg|aac|x-m4a|wav)(;.*)?$/],
  ["file", /^(application\/pdf|text\/plain|application\/zip|video\/(mp4|quicktime|webm))$/],
];
function sniff(bytes, type) {
  const b = bytes, s = (i, t) => [...t].every((ch, k) => b[i + k] === ch.charCodeAt(0));
  if (/^image\/jpeg/.test(type)) return b[0] === 0xff && b[1] === 0xd8;
  if (/^image\/png/.test(type)) return b[0] === 0x89 && s(1, "PNG");
  if (/^image\/gif/.test(type)) return s(0, "GIF8");
  if (/^image\/webp/.test(type)) return s(0, "RIFF") && s(8, "WEBP");
  if (/^application\/pdf/.test(type)) return s(0, "%PDF");
  if (/^application\/zip/.test(type)) return b[0] === 0x50 && b[1] === 0x4b;
  if (/^audio\/(webm)|^video\/webm/.test(type)) return b[0] === 0x1a && b[1] === 0x45;
  if (/^audio\/ogg/.test(type)) return s(0, "OggS");
  if (/^audio\/wav/.test(type)) return s(0, "RIFF");
  if (/^audio\/mpeg/.test(type)) return s(0, "ID3") || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
  if (/^(audio\/(mp4|aac|x-m4a)|video\/(mp4|quicktime))/.test(type)) return s(4, "ftyp") || (b[0] === 0xff && (b[1] & 0xf0) === 0xf0);
  if (/^text\/plain/.test(type)) return !b.slice(0, 512).includes(0);
  return false;
}

// The verified account connected to Mary's live kitchen is an approved Tap In tester.
// Keep this entitlement separate from Workflow beta and never grant it by email or URL input.

export async function handleTapIn(request, env, path) {
  if (!path.startsWith("/api/tapin")) return null;
  const user = env.SS_USER;
  if (!user) throw new DeliveryError("Please sign in.", 401);
  await ensure(env);
  const m = request.method;
  if (m !== "GET") { sameOrigin(request, env); if (user.viewedByOwner) throw new DeliveryError("You’re viewing as this customer. Tap In stays private to them.", 403); }
  const now = nowSeconds();

  // ---------- everything for the app's first screen ----------
  if (path === "/api/tapin" && m === "GET") {
    const links = await rows(env, "SELECT * FROM tapin_links WHERE (a_user=? OR b_user=?) AND status<>'declined' ORDER BY created_at DESC LIMIT 300", user.id, user.id);
    const incomingByEmail = await rows(env, "SELECT * FROM tapin_links WHERE b_user IS NULL AND b_email=? AND status='pending' ORDER BY created_at DESC LIMIT 50", normalizeEmail(user.email));
    const chats = [], requests = [];
    for (const l of [...links, ...incomingByEmail]) {
      const otherId = l.a_user === user.id ? l.b_user : l.a_user;
      const other = await userById(env, otherId);
      const base = { id: l.id, kind: "direct", userId: otherId || null, name: other ? nameOf(other) : (l.b_email || "Invite link"), email: other?.email || l.b_email || null, created: l.created_at };
      if (l.status === "pending") requests.push({ ...base, incoming: l.a_user !== user.id });
      else chats.push({ ...base, ...(await summary(env, { id: l.id }, user)) });
    }
    const groups = await rows(env, "SELECT g.* FROM tapin_groups g JOIN tapin_group_members m ON m.group_id=g.id WHERE m.user_id=? ORDER BY g.created_at DESC", user.id);
    for (const g of groups) {
      const n = (await first(env, "SELECT COUNT(*) n FROM tapin_group_members WHERE group_id=?", g.id))?.n || 0;
      chats.push({ id: g.id, kind: "group", name: g.name, members: n, owner: g.owner === user.id, created: g.created_at, ...(await summary(env, { id: g.id }, user)) });
    }
    chats.sort((x, y) => (y.last?.at || y.created) - (x.last?.at || x.created));
    const key = await first(env, "SELECT pub FROM tapin_keys WHERE user_id=?", user.id);
    return json({ me: { id: user.id, name: nameOf(user), email: user.email }, canStart: await canStartConnectedTool(env, user), hasKey: !!key, chats, requests });
  }

  // ---------- requests ----------
  if (path === "/api/tapin/requests" && m === "POST") {
    if (!await canStartConnectedTool(env, user)) throw new DeliveryError("Tap In is in testing. Ask SiteStyles to add you as a tester.", 403);
    if (!await rateLimit(env, "tapin-req", user.id, 30, 3600)) throw new DeliveryError("That’s a lot of requests. Try again in a little while.", 429);
    const b = await readJson(request, 4096);
    const email = b.email ? normalizeEmail(b.email) : "";
    if (email && !EMAIL.test(email)) throw new DeliveryError("That email doesn’t look right.");
    if (email && email === normalizeEmail(user.email)) throw new DeliveryError("That’s your own email.");
    if (email) {
      const dup = await first(env, "SELECT l.id FROM tapin_links l LEFT JOIN users u ON u.id=l.b_user LEFT JOIN users a ON a.id=l.a_user WHERE ((l.a_user=? AND (l.b_email=? OR u.email=?)) OR (l.b_user=? AND a.email=?)) AND l.status IN ('pending','accepted')", user.id, email, email, user.id, email);
      if (dup) return json({ id: dup.id, already: true });
    }
    const id = "tap_" + randomHex(12), token = randomHex(20);
    await run(env, "INSERT INTO tapin_links (id,a_user,b_email,token,status,note,created_at) VALUES (?,?,?,?,?,?,?)", id, user.id, email || null, token, "pending", clean(b.note, 140) || null, now);
    return json({ id, invite: "/portal/tapin.html?join=" + token });
  }
  if (path === "/api/tapin/join" && m === "POST") {
    const b = await readJson(request, 1024);
    const l = await first(env, "SELECT * FROM tapin_links WHERE token=?", String(b.token || ""));
    if (!l || l.status === "declined") throw new DeliveryError("That Tap In link isn’t valid anymore.", 404);
    if (l.a_user === user.id) return json({ id: l.id, self: true });
    if (l.b_user && l.b_user !== user.id) throw new DeliveryError("That Tap In link was already used by someone else.", 409);
    if (l.b_email && l.b_email !== normalizeEmail(user.email)) throw new DeliveryError("That Tap In request was sent to a different email. Sign in with that email to accept it.", 403);
    await run(env, "UPDATE tapin_links SET b_user=?, b_email=COALESCE(b_email,?) WHERE id=?", user.id, normalizeEmail(user.email), l.id);
    return json({ id: l.id });
  }
  let r = /^\/api\/tapin\/(tap_[a-f0-9]{24})\/(accept|decline)$/.exec(path);
  if (r && m === "POST") {
    const l = await first(env, "SELECT * FROM tapin_links WHERE id=?", r[1]);
    const forMe = l && l.a_user !== user.id && (l.b_user === user.id || (!l.b_user && l.b_email === normalizeEmail(user.email)));
    if (!forMe || l.status !== "pending") throw new DeliveryError("There’s no request waiting here.", 404);
    await run(env, "UPDATE tapin_links SET b_user=?, status=?, accepted_at=? WHERE id=?", user.id, r[2] === "accept" ? "accepted" : "declined", now, l.id);
    return json({ ok: true });
  }

  // ---------- my public key (Confidential Lock) ----------
  if (path === "/api/tapin/key" && m === "PUT") {
    const b = await readJson(request, 4096);
    const pub = b.pub && typeof b.pub === "object" ? b.pub : null;
    if (!pub || pub.kty !== "EC" || pub.crv !== "P-256" || typeof pub.x !== "string" || typeof pub.y !== "string" || pub.d) throw new DeliveryError("That isn’t a public key.");
    await run(env, "INSERT INTO tapin_keys (user_id,pub,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET pub=excluded.pub, updated_at=excluded.updated_at", user.id, JSON.stringify({ kty: "EC", crv: "P-256", x: pub.x.slice(0, 100), y: pub.y.slice(0, 100) }), now);
    return json({ ok: true });
  }

  // ---------- groups ----------
  if (path === "/api/tapin/groups" && m === "POST") {
    if (!await canStartConnectedTool(env, user)) throw new DeliveryError("Tap In is in testing. Ask SiteStyles to add you as a tester.", 403);
    const b = await readJson(request, 8192);
    const name = clean(b.name, 60); if (!name) throw new DeliveryError("Give your group a name.");
    const want = [...new Set((Array.isArray(b.members) ? b.members : []).map(String))].slice(0, 15);
    const ok = [];
    for (const uid of want) { // only people you're already Tapped In with
      const l = await first(env, "SELECT 1 FROM tapin_links WHERE status='accepted' AND ((a_user=? AND b_user=?) OR (a_user=? AND b_user=?))", user.id, uid, uid, user.id);
      if (l) ok.push(uid);
    }
    if (!ok.length) throw new DeliveryError("Pick at least one person you’re Tapped In with.");
    const id = "tpg_" + randomHex(12);
    await env.DB.batch([env.DB.prepare("INSERT INTO tapin_groups (id,name,owner,created_at) VALUES (?,?,?,?)").bind(id, name, user.id, now),
      ...[user.id, ...ok].map(u => env.DB.prepare("INSERT INTO tapin_group_members (group_id,user_id,joined_at) VALUES (?,?,?)").bind(id, u, now))]);
    await run(env, "INSERT INTO tapin_messages (link_id,sender,body,kind,created_at) VALUES (?,?,?,?,?)", id, user.id, nameOf(user) + " started the group", "system", now);
    return json({ id });
  }
  r = /^\/api\/tapin\/(tpg_[a-f0-9]{24})\/(members|leave)$/.exec(path);
  if (r && m === "POST") {
    const c = await conv(env, user, r[1]);
    if (r[2] === "leave") {
      await run(env, "DELETE FROM tapin_group_members WHERE group_id=? AND user_id=?", c.id, user.id);
      await run(env, "INSERT INTO tapin_messages (link_id,sender,body,kind,created_at) VALUES (?,?,?,?,?)", c.id, user.id, nameOf(user) + " left", "system", now);
      return json({ ok: true });
    }
    if (c.group.owner !== user.id) throw new DeliveryError("Only the person who made the group can add people.", 403);
    const b = await readJson(request, 2048); const uid = String(b.userId || "");
    const l = await first(env, "SELECT 1 FROM tapin_links WHERE status='accepted' AND ((a_user=? AND b_user=?) OR (a_user=? AND b_user=?))", user.id, uid, uid, user.id);
    if (!l) throw new DeliveryError("You can only add people you’re Tapped In with.");
    if (c.members.length >= 16) throw new DeliveryError("Groups hold up to 16 people.");
    await run(env, "INSERT OR IGNORE INTO tapin_group_members (group_id,user_id,joined_at) VALUES (?,?,?)", c.id, uid, now);
    await run(env, "INSERT INTO tapin_messages (link_id,sender,body,kind,created_at) VALUES (?,?,?,?,?)", c.id, user.id, nameOf(await userById(env, uid)) + " was added", "system", now);
    return json({ ok: true });
  }

  // ---------- ringing anywhere in SiteStyles ----------
  if (path === "/api/tapin/ring" && m === "GET") {
    const ids = await myConvIds(env, user);
    for (const cid of ids) {
      const live = await rows(env, "SELECT user_id, session, video FROM tapin_room WHERE conv_id=? AND last_seen>?", cid, now - 15);
      if (!live.length || live.some(x => x.user_id === user.id)) continue;
      const session = live[0].session;
      if (await first(env, "SELECT 1 FROM tapin_declines WHERE session=? AND user_id=?", session, user.id)) continue;
      const call = await first(env, "SELECT started_by, video FROM tapin_calls WHERE session=?", session);
      const g = cid.startsWith("tpg_") ? await first(env, "SELECT name FROM tapin_groups WHERE id=?", cid) : null;
      return json({ ringing: { conv: cid, session, from: nameOf(await userById(env, call?.started_by || live[0].user_id)), group: g?.name || null, video: !!call?.video, inCall: live.length } });
    }
    return json({ ringing: null });
  }

  // ---------- Recents (call log) ----------
  if (path === "/api/tapin/calls" && m === "GET") {
    const ids = await myConvIds(env, user);
    if (!ids.length) return json({ calls: [] });
    const list = await rows(env, `SELECT * FROM tapin_calls WHERE conv_id IN (${ids.map(() => "?").join(",")}) ORDER BY id DESC LIMIT 60`, ...ids);
    const out = [];
    for (const cl of list) {
      const joined = JSON.parse(cl.joined || "[]");
      const g = cl.conv_id.startsWith("tpg_") ? await first(env, "SELECT name FROM tapin_groups WHERE id=?", cl.conv_id) : null;
      let name = g?.name;
      if (!name) { const l = await first(env, "SELECT a_user,b_user FROM tapin_links WHERE id=?", cl.conv_id); name = nameOf(await userById(env, l?.a_user === user.id ? l?.b_user : l?.a_user)); }
      out.push({ conv: cl.conv_id, name, group: !!g, video: !!cl.video, outgoing: cl.started_by === user.id, missed: cl.started_by !== user.id && !joined.includes(user.id),
        answered: joined.length > 1, at: cl.started_at, seconds: cl.ended_at ? Math.max(0, cl.ended_at - cl.started_at) : null });
    }
    return json({ calls: out });
  }

  // ---------- Missy Stickies (private notes) ----------
  if (path === "/api/tapin/notes") {
    if (m === "GET") return json({ notes: await rows(env, "SELECT id, conv_id conv, text, color, updated_at at FROM tapin_notes WHERE user_id=? ORDER BY updated_at DESC LIMIT 200", user.id) });
    if (m === "POST") {
      const b = await readJson(request, 8192);
      const text = clean(b.text, 1000); if (!text) throw new DeliveryError("Write something on your sticky first.");
      const color = ["gold", "pink", "mint", "sky", "lilac"].includes(b.color) ? b.color : "gold";
      let cid = null; if (b.conv) { await conv(env, user, b.conv, { needLive: false }); cid = String(b.conv); }
      const c = (await first(env, "SELECT COUNT(*) n FROM tapin_notes WHERE user_id=?", user.id))?.n || 0;
      if (c >= 500) throw new DeliveryError("You have a lot of stickies! Clear a few first.");
      const res = await run(env, "INSERT INTO tapin_notes (user_id,conv_id,text,color,created_at,updated_at) VALUES (?,?,?,?,?,?)", user.id, cid, text, color, now, now);
      return json({ id: res.meta?.last_row_id });
    }
  }
  r = /^\/api\/tapin\/notes\/(\d+)$/.exec(path);
  if (r && (m === "PUT" || m === "DELETE")) {
    const n = await first(env, "SELECT id FROM tapin_notes WHERE id=? AND user_id=?", Number(r[1]), user.id);
    if (!n) throw new DeliveryError("Sticky not found.", 404);
    if (m === "DELETE") { await run(env, "DELETE FROM tapin_notes WHERE id=?", n.id); return json({ ok: true }); }
    const b = await readJson(request, 8192); const text = clean(b.text, 1000);
    if (!text) throw new DeliveryError("Write something on your sticky first.");
    await run(env, "UPDATE tapin_notes SET text=?, updated_at=? WHERE id=?", text, now, n.id); return json({ ok: true });
  }

  // ---------- one conversation ----------
  r = /^\/api\/tapin\/(tap_[a-f0-9]{24}|tpg_[a-f0-9]{24})(?:\/(messages|files|signals|room|read))?(?:\/([a-f0-9]{32}))?$/.exec(path);
  if (!r) return null;
  const [, cid, sub, fileKey] = r;

  if (!sub && m === "DELETE") { // leave / block a 1:1 (history stays for the other person)
    const c = await conv(env, user, cid, { needLive: false });
    if (c.kind !== "direct") throw new DeliveryError("Use Leave group.");
    await run(env, "UPDATE tapin_links SET status='declined' WHERE id=?", c.id); return json({ ok: true });
  }
  const c = await conv(env, user, cid);
  if (!sub && m === "GET") {
    const people = [];
    for (const uid of c.members) {
      const u = await userById(env, uid); const k = await first(env, "SELECT pub FROM tapin_keys WHERE user_id=?", uid);
      const rd = await first(env, "SELECT last_id FROM tapin_reads WHERE link_id=? AND user_id=?", c.id, uid);
      people.push({ id: uid, name: nameOf(u), email: u?.email || null, me: uid === user.id, key: k ? JSON.parse(k.pub) : null, readUpTo: rd?.last_id || 0 });
    }
    return json({ id: c.id, kind: c.kind, name: c.kind === "group" ? c.group.name : people.find(p => !p.me)?.name, owner: c.kind === "group" ? c.group.owner === user.id : null, people });
  }

  if (sub === "messages" && m === "GET") {
    const after = Math.max(0, Number(new URL(request.url).searchParams.get("after")) || 0);
    const list = await rows(env, `SELECT id, sender, body, kind, confidential, iv, file_key, file_name, file_type, file_size, created_at FROM tapin_messages WHERE link_id=? AND id>? AND ${visible} ORDER BY id LIMIT 200`, c.id, after, user.id);
    const burn = list.filter(x => x.confidential && x.sender !== user.id).map(x => x.id);
    for (const id of burn) await run(env, "DELETE FROM tapin_messages WHERE id=? AND confidential=1 AND to_user=?", id, user.id);
    const names = new Map(); for (const uid of new Set(list.map(x => x.sender))) names.set(uid, nameOf(await userById(env, uid)));
    return json({ messages: list.map(x => ({ id: x.id, mine: x.sender === user.id, from: names.get(x.sender), fromId: x.sender, kind: x.kind || "text", at: x.created_at,
      text: x.confidential || ["photo", "voice", "voicemail", "file"].includes(x.kind) ? (x.kind === "file" ? x.body : null) : x.body,
      sealed: x.confidential ? { data: x.body, iv: x.iv } : null,
      file: x.file_key ? { url: "/api/tapin/" + c.id + "/files/" + x.file_key, name: x.file_name, type: x.file_type, size: x.file_size } : null })) });
  }
  if (sub === "read" && m === "POST") {
    const b = await readJson(request, 256); const upto = Math.max(0, Number(b.upTo) || 0);
    await run(env, "INSERT INTO tapin_reads (link_id,user_id,last_id) VALUES (?,?,?) ON CONFLICT(link_id,user_id) DO UPDATE SET last_id=MAX(last_id, excluded.last_id)", c.id, user.id, upto);
    return json({ ok: true });
  }
  if (sub === "messages" && m === "POST") {
    if (!await rateLimit(env, "tapin-msg", user.id, 120, 60)) throw new DeliveryError("Slow down a little, then send again.", 429);
    const b = await readJson(request, 256 * 1024);
    if (b.sealed && typeof b.sealed === "object") { // one sealed copy per recipient
      const ins = [];
      for (const uid of c.members) {
        if (uid === user.id) continue;
        const s = b.sealed[uid]; if (!s) continue;
        const data = String(s.data || ""), iv = String(s.iv || "");
        if (!/^[A-Za-z0-9+/=]{16,20000}$/.test(data) || !/^[A-Za-z0-9+/=]{16}$/.test(iv)) throw new DeliveryError("That confidential message couldn’t be sent.");
        ins.push(env.DB.prepare("INSERT INTO tapin_messages (link_id,sender,body,confidential,iv,kind,to_user,created_at) VALUES (?,?,?,?,?,?,?,?)").bind(c.id, user.id, data, 1, iv, "text", uid, now));
      }
      if (!ins.length) throw new DeliveryError("That confidential message couldn’t be sent.");
      await env.DB.batch(ins); return json({ ok: true });
    }
    const text = clean(String(b.text || "").replace(/\r/g, ""), 4000);
    if (!text) throw new DeliveryError("Type a message first.");
    const res = await run(env, "INSERT INTO tapin_messages (link_id,sender,body,kind,created_at) VALUES (?,?,?,?,?)", c.id, user.id, text, "text", now);
    return json({ id: res.meta?.last_row_id });
  }

  // files: photos, voice notes, voicemail, documents
  if (sub === "files" && m === "POST" && !fileKey) {
    if (!env.BUCKET) throw new DeliveryError("File sharing isn’t switched on yet.", 503);
    if (!await rateLimit(env, "tapin-file", user.id, 40, 600)) throw new DeliveryError("That’s a lot of files. Try again in a few minutes.", 429);
    const type = String(request.headers.get("Content-Type") || "").toLowerCase();
    const kindReq = String(request.headers.get("X-Kind") || "");
    const found = FILE_TYPES.find(([, re]) => re.test(type));
    if (!found) throw new DeliveryError("Tap In takes photos (JPG, PNG, WebP, GIF), voice notes, PDFs, ZIPs, text files and short videos.");
    const buf = new Uint8Array(await request.arrayBuffer());
    if (!buf.length) throw new DeliveryError("That file is empty.");
    if (buf.length > 20 * 1024 * 1024) throw new DeliveryError("Files can be up to 20 MB.", 413);
    if (!sniff(buf, type)) throw new DeliveryError("That file doesn’t match its type.");
    let kind = found[0]; if (kind === "voice" && kindReq === "voicemail") kind = "voicemail";
    const key = randomHex(16), name = clean(decodeURIComponent(request.headers.get("X-File-Name") || ""), 120).replace(/[\\/]/g, "_") || (kind === "photo" ? "photo" : kind === "file" ? "file" : "voice note");
    await env.BUCKET.put("tapin/" + c.id + "/" + key, buf, { httpMetadata: { contentType: type.split(";")[0] } });
    const res = await run(env, "INSERT INTO tapin_messages (link_id,sender,body,kind,file_key,file_name,file_type,file_size,created_at) VALUES (?,?,?,?,?,?,?,?,?)", c.id, user.id, name, kind, key, name, type.split(";")[0], buf.length, now);
    return json({ id: res.meta?.last_row_id, kind });
  }
  if (sub === "files" && m === "GET" && fileKey) {
    const row = await first(env, "SELECT file_name, file_type FROM tapin_messages WHERE link_id=? AND file_key=?", c.id, fileKey);
    const obj = row && env.BUCKET ? await env.BUCKET.get("tapin/" + c.id + "/" + fileKey) : null;
    if (!obj) throw new DeliveryError("That file isn’t here anymore.", 404);
    const inline = /^(image|audio|video)\//.test(row.file_type) || row.file_type === "application/pdf";
    return new Response(obj.body, { headers: { "Content-Type": row.file_type, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'; media-src 'self'; sandbox", "Content-Disposition": (inline ? "inline" : "attachment") + "; filename=\"" + row.file_name.replace(/[^\w .-]/g, "_") + "\"" } });
  }

  // Conference Room / calls: presence + connection notes
  if (sub === "room" && m === "POST") {
    const b = await readJson(request, 1024); const action = String(b.action || "");
    await run(env, "DELETE FROM tapin_room WHERE last_seen<?", now - 30);
    const live = async () => rows(env, "SELECT r.user_id, r.video FROM tapin_room r WHERE r.conv_id=? AND r.last_seen>?", c.id, now - 15);
    if (action === "join") {
      let cur = await live(); cur = cur.filter(x => x.user_id !== user.id);
      let session = cur.length ? (await first(env, "SELECT session FROM tapin_room WHERE conv_id=? AND user_id=?", c.id, cur[0].user_id))?.session : null;
      const video = b.video ? 1 : 0;
      if (!session) {
        session = randomHex(12);
        await run(env, "INSERT INTO tapin_calls (conv_id,session,started_by,video,started_at,joined) VALUES (?,?,?,?,?,?)", c.id, session, user.id, video, now, JSON.stringify([user.id]));
      } else {
        const cl = await first(env, "SELECT joined FROM tapin_calls WHERE session=?", session);
        const j = new Set(JSON.parse(cl?.joined || "[]")); j.add(user.id);
        await run(env, "UPDATE tapin_calls SET joined=? WHERE session=?", JSON.stringify([...j]), session);
      }
      await run(env, "INSERT INTO tapin_room (conv_id,user_id,session,video,last_seen) VALUES (?,?,?,?,?) ON CONFLICT(conv_id,user_id) DO UPDATE SET session=excluded.session, video=excluded.video, last_seen=excluded.last_seen", c.id, user.id, session, video, now);
      const peers = [];
      for (const p of cur) peers.push({ id: p.user_id, name: nameOf(await userById(env, p.user_id)) });
      return json({ session, peers });
    }
    if (action === "beat") {
      await run(env, "UPDATE tapin_room SET last_seen=? WHERE conv_id=? AND user_id=?", now, c.id, user.id);
      const cur = (await live()).filter(x => x.user_id !== user.id); const peers = [];
      for (const p of cur) peers.push({ id: p.user_id, name: nameOf(await userById(env, p.user_id)) });
      return json({ peers });
    }
    if (action === "leave") {
      const mine = await first(env, "SELECT session FROM tapin_room WHERE conv_id=? AND user_id=?", c.id, user.id);
      await run(env, "DELETE FROM tapin_room WHERE conv_id=? AND user_id=?", c.id, user.id);
      if (mine && !(await live()).length) await run(env, "UPDATE tapin_calls SET ended_at=? WHERE session=? AND ended_at IS NULL", now, mine.session);
      return json({ ok: true });
    }
    if (action === "decline") {
      const s = await first(env, "SELECT session FROM tapin_room WHERE conv_id=? AND last_seen>? LIMIT 1", c.id, now - 15);
      if (s) await run(env, "INSERT OR IGNORE INTO tapin_declines (session,user_id) VALUES (?,?)", s.session, user.id);
      // a declined 1:1 call ends for the caller too
      if (s && c.kind === "direct") for (const uid of c.members) if (uid !== user.id) await run(env, "INSERT INTO tapin_signals (link_id,to_user,from_user,kind,payload,created_at) VALUES (?,?,?,?,?,?)", c.id, uid, user.id, "declined", "null", now);
      return json({ ok: true });
    }
    throw new DeliveryError("Unknown call action.");
  }
  if (sub === "signals") {
    if (m === "POST") {
      if (!await rateLimit(env, "tapin-sig", user.id, 900, 60)) throw new DeliveryError("Too many call updates.", 429);
      const b = await readJson(request, 64 * 1024);
      const kind = String(b.kind || ""), to = String(b.to || "");
      if (!["offer", "answer", "ice", "leave"].includes(kind)) throw new DeliveryError("Unknown call update.");
      if (!c.members.includes(to) || to === user.id) throw new DeliveryError("They aren’t in this conversation.");
      await run(env, "INSERT INTO tapin_signals (link_id,to_user,from_user,kind,payload,created_at) VALUES (?,?,?,?,?,?)", c.id, to, user.id, kind, JSON.stringify(b.payload ?? null).slice(0, 60000), now);
      await run(env, "DELETE FROM tapin_signals WHERE created_at<?", now - 600);
      return json({ ok: true });
    }
    if (m === "GET") {
      const after = Math.max(0, Number(new URL(request.url).searchParams.get("after")) || 0);
      const list = await rows(env, "SELECT id, from_user, kind, payload FROM tapin_signals WHERE link_id=? AND to_user=? AND id>? AND created_at>? ORDER BY id LIMIT 200", c.id, user.id, after, now - 120);
      const top = (await first(env, "SELECT MAX(id) n FROM tapin_signals"))?.n || 0;
      return json({ signals: list.map(s => ({ id: s.id, from: s.from_user, kind: s.kind, payload: JSON.parse(s.payload || "null") })), top });
    }
  }
  return null;
}
