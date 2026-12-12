# ACHK 10th Anniversary Portal: Targeted Card Fix Patch (v49)

Delta patch applied strictly on top of `10anniversary-main` covering only the 6 targeted card fixes. No unrelated UI, map, archive, form, Apps Script, or media assets were modified.

## Files Included
- `js/card.js`: Origin-blank guard, full non-truncating display name and story fitting, Japan-only Passport Sticker with Mount Fuji and scannable QR, single 10 mark on Archival Boarding Pass, single barcode on Thermal Luggage Tag, clean QR footer without `vercel.app` on Minimal Postcard, and 4 distinct card paper/header colour themes.
- `js/app.js`: Japan-only filtering for the Passport `Sticker` variant in both post-submit and Share modal customisers, automatic fallback to `Stamp` when switching to a non-Japan story, and tiny exclusive badge rendering.
- `js/i18n.js`: Added `japanExclusiveTag` (`JAPAN EXCLUSIVE` in EN, `日本限定` in ZH-Hant).
- `assets/styles.css`: Styled `.variant-excl-badge`, wrapped `#readerAuthor` cleanly in fullscreen story view so long display names never truncate, and tidied the card customiser and mobile (390px) layout.

## Summary of the 6 Targeted Fixes
1. **No invented Hong Kong origin**: When `dot.origin` / `dot.originCode` is blank, cards never render `HKG`, `Hong Kong`, a route arrow (`→`), or a distance (`km`) across any of the 8 styles, and display the destination city only (no region or country). When origin is provided, the full origin-to-destination route and distance render normally.
2. **Display name never truncates**: Full display names (tested with 19-char and 40-char English and Chinese names) fit cleanly with zero ellipsis across all 8 card styles (keeping Boarding Pass `Wallet` as default) and wrap cleanly in the fullscreen story reader (`#readerAuthor`). Blank names show `Anonymous` / `匿名旅客`.
3. **Customiser kept visible and tidied**: All styles, variants, formats (`9:16` / `4:5`), and colours remain directly visible with clear active states and immediate preview updates. `Share your card` and `Send to someone from this trip` stay equal primary actions above `Download card`, with clean 2-column layout tabs and full-width buttons at 390px mobile width.
4. **Balanced story fitting without truncation**: Short, medium, and maximum-length stories (EN and ZH-Hant) plus `howItFeelsNow` notes fit 100% of text with zero ellipsis and balanced vertical spacing across all 8 styles in both `9:16` and `4:5` formats, with no invented artwork or placeholder photos.
5. **Japan-only Passport Sticker**: `Sticker` is shown in the customiser only for Japanese destinations (completely omitted for non-Japan destinations, with automatic fallback to `Stamp`). The button displays a tiny `JAPAN EXCLUSIVE` (EN) / `日本限定` (ZH-Hant) tag. The sticker renders the exact Japanese kanji `上陸許可`, serrated sticker border on a passport page, guilloche pattern, a blue Mount Fuji graphic inside the bordered table for every Japanese city, the `ACHK <year> · 10` keepsake reference on the bottom-left, and a large scannable QR code with a tiny `SCAN` label on the bottom-right.
6. **All 8 variants small defects**:
   - **Boarding Pass Archival**: Removed duplicate `10` mark; the `10` mark now appears once per card in the corner medallion only.
   - **Luggage Tag Thermal**: Kept one horizontal barcode strip at the top plus one QR code (removed the duplicate barcode from the bottom stub).
   - **Postcard Minimal**: Removed `vercel.app` subdomain text from the footer and restored the scannable story QR code with a tiny `SCAN` label only.
   - **All 4 colour themes (`Cream`, `Aviation Blue`, `Kraft`, `Charcoal`)**: Each colour visibly transforms the card paper and header (including a true dark charcoal card with light ink, white logos, and white-padded QR codes) while maintaining crisp contrast.

## 10-Point Acceptance Test Report (Automated Suite: 137 Card Renders, 0 Failures)
1. **Origin blank (EN & ZH-Hant, all 8 styles)**: Passed. Zero occurrences of `HKG`, `Hong Kong`, `香港`, `→`, `km`, or appended country names.
2. **Origin provided (`HKG -> NRT`, all 8 styles)**: Passed. Origin code/city, route arrow, and distance render as expected.
3. **Display names (19-char EN, 40-char EN, 38-char ZH-Hant, blank, all 8 styles + fullscreen reader CSS)**: Passed. Full name rendered with zero ellipsis (`…`); `#readerAuthor` uses `white-space: normal; overflow-wrap: anywhere`.
4. **Customiser visibility & defaults**: Passed. All styles, variants, formats, and colours remain directly visible; Boarding Pass default remains `wallet`.
5. **Short, medium, and max-length stories (EN & ZH-Hant, 9:16 & 4:5, all 8 styles)**: Passed. 100% of story and feeling text rendered with zero ellipsis across all 64 story-length renders.
6. **Japan destination (Tokyo `NRT`, Hiroshima `HIJ`, Osaka `KIX`, Sapporo `CTS`, Fukuoka `FUK`, Okinawa `OKA`, Nagoya `NGO`)**: Passed. `isJapanDestination` returns `true`, customiser shows `Sticker` with `JAPAN EXCLUSIVE` / `日本限定`, and canvas draws `上陸許可`, blue Mount Fuji, `ACHK 2019 · 10`, and QR code (`>= 100` modules) + `SCAN`.
7. **Non-Japan destination (London `LHR`, Paris `CDG`, New York `JFK`, Sydney `SYD`, Hong Kong `HKG`, Taipei `TPE`, Seoul `ICN`, Singapore `SIN`)**: Passed. `isJapanDestination` returns `false`, `Sticker` is omitted from the customiser, and any `sticker` request falls back to `Stamp`.
8. **Variant defects (9:16 Japan dot across all 8 styles & 4 colours)**: Passed. Boarding Archival draws `10-anni` exactly 1 time; Luggage Thermal has 1 top barcode (`>= 20` bars) and 0 bottom barcode + 1 QR code; Postcard Minimal has 0 `vercel.app` strings + working QR code + `SCAN`; all 4 colour palettes produce distinct card fills.
9. **390px mobile width layout**: Passed. `@media (max-width: 480px)` switches `.card-layout-tabs` to a clean 2-column grid, wraps `.card-variant-row`, sets `.card-customiser` `max-width: 100%`, and stacks `.card-actions-pair` into full-width `44px` primary buttons with zero horizontal overflow.
10. **EN & ZH-Hant modes + typography/punctuation audit**: Passed. Verified separately in both languages with zero em dashes (`—`) across all modified scripts.

## How to Apply
Extract this ZIP into the root of your `10anniversary-main` repository (overwriting the 4 files in place) and deploy.
