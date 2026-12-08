# KM Zubair & Nazia Sultana (Radita) — Wedding Invitation

Original, static, responsive wedding website with a burgundy and antique-gold identity. No build tools or server required.

## Preview
Open `index.html` in Chrome, Edge, Safari or Firefox. For a local server, run `python -m http.server 8000` in this folder and visit http://localhost:8000/. The main experience works offline, with fallback fonts. Google Fonts are optional and may load online.

## Edit your wedding
Edit **config.js** only for personal details, dates, events, family introductions, dress code, portrait, RSVP contacts and optional audio. Edit `css/style.css` for design and `js/main.js` for functionality. The included image is the AI-generated placeholder supplied by the couple; replace it with an approved image or set `photo: ''` to hide it. Remove or add events in the `events` array. Dates should include the UTC offset, e.g. `2027-02-15T18:00:00+06:00` for Bangladesh. That example is not a wedding date. Calendar events default to two hours if an `endDate` is not configured. Each event can have a Google Maps URL. No calendar/map actions appear until the relevant information is set.

## Publish on GitHub Pages
1. Create a new repository (e.g. `Wedding-Invitation`).
2. Upload the CONTENTS of this folder to its root, preserving `assets`, `css`, `js`, and `tools`. Do not upload the ZIP itself.
3. Commit the files. Go to Settings > Pages > Build and deployment. Choose Deploy from a branch, main, / (root), and Save.
4. Visit `https://YOUR-USERNAME.github.io/Wedding-Invitation/` once deployment finishes.
5. For guest links, open `tools/guest-link.html` or append `?guest=Guest%20Name` to your invitation URL.

## RSVP and privacy
RSVP is a working draft form; it does NOT automatically send or store guest data. Set `rsvpEmail` or `rsvpWhatsApp` in config.js to let guests open their message app with the draft; they must send it themselves. For central tracking, connect a separate form service later. Guest names in URL parameters are visible and not access controls. GitHub Pages sites are generally publicly accessible; `noindex` is a request to search engines, not security. Publish the photo and personal details only with consent. Background audio is not supplied; add an authorized file and set `music` if desired. The site intentionally omits relationship history and unconfirmed family details.

## Files
- `index.html` — website markup
- `config.js` — editable wedding details
- `css/style.css` — visuals, responsive layout, animations
- `js/main.js` — interaction, countdown, RSVP, calendar files
- `assets/` — placeholder image and original vector ornaments
- `tools/guest-link.html` — guest URL generator

## Version 2: Full-screen invitation
The blessing, names, portrait, countdown, individual events, venues, RSVP and closing each use native vertical scroll snapping. Guests can swipe or use the bottom navigation. RSVP opens a scrollable dialog. To upgrade an existing repository, replace only `index.html`, `css/style.css`, and `js/main.js`; leave your existing `config.js` and assets untouched. If content is longer than the viewport, the section can grow to avoid clipping.
