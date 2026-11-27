// Tap In calls ring anywhere in Headquarters (this file is loaded on the HQ pages).
(function () {
  var busy = false, shown = null, until = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hide() { var b = document.getElementById('tapin-ring'); if (b) b.remove(); shown = null; }
  function check() {
    if (busy || document.hidden || Date.now() < until) return; busy = true;
    fetch('/api/tapin/ring', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var r = d && d.ringing;
      if (!r) return hide();
      if (shown === r.session) return;
      hide(); shown = r.session;
      var el = document.createElement('div'); el.id = 'tapin-ring'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Incoming Tap In call');
      el.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10001;display:flex;align-items:center;gap:12px;padding:12px 14px 12px 18px;border-radius:999px;background:rgba(24,20,18,.92);color:#fff;box-shadow:0 12px 36px rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.2);font:600 15px/1.3 system-ui,sans-serif;max-width:94vw';
      var base = '/portal/tapin.html?call=' + encodeURIComponent(r.conv);
      el.innerHTML = '<span style="font-size:1.4rem">' + (r.video ? '🎥' : '📞') + '</span><span><b>' + esc(r.from) + '</b><br><small style="opacity:.8">' + (r.group ? 'Conference Room · ' + esc(r.group) : 'Tap In call') + '</small></span>' +
        '<a href="' + base + '&video=0" style="background:#2fa45a;color:#fff;text-decoration:none;border-radius:999px;padding:9px 14px">Answer</a>' + (r.video ? '<a href="' + base + '&video=1" style="background:#2fa45a;color:#fff;text-decoration:none;border-radius:999px;padding:9px 12px" aria-label="Answer with video">🎥</a>' : '') +
        '<button type="button" style="background:#d64545;color:#fff;border:0;border-radius:999px;padding:9px 14px;cursor:pointer;font:inherit">Decline</button>';
      el.querySelector('button').onclick = function () {
        fetch('/api/tapin/' + encodeURIComponent(r.conv) + '/room', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'decline' }) }).catch(function () {});
        hide(); until = Date.now() + 8000;
      };
      document.body.appendChild(el);
      if ('Notification' in window && Notification.permission === 'granted' && !document.hasFocus()) try { new Notification('Tap In', { body: r.from + (r.group ? ' started a Conference Room' : ' is calling'), tag: 'tapin-ring' }); } catch (e) {}
    }).catch(function () {}).then(function () { busy = false; });
  }
  setInterval(check, 5000); setTimeout(check, 1500);
})();
