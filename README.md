# Some Paper Still Travels / 紙上重逢

10th anniversary crowdsourced map portal for **Aviation Collective HK (ACHK)** (Thursday 17 December 2026).
Static website (not an app / not a PWA) built for GitHub + Vercel Hobby (free), inspired by the ACHK Resource Hub design system and Touchdown footer/map architecture, and backed by a single private Google Sheet via Google Apps Script.

---

## 1. Round 2 Feedback Summary (12 Points + Dynamic 2031 Email)

### Status of All 12 Points
1. **Remove brand line everywhere - Done:** Deleted the old footer tagline from `index.html`, `js/i18n.js`, `apps-script/Code.gs`, and every other file.
2. **Header lockup moved from hero to header - Done:** Placed `assets/achk-logo-coloured-cropped.png` + `1px` `#E5E8EB` `32px` divider (`16px` margin) + `assets/10-anni-aviation-blue.png` (same height, same baseline) in the left header (`3.75rem` desktop, `3.1rem` tablet, `2.15rem` at 390px mobile so both logos, the CTA, and the language toggle fit cleanly on one row). Removed the duplicate lockup from the hero so the page opens directly with `<h1>Some Paper Still Travels</h1>`.
3. **Touchdown-style dark azure footer + Resource Hub - Done:** Rebuilt `<footer>` with `#1D6C8F` background, white text, `assets/achk-logo-white.png` (`31px` mobile / `33px` desktop), `1px` `white/25%` `24px` divider (hidden on mobile), white `12px` semibold links in order (**Contact** `mailto:enquiries.aviationcollective@gmail.com`, **Official Website**, **Resource Hub**), and `11px` `white/50%` `© 2026 Aviation Collective HK`. No social icons and no Touchdown-specific disclaimers.
4. **Strict EN-only / ZH-only language audit - Done:** Audited every visible string across nav, hero, map, Most stories, Latest stories, form labels, hints, placeholders, errors, thank-you copy, privacy copy, share modal, share cards, admin copy, and footer. No mixed-language sentences; proper campaign names (`Aviation Collective HK`, `ACHK`, `Some Paper Still Travels`, `紙上重逢`) and city selector data (`City 中文名 IATA`) preserved as specified.
5. **Plain Digital Time Capsule intro - Done:** Added the **Digital time capsule / 數碼時間囊** section directly above the form explaining December 2031 (five years, no exact day promised) and repeated the shorter reminder next to Q5. Hidden cleanly if `TIME_CAPSULE_ENABLED` is `false`.
6. **Expanded invitation (forgotten trip, memory alone counts without being instructional) - Done:** Updated hero invitation in both languages to one evocative line ("Find a faded boarding pass, a luggage tag, a ticket stub, or just a trip you had forgotten. Add its story to the map.") and kept the form intro to a single short line with no checklist or lecture.
7. **Boarding pass scan (PDF417 + QR) - Omitted cleanly under the Confidence Gate:** iOS Safari (primary Hong Kong mobile browser) does not support the native `BarcodeDetector` API for PDF417/Aztec airline barcodes, and this offline build environment has no bundled, audited local WASM/JS barcode decoder. Loading an unpinned third-party CDN script over sensitive boarding-pass images containing live PNRs and legal names is not safe enough. The form remains manual-first and works completely without camera permissions.
8. **Name field moved to top of form, filling it = display - Done:** Moved `Your name (optional)` (`#displayName`, max 40 chars) to the very first field before Q1 Year/Month, updated the helper copy to state plainly that filling it displays the name and leaving it blank keeps the story anonymous, and removed the redundant "show my name" checkbox.
9. **Required Privacy-read checkbox above Submit - Done:** Added `#consentPrivacy` above the Submit button with `#258FBC` `*` marker and a direct `#privacy` anchor link to the visible privacy section. Submit stays disabled until ticked, and form submission validates it with a localised error naming the privacy notice.
10. **Large "Where did you go?" city selector - Done:** Upgraded `#citySearchInput` to full width, `56px` min-height desktop (`52px` mobile), `18px` font, `14px 16px` padding, `1px solid #E5E8EB`, `8px` radius, and full placeholder (`Search a city, region, or country` / `搜尋城市、地區或國家`). Dropdown rows are `56px` min-height with `18px` EN city name, `16px` ZH city name, and `14px` IATA code (top 10 results + Other).
11. **Solid realistic world map - Done (Solid Natural Earth 110m SVG):** Replaced the thin outline feel with solid filled land (`#DDE7EE`, stroke `#B9CBD8` `0.5px` non-scaling), `#F8FAFC` ocean, faint 30-degree latitude/longitude graticule (`#E5E8EB`, no labels), and cleaned degenerate 1–2 point SVG artifacts. Country borders were omitted so the map stays clean and label-free; static raster was not needed because the solid Natural Earth SVG aligns pins with zero pixel drift at every zoom level. Pins now have a white inner stroke and subtle drop shadow (`#pinShadow`) so they sit cleanly on the land.
12. **"Stories" instead of "dots" in all visitor-facing copy - Done:** Updated every visitor-facing label, counter, heading, thank-you, error, share modal, email body, and admin confirmation to use **story / stories / 故事** while keeping internal JS IDs, `#dot-[Submission ID]` hash links, and Sheet column names intact.
13. **Dynamic 2031 email field (extra chat update) - Done:** Q6 (`Your email`) and the December 2031 opt-in checkbox stay hidden until the visitor types a message in Q5 (the December 2031 time-capsule field). Clearing Q5 hides them again and clears the opt-in automatically.

### What Did NOT Change
- Character limits (280 / 140 / 200 / 40), honeypot, rate limiting, deduplication, and `apps-script/Code.gs` Sheet schema (`Submissions`, `Admin Audit Log`, `Capsule Health Log`).
- 323-city verified Touchdown database with bilingual behind-the-scenes search synonyms and **Other** option.
- Hidden `/admin` mode with server-side `ADMIN_PASSCODE` verification.
- In-browser Canvas shareable cards (9:16 Story & 4:5 Feed) and Web Share fallback.
- Static-site-only architecture: zero PWA/app files (`manifest.json`, `sw.js`, `OneSignalSDKWorker.js`), zero icons, zero generated media, zero photo uploads.

---

## 2. Repository File List (No App / No PWA Files)

Core 17 portal files:
- `index.html`, `admin/index.html`, `assets/styles.css`, `assets/fonts/Garet-Book.woff2`
- `js/config.js`, `js/i18n.js`, `js/cities.js`, `js/map-svg.js`, `js/card.js`, `js/seed-examples.js`, `js/app.js`, `js/admin.js`
- `apps-script/Code.gs`, `robots.txt`, `vercel.json`, `.gitignore`, `README.md`

13 verified brand PNG assets (supplied, unmodified):
- `assets/achk-logo-coloured-cropped.png`, `assets/achk-logo-coloured.png`, `assets/achk-logo-white.png`, `assets/achk-logo.png`
- `assets/10-anni-aviation-blue.png`, `assets/10-anni-white.png`
- `assets/achk-loop-aviation-blue.png`, `assets/achk-loop-white.png`
- `assets/favicon.png`, `assets/og-thumbnail.png`
- `assets/icons/apple-touch-icon.png`, `assets/icons/icon-192.png`, `assets/icons/icon-512.png`

---

## 3. Setup, Deployment & Operations

### Google Sheet & Apps Script
1. Create a private Google Sheet owned by Edison.
2. Open **Extensions → Apps Script**, paste `apps-script/Code.gs`, save, and run **`setupSheets()`** once.
3. In **Project Settings → Script Properties**, add `ADMIN_PASSCODE` with a strong unique passcode.
4. Click **Deploy → New deployment → Web app** (Execute as: **Me**, Who has access: **Anyone**). Copy the `.../exec` URL into `WEB_APP_URL` in `js/config.js`.
5. After any edit to `Code.gs`, create a **New version** under **Deploy → Manage deployments** and re-test in a real browser.

### GitHub & Vercel (Hobby, Free)
1. Push this repo to GitHub and import into Vercel (Framework Preset: **Other**, output directory `.`).
2. Add 10–30 real invited seed entries in `Submissions` before launch (do not launch an empty map publicly).
3. If Vercel Hobby ever classifies a brand campaign site as commercial, **Cloudflare Pages** (free) is the smallest zero-cost static alternative.

### Moderation, Backups & December 2031 Return
- **Hide / Delete:** Change `Status` in `Submissions` to `hidden` or `deleted`, or visit `<portal-url>/admin` with `ADMIN_PASSCODE`.
- **Launch-day Google Form fallback:** Paste a backup Google Form URL into `FALLBACK_GOOGLE_FORM_URL` in `js/config.js`.
- **Monthly CSV backup:** Export `Submissions` via **File → Download → CSV** on the 1st of every month and store an encrypted copy outside Google.
- **December 2031 batch send:** Export a fresh CSV backup, then run **`sendDueTimeCapsules()`** daily in Apps Script until `Due` reaches `0` (idempotent and quota-aware). Test before launch with **`sendDueTimeCapsulesTest()`**.

---

## 4. True 390px Mobile Verification

Verified via CSS layout math and automated checks at `390px`:
- **Zero horizontal overflow:** `body { overflow-x: hidden }`, single-column layout (`14px` horizontal padding), full-width inputs and buttons.
- **Single-row header at 390px:** `2.15rem` ACHK + `10` lockup (`~179px`) + compact `#258FBC` **Add your story** button + `EN | 繁` toggle fit cleanly inside `366px` with zero wrap or clipping (secondary text links hide below `640px`).
- **Region pills at 390px:** Single horizontal scroll row with right-edge fade mask; `+ / - / Reset` sit cleanly below on the right.
- **Large city selector at 390px:** `52px` input height, `18px` font (prevents iOS Safari auto-zoom on focus), `56px` dropdown rows with EN / ZH / IATA clearly separated.
- **Footer at 390px:** Stacks cleanly left-aligned on `#1D6C8F` with `31px` white ACHK logo, vertical divider hidden, 3 white links, and bottom copyright bar.

---

## 5. Round 3 Editorial, Map & UX Polish (v4)

- **Single-language hero:** English mode displays only `Some Paper Still Travels`; Traditional Chinese mode displays only `紙上重逢`.
- **Optically aligned smaller header lockup:** Sized `achk-logo-coloured-cropped.png` (`32px` desktop / `24px` mobile) and `10-anni-aviation-blue.png` (`52px` desktop / `39px` mobile with horizontal padding compensation) so both visible ink heights align level around the `1px` divider with generous header whitespace.
- **Natural Earth projected SVG map:** Re-projected all Natural Earth 110m land polygons, curved 30-degree graticule, dashed Equator, pins, and continent zoom boxes through Tom Patterson's Natural Earth projection with warm archival land (`#E5E3DB`), sky-mist ocean (`#EBF2F7`), and subtle curved flight arcs from HKG.
- **Warmer archival paper interface:** Shifted page canvas to warm paper `#F6F5F1`, warm stone borders `#E4E2DA`, dashed ticket-stub dividers, and `IATA · YEAR` boarding-pass metadata stamps on story cards.
- **Where-first form flow & real-time email validation:** Moved **Where did you go?** to the top of the form (right after optional Name) with keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`) and a quick clear button. Rewrote the Digital Time Capsule copy to a warmer human tone, kept Q6 email hidden until Q5 has input, and added real-time inline email format validation.
- **Engagement upgrades:** Added a **Read a random story** discovery link, single-row desktop region pills, inline field-level error focus, and a post-submit `9:16 Story` / `4:5 Feed` switcher + direct **Share to Instagram Story** + **Add another story** flow.
