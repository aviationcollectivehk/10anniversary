# Design System: Some Paper Still Travels (Aviation Collective HK)

## 1. Visual Theme & Atmosphere
Quiet, architectural travel-lifestyle editorial built directly on the **Aviation Collective HK Resource Hub** design shell (`shared.css`) and **2026 Touchdown** typography (`Garet`). The tone is observational and restrained rather than nostalgic or gamified: clean daylight canvas (`#F8FAFC`), crisp white archival cards (`#FFFFFF`), hairline borders (`#E5E8EB`), and disciplined Aviation Blue (`#258FBC`) reserved for brand signals, map pins, and primary actions.

## 2. Color Palette & Roles
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--brand-aviation` | `#258FBC` | Primary brand accent, links, map pins, active indicators |
| `--brand-azure` | `#1D6C8F` | Hover state, deep route accents, Touchdown footer surface |
| `--brand-azure-hover` | `#165571` | Pressed primary state |
| `--brand-sky` | `#89C3E1` | Secondary soft aviation highlight |
| `--brand-sand` | `#7D735A` | Quiet archival eyebrow & stamp ink (accent only, never page background) |
| `--brand-dark` | `#191F28` | Primary ink, high-contrast headlines, focused editorial CTAs |
| `--ui-title` | `#191F28` | Headings & primary display text |
| `--ui-body` | `#333D4B` | Narrative body text & story entries |
| `--ui-caption` | `#6B7684` | Metadata, helper text, inactive tabs |
| `--ui-subtle` | `#8B95A1` | Placeholders & muted counters |
| `--ui-line` | `#E5E8EB` | Structural hairline dividers & card borders |
| `--ui-bg` | `#F8FAFC` | Page canvas (Resource Hub shell) |
| `--ui-card` | `#FFFFFF` | Primary editorial surfaces & archival specimen slip |

## 3. Typography Rules
- **Display (`--font-display`)**: Self-hosted `Garet` (`assets/fonts/Garet-Book.woff2` 400 + `assets/fonts/Garet-Bold.woff2` 700), strictly for H1 campaign title, hero destination specimen, and tracked uppercase editorial eyebrows (`letter-spacing: 0.12em`).
- **UI & Body (`--font-sans`)**: `Inter` (400, 500, 600) with `PingFang HK` / `Noto Sans TC` for Hong Kong Traditional Chinese. Body tracking `-0.02em`; heading tracking `-0.025em`; comfortable `1.6` line-height.
- **Data & Codes**: Tabular system monospace (`SFMono-Regular`, `Consolas`) for IATA codes, years, distances, and archival timestamps.

## 4. Component Grammar & Layout Shell
- **Header**: Single-row sticky translucent white bar (`rgba(255, 255, 255, 0.95)` with `12px` backdrop blur, `1px solid rgba(229, 232, 235, 0.85)` bottom border) matching the Resource Hub shell. Optically aligned ACHK + 10 lockup on the left; primary nav + single-language `EN | TC` toggle on the right.
- **Hero Archival Slip**: Dead-square, flat white card (`#FFFFFF`, `1px solid #E5E8EB`, `border-radius: 6px`, subtle `0 1px 2px rgba(25,31,40,0.03)`). Zero CSS tilt, zero boxes-inside-boxes, zero fake semicircular ticket cutouts, zero glowing pill badges.
- **Navigation & Filters**: Hairline underline tabs for `Map / Archive` and continent selection instead of floating rounded pill clusters.
- **Map Surface**: Leaflet powered by Esri World Light Gray Base (no API key, no map labels) styled to sit quietly inside `#F8FAFC` with automatic vector fallback.
- **Footer**: Deep Touchdown Azure (`#185470` / `#1D6C8F`) footer with white ACHK master wordmark and Resource Hub links.
- **Motion**: Tactile Resource Hub pressable feedback (`transform: scale(0.985)` on `:active`), zero bouncy or decorative animations.

## 5. Anti-Patterns (Strictly Forbidden)
- No tilted hero cards (`transform: rotate(...)`) or faux-3D drop shadows.
- No nested white rounded boxes inside tinted cards.
- No SaaS badge soup or gamified progress counters.
- No warm cream/beige page backgrounds that break continuity with the Resource Hub shell.
- No mixed-language strings in English mode.
