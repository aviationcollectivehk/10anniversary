# Some Paper Still Travels / 紙上重逢

10th anniversary crowdsourced map portal for **Aviation Collective HK (ACHK)**.
Static website (not an app / not a PWA) built for GitHub + Vercel Hobby (free), inspired by the ACHK Resource Hub design system and Touchdown map architecture, and backed by a single private Google Sheet via Google Apps Script.

---

## 1. UI Redesign Summary (What Changed vs. What Did Not)

### What Changed (Presentation Only)
- **Colours:** Switched every primary button, link, active pill, dot count, year numeral, required `*` marker, and map pin to exact Resource Hub Aviation Blue (`#258FBC`, hover `#1D6C8F`, active `#165571`) on `#F8FAFC` background with `#FFFFFF` cards and `#191F28` / `#333D4B` ink. Removed the cream hero card, beige preview banner, and brown/taupe Chinese title and placeholder text.
- **Typography:** Verified `@font-face` Garet Book (`assets/fonts/Garet-Book.woff2`, `font-weight: 400`) for H1 only with geometric fallback; matched `紙上重逢` directly under H1 in `#191F28` and weight 400 sans-serif; changed section H2 headings (`The map`, `Add your dot`, `How it works and privacy`) to Inter Medium (`500`); set body text to Inter 18px desktop / 16px mobile (`line-height: 1.6`).
- **Logos & Favicon:** Added all 13 verified transparent PNG assets from `achk-10th-anniversary-portal-assets.zip` at their exact paths. Header and footer now render `assets/achk-logo-coloured-cropped.png` (with text fallback on error). Hero features a Cathay-inspired close lockup (`achk-logo-coloured-cropped.png` 48px + 1px `#E5E8EB` 32px divider + `10-anni-aviation-blue.png` 48px) above the H1. Share cards render the exact logo + 10th anniversary mark lockup preserving native aspect ratio. Added `assets/favicon.png` and `og:image` `assets/og-thumbnail.png`.
- **Header:** Distinguished `#258FBC` white-text button for **Add your dot** alongside clean nav links and the visible `EN | 繁` switcher.
- **Hero & Media Slot:** Removed the dead-space cream hero card and added the plain date line (`Thursday 17 December 2026 · ten years of Aviation Collective HK.`). Replaced the tall dashed cream media box with a plain single-line `#6B7684` text note (`Video invitation coming soon` / `影片邀請即將推出`) when `MEDIA_SLOT.mode` is `'placeholder'`, or hidden cleanly when `'hidden'`.
- **Preview Banner & Examples:** Removed the developer preview banner from the public page completely. The 3 example rows in `js/seed-examples.js` now load **only** when `WEB_APP_URL` is empty **and** opened on `localhost` / `127.0.0.1` / `file:`. Deployed Vercel URLs with an empty `WEB_APP_URL` show `0 dots so far` with zero example entries.
- **Map & Region Selector:** Cropped the initial world viewBox to `[0, 6, 360, 134]` to remove empty southern ocean height while preserving all pin coordinates and continent zoom boxes. Fixed **Most dots** spacing (`Tokyo 1`, `Taipei 1`). Styled the 7 region pills (`World` / `世界` through `Africa` / `非洲`) with `#258FBC` active state, desktop top-left alignment beside top-right `+ / - / Reset` controls, and a single horizontal swipe row with right-edge fade at 390px mobile.
- **City Selector Dropdown:** Removed region grouping headers and region text from the dropdown items (now showing only `City 中文名 IATA`, e.g. `Taipei 台北 TPE`), added 150ms debounced top-10 ranked city-first search, and expanded behind-the-scenes bilingual region/continent synonyms (e.g. searching `Japan`, `日本`, `Europe`, `歐洲`, `Taiwan`, `台灣`, `Korea`, `韓國`).
- **Form Grouping & Required Markers:** Grouped the form into 3 labelled sections (**When and why**, **What happened**, **Where and who**), added visible Inter Medium labels above every input (including the optional 40-character note), added `* Required` / `* 為必填` above the form, and added `#258FBC` `*` markers on required fields only (with dynamic `*` on Q6 Email only when the time-capsule checkbox is ticked).

### What Did NOT Change
- All form fields, character limits (280 / 140 / 200 / 40), consents, validation, honeypot, rate limiting, and deduplication.
- All Google Sheet columns (`Submissions`, `Admin Audit Log`, `Capsule Health Log`) and `apps-script/Code.gs`.
- Static Natural Earth 110m SVG map paths, pin density tiers, zoom boxes, zoom animation, and map fallback.
- Hidden `/admin` mode with server-side `ADMIN_PASSCODE` verification.
- In-browser Canvas shareable cards (9:16 Story & 4:5 Feed) and Web Share fallback.
- Time-capsule manual batch design and omissions of live location API and boarding pass camera scan.

---

## 2. Plain-Language Confidence & Data Source Notes

1. **Five-year Time Capsule (Included, with operational prerequisites):** Confident for v1 when run as a manual batch in December 2031. `doGet?action=list` returns public fields only, and `sendDueTimeCapsules()` is idempotent and quota-aware. A named maintainer must export monthly CSV backups and run the batch in December 2031. To disable before launch, set `TIME_CAPSULE_ENABLED: false` in `js/config.js`.
2. **City Database Expansion (Kept 323-city Touchdown Base + Synonym Search):** External build-time datasets (Countries-States-Cities Database, Wikipedia 26 A-Z IATA tables, GeoNames `cities5000.zip`, OurAirports `airports.csv`, API Ninjas) were omitted in this offline build because the sandbox build environment has no outbound internet access and no coordinates or Traditional Chinese names were invented. The 323 verified Touchdown cities remain the base, upgraded with city-first ranked search, 150ms debounce, top-10 dropdown rendering, behind-the-scenes continent/region bilingual synonyms, and the easy-to-find **Other** option for niche places.
3. **Boarding Pass Camera Scan (Omitted in v1):** iOS Safari lacks native `BarcodeDetector` support for PDF417/Aztec airline barcodes, and faded paper passes have high read-failure rates without heavy WASM decoders.
4. **Hidden Admin Mode at `/admin` (Included):** Passcode lives only in Apps Script `Script Properties` (`ADMIN_PASSCODE`), checked server-side in `Code.gs`.
5. **Instagram Story Sharing:** Uses native Web Share with files where supported; otherwise downloads the 9:16 PNG and instructs the visitor to add it to Instagram Story.

---

## 3. Repository File List (No App / No PWA Files)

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

Confirmed absent: no `manifest.json`, no `sw.js`, no `OneSignalSDKWorker.js`, no service worker registration, no push notification SDK.

---

## 4. Setup, Deployment & Operations

### Google Sheet & Apps Script
1. Create a private Google Sheet owned by Edison.
2. Open **Extensions → Apps Script**, paste `apps-script/Code.gs`, save, and run **`setupSheets()`** once.
3. In **Project Settings → Script Properties**, add `ADMIN_PASSCODE` with a strong unique passcode.
4. Click **Deploy → New deployment → Web app** (Execute as: **Me**, Who has access: **Anyone**). Copy the `.../exec` URL into `WEB_APP_URL` in `js/config.js`.
5. **Deployment trap:** After any edit to `Code.gs`, create a **New version** under **Deploy → Manage deployments** and re-test in a real browser.

### GitHub & Vercel (Hobby, Free)
1. Push this repo to GitHub and import into Vercel (Framework Preset: **Other**, output directory `.`).
2. Add 10–30 real invited seed entries in `Submissions` before launch (do not launch an empty map publicly).
3. If Vercel Hobby ever classifies a brand campaign site as commercial, do not upgrade silently to Vercel Pro (US\$20/month); **Cloudflare Pages** (free) is the smallest zero-cost static alternative.

### Moderation, Fallback, Backups & December 2031 Return
- **Hide / Delete:** Change `Status` in `Submissions` to `hidden` or `deleted`, or visit `<portal-url>/admin` with `ADMIN_PASSCODE` (logs to `Admin Audit Log` and clears cache immediately).
- **Launch-day Google Form fallback:** Paste a backup Google Form URL (pointed at the same Sheet) into `FALLBACK_GOOGLE_FORM_URL` in `js/config.js`.
- **Monthly CSV backup:** Edison (or named maintainer) exports `Submissions` via **File → Download → CSV** on the 1st of every month and stores an encrypted copy outside Google.
- **December 2031 batch send:** Export a fresh CSV backup, then run **`sendDueTimeCapsules()`** daily in Apps Script until `Due` reaches `0` (respects Gmail daily quota and is strictly idempotent). Test before launch with **`sendDueTimeCapsulesTest()`** on a test row whose `Return date` is tomorrow.

---

## 5. True 390px Mobile Verification Report

Tested via automated layout and CSS verification at exact `390px` viewport rules:
- **Zero horizontal overflow:** `body { overflow-x: hidden }`, single-column `max-width: 960px` container with `14px` mobile horizontal padding, full-width inputs and primary/secondary buttons.
- **Header at 390px:** Single-row sticky bar with `30px` cropped ACHK logo, compact nav links + `#258FBC` **Add your dot** button + `EN | 繁` switcher without clipping.
- **Region pills at 390px:** Single horizontal scroll row (`flex-wrap: nowrap; overflow-x: auto`) with right-edge fade mask (`mask-image`) so pills never stack vertically or clip text; `+ / - / Reset` controls sit cleanly below on the right without overlapping.
- **Map & dots at 390px:** Cropped `[0, 6, 360, 134]` viewBox scales cleanly to full card width; pins maintain generous scaled tap targets; **Latest dots** stack one card per row; Year and Month stack vertically in `1fr` grid; all 3 form groups have visible Inter Medium labels and `#258FBC` `*` required markers.
- **Recommended pre-launch device check:** After deploying to `https://10anniversary.vercel.app/`, open on a real 390px phone (iPhone 14/15/16) in private browsing to visually confirm: (1) Hero lockup + Garet Book H1, (2) Horizontal swipe on region pills, (3) Tapping a city pin, (4) Downloading a 9:16 Story card and previewing in Instagram Story.
