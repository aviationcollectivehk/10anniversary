# Some Paper Still Travels / 紙上重逢

10th anniversary crowdsourced map portal for **Aviation Collective HK (ACHK)**.
Static website (not an app / not a PWA) built for GitHub + Vercel Hobby (free) and backed by a single private Google Sheet via Google Apps Script.

---

## 1. Plain-Language Confidence Assessment

Before launch, here is the honest assessment of each gated feature in v1:

1. **Five-year Time Capsule (INCLUDED, with operational prerequisites):**
   - **Confidence: Confident for v1 when run as a manual batch in December 2031.**
   - **Why:** `doGet?action=list` strictly returns public fields only (never `Email`, never `Message to future self`, never `Month of travel`). `sendDueTimeCapsules()` is idempotent (checks both `Status === 'approved'` and empty `Sent at`, marks `Status = 'sent'` + timestamp immediately after sending) and stops safely below Gmail's daily recipient quota.
   - **Important operational limit:** Unattended 5-year Apps Script triggers can expire or silently pause. Do NOT rely on a trigger alone. A named maintainer must export monthly CSV backups and run `sendDueTimeCapsules()` in daily batches in December 2031. If no maintainer is committed, set `TIME_CAPSULE_ENABLED: false` in `js/config.js` before launch to hide Q5, Q6, and the capsule consent cleanly.
2. **Live Location API (OMITTED in v1):**
   - **Confidence: Not confident enough for a free, zero-key, zero-leak v1.**
   - **Why:** Free endpoints like OpenStreetMap Nominatim prohibit heavy autocomplete under their usage policy, rate-limit strictly, expose visitor search terms to a third party, and can fail during launch spikes. Instead, v1 ships with a **323-city built-in searchable table** (EN + Traditional Chinese + IATA codes, grouped by region) extracted from Touchdown, plus an easy-to-find **Other** option for niche places.
3. **Optional Boarding Pass Camera Scan (OMITTED in v1):**
   - **Confidence: Not confident enough to ship reliably across Hong Kong mobile browsers.**
   - **Why:** iOS Safari does not support the native `BarcodeDetector` API needed for airline PDF417/Aztec boarding pass barcodes, and pure-JS/WASM decoders struggle on faded, creased 5-to-10-year-old paper passes while adding heavy bundle weight. Manual entry is fast, reliable, and guarantees zero barcode or PNR exposure.
4. **Hidden Admin Mode at `/admin` (INCLUDED):**
   - **Confidence: Confident.**
   - **Why:** The passcode is stored only in Apps Script `Script Properties` (`ADMIN_PASSCODE`), never in this repository or client-side JS. Verification happens server-side in `Code.gs` using constant-time comparison, private emails/capsule messages are never returned to `/admin`, and every Hide/Delete writes an audit entry to `Admin Audit Log`.
5. **Instagram Story Sharing (HONEST LIMIT):**
   - A website cannot post directly to Instagram Stories via API without Meta app review/login. On browsers that support `navigator.share` with image files (most modern mobile browsers), tapping **Share to Instagram Story** opens the native share sheet with the 1080 × 1920 PNG. On desktop or unsupported browsers, it automatically downloads the 9:16 PNG and displays: *"Saved. Open Instagram, add to Story, and pick this image."*

---

## 2. Repository File List (No App / No PWA Files)

- `index.html` — Single-page portal (Header, Hero, Media Slot, Map + List, Form + Post-Submit Card, Privacy, Footer, Share Modal)
- `admin/index.html` — Hidden moderation page (not linked anywhere public, `noindex`)
- `assets/styles.css` — ACHK Resource Hub design tokens + cream/sepia accents
- `assets/fonts/Garet-Book.woff2` — Garet Book font (H1 only)
- `js/config.js` — Configuration (Web App URL, Google Form fallback, Media Slot, optional Card Logo, Time Capsule flag)
- `js/i18n.js` — Complete British English + Hong Kong Traditional Chinese copy
- `js/cities.js` — 323-city searchable database grouped by region
- `js/map-svg.js` — Static Natural Earth 110m SVG world map, zoom controls, density-tiered pins, fallback
- `js/card.js` — In-browser Canvas shareable card generator (9:16 Story & 4:5 Feed)
- `js/seed-examples.js` — 3 clearly marked EXAMPLE rows (fake names, no real emails) for local testing only
- `js/app.js` — Main portal logic
- `js/admin.js` — Hidden admin logic
- `apps-script/Code.gs` — Google Apps Script backend
- `robots.txt` — Excludes `/admin`
- `vercel.json` — Clean URLs and security headers
- `.gitignore` — Standard ignores
- `README.md` — This file

Confirmed absent: no `manifest.json`, no `sw.js`, no `OneSignalSDKWorker.js`, no service worker registration, no push notification SDK.

---

## 3. External Services & Keys

- **API keys required in this repo:** **None.**
- **External services used:**
  1. **Google Sheets + Google Apps Script** (free with Edison's Google account). You paste only the public Web App URL (`https://script.google.com/macros/s/.../exec`) into `js/config.js`.
  2. **Google Fonts** (`Inter`) loaded via `<link>` in `index.html`.
  3. **GitHub + Vercel Hobby** (free tier) for static hosting.
- **Note on Vercel Hobby terms:** Vercel Hobby is for personal, non-commercial projects. ACHK currently has $0 revenue, so Hobby is appropriate for v1. If Vercel ever classifies a brand campaign site as commercial, do not upgrade silently to Vercel Pro (US$20/month) — the smallest free alternative is **Cloudflare Pages** (free, unlimited bandwidth, allows commercial static sites) or **GitHub Pages** (free).

---

## 4. Setup: Google Sheet & Apps Script

1. Create a new **Google Sheet** owned by Edison (keep sharing set to **Restricted / Private**).
2. Open **Extensions → Apps Script**.
3. Delete any starter code and paste the entire contents of `apps-script/Code.gs`. Save.
4. In the Apps Script editor toolbar, select **`setupSheets`** and click **Run** (approve permissions when prompted). This creates three tabs with exact headers:
   - `Submissions` (19 required columns + `Sent at`)
   - `Admin Audit Log` (`Date | Submission ID | Action | By`)
   - `Capsule Health Log` (`Date checked | Due | Sent | Failed`)
5. **Set your admin passcode (server-side only):**
   - In Apps Script, go to **Project Settings (gear icon) → Script Properties → Add script property**.
   - Property: `ADMIN_PASSCODE`
   - Value: a strong, unique passcode (at least 12 characters, not used anywhere else). Save.
6. **Deploy as Web App:**
   - Click **Deploy → New deployment → Select type: Web app**.
   - Execute as: **Me**.
   - Who has access: **Anyone** (even anonymous).
   - Click **Deploy** and copy the Web App URL (`https://script.google.com/macros/s/.../exec`).
7. Paste that URL into `js/config.js` as `WEB_APP_URL`.
8. **Deployment trap:** Clicking Save in Apps Script does **not** update the live Web App. After every code change to `Code.gs`, go to **Deploy → Manage deployments → Edit → Version: New version → Deploy**, and test in a real browser.

---

## 5. Deploy to GitHub & Vercel (Hobby, Free)

1. Push this repository to a GitHub repo owned by Edison.
2. Log in to [Vercel](https://vercel.com), click **Add New → Project**, and import the GitHub repo.
3. Framework Preset: **Other** (plain static HTML/CSS/JS, no build command, output directory `.`).
4. Click **Deploy**. Confirm your Vercel subdomain (e.g. `achk-some-paper-still-travels.vercel.app`).
5. Add your 10–30 real invited seed entries directly in the `Submissions` tab before soft launch (do not launch an empty map publicly).

---

## 6. Operations: Media Slot, Moderation, Fallback & Backups

### Multimedia Placeholder Slot
In `js/config.js`, edit `MEDIA_SLOT.mode`:
- `'placeholder'` — displays *"Video invitation coming soon" / "影片邀請即將推出"*.
- `'video'` — set `src: 'assets/invitation.mp4'` (9:16 vertical, max 15s, no autoplay).
- `'image'` — set `src: 'assets/invitation.jpg'` plus `creditEn` / `creditZh`.
- `'hidden'` — removes the slot cleanly with no empty box if no media is ready on launch day.

### Hiding or Deleting Entries
- **Option A (Google Sheet):** Open `Submissions`, find the row, and change column `Status` (`R`) from `approved` to `hidden` or `deleted`. The dot disappears from the map and list within 5 minutes (or immediately if you moderate via `/admin`).
- **Option B (Hidden Admin View):** Visit `https://<your-vercel-url>/admin`, enter `ADMIN_PASSCODE`, and click **Hide** or **Delete**. The row remains in the Sheet for audit, is logged in `Admin Audit Log`, and disappears from public view immediately.

### Adding Coordinates for "Other" Destinations
When a visitor submits a niche place via **Other**, it appears immediately in the **Latest dots** list below the map with no pin. To plot its pin on the map, enter its city-level `Destination lat` (column J) and `Destination lon` (column K) in `Submissions`.

### Launch-Day Google Form Fallback
Before launch, create a Google Form with the same questions pointed at the same Google Sheet. If the portal form fails during a launch spike, paste that Google Form URL into `FALLBACK_GOOGLE_FORM_URL` in `js/config.js` and push to GitHub. The "Add your dot" button will immediately route to the Google Form while the map stays live.

### Monthly CSV Backup (Required for Time Capsule)
- **Maintainer:** Edison (or named ACHK maintainer).
- **Schedule:** On the 1st of every month during the campaign, then quarterly until December 2031.
- **Steps:** Open the Google Sheet → **File → Download → Comma Separated Values (.csv)** for `Submissions` → store an encrypted copy outside Google (e.g. local encrypted drive / password-protected archive). If the Google Sheet is lost, the 2031 time capsule cannot be returned.

---

## 7. December 2031 Time Capsule Return Procedure

- **Maintainer:** Edison (named maintainer; update here if handed over).
- **Timing:** December 2031 (do not promise a specific date).
- **Quota limits:** Consumer Gmail allows **100 recipients/day**; Google Workspace allows **1,500 recipients/day**.
- **Steps:**
  1. Export a fresh CSV backup of `Submissions`.
  2. Open **Extensions → Apps Script**.
  3. Select **`sendDueTimeCapsules`** and click **Run**.
  4. The script sends up to `(remaining daily quota - 10)` emails per run, marks each sent row `Status = sent` with a `Sent at` timestamp, and logs totals to `Capsule Health Log`.
  5. Repeat daily until `Due` reaches `0`. Because the function checks `Status === 'approved'` and empty `Sent at`, running it multiple times will never double-send.
  6. **How to test before launch (Acceptance Test 6):** Add a test row with your own email, `Consent to email in 5 years = TRUE`, `Message to future self = Test`, `Status = approved`, and `Return date` = tomorrow's date (`YYYY-MM-DD`). Run **`sendDueTimeCapsulesTest`** once (confirms email arrives and row becomes `sent`), then run it a second time (confirms no duplicate email is sent).

---

## 8. Pre-Launch Acceptance Test Checklist

1. Private browser, no login: visitor understands the portal in under 10 seconds.
2. Live submit with all fields: row appears in `Submissions` with `Status = approved`; map shows year, reason, destination, story, and feeling only (no email, no month, no capsule message).
3. Change `Status` to `hidden` in Sheet (or `/admin`): dot disappears from map and list within 5 minutes.
4. Submit without ticking "Show my display name": map, list, and shareable card show no name.
5. Submit with **Other** destination: appears in list immediately with no pin plotted, and form shows plain-language explanation.
6. Run `sendDueTimeCapsulesTest()` on a test row with `Return date = tomorrow`: sends once, marks `sent`, does not resend on second run.
7. Mobile 390px check: landing page < 2 MB, no autoplay video, no horizontal scroll, SVG scales cleanly, pins tappable.
8. Mobile Share check: tap **Share** on a dot, download 9:16 image, test in Instagram Story frame (no cropped text, no email, no barcode).
9. Repo check: zero PWA/app files (`manifest.json`, `sw.js`, `OneSignalSDKWorker.js`).
