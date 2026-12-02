# Design Direction: Family Health Tracker (`DESIGN.md`)

## 1. Identity & Design Read

Reading this as: **private family medical logbook & doctor-visit companion** for **caregivers monitoring chronic conditions (Diabetes, Hypertension, CKD)**, in a **warm clinical chart** visual language, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

- **Character:** Calm, trustworthy, paper-chart legible, never alarmist or "tech-startup flashy".
- **Identity Motif:** Tabular clinical readout blocks (`DM Mono` rounded monospace numbers paired with compact unit subscripts like `mg/dL` and `mmHg`) inside crisp, flat bordered paper surfaces.

---

## 2. Three Liveliness Dials

| Dial | Level | Application in This App |
| :--- | :--- | :--- |
| **ENERGY** | **1 (Calm)** | Quiet off-white paper canvas in daylight and low-glare charcoal at night; zero hero banners, gradients, or marketing flourishes. |
| **RHYTHM** | **2 (Balanced)** | Varied hierarchy per screen: primary latest-vitals readout takes focal prominence, quick-log controls sit in a compact action strip, and history rows use dense scannable lists rather than identical cards everywhere. |
| **MOTION** | **1 (Tactile Only)** | Instant hover/active states and quick sheet open/close (`150ms` ease-out, disabled under `prefers-reduced-motion: reduce`); zero decorative entrance animations or pulsing dots. |

---

## 3. Color System (Verified via `contrast-check.py`)

Active palette is strictly capped at neutral paper/ink surfaces + **1 deliberate primary accent** (Deep Clinical Teal), reserving green/amber/red exclusively for real clinical status thresholds. Both Light (default for bright rooms/clinics) and Dark (nighttime bedside checks) themes ship with full parity.

### Light Theme (Default)
| Token | Hex | Pairing / Contrast Ratio | One-Line Reason (R-31) |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F6` | Base warm paper surface | Reduces harsh white hospital glare while keeping medical-chart clarity. |
| `--bg-surface` | `#FFFFFF` | Card & input surface (`#D4D4D8` border) | Separates interactive cards and inputs cleanly without heavy drop shadows. |
| `--text-primary` | `#18181B` | `16.83:1` on `#FAF9F6` (PASS AA/AAA) | Maximum legibility for older eyes and fast doctor scanning. |
| `--text-secondary` | `#52525B` | `7.34:1` on `#FAF9F6` (PASS AA/AAA) | Clear timestamps, units, and labels without low-contrast grey washout. |
| `--accent-primary` | `#0F766E` | `#FFFFFF` text at `5.47:1` (PASS AA) | Calm clinical teal distinguishes primary actions from red/amber medical alerts. |

### Dark Theme (Toggleable)
| Token | Hex | Pairing / Contrast Ratio | One-Line Reason (R-31) |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#121316` | Base night surface | Prevents screen glare when logging vitals in a dim bedroom at night. |
| `--bg-surface` | `#181A1F` | Card & input surface (`#2E323B` border) | Distinct elevation plane using crisp border contrast instead of glow. |
| `--text-primary` | `#F4F4F5` | `16.90:1` on `#121316` (PASS AA/AAA) | Crisp night readability for numeric vitals. |
| `--text-secondary` | `#A1A1AA` | `6.79:1` on `#181A1F` (PASS AA) | Legible secondary metadata in dark mode. |
| `--accent-primary` | `#2DD4BF` | `#0B1917` text at `9.68:1` (PASS AA/AAA) | High-contrast dark-mode action fill with dark ink text. |

### Clinical Status Semantics (Always Paired with Text + Shape, Never Color Alone)
- **Terkendali (Normal):** Text `#065F46` on `#ECFDF5` (`7.29:1` PASS) + check/normal label.
- **Waspada (Borderline):** Text `#92400E` on `#FFFBEB` (`6.84:1` PASS) + warning label.
- **Perlu Perhatian (Critical High/Low):** Text `#991B1B` on `#FEF2F2` (`7.60:1` PASS) + alert label.

---

## 4. Typography & Scale (R-06, R-31)

- **UI & Prose Font:** `Instrument Sans` (400, 500, 600, 700 via `next/font/google`).
  - *Reason:* Warm humanist proportions with crisp modern legibility for Bahasa Indonesia labels, avoiding overused default system/AI fonts while staying clear at small mobile sizes and 200% zoom.
- **Clinical Numerals & Units Font:** `DM Mono` (`font-variant-numeric: tabular-nums`, 400, 500 via `next/font/google`).
  - *Reason:* Softened, approachable monospace numerals keep blood pressure (`135/85`), glucose (`118`), and lab decimals (`1.92`) vertically aligned in timelines and doctor comparison tables without feeling like a cold code terminal.
- **Fluid Scale:** Minimum `16px` (`1rem`) on all form inputs to prevent iOS Safari auto-zoom; fluid display readings `clamp(1.5rem, 4vw, 2rem)`.

---

## 5. Multi-Breakpoint Responsive Reflow (`antislop-layoutmobile`)

The layout adapts purposefully across three content-driven states:
1. **Phone (`< 640px`):** Single-column flow, fixed bottom 4-tab navigation (`>= 48px` tap targets), full-width numeric entry fields positioned comfortably above the on-screen keyboard.
2. **Tablet (`640px - 1023px`):** Two-column summary grid for latest vitals, side-by-side Systolic/Diastolic/Pulse inputs, wider chart aspect ratios, with a top bar and bottom navigation.
3. **Desktop (`>= 1024px`, Full-Width Admin Dashboard Shell):**
   - **Full-width viewport (`w-full`, no narrow centered container):** Uses the entire horizontal canvas cleanly.
   - **Designed Left Sidebar (`256px` expanded, collapsible to `68px` icon rail with real `aria-expanded` toggle):** Houses the `"CK"` brand mark, Active Family Profile Switcher, grouped destinations (*Pemantauan*: Beranda, Catat, Riwayat; *Laporan*: Mode Dokter; *Sistem*: Pengaturan), Light/Dark toggle, and Logout. Active items use shape, background contrast, and font weight (never color tint alone).
   - **Sticky Top Workspace Bar (`64px`):** Shows active page title, active family member context, and a direct `+ Catat Cepat` action.
   - **Full-Width Content Grid:** Expands to a 4-column vitals strip (`xl:grid-cols-4`) and asymmetric 12-column analytical rows (`xl:grid-cols-12`) pairing charts, lab comparisons, and today's timeline side-by-side.

---

## 6. Visual Assets, Icons & Radius Decisions (R-04, R-11, R-23, R-31)

- **App Icon / PWA Badge (Pending User Confirmation per R-23):** Proposed solid `#0F766E` rounded-square icon with clean white typographic monogram `"CK"` (*Catatan Kesehatan*), avoiding stock medical clip-art.
- **Family Member Avatars (R-23):** Initial-based letter badges (e.g., `"I"` for Ibu) in calm neutral-teal tints; zero AI-generated human portraits.
- **Iconography (R-04):** Minimal inline functional SVGs used strictly where they speed recognition (navigation tabs, password visibility eye, trend up/down arrows, export/copy action). Text labels always carry primary meaning.
- **Border Radius Hierarchy (R-11):**
  - Cards & containers: `12px` (`rounded-xl`)
  - Inputs & primary buttons: `10px` (`rounded-lg`)
  - Interactive filter/context selector chips: `9999px` (`rounded-full` strictly reserved for selectable filter/context chips so tap-toggle affordance is unmistakable).
- **Shadows (R-12):** Flat `1px` structural borders on page cards; subtle elevation shadow used exclusively on floating bottom navigation and modal/drawer sheets.
