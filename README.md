# Tap In by SiteStyles

Tap In is SiteStyles' business messenger. It covers:
- chats and groups, file sharing and read receipts
- Confidential Lock: end-to-end sealed messages that are deleted once they're read
- voice and video calls, the Conference Room and voicemail
- Missy Stickies

**The live copy runs inside the SiteStyles platform.** The SiteStyles repository is the source of truth. This repository is a snapshot of the Tap In parts.

## What's here
- `lib/portal/tapin.mjs` is the server routes under `/api/tapin`.
- `public/portal/tapin.html`, `tapin.css` and `tapin.js` are the app. `tapin-ring.js` shows the incoming-call banner in the HQ.
- `public/assets/logos/tapin-*.svg` are the logos.
- `tests/tapin.e2e.mjs` holds end-to-end tests that run against the SiteStyles local dev server.

## Depends on (from SiteStyles)
Shared helpers in `lib/portal/core.mjs`, the SiteStyles sign-in, the Cloudflare Worker routes, D1 (`DB`) and R2 (`BUCKET`).

## Known limits
- Calls connect directly between people and don't have a relay server yet, so some strict networks can block them.
- Calls only ring while SiteStyles is open.

No keys or passwords are stored in this code.
