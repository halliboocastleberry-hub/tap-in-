// Tap In by SiteStyles — the app: Chats, Calls (Recents + retro caller ID), Phone Book, Missy Stickies, Settings,
// conversations with photos/files/voice notes, Confidential Lock, voice/video calls & Conference Room, voicemail.
const $ = id => document.getElementById(id);
// clean line icons (Tap In has its own look; no emojis)
const SV = {
  group: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', note: '<path d="M4 4h12l4 4v12H4z"/><path d="M16 4v4h4M8 12h8M8 16h5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>', clip: '<path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.3 3.3 0 0 1 4.7 4.7L10.2 17.7a1.7 1.7 0 0 1-2.4-2.4L15.5 7.6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', micoff: '<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.8-1M5 11a7 7 0 0 0 11.5 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3"/>',
  cam: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="M5 12l5 5L20 7"/>',
  tape: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8.5" cy="12" r="2.2"/><circle cx="15.5" cy="12" r="2.2"/><path d="M8.5 14.2h7"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  chats: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z"/>', book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><circle cx="12" cy="10" r="2.5"/><path d="M8.5 16c.8-1.6 2-2.4 3.5-2.4s2.7.8 3.5 2.4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  out: '<path d="M7 17 17 7M9 7h8v8"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', compose: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>', dcheck: '<path d="m2 13 4 4 8-9M10 17l2 1 9-10"/>', invite: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-3.9 3.1-7 7-7 1.6 0 3 .5 4.2 1.4M19 14v6M16 17h6"/>', in: '<path d="M17 7 7 17M15 17H7V9"/>', file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
};
const icon = (n, label) => '<svg class="sv" viewBox="0 0 24 24"' + (label ? ' role="img" aria-label="' + label + '"' : ' aria-hidden="true"') + '>' + SV[n] + '</svg>';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ini = n => String(n || '?').trim().split(/\s+|@/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const tm = s => { const d = new Date(s * 1000), n = new Date(); return d.toDateString() === n.toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }); };
const full = s => new Date(s * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const dur = s => s == null ? '' : s < 60 ? s + 's' : Math.floor(s / 60) + 'm ' + (s % 60) + 's';
async function api(path, opts = {}) {
  let r; try { r = await fetch(path, { credentials: 'same-origin', cache: 'no-store', method: opts.method || 'GET', headers: opts.raw ? opts.headers : (opts.body ? { 'Content-Type': 'application/json' } : {}), body: opts.raw || (opts.body ? JSON.stringify(opts.body) : undefined) }); }
  catch { throw new Error('No connection. Check your internet.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.error || 'Something went wrong.'), { status: r.status }); return d;
}
function toast(msg) { document.querySelector('.toast')?.remove(); const n = document.createElement('div'); n.className = 'toast'; n.setAttribute('role', 'status'); n.textContent = msg; document.body.append(n); setTimeout(() => n.remove(), 4200); }
function sheet(html) { const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>'; bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-x]')) bg.remove(); }); document.body.append(bg); bg.querySelector('input,button')?.focus(); return bg; }

let searchOpen = false;
let me = null, canStart = false, chats = [], requests = [], calls = [], notes = [], tab = 'chats', q = '';
let cur = null; // open conversation: { id, kind, name, people[], after, lock }

// ---------- Confidential Lock keys (private key stays on this device) ----------
const idb = () => new Promise((res, rej) => { const o = indexedDB.open('tapin', 1); o.onupgradeneeded = () => o.result.createObjectStore('keys'); o.onsuccess = () => res(o.result); o.onerror = () => rej(o.error); });
const idbGet = async k => { const db = await idb(); return new Promise(res => { const t = db.transaction('keys').objectStore('keys').get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(null); }); };
const idbPut = async (k, v) => { const db = await idb(); return new Promise(res => { const t = db.transaction('keys', 'readwrite'); t.objectStore('keys').put(v, k); t.oncomplete = res; t.onerror = res; }); };
let myKeys = null;
async function ensureKeys(hasKey) {
  try {
    myKeys = await idbGet('me:' + me.id);
    if (!myKeys) { const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']); myKeys = { priv: kp.privateKey, pub: await crypto.subtle.exportKey('jwk', kp.publicKey) }; await idbPut('me:' + me.id, myKeys); hasKey = false; }
    if (!hasKey) await api('/api/tapin/key', { method: 'PUT', body: { pub: myKeys.pub } });
  } catch { myKeys = null; }
}
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const keyCache = new Map();
async function keyFor(jwk) {
  const k = JSON.stringify(jwk); if (keyCache.has(k)) return keyCache.get(k);
  const pub = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const s = await crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, myKeys.priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  keyCache.set(k, s); return s;
}
async function seal(text, jwk) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(jwk), new TextEncoder().encode(text)); return { data: b64(ct), iv: b64(iv) }; }
async function unseal(s, jwk) { try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(s.iv) }, await keyFor(jwk), unb64(s.data))); } catch { return null; } }

// ---------- list pane ----------
const avatar = (n, g, sm) => '<span class="av' + (g ? ' g' : '') + (sm ? ' sm' : '') + '" aria-hidden="true">' + (g ? icon('group') : esc(ini(n))) + '</span>';
function paneHead(title, extra = '') { return '<div class="pane-h"><h1>' + title + '</h1>' + extra + '</div>'; }
function renderPane() {
  document.querySelectorAll('.rail [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const P = $('pane'), f = s => !q || String(s).toLowerCase().includes(q);
  if (tab === 'chats') {
    const incoming = requests.filter(r => r.incoming), sent = requests.filter(r => !r.incoming);
    P.innerHTML = paneHead('Chats', '<button class="ic-btn" type="button" data-act="toggle-search" title="Search" aria-label="Search chats">' + icon('search') + '</button>' + (canStart ? '<button class="ic-btn violet" type="button" data-act="compose" title="New chat or group" aria-label="New chat or group">' + icon('compose') + '</button>' : '')) +
      (searchOpen || q ? '<input class="search" type="search" placeholder="Search chats" aria-label="Search chats" value="' + esc(q) + '" data-search>' : '') +
      '<div class="scroll">' +
      (incoming.length ? '<p class="sec">Wants to Tap In</p>' + incoming.map(r => '<div class="row">' + avatar(r.name) + '<span class="t"><b>' + esc(r.name) + '</b><small>' + esc(r.email || '') + '</small></span><span class="btnrow" style="flex:none"><button class="btn small" data-accept="' + r.id + '">Accept</button><button class="btn small ghost" data-decline="' + r.id + '" aria-label="Decline">' + icon('x') + '</button></span></div>').join('') : '') +
      (chats.filter(c => f(c.name)).map(c => '<button type="button" class="row chat' + (cur?.id === c.id ? ' on' : '') + (c.unread ? ' unread' : '') + '" data-open="' + c.id + '">' + avatar(c.name, c.kind === 'group') + '<span class="t"><span class="l1"><b>' + esc(c.name) + '</b><time>' + (c.last ? tm(c.last.at) : '') + '</time></span><span class="l2"><small>' + (c.last ? (c.last.mine ? 'You: ' : '') + esc(c.last.text) : c.kind === 'group' ? c.members + ' people' : 'Say hi') + '</small>' + (c.unread ? '<span class="badge">' + c.unread + '</span>' : '') + '</span></span></button>').join('') ||
        (incoming.length ? '' : '<div class="empty"><em>No conversations yet.</em><span>' + (canStart ? 'Start a chat or invite a contact to get going.' : 'When someone sends you a Tap In, it shows up here.') + '</span></div>')) +
      (sent.length ? '<p class="sec">Waiting for them</p>' + sent.map(r => '<div class="row">' + avatar(r.name) + '<span class="t"><b>' + esc(r.name) + '</b><small>Request sent ' + tm(r.created) + '</small></span></div>').join('') : '') +
      '</div>';
  }
  if (tab === 'calls') {
    const missed = calls.filter(c => c.missed);
    P.innerHTML = paneHead('Calls') + (calls.length ? cidHtml(calls[cidAt] || calls[0], cidAt, calls.length) : '') + '<div class="scroll"><p class="sec">Recents</p>' +
      (calls.map((c, i) => '<button type="button" class="row call-row' + (c.missed ? ' missed' : '') + '" data-cid="' + i + '"><span class="ic">' + icon(c.outgoing ? 'out' : 'in') + '</span><span class="t"><b>' + esc(c.name) + '</b><small>' + (c.missed ? 'Missed ' : c.outgoing ? 'Outgoing ' : 'Incoming ') + (c.video ? 'video' : 'voice') + (c.group ? ' · Conference Room' : '') + (c.seconds ? ' · ' + dur(c.seconds) : '') + '</small></span><span class="meta">' + tm(c.at) + '<span class="cb" data-callback="' + c.conv + '" data-video="' + (c.video ? 1 : 0) + '" role="button" aria-label="Call back">' + icon(c.video ? 'video' : 'phone') + '</span></span></button>').join('') || '<p class="empty">No calls yet.</p>') + '</div>';
    if (missed.length) markCallsSeen();
  }
  if (tab === 'book') {
    const people = chats.filter(c => c.kind === 'direct').sort((a, b) => a.name.localeCompare(b.name));
    let letter = '';
    P.innerHTML = paneHead('Contacts', canStart ? '<button class="btn small" type="button" data-act="invite">+ Add</button>' : '') + '<input class="search" type="search" placeholder="Search people" aria-label="Search people" value="' + esc(q) + '" data-search><div class="scroll">' +
      (people.filter(p => f(p.name) || f(p.email)).map(p => { const L = (p.name[0] || '#').toUpperCase(); const h = L !== letter ? '<p class="sec">' + esc(letter = L) + '</p>' : ''; return h + '<div class="row">' + avatar(p.name) + '<span class="t"><b>' + esc(p.name) + '</b><small>' + esc(p.email || '') + '</small></span><span class="btnrow" style="flex:none;gap:6px"><button class="ib" data-open="' + p.id + '" aria-label="Message ' + esc(p.name) + '">' + icon('chats') + '</button><button class="ib" data-callback="' + p.id + '" data-video="0" aria-label="Call ' + esc(p.name) + '">' + icon('phone') + '</button><button class="ib" data-callback="' + p.id + '" data-video="1" aria-label="Video call ' + esc(p.name) + '">' + icon('video') + '</button></span></div>'; }).join('') ||
        '<p class="empty">Your phone book fills up as people accept your Tap In.</p>') +
      (chats.some(c => c.kind === 'group') ? '<p class="sec">Groups &amp; Conference Rooms</p>' + chats.filter(c => c.kind === 'group' && f(c.name)).map(g => '<div class="row">' + avatar(g.name, true) + '<span class="t"><b>' + esc(g.name) + '</b><small>' + g.members + ' people</small></span><span class="btnrow" style="flex:none;gap:6px"><button class="ib" data-open="' + g.id + '" aria-label="Open">' + icon('chats') + '</button><button class="ib" data-callback="' + g.id + '" data-video="1" aria-label="Start Conference Room">' + icon('video') + '</button></span></div>').join('') : '') + '</div>';
  }
  if (tab === 'stickies') {
    P.innerHTML = paneHead('Missy Stickies', '<img src="/assets/hq/missy-pink.png" alt="" width="40" height="40">') + '<p style="margin:0 16px 8px;color:var(--muted);font-size:.88rem">Private notes only you can see. Stick them on a chat or a call, or keep them here.</p>' + newStickHtml(null) + '<div class="stick-grid">' + notes.map(stickHtml).join('') + '</div>';
  }
  if (tab === 'settings') {
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    P.innerHTML = paneHead('Settings') + '<div class="scroll" style="padding:8px 16px">' +
      '<p class="sec">You</p><div class="row">' + avatar(me.name) + '<span class="t"><b>' + esc(me.name) + '</b><small>' + esc(me.email) + '</small></span></div>' +
      '<p class="sec">Call alerts</p><p style="color:var(--muted);font-size:.9rem">Calls ring anywhere in your Headquarters while it’s open. Turn on alerts to also get a pop-up when SiteStyles is in another tab.</p>' +
      (perm === 'granted' ? '<p>Alerts are on.</p>' : perm === 'unsupported' ? '<p>This browser doesn’t do alerts.</p>' : '<button class="btn small" data-act="alerts">Turn on call alerts</button>') +
      '<p class="sec">Privacy</p><p style="color:var(--muted);font-size:.9rem">Messages and files are encrypted on the way and on our servers. Calls go straight from your device to theirs, encrypted. <b>Confidential Lock</b> (the lock in a chat) seals messages on your device so only theirs can open them, and they’re deleted as soon as they’re read. Missy Stickies are only ever yours.</p>' +
      '<p class="sec">Look</p><p style="color:var(--muted);font-size:.9rem">Tap In wears the view you pick in your Headquarters (My POV).</p></div>';
  }
}
let cidAt = 0;
function cidHtml(c, i, n) {
  return '<div class="cid" aria-label="Caller ID"><div class="lcd"><div class="l1"><span>' + (c.missed ? 'MISSED' : c.outgoing ? 'OUT' : 'IN') + ' ' + (i + 1) + '/' + n + '</span><span>' + esc(full(c.at)) + '</span></div><div class="l2">' + esc(c.name.toUpperCase()) + '</div><div class="l3">' + (c.video ? 'VIDEO' : 'VOICE') + (c.group ? ' · CONF ROOM' : '') + (c.seconds ? ' · ' + dur(c.seconds) : '') + '</div></div>' +
    '<div class="keys"><button type="button" data-flip="-1" aria-label="Newer call">◀</button><button type="button" data-callback="' + c.conv + '" data-video="' + (c.video ? 1 : 0) + '">CALL</button><button type="button" data-flip="1" aria-label="Older call">▶</button></div><div class="brand">TAP IN · CALLER ID</div></div>';
}
const COLORS = ['gold', 'pink', 'mint', 'sky', 'lilac'], HEX = { gold: '#ffe08a', pink: '#ffc2d4', mint: '#c6f1d6', sky: '#c4e2ff', lilac: '#e2d2ff' };
let stickColor = 'gold';
function newStickHtml(conv) { return '<form class="stick-new" data-newstick="' + (conv || '') + '"><textarea placeholder="Jot it down…" aria-label="New sticky" maxlength="1000"></textarea><div style="display:flex;gap:8px;align-items:center"><span class="colors">' + COLORS.map(c => '<button type="button" data-color="' + c + '" style="background:' + HEX[c] + '" class="' + (c === stickColor ? 'on' : '') + '" aria-label="' + c + '"></button>').join('') + '</span><button class="btn small" type="submit" style="margin-left:auto">Stick it</button></div></form>'; }
function stickHtml(n) { const c = n.conv && chats.find(x => x.id === n.conv); return '<div class="stick ' + esc(n.color) + '">' + esc(n.text) + '<small>' + (c ? esc(c.name) + ' · ' : '') + tm(n.at) + '</small><button class="x" type="button" data-delstick="' + n.id + '" aria-label="Remove sticky">' + icon('x') + '</button></div>'; }
function renderNotesPanel() {
  const N = $('notes'); const on = !!cur?.notes;
  N.hidden = !on; $('app').classList.toggle('with-notes', on);
  if (!on) return;
  N.innerHTML = '<div class="notes-h"><img src="/assets/hq/missy-pink.png" alt=""><b>Missy Stickies</b><button class="ib" type="button" data-act="close-notes" aria-label="Close stickies">' + icon('x') + '</button></div>' + newStickHtml(cur.id) + '<div class="stick-grid">' + notes.filter(n => n.conv === cur.id).map(stickHtml).join('') + '</div>';
}

async function loadAll() {
  const d = await api('/api/tapin'); me = d.me; canStart = d.canStart; chats = d.chats; requests = d.requests;
  $('dot-chats').hidden = !chats.some(c => c.unread) && !requests.some(r => r.incoming);
  return d;
}
async function loadCalls() { calls = (await api('/api/tapin/calls')).calls; const seen = +(localStorage.getItem('tapin-calls-seen') || 0); $('dot-calls').hidden = !calls.some(c => c.missed && c.at > seen); }
function markCallsSeen() { try { localStorage.setItem('tapin-calls-seen', String(Math.floor(Date.now() / 1000))); } catch {} $('dot-calls').hidden = true; }
async function loadNotes() { notes = (await api('/api/tapin/notes')).notes; }

// ---------- a conversation ----------
async function openConvo(id) {
  const c = chats.find(x => x.id === id); if (!c) return;
  const d = await api('/api/tapin/' + id);
  cur = { lastDay: '', id, kind: d.kind, name: d.name, owner: d.owner, people: d.people, after: 0, lock: false, notes: cur?.id === id ? cur.notes : false };
  $('app').classList.add('chatting');
  const others = d.people.filter(p => !p.me);
  $('convo').innerHTML = '<div class="c-h"><button class="ib c-back" type="button" data-act="back" aria-label="Back">' + icon('back') + '</button>' + avatar(d.name, d.kind === 'group') + '<span class="t"><b>' + esc(d.name) + '</b><small>' + (d.kind === 'group' ? others.map(p => esc(p.name)).join(', ') : '<i class="st-dot"></i>Tapped In') + '</small></span>' +
    '<button class="btn coral call-btn" type="button" data-callback="' + id + '" data-video="0" aria-label="' + (d.kind === 'group' ? 'Start voice Conference Room' : 'Voice call') + '">' + icon('phone') + '<span>Call</span></button>' +
    '<button class="ic-btn" type="button" data-callback="' + id + '" data-video="1" title="Video call" aria-label="' + (d.kind === 'group' ? 'Start video Conference Room' : 'Video call') + '">' + icon('video') + '</button>' +
    '<button class="ic-btn" type="button" data-act="lock" aria-pressed="false" title="Confidential Lock" aria-label="Confidential Lock">' + icon('lock') + '</button>' +
    '<button class="ic-btn" type="button" data-act="msg-search" title="Search this chat" aria-label="Search this chat">' + icon('search') + '</button>' +
    '<button class="ic-btn" type="button" data-act="more" title="More" aria-label="More" aria-haspopup="menu">' + icon('more') + '</button></div>' +
    '<div class="msearch" id="msearch" hidden><input type="search" placeholder="Search this chat" aria-label="Search this chat" data-msearch></div>' +
    '<div class="lockbar" id="lockbar" hidden>' + icon('lock') + ' Confidential Lock is on. Locked on your device, only their device can open it, gone once it’s read. Photos and voice notes aren’t sent while it’s on.</div>' +
    '<div class="msgs" id="msgs" aria-live="polite"></div>' +
    '<form class="compose" id="compose"><div class="cbar"><button class="ic-btn" type="button" data-act="attach" title="Photo or file" aria-label="Send a photo or file">' + icon('plus') + '</button><span class="cbar-sep"></span><textarea id="text" rows="1" placeholder="Message ' + esc(d.name) + '…" aria-label="Message" maxlength="4000"></textarea><button class="ic-btn" type="button" data-act="voice" title="Voice note" aria-label="Record a voice note">' + icon('mic') + '</button><button class="ic-btn sendb" id="send" type="submit" title="Send" aria-label="Send">' + icon('send') + '</button></div></form>';
  $('compose').onsubmit = sendText;
  $('text').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); $('compose').requestSubmit(); } });
  renderPane(); renderNotesPanel();
  await pollMsgs(true); renderPane();
  if (!matchMedia('(pointer:coarse)').matches) $('text').focus();
}
function closeConvo() { cur = null; $('app').classList.remove('chatting', 'with-notes'); $('notes').hidden = true; $('convo').innerHTML = $('hello-tpl').innerHTML; renderPane(); }

function dayLabel(at) { const d = new Date(at * 1000), n = new Date(), y = new Date(Date.now() - 864e5); return d.toDateString() === n.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }); }
function msgHtml(m, text) {
  let sep = ''; const day = dayLabel(m.at); if (cur && day !== cur.lastDay) { cur.lastDay = day; sep = '<div class="day"><span>' + esc(day) + '</span></div>'; }
  if (m.kind === 'system') return sep + '<p class="sys">' + esc(m.text) + '</p>';
  const from = cur.kind === 'group' && !m.mine ? '<span class="from">' + esc(m.from) + '</span>' : '';
  let body = esc(text ?? m.text ?? '');
  if (m.kind === 'photo' && m.file) body = '<img src="' + esc(m.file.url) + '" alt="Photo" loading="lazy" data-zoom>';
  if ((m.kind === 'voice' || m.kind === 'voicemail') && m.file) body = (m.kind === 'voicemail' ? '<b class="vmh">' + icon('tape') + ' Voicemail</b>' : '') + '<audio controls preload="none" src="' + esc(m.file.url) + '"></audio>';
  if (m.kind === 'file' && m.file) body = '<a class="fchip" href="' + esc(m.file.url) + '" target="_blank" rel="noopener">' + icon('file') + ' ' + esc(m.file.name) + ' <small>' + Math.max(1, Math.round((m.file.size || 0) / 1024)) + ' KB</small></a>';
  const meta = '<time>' + (m.sealed || m.local ? icon('lock') + ' ' : '') + tm(m.at) + (m.local ? ' · gone once read' : '') + (m.mine ? icon('dcheck') : '') + '</time>';
  const bubble = '<div class="m' + (m.mine ? ' me' : '') + (m.sealed || m.local ? ' sealed' : '') + (m.kind === 'voicemail' ? ' vm' : '') + '" data-mid="' + (m.id || '') + '">' + from + '<span class="mb">' + body + '</span>' + meta + '</div>';
  return sep + (m.mine ? '<div class="mrow me">' + bubble + '</div>' : '<div class="mrow">' + avatar(m.from || cur.name, false, true) + bubble + '</div>');
}
let polling = false;
async function pollMsgs(first) {
  if (!cur || polling) return; polling = true;
  try {
    const d = await api('/api/tapin/' + cur.id + '/messages?after=' + cur.after);
    const box = $('msgs'); if (!box) return;
    const atBottom = first || box.scrollHeight - box.scrollTop - box.clientHeight < 90;
    for (const m of d.messages) {
      cur.after = Math.max(cur.after, m.id);
      let text = null;
      if (m.sealed) { const sender = cur.people.find(p => p.id === m.fromId); text = sender?.key && myKeys ? await unseal(m.sealed, sender.key) : null; if (text == null) text = 'A confidential message that can’t be opened on this device.'; }
      box.querySelector('.seen')?.remove();
      box.insertAdjacentHTML('beforeend', msgHtml(m, text));
    }
    if (first && !d.messages.length) { box.innerHTML = '<p class="sys">You’re connected. Say hi.</p>'; cur.lastDay = ''; }
    if (d.messages.length) { api('/api/tapin/' + cur.id + '/read', { method: 'POST', body: { upTo: cur.after } }).catch(() => {}); const c = chats.find(x => x.id === cur.id); if (c) c.unread = 0; }
    seenMark();
    if (atBottom) box.scrollTop = box.scrollHeight;
  } catch (err) { if (err.status === 404) { closeConvo(); loadAll().then(renderPane); } } finally { polling = false; }
}
let seenTick = 0;
async function seenMark() {
  if (!cur || cur.kind !== 'direct' || ++seenTick % 3) return;
  const d = await api('/api/tapin/' + cur.id).catch(() => null); if (!d || !cur) return;
  cur.people = d.people; const other = d.people.find(p => !p.me); const box = $('msgs'); if (!box) return;
  const mine = [...box.querySelectorAll('.m.me[data-mid]')].filter(x => x.dataset.mid).pop();
  box.querySelectorAll('.m.me.read').forEach(x => x.classList.remove('read')); if (mine && other && other.readUpTo >= +mine.dataset.mid) [...box.querySelectorAll('.m.me[data-mid]')].filter(x => +x.dataset.mid <= other.readUpTo).forEach(x => x.classList.add('read'));
  box.querySelector('.seen')?.remove();
  if (mine && other && other.readUpTo >= +mine.dataset.mid) mine.insertAdjacentHTML('afterend', '<p class="seen">Seen</p>');
}
async function sendText(e) {
  e.preventDefault(); const text = $('text').value.trim(); if (!text || !cur) return;
  $('send').disabled = true;
  try {
    if (cur.lock) {
      const sealed = {};
      for (const p of cur.people) if (!p.me) { if (!p.key) throw new Error(p.name + ' needs to open Tap In once before Confidential Lock works.'); sealed[p.id] = await seal(text, p.key); }
      await api('/api/tapin/' + cur.id + '/messages', { method: 'POST', body: { sealed } });
      $('msgs').querySelector('.sys:only-child')?.remove();
      $('msgs').insertAdjacentHTML('beforeend', msgHtml({ mine: true, local: true, at: Date.now() / 1000, kind: 'text' }, text));
    } else { await api('/api/tapin/' + cur.id + '/messages', { method: 'POST', body: { text } }); $('msgs').querySelector('.sys:only-child')?.remove(); await pollMsgs(); }
    $('text').value = ''; $('msgs').scrollTop = $('msgs').scrollHeight;
  } catch (err) { toast(err.message); } finally { $('send').disabled = false; }
}
async function toggleLock(btn) {
  if (cur.lock) { cur.lock = false; } else {
    if (!myKeys) await ensureKeys(false);
    if (!myKeys) return toast('This browser can’t do Confidential Lock. Try Chrome or Safari.');
    const d = await api('/api/tapin/' + cur.id); cur.people = d.people;
    const missing = d.people.filter(p => !p.me && !p.key);
    if (missing.length) return toast(missing.map(p => p.name).join(', ') + ' need' + (missing.length > 1 ? '' : 's') + ' to open Tap In once before Confidential Lock works.');
    cur.lock = true;
  }
  btn.classList.toggle('on', cur.lock); btn.setAttribute('aria-pressed', cur.lock); $('lockbar').hidden = !cur.lock;
  $('text').placeholder = cur.lock ? 'Confidential message' : 'Message';
  document.querySelector('[data-act=attach]').disabled = document.querySelector('[data-act=voice]').disabled = cur.lock;
}
async function upload(blob, name, kind) {
  if (!cur) return;
  toast('Sending…');
  try { await api('/api/tapin/' + cur.id + '/files', { method: 'POST', raw: blob, headers: { 'Content-Type': blob.type || 'application/octet-stream', 'X-File-Name': encodeURIComponent(name || ''), 'X-Kind': kind || '' } }); document.querySelector('.toast')?.remove(); await pollMsgs(); $('msgs').scrollTop = $('msgs').scrollHeight; }
  catch (err) { toast(err.message); }
}
async function shrinkPhoto(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1.5e6) return file;
  const bm = await createImageBitmap(file).catch(() => null); if (!bm) return file;
  const r = Math.min(1, 2000 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas'); cv.width = Math.round(bm.width * r); cv.height = Math.round(bm.height * r);
  cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height); return await new Promise(res => cv.toBlob(b => res(b || file), 'image/jpeg', .86));
}
$('file').onchange = async () => { const f = $('file').files?.[0]; $('file').value = ''; if (!f) return; upload(f.type.startsWith('image/') ? await shrinkPhoto(f) : f, f.name); };

// voice notes & voicemail recording
let rec = null;
function pickMime() { for (const t of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) if (window.MediaRecorder?.isTypeSupported?.(t)) return t; return ''; }
async function startRecording(onDone, stream) {
  if (!window.MediaRecorder) throw new Error('This browser can’t record voice notes.');
  const s = stream || await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => { throw new Error('Allow your microphone to record.'); });
  const mime = pickMime(); const mr = new MediaRecorder(s, mime ? { mimeType: mime } : undefined); const parts = [];
  mr.ondataavailable = e => e.data.size && parts.push(e.data);
  const started = Date.now();
  mr.onstop = () => { if (!stream) s.getTracks().forEach(t => t.stop()); const type = (mr.mimeType || 'audio/webm').split(';')[0]; onDone(rec?.cancelled ? null : new Blob(parts, { type }), Math.round((Date.now() - started) / 1000)); rec = null; };
  mr.start(); rec = { mr, started, cancelled: false };
  setTimeout(() => { if (rec?.mr === mr && mr.state === 'recording') mr.stop(); }, 120000);
}
async function voiceNote() {
  if (!cur) return;
  const form = $('compose'), saved = form.innerHTML;
  try {
    await startRecording(blob => { form.innerHTML = saved; $('compose').onsubmit = sendText; if (blob && blob.size > 800) upload(blob, 'Voice note'); });
    form.innerHTML = '<button class="ib" type="button" data-act="rec-cancel" aria-label="Cancel">' + icon('x') + '</button><div class="rec"><i></i><span id="rec-t">0:00</span> Recording…</div><button class="btn" type="button" data-act="rec-stop">Send</button>';
    const t = setInterval(() => { if (!rec) return clearInterval(t); const s = Math.round((Date.now() - rec.started) / 1000); const el = $('rec-t'); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500);
  } catch (err) { toast(err.message); }
}

// ---------- calls & Conference Room (mesh WebRTC; encrypted end to end between browsers) ----------
const ICE = { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
let call = null;
const sigSend = (to, kind, payload) => api('/api/tapin/' + call.conv + '/signals', { method: 'POST', body: { to, kind, payload } }).catch(() => {});
function callScreen() {
  document.querySelector('.call')?.remove();
  const el = document.createElement('div'); el.className = 'call'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Call');
  el.innerHTML = '<div class="call-top"><b>' + esc(call.name) + '</b><small id="call-st">' + (call.group ? 'Conference Room' : 'Calling…') + '</small></div><div class="tiles" id="tiles"></div><div class="ctl"><button type="button" data-act="mute" aria-label="Mute">' + icon('mic') + '</button>' + (call.video ? '<button type="button" data-act="cam" aria-label="Camera off">' + icon('cam') + '</button>' : '') + '<button type="button" data-act="call-notes" aria-label="Missy Stickies">' + icon('note') + '</button><button type="button" class="end" data-act="hang" aria-label="End call">' + icon('x') + '</button></div>';
  document.body.append(el); tile('me', 'You', call.local, true);
}
function tile(id, name, stream, mine) {
  let t = document.querySelector('.tile[data-peer="' + id + '"]');
  if (!t) { t = document.createElement('div'); t.className = 'tile'; t.dataset.peer = id; $('tiles')?.append(t); }
  const hasVideo = stream && stream.getVideoTracks().length && call.video;
  t.innerHTML = (hasVideo ? '<video autoplay playsinline' + (mine ? ' muted' : '') + '></video>' : '<span class="bigav' + (mine ? '' : ' pulse') + '">' + esc(ini(name)) + '</span>' + (mine ? '' : '<audio autoplay></audio>')) + '<span class="nm">' + esc(name) + '</span>';
  const media = t.querySelector('video,audio'); if (media && stream) media.srcObject = stream;
}
function peerConn(id, name, initiator) {
  const pc = new RTCPeerConnection(ICE); const p = { pc, name, early: [] }; call.peers.set(id, p);
  call.local.getTracks().forEach(t => pc.addTrack(t, call.local));
  pc.onicecandidate = e => { if (e.candidate) sigSend(id, 'ice', e.candidate.toJSON()); };
  const live = () => { if (!call) return; call.connected = true; const st = $('call-st'); if (st) st.textContent = (call.group ? 'Conference Room · ' : '') + 'Connected · encrypted'; };
  pc.ontrack = e => { p.stream = e.streams[0]; tile(id, name, p.stream, false); live(); };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') { if (p.stream) tile(id, name, p.stream, false); live(); }
    if (['failed', 'closed'].includes(pc.connectionState)) dropPeer(id);
  };
  if (initiator) (async () => { const o = await pc.createOffer(); await pc.setLocalDescription(o); sigSend(id, 'offer', { type: o.type, sdp: o.sdp }); })();
  return p;
}
function dropPeer(id) { const p = call?.peers.get(id); if (!p) return; p.pc.close(); call.peers.delete(id); document.querySelector('.tile[data-peer="' + id + '"]')?.remove(); if (call && !call.group && call.connected && !call.peers.size) { toast('Call ended'); hangup(false); } }
async function startCall(conv, video) {
  if (call) return;
  const c = chats.find(x => x.id === conv); if (!c) return;
  let local;
  try { local = await navigator.mediaDevices.getUserMedia({ audio: true, video: video ? { facingMode: 'user' } : false }); }
  catch { return toast(video ? 'Allow your camera and microphone to make a video call.' : 'Allow your microphone to make a call.'); }
  const first = await api('/api/tapin/' + conv + '/signals?after=0').catch(() => ({ top: 0 }));
  call = { conv, name: c.name, group: c.kind === 'group', video, local, peers: new Map(), sigAfter: first.top || 0, connected: false };
  callScreen(); ring(!call.group ? 'out' : null);
  try {
    const j = await api('/api/tapin/' + conv + '/room', { method: 'POST', body: { action: 'join', video } });
    for (const p of j.peers) peerConn(p.id, p.name, true);
    if (j.peers.length) { ring(null); call.connected = true; }
  } catch (err) { toast(err.message); return hangup(false); }
  call.sigT = setInterval(pumpSignals, 1000);
  call.beatT = setInterval(beat, 5000);
  if (!call.group) call.noAnswerT = setTimeout(() => { if (call && !call.peers.size) noAnswer(); }, 30000);
}
async function beat() {
  if (!call) return;
  const r = await api('/api/tapin/' + call.conv + '/room', { method: 'POST', body: { action: 'beat' } }).catch(() => null); if (!r || !call) return;
  for (const id of [...call.peers.keys()]) if (!r.peers.some(p => p.id === id)) dropPeer(id);
}
async function pumpSignals() {
  if (!call || call.pumping) return; call.pumping = true;
  try {
    const d = await api('/api/tapin/' + call.conv + '/signals?after=' + call.sigAfter);
    for (const s of d.signals) {
      call.sigAfter = Math.max(call.sigAfter, s.id); if (!call) break;
      let p = call.peers.get(s.from);
      if (s.kind === 'declined' && !call.group && !call.peers.size) { ring(null); noAnswer(true); continue; }
      if (s.kind === 'offer') { ring(null); if (p) { p.pc.close(); call.peers.delete(s.from); } const nm = (await api('/api/tapin/' + call.conv).catch(() => ({ people: [] }))).people.find(x => x.id === s.from)?.name || 'Guest'; p = peerConn(s.from, nm, false); await p.pc.setRemoteDescription(s.payload); for (const c of p.early) await p.pc.addIceCandidate(c).catch(() => {}); const a = await p.pc.createAnswer(); await p.pc.setLocalDescription(a); sigSend(s.from, 'answer', { type: a.type, sdp: a.sdp }); clearTimeout(call.noAnswerT); }
      else if (s.kind === 'answer' && p && !p.pc.currentRemoteDescription) { ring(null); clearTimeout(call.noAnswerT); await p.pc.setRemoteDescription(s.payload); for (const c of p.early) await p.pc.addIceCandidate(c).catch(() => {}); }
      else if (s.kind === 'ice' && p) { if (p.pc.remoteDescription) await p.pc.addIceCandidate(s.payload).catch(() => {}); else p.early.push(s.payload); }
      else if (s.kind === 'leave') dropPeer(s.from);
    }
  } catch {} finally { if (call) call.pumping = false; }
}
async function noAnswer(declined) {
  if (!call) return; clearTimeout(call.noAnswerT); ring(null);
  const conv = call.conv, name = call.name, stream = call.local;
  const box = document.querySelector('.call');
  box.querySelector('.tiles').innerHTML = '<div class="ring-card"><span class="bigav" style="width:96px;height:96px;border-radius:50%;display:grid;place-items:center;font-size:2rem;font-weight:800;background:linear-gradient(135deg,#f3d9b3,#c9a66f);color:#211b14">' + esc(ini(name)) + '</span><b style="font-size:1.4rem">' + (declined ? esc(name) + ' can’t talk right now' : 'No answer') + '</b><p style="margin:0;color:#d9d0c4">Leave a voicemail? Up to 2 minutes.</p></div>';
  box.querySelector('.ctl').innerHTML = '<button type="button" class="go" data-act="vm-rec" aria-label="Record voicemail">' + icon('tape') + '</button><button type="button" class="end" data-act="hang" aria-label="Close">' + icon('x') + '</button>';
  await api('/api/tapin/' + conv + '/room', { method: 'POST', body: { action: 'leave' } }).catch(() => {});
  call.voicemail = { conv, stream };
}
async function recordVoicemail() {
  const vm = call?.voicemail; if (!vm) return;
  const box = document.querySelector('.call');
  box.querySelector('.ring-card p').innerHTML = '<span class="rec" style="display:inline-flex"><i></i> Recording… speak now</span>';
  box.querySelector('.ctl').innerHTML = '<button type="button" class="go" data-act="vm-send" aria-label="Send voicemail">' + icon('check') + '</button><button type="button" class="end" data-act="vm-cancel" aria-label="Cancel">' + icon('x') + '</button>';
  const audioOnly = new MediaStream(vm.stream.getAudioTracks());
  await startRecording(async blob => {
    const conv = vm.conv; hangup(false);
    if (blob && blob.size > 800) { try { await api('/api/tapin/' + conv + '/files', { method: 'POST', raw: blob, headers: { 'Content-Type': blob.type, 'X-File-Name': encodeURIComponent('Voicemail'), 'X-Kind': 'voicemail' } }); toast('Voicemail sent'); if (cur?.id === conv) pollMsgs(); } catch (err) { toast(err.message); } }
  }, audioOnly);
}
function hangup(tell) {
  ring(null);
  if (call) {
    clearInterval(call.sigT); clearInterval(call.beatT); clearTimeout(call.noAnswerT);
    for (const [id, p] of call.peers) { if (tell) sigSend(id, 'leave', null); p.pc.close(); }
    if (!call.voicemail || tell !== false) api('/api/tapin/' + call.conv + '/room', { method: 'POST', body: { action: 'leave' } }).catch(() => {});
    call.local?.getTracks().forEach(t => t.stop());
  }
  call = null; document.querySelector('.call')?.remove(); loadCalls().then(() => tab === 'calls' && renderPane()).catch(() => {});
}
let tone = null;
function ring(kind) {
  tone?.stop(); tone = null; if (!kind) return;
  try { const ctx = new AudioContext(); let alive = true; const beep = () => { if (!alive) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = kind === 'in' ? 880 : 440; g.gain.value = .05; o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (kind === 'in' ? .35 : .9)); setTimeout(beep, kind === 'in' ? 1400 : 3000); }; beep(); tone = { stop: () => { alive = false; ctx.close().catch(() => {}); } }; } catch {}
}
// incoming
let incoming = null;
async function checkRing() {
  if (call || incoming) return;
  const r = await api('/api/tapin/ring').catch(() => null); if (!r?.ringing) return;
  incoming = r.ringing; ring('in');
  const el = document.createElement('div'); el.className = 'call'; el.id = 'incoming';
  el.innerHTML = '<div class="ring-card">' + cidHtml({ name: incoming.group ? incoming.group : incoming.from, at: Date.now() / 1000, video: incoming.video, group: !!incoming.group, missed: false, outgoing: false, conv: incoming.conv }, 0, 1).replace('<div class="keys">', '<div class="keys" hidden>') + '<b style="font-size:1.2rem">' + esc(incoming.from) + (incoming.group ? ' started the Conference Room' : ' is calling') + '</b></div><div class="ctl"><button type="button" class="end" data-act="decline-call" aria-label="Decline">' + icon('x') + '</button><button type="button" class="go" data-act="answer" data-video="0" aria-label="Answer with voice">' + icon('phone') + '</button><button type="button" class="go" data-act="answer" data-video="1" aria-label="Answer with video">' + icon('video') + '</button></div>';
  document.body.append(el);
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') try { new Notification('Tap In', { body: incoming.from + (incoming.group ? ' started a Conference Room' : ' is calling'), tag: 'tapin-ring' }); } catch {}
  setTimeout(() => { if (incoming && $('incoming')) { $('incoming').remove(); ring(null); incoming = null; loadCalls().catch(() => {}); } }, 40000);
}
function stopIncoming() { ring(null); $('incoming')?.remove(); const r = incoming; incoming = null; return r; }

// ---------- one click handler for the whole app ----------
document.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-callback],[data-zoom],[data-open]'); if (!t) return;
  const d = t.dataset;
  if (d.tab) { tab = d.tab; q = ''; if (tab === 'calls') await loadCalls().catch(() => {}); if (tab === 'stickies') await loadNotes().catch(() => {}); if (matchMedia('(max-width:800px)').matches && cur) closeConvo(); return renderPane(); }
  if (d.open) return openConvo(d.open);
  if (d.callback) { e.preventDefault(); e.stopPropagation(); return startCall(d.callback, d.video === '1'); }
  if (d.cid) { cidAt = +d.cid; return renderPane(); }
  if (d.flip) { cidAt = Math.min(calls.length - 1, Math.max(0, cidAt + +d.flip)); return renderPane(); }
  if (d.zoom !== undefined) { const v = document.createElement('div'); v.className = 'viewer'; v.innerHTML = '<img alt="Photo" src="' + esc(t.src) + '">'; v.onclick = () => v.remove(); document.body.append(v); return; }
  if (d.accept || d.decline) { try { await api('/api/tapin/' + (d.accept || d.decline) + '/' + (d.accept ? 'accept' : 'decline'), { method: 'POST', body: {} }); await loadAll(); renderPane(); if (d.accept) openConvo(d.accept); } catch (err) { toast(err.message); } return; }
  if (d.color) { stickColor = d.color; t.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); return; }
  if (d.delstick) { await api('/api/tapin/notes/' + d.delstick, { method: 'DELETE' }).catch(err => toast(err.message)); await loadNotes(); tab === 'stickies' && renderPane(); cur?.notes && renderNotesPanel(); callNotes(true); return; }
  switch (d.act) {
    case 'back': return closeConvo();
    case 'toggle-search': searchOpen = !searchOpen; if (!searchOpen) q = ''; renderPane(); document.querySelector('[data-search]')?.focus(); return;
    case 'compose': return composeSheet();
    case 'start-chat': if (chats.length) return openConvo(chats[0].id); return canStart ? inviteSheet() : toast('When someone sends you a Tap In, you can chat with them here.');
    case 'msg-search': { const b = $('msearch'); b.hidden = !b.hidden; if (!b.hidden) b.querySelector('input').focus(); else { b.querySelector('input').value = ''; document.querySelectorAll('.mrow').forEach(r => r.hidden = false); } return; }
    case 'more': return moreMenu(t);
    case 'menu-notes': document.querySelector('.menu')?.remove(); cur.notes = true; await loadNotes().catch(() => {}); return renderNotesPanel();
    case 'menu-info': document.querySelector('.menu')?.remove(); return infoSheet();
    case 'invite': return inviteSheet();
    case 'new-group': return groupSheet();
    case 'lock': return toggleLock(t);
    case 'notes': cur.notes = !cur.notes; await loadNotes().catch(() => {}); return renderNotesPanel();
    case 'close-notes': if (cur) cur.notes = false; return renderNotesPanel();
    case 'attach': return $('file').click();
    case 'voice': return voiceNote();
    case 'rec-stop': return rec?.mr.stop();
    case 'rec-cancel': if (rec) { rec.cancelled = true; rec.mr.stop(); } return;
    case 'info': return infoSheet();
    case 'alerts': if ('Notification' in window) await Notification.requestPermission(); return renderPane();
    case 'mute': { const a = call?.local.getAudioTracks()[0]; if (a) { a.enabled = !a.enabled; t.classList.toggle('off', !a.enabled); t.innerHTML = icon(a.enabled ? 'mic' : 'micoff'); } return; }
    case 'cam': { const v = call?.local.getVideoTracks()[0]; if (v) { v.enabled = !v.enabled; t.classList.toggle('off', !v.enabled); } return; }
    case 'call-notes': return callNotes();
    case 'hang': return hangup(true);
    case 'vm-rec': return recordVoicemail();
    case 'vm-send': return rec?.mr.stop();
    case 'vm-cancel': if (rec) { rec.cancelled = true; rec.mr.stop(); } else hangup(false); return;
    case 'decline-call': { const r = stopIncoming(); if (r) api('/api/tapin/' + r.conv + '/room', { method: 'POST', body: { action: 'decline' } }).catch(() => {}); return; }
    case 'answer': { const r = stopIncoming(); if (r) { if (!chats.some(c => c.id === r.conv)) await loadAll(); startCall(r.conv, d.video === '1'); } return; }
  }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-newstick]'); if (!f) return; e.preventDefault();
  const text = f.querySelector('textarea').value.trim(); if (!text) return;
  try { await api('/api/tapin/notes', { method: 'POST', body: { text, color: stickColor, conv: f.dataset.newstick || null } }); await loadNotes(); f.querySelector('textarea').value = ''; tab === 'stickies' && renderPane(); cur?.notes && renderNotesPanel(); callNotes(true); }
  catch (err) { toast(err.message); }
});
document.addEventListener('input', e => { if (e.target.matches('[data-msearch]')) { const v = e.target.value.trim().toLowerCase(); document.querySelectorAll('#msgs .mrow').forEach(r => r.hidden = !!v && !r.textContent.toLowerCase().includes(v)); return; } if (e.target.matches('[data-search]')) { q = e.target.value.trim().toLowerCase(); const pos = e.target.selectionStart; renderPane(); const s = document.querySelector('[data-search]'); s?.focus(); s?.setSelectionRange(pos, pos); } });
addEventListener('keydown', e => { if (e.key === 'Escape') { document.querySelector('.viewer')?.remove(); document.querySelector('.sheet-bg')?.remove(); } });
async function callNotes(refreshOnly) {
  const box = document.querySelector('.call'); if (!box || !call) return;
  let p = box.querySelector('.notes');
  if (refreshOnly && !p) return;
  if (p && !refreshOnly) return p.remove();
  if (!refreshOnly) await loadNotes().catch(() => {});
  if (!p) { p = document.createElement('aside'); p.className = 'notes glass'; box.append(p); }
  p.innerHTML = '<div class="notes-h"><img src="/assets/hq/missy-pink.png" alt=""><b>Missy Stickies</b></div>' + newStickHtml(call.conv) + '<div class="stick-grid">' + notes.filter(n => n.conv === call.conv).map(stickHtml).join('') + '</div>';
}

// ---------- sheets ----------
function moreMenu(btn) {
  document.querySelector('.menu')?.remove();
  const m = document.createElement('div'); m.className = 'menu'; m.setAttribute('role', 'menu');
  m.innerHTML = '<button type="button" role="menuitem" data-act="menu-notes">' + icon('note') + ' Missy Stickies</button><button type="button" role="menuitem" data-act="menu-info">' + icon('group') + ' ' + (cur.kind === 'group' ? 'Group details' : 'Contact details') + '</button>';
  const r = btn.getBoundingClientRect(); m.style.top = (r.bottom + 6) + 'px'; m.style.right = (innerWidth - r.right) + 'px';
  document.body.append(m); m.querySelector('button').focus();
  setTimeout(() => addEventListener('click', function off(e) { if (!m.contains(e.target)) { m.remove(); removeEventListener('click', off); } }), 0);
}
function composeSheet() {
  const s = sheet('<h3>Start something</h3><p>Invite someone new, or bring people you’re Tapped In with into a group.</p><div class="btnrow"><button class="btn coral" type="button" data-pick="invite">' + icon('invite') + ' Invite a contact</button><button class="btn outline" type="button" data-pick="group">' + icon('group') + ' New group</button></div>');
  s.querySelector('[data-pick=invite]').onclick = () => { s.remove(); inviteSheet(); };
  s.querySelector('[data-pick=group]').onclick = () => { s.remove(); groupSheet(); };
}
function inviteSheet() {
  const s = sheet('<form id="inv"><h3>New Tap In</h3><p>Send a request to their email. They’ll see it when they sign in to SiteStyles. You’ll also get a link to text them.</p><label for="inv-email">Their email (optional)</label><input id="inv-email" type="email" autocomplete="off" placeholder="name@example.com"><div class="btnrow"><button class="btn" type="submit">Send Tap In</button><button class="btn ghost" type="button" data-x>Close</button></div><div id="inv-out"></div></form>');
  s.querySelector('#inv').onsubmit = async e => {
    e.preventDefault(); const out = s.querySelector('#inv-out');
    try {
      const r = await api('/api/tapin/requests', { method: 'POST', body: { email: s.querySelector('#inv-email').value.trim() } });
      if (r.already) { out.innerHTML = '<p>You’re already Tapped In with them (or waiting on them).</p>'; return; }
      const link = location.origin + r.invite;
      out.innerHTML = '<p>Sent. Or share this link (works once):</p><input readonly value="' + esc(link) + '" aria-label="Invite link"><div class="btnrow"><button class="btn small" type="button" data-copy>Copy link</button>' + (navigator.share ? '<button class="btn small ghost" type="button" data-share>Share…</button>' : '') + '</div>';
      out.querySelector('[data-copy]').onclick = () => navigator.clipboard?.writeText(link).then(() => toast('Link copied')).catch(() => {});
      out.querySelector('[data-share]')?.addEventListener('click', () => navigator.share({ title: 'Tap In with me on SiteStyles', url: link }).catch(() => {}));
      await loadAll(); renderPane();
    } catch (err) { out.innerHTML = '<p style="color:#ff9d8f">' + esc(err.message) + '</p>'; }
  };
}
function groupSheet() {
  const people = chats.filter(c => c.kind === 'direct');
  if (!people.length) return toast('Tap In with people first, then you can put them in a group.');
  const s = sheet('<form id="grp"><h3>New group</h3><p>Chat and meet in a Conference Room together.</p><label for="grp-name">Group name</label><input id="grp-name" maxlength="60" placeholder="Team Tycoon" required>' + people.map(p => '<label class="pick"><input type="checkbox" value="' + esc(p.userId) + '"> ' + avatar(p.name, false, true) + ' ' + esc(p.name) + '</label>').join('') + '<div class="btnrow" style="margin-top:10px"><button class="btn" type="submit">Create group</button><button class="btn ghost" type="button" data-x>Cancel</button></div></form>');
  s.querySelector('#grp').onsubmit = async e => {
    e.preventDefault();
    try { const r = await api('/api/tapin/groups', { method: 'POST', body: { name: s.querySelector('#grp-name').value, members: [...s.querySelectorAll('input[type=checkbox]:checked')].map(x => x.value) } }); s.remove(); await loadAll(); renderPane(); openConvo(r.id); }
    catch (err) { toast(err.message); }
  };
}
function infoSheet() {
  const isG = cur.kind === 'group';
  const addable = isG && cur.owner ? chats.filter(c => c.kind === 'direct' && !cur.people.some(p => p.id === c.userId)) : [];
  const s = sheet('<h3>' + esc(cur.name) + '</h3><p>' + (isG ? cur.people.length + ' people' : 'Tapped In') + '</p>' + cur.people.map(p => '<div class="pick" style="display:flex;gap:10px;align-items:center;padding:6px 0">' + avatar(p.name, false, true) + esc(p.name) + (p.me ? ' (you)' : '') + '</div>').join('') +
    (addable.length ? '<p class="sec" style="color:#b9b1a5">Add someone</p>' + addable.map(a => '<button class="btn small ghost" type="button" data-add="' + esc(a.userId) + '" style="margin:3px">+ ' + esc(a.name) + '</button>').join('') : '') +
    '<div class="btnrow" style="margin-top:14px"><button class="btn ghost" type="button" data-leave>' + (isG ? 'Leave group' : 'Remove from phone book') + '</button><button class="btn" type="button" data-x>Done</button></div>');
  s.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => { try { await api('/api/tapin/' + cur.id + '/members', { method: 'POST', body: { userId: b.dataset.add } }); s.remove(); openConvo(cur.id); } catch (err) { toast(err.message); } });
  s.querySelector('[data-leave]').onclick = async () => {
    if (!confirmLeave(s, isG)) return;
    try { await api('/api/tapin/' + cur.id + (isG ? '/leave' : ''), { method: isG ? 'POST' : 'DELETE', body: isG ? {} : undefined }); s.remove(); closeConvo(); await loadAll(); renderPane(); } catch (err) { toast(err.message); }
  };
}
function confirmLeave(s, isG) { const b = s.querySelector('[data-leave]'); if (b.dataset.sure) return true; b.dataset.sure = '1'; b.textContent = isG ? 'Tap again to leave' : 'Tap again to remove'; return false; }

// ---------- start ----------
(async () => {
  try {
    const tpl = document.createElement('template'); tpl.id = 'hello-tpl'; tpl.innerHTML = $('convo').innerHTML; document.body.append(tpl);
    const d = await loadAll();
    { const home = (await api('/api/me').catch(() => ({}))).user?.role === 'owner' ? '/admin' : '/dashboard'; document.querySelectorAll('[data-home]').forEach(a => a.href = home); }
    const qs = new URLSearchParams(location.search);
    const join = qs.get('join'), callConv = qs.get('call'), withEmail = (qs.get('with') || '').trim().toLowerCase();
    if (join || callConv || withEmail) history.replaceState(null, '', location.pathname);
    renderPane();
    ensureKeys(d.hasKey);
    loadCalls().catch(() => {});
    if (join) {
      try { const r = await api('/api/tapin/join', { method: 'POST', body: { token: join } }); await loadAll(); renderPane(); if (r.self) toast('That’s your own invite link. Send it to the person you want to Tap In with.'); else toast('Tap Accept to start chatting.'); }
      catch (err) { toast(err.message); }
    }
    if (callConv && chats.some(c => c.id === callConv)) startCall(callConv, qs.get('video') === '1');
    // ?with=email (Owner HQ "Tap in" beside a customer): open your chat with them, or send them a Tap In request
    if (withEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(withEmail)) {
      const c = chats.find(x => x.kind === 'direct' && String(x.email || '').toLowerCase() === withEmail);
      if (c) openConvo(c.id);
      else if (requests.some(x => String(x.email || '').toLowerCase() === withEmail)) { tab = 'chats'; renderPane(); toast('Your Tap In request to ' + withEmail + ' is waiting for them to accept.'); }
      else { try { await api('/api/tapin/requests', { method: 'POST', body: { email: withEmail, note: 'SiteStyles wants to Tap In with you' } }); await loadAll(); renderPane(); toast('Tap In request sent to ' + withEmail + '. Once they accept, your chat opens here.'); } catch (err) { toast(err.message); } }
    }
    setInterval(() => { if (cur && !document.hidden) pollMsgs(); }, 2500);
    setInterval(async () => { if (document.hidden) return; await loadAll().catch(() => {}); if (tab === 'chats' || tab === 'book') { const s = document.activeElement?.matches?.('[data-search]'); if (!s) renderPane(); } }, 12000);
    setInterval(checkRing, 3500); checkRing();
    addEventListener('beforeunload', () => { if (call) navigator.sendBeacon?.('/api/tapin/' + call.conv + '/room', new Blob([JSON.stringify({ action: 'leave' })], { type: 'application/json' })); });
  } catch (err) {
    if (err.status === 401) location.replace('/login?next=' + encodeURIComponent(location.pathname + location.search));
    else $('pane').innerHTML = '<p class="empty">' + esc(err.message) + '</p>';
  }
})();
