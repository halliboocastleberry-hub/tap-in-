// Tap In: consent-first requests, private conversations, confidential messages vanish once read, call signals only between the two people.
// Runs against the local worker
// with mock Stripe + Resend.  Run: node --test tests/portal.e2e.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";


const PORT = 8900 + Math.floor(Math.random() * 100), MOCK = PORT + 150;
const BASE = "http://localhost:" + PORT, MOCKB = "http://127.0.0.1:" + MOCK;
const STATE = fs.mkdtempSync(path.join(os.tmpdir(), "ss-tapin-"));
let server;

test.before(async () => {
  server = spawn(process.execPath, ["dev/local.mjs"], { env: { ...process.env, PORT: String(PORT), MOCK_PORT: String(MOCK), STATE_DIR: STATE }, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((resolve, reject) => { server.stdout.on("data", d => { if (String(d).includes("SiteStyles local")) resolve(); }); server.on("exit", reject); setTimeout(() => reject(new Error("server did not start")), 15000); });
});
test.after(() => { server?.kill(); });

class Client {
  constructor() { this.cookie = ""; }
  async req(p, { method = "GET", body, raw, headers = {} } = {}) {
    const h = { Origin: BASE, ...headers }; if (this.cookie) h.Cookie = this.cookie;
    if (body !== undefined) { h["Content-Type"] = "application/json"; }
    const r = await fetch(BASE + p, { method, headers: h, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined), redirect: "manual" });
    const set = r.headers.getSetCookie?.() || []; for (const c of set) { const v = c.split(";")[0]; this.cookie = v.endsWith("=") ? "" : v; }
    return r;
  }
  async json(p, opts) { const r = await this.req(p, opts); let data = null; try { data = await r.json(); } catch {} return { status: r.status, data }; }
}
const emails = async () => (await (await fetch(MOCKB + "/__mock/emails")).json());
const signedIn = new Map(); // one sign-in per test account (sign-in requests are rate limited)
async function signIn(email) {
  if (signedIn.has(email)) return signedIn.get(email);
  const c = new Client();
  const r = await c.json("/api/auth/request", { method: "POST", body: { email } }); assert.equal(r.status, 200, JSON.stringify(r.data));
  const mail = (await emails()).filter(e => e.to[0] === email && e.subject.includes("sign-in")).pop();
  const token = /token=([a-f0-9]{64})/.exec(mail.text)[1];
  const v = await c.json("/api/auth/verify", { method: "POST", body: { token } }); assert.equal(v.status, 200, JSON.stringify(v.data));
  c.token = token; c.email = email; signedIn.set(email, c); return c;
}




const OWNER = "owner@example.com";
const raw = (c, path, body, headers) => fetch(BASE + path, { method: "POST", headers: { Cookie: c.cookie, Origin: BASE, ...headers }, body });
test("Tap In: requests, chats, groups, files, confidential lock, calls & Conference Room, voicemail, stickies, privacy", async () => {
  const a = await signIn(OWNER), b = await signIn("tap.b@example.com"), c = await signIn("tap.c@example.com"), x = await signIn("tap.x@example.com");
  assert.equal((await new Client().json("/api/tapin")).status, 401);
  assert.equal((await c.json("/api/tapin")).data.canStart, true, "every signed-in HQ can start Tap In");
  const r = await a.json("/api/tapin/requests", { method: "POST", body: { email: "Tap.B@example.com" } }); assert.equal(r.status, 200);
  assert.equal((await a.json("/api/tapin/requests", { method: "POST", body: { email: "tap.b@example.com" } })).data.already, true);
  const ab = r.data.id;
  assert.equal((await b.json("/api/tapin")).data.requests[0].incoming, true);
  assert.equal((await x.json("/api/tapin")).data.requests.length, 0);
  assert.equal((await a.json(`/api/tapin/${ab}/messages`, { method: "POST", body: { text: "hi" } })).status, 409, "no chat before accept");
  assert.equal((await x.json(`/api/tapin/${ab}/accept`, { method: "POST", body: {} })).status, 404);
  assert.equal((await x.json("/api/tapin/join", { method: "POST", body: { token: r.data.invite.split("join=")[1] } })).status, 403);
  assert.equal((await b.json(`/api/tapin/${ab}/accept`, { method: "POST", body: {} })).status, 200);
  // c joins by link
  const r2 = await a.json("/api/tapin/requests", { method: "POST", body: {} });
  assert.equal((await c.json("/api/tapin/join", { method: "POST", body: { token: r2.data.invite.split("join=")[1] } })).status, 200);
  assert.equal((await x.json("/api/tapin/join", { method: "POST", body: { token: r2.data.invite.split("join=")[1] } })).status, 409);
  await c.json(`/api/tapin/${r2.data.id}/accept`, { method: "POST", body: {} });
  // chat + read receipts
  await a.json(`/api/tapin/${ab}/messages`, { method: "POST", body: { text: "Hey, it's Halli" } });
  let mb = await b.json(`/api/tapin/${ab}/messages?after=0`); assert.equal(mb.data.messages[0].text, "Hey, it's Halli");
  assert.equal((await x.json(`/api/tapin/${ab}/messages?after=0`)).status, 404, "outsiders can't read");
  assert.equal((await b.json("/api/tapin")).data.chats[0].unread, 1);
  await b.json(`/api/tapin/${ab}/read`, { method: "POST", body: { upTo: mb.data.messages[0].id } });
  assert.equal((await b.json("/api/tapin")).data.chats[0].unread, 0);
  assert.equal((await a.json(`/api/tapin/${ab}`)).data.people.find(p => !p.me).readUpTo, mb.data.messages[0].id);
  // files: a real PNG goes through; a fake one doesn't; outsiders can't fetch
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c6300010000050001", "hex");
  assert.equal((await raw(a, `/api/tapin/${ab}/files`, png, { "Content-Type": "image/png", "X-File-Name": "pic.png" })).status, 200);
  assert.equal((await raw(a, `/api/tapin/${ab}/files`, Buffer.from("<script>alert(1)</script>"), { "Content-Type": "image/png" })).status, 400);
  assert.equal((await raw(a, `/api/tapin/${ab}/files`, Buffer.from("x"), { "Content-Type": "text/html" })).status, 400);
  mb = await b.json(`/api/tapin/${ab}/messages?after=0`); const photo = mb.data.messages.find(m => m.kind === "photo");
  assert.ok(photo.file.url);
  const got = await fetch(BASE + photo.file.url, { headers: { Cookie: b.cookie } }); assert.equal(got.status, 200); assert.equal(got.headers.get("content-type"), "image/png"); assert.match(got.headers.get("content-security-policy"), /sandbox/);
  assert.equal((await fetch(BASE + photo.file.url, { headers: { Cookie: x.cookie } })).status, 404);
  // voicemail (ogg)
  const ogg = Buffer.concat([Buffer.from("OggS"), Buffer.alloc(200)]);
  assert.equal((await raw(a, `/api/tapin/${ab}/files`, ogg, { "Content-Type": "audio/ogg", "X-Kind": "voicemail" })).status, 200);
  assert.equal((await b.json(`/api/tapin/${ab}/messages?after=0`)).data.messages.some(m => m.kind === "voicemail"), true);
  // groups: only people you're Tapped In with
  const g = await a.json("/api/tapin/groups", { method: "POST", body: { name: "Team", members: [mb.data.messages[0].fromId === undefined ? "" : "", (await b.json("/api/tapin")).data.me.id, (await c.json("/api/tapin")).data.me.id, (await x.json("/api/tapin")).data.me.id] } });
  assert.equal(g.status, 200); const gid = g.data.id;
  const gm = await a.json(`/api/tapin/${gid}`); assert.equal(gm.data.people.length, 3, "outsider x not added");
  assert.equal((await x.json(`/api/tapin/${gid}/messages?after=0`)).status, 404);
  await c.json(`/api/tapin/${gid}/messages`, { method: "POST", body: { text: "hello team" } });
  assert.equal((await b.json(`/api/tapin/${gid}/messages?after=0`)).data.messages.some(m => m.text === "hello team"), true);
  // confidential: one sealed copy per recipient, gone once that person reads it
  const s1 = { data: "QUJDREVGR0hJSktMTU5PUFFSU1RVVldY", iv: "MTIzNDU2Nzg5MDEy" };
  const bId = (await b.json("/api/tapin")).data.me.id, cId = (await c.json("/api/tapin")).data.me.id;
  assert.equal((await a.json(`/api/tapin/${gid}/messages`, { method: "POST", body: { sealed: { [bId]: s1, [cId]: s1 } } })).status, 200);
  assert.equal((await a.json(`/api/tapin/${gid}/messages`, { method: "POST", body: { sealed: { [bId]: { data: "<x>", iv: "y" } } } })).status, 400);
  let gb = await b.json(`/api/tapin/${gid}/messages?after=0`); assert.equal(gb.data.messages.filter(m => m.sealed).length, 1);
  gb = await b.json(`/api/tapin/${gid}/messages?after=0`); assert.equal(gb.data.messages.filter(m => m.sealed).length, 0, "gone once read");
  assert.equal((await c.json(`/api/tapin/${gid}/messages?after=0`)).data.messages.filter(m => m.sealed).length, 1, "c still has their own copy");
  assert.equal((await a.json(`/api/tapin/${gid}/messages?after=0`)).data.messages.filter(m => m.sealed).length, 0, "sender keeps nothing on the server");
  // keys: only public keys
  assert.equal((await b.json("/api/tapin/key", { method: "PUT", body: { pub: { kty: "EC", crv: "P-256", x: "a", y: "b", d: "secret" } } })).status, 400);
  // Conference Room: a starts, b and c are rung, x isn't; signals only to members
  const j1 = await a.json(`/api/tapin/${gid}/room`, { method: "POST", body: { action: "join", video: true } }); assert.equal(j1.data.peers.length, 0);
  assert.equal((await b.json("/api/tapin/ring")).data.ringing.conv, gid);
  assert.equal((await x.json("/api/tapin/ring")).data.ringing, null);
  assert.equal((await a.json("/api/tapin/ring")).data.ringing, null);
  const j2 = await b.json(`/api/tapin/${gid}/room`, { method: "POST", body: { action: "join", video: true } }); assert.equal(j2.data.peers[0].id, (await a.json("/api/tapin")).data.me.id);
  assert.equal((await b.json(`/api/tapin/${gid}/signals`, { method: "POST", body: { to: j2.data.peers[0].id, kind: "offer", payload: { sdp: "v=0" } } })).status, 200);
  assert.equal((await b.json(`/api/tapin/${gid}/signals`, { method: "POST", body: { to: (await x.json("/api/tapin")).data.me.id, kind: "offer" } })).status, 400);
  assert.equal((await a.json(`/api/tapin/${gid}/signals?after=0`)).data.signals[0].kind, "offer");
  await c.json(`/api/tapin/${gid}/room`, { method: "POST", body: { action: "decline" } });
  assert.equal((await c.json("/api/tapin/ring")).data.ringing, null, "declined stops ringing");
  await a.json(`/api/tapin/${gid}/room`, { method: "POST", body: { action: "leave" } }); await b.json(`/api/tapin/${gid}/room`, { method: "POST", body: { action: "leave" } });
  const log = (await c.json("/api/tapin/calls")).data.calls[0]; assert.equal(log.missed, true); assert.equal(log.group, true);
  const logA = (await a.json("/api/tapin/calls")).data.calls[0]; assert.equal(logA.outgoing, true); assert.equal(logA.answered, true);
  // Missy Stickies are private
  assert.equal((await a.json("/api/tapin/notes", { method: "POST", body: { text: "Price: $500", color: "pink", conv: gid } })).status, 200);
  assert.equal((await x.json("/api/tapin/notes", { method: "POST", body: { text: "x", conv: gid } })).status, 404);
  const na = (await a.json("/api/tapin/notes")).data.notes; assert.equal(na[0].text, "Price: $500");
  assert.equal((await b.json("/api/tapin/notes")).data.notes.length, 0);
  assert.equal((await b.json("/api/tapin/notes/" + na[0].id, { method: "DELETE" })).status, 404);
});


test("Tap In is a basic: any signed-in customer can start it; Workflow stays testers-only", async () => {
  const owner = await signIn(OWNER), dre = await signIn("tap.dre@example.com");
  assert.equal((await dre.json("/api/tapin")).data.canStart, true);
  assert.equal((await dre.json("/api/tapin/requests", { method: "POST", body: { email: owner.email } })).status, 200);
  assert.equal((await dre.json("/api/workflow", { method: "POST", body: { title: "Mine" } })).status, 403);
});
