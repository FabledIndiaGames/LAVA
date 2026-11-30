# LAVA site — static export (GitHub Pages ready)

Upload the contents of this folder to a repo and enable Pages (Settings → Pages → Deploy from branch).
No build step, no server, no trackers. Brand/canonical links intentionally keep pointing to https://lava.fabledindia.com/.

## Email setup (required)
The Sprint Survey sends answers as **plain-text email via the visitor's own mail app** (`mailto:`, no attachments, nothing stored on any server).
Set the destination inbox in ONE place per file (top of file, marked CONFIG):
- `src/survey.js` → `SUPPORT` (survey answers)
- `src/newsletter.js` → `SUPPORT` (newsletter signups, if you re-add that form)

## Contact-email security notes (OWASP / NIST aligned, static-site constraints)
- Transport is user-initiated `mailto:` with `encodeURIComponent` bodies — no backend to attack, no PII at rest on our side (data minimization, matches the repo Privacy Policy: no accounts, no collection, no tracking).
- Input handling: control characters stripped, `<>" stripped (tag/script injection), whitespace collapsed, per-field length caps, email allow-listed by regex (requires TLD), total body capped (survey 7500 / newsletter 2000 chars). No user data ever touches `innerHTML` (textContent only) — no reflected XSS sink.
- Spam/abuse: honeypot field + client-side rate limit (1 per 5 min, 3 per hour, 60 s button cooldown). NOTE (honest limitation): client-side limits are bypassable — they deter casual abuse, not targeted bots. If abuse becomes a problem, put a server-side form endpoint (with captcha + server rate limit) in front of the same inbox.
- The destination address is visible in shipped JS source (mailto requires it) — expect scraper spam; use a dedicated inbox with server-side filtering.
