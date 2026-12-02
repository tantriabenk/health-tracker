# Technical Documentation: Family Health Tracker

## 1. System Overview

A lightweight, private, mobile-first Next.js web application initially tailored to record and visualize health metrics for **Ibu** (**Diabetes Mellitus**, **Hypertension**, and **Chronic Kidney Disease / CKD**), while natively supporting **multiple family member profiles** (`patients`) so additional family members can be tracked independently under the same private app.

### Core Design Principles
1. **Thumb-First Mobile UX:** Optimized for 360px–430px phone screens, large tap targets (`>= 48px`), numeric keypads, and minimal typing.
2. **Multi-Family Ready with Zero Daily Friction:** Every log belongs to a `patient_id`. The active profile is remembered via cookie (`ht_active_patient`) and defaults automatically to `"Ibu"`, keeping daily entry at 0 extra taps while allowing 1-tap switching in the top header when other family members are added. Each profile configures which modules (`glucose`, `bp`, `weight`, `kidney`) are displayed.
3. **Source Transparency:** Every health record explicitly distinguishes between **Self-Monitored Home Readings** (`home`) and **Hospital / Doctor / Lab Readings** (`clinic`).
4. **Local-First, Cloud-Ready:** Runs out-of-the-box locally using embedded PostgreSQL (`PGlite`) and switches transparently to **Neon Lakebase Postgres** via environment variables.
5. **Strict Language Separation:**
   - **English:** Source code, file/folder names, database identifiers, TypeScript types, comments, and developer docs.
   - **Bahasa Indonesia:** All user-facing text, labels, statuses, date/time formatting (`id-ID`), and exported summaries.
6. **Anti-Slop Quality Gate (`antislop` Skill):** Strictly enforce the `antislop` agent skill across UI design, Indonesian microcopy, and TypeScript code: functional medical clarity over generic AI gradients, filler copy, or redundant boilerplate comments.
7. **Granular Component Modularity:** Never combine multiple components or lengthy UI sections into one file. Keep `page.tsx` files as thin composition shells and split every card, form, field group, filter bar, modal, and chart into focused single-responsibility files (`<= 150–180 lines` target, `200 lines` hard ceiling).

---

## 2. Architecture & Tech Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, TypeScript) | Server Components for fast mobile loads, Server Actions for type-safe mutations. |
| **Styling** | Tailwind CSS + Lucide Icons | High-contrast accessible UI, zero runtime CSS overhead. |
| **ORM** | Drizzle ORM (`drizzle-orm/pg-core`) | Lightweight, serverless-friendly, identical types across PGlite and Neon Postgres. |
| **Local Database** | `@electric-sql/pglite` | Real Postgres engine persisted in `./.local-db/`, zero Docker or local Postgres setup required. |
| **Cloud Database** | Neon (Lakebase Postgres) via `pg` + `@vercel/functions` | Serverless Postgres with pooled connections (`-pooler`) for Vercel Fluid Compute and direct URLs for migrations. |
| **Validation** | Zod | Shared client/server validation for clinical value bounds. |
| **Authentication** | `jose` (HS256 JWT in `httpOnly` cookie) | Stateless, secure password gate with 60-day mobile persistence. |
| **Charts** | Recharts | Responsive SVG touch charts for mobile trend visualization. |

### Architecture Diagram

```mermaid
flowchart TD
    Phone["Mobile Browser / PWA (iOS & Android)"] -->|"HTTPS + httpOnly Cookie"| Middleware["Next.js Proxy / Auth Guard"]
    Middleware -->|"Unauthenticated"| Login["/login (Password Gate)"]
    Middleware -->|"Authenticated"| App["App Router (RSC + Server Actions)"]
    App --> Drizzle["Drizzle ORM (pg-core)"]
    Drizzle -->|"Local Dev (No DATABASE_URL)"| PGlite["Local PGlite (./.local-db)"]
    Drizzle -->|"Production (DATABASE_URL)"| Neon["Neon Lakebase Postgres (-pooler)"]
```

---

## 3. Proposed Directory Structure (Modular Single-Component Files)

Every component resides in its own dedicated file (`One Component = One File`). Route `page.tsx` files only fetch server data and compose feature components without housing inline sub-components or bulky JSX blocks.

```text
health-tracker/
├── docs/
│   ├── PLAN.md                        # Phased implementation roadmap
│   └── DOCS.md                        # Architecture, schema, standards & UI/UX spec
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/page.tsx         # Thin login route wrapper
│   │   ├── (protected)/
│   │   │   ├── layout.tsx             # Protected mobile shell + BottomNav
│   │   │   ├── page.tsx               # Beranda (composes dashboard components)
│   │   │   ├── log/[type]/page.tsx    # Catat (composes category switcher + specific form)
│   │   │   ├── history/page.tsx       # Riwayat (composes filter bar + feed list)
│   │   │   ├── reports/page.tsx       # Mode Dokter (composes period picker + charts)
│   │   │   └── settings/page.tsx      # Pengaturan (composes profile, export & logout cards)
│   │   ├── api/
│   │   │   └── export/csv/route.ts    # CSV backup download endpoint
│   │   ├── manifest.ts                # PWA manifest configuration
│   │   └── layout.tsx                 # Root HTML layout (lang="id")
│   ├── actions/
│   │   ├── auth-actions.ts            # Login & logout server actions
│   │   ├── patient-actions.ts         # Switch active profile, create/update/archive family members
│   │   ├── glucose-actions.ts         # Create/update/delete blood glucose logs
│   │   ├── bp-actions.ts              # Create/update/delete blood pressure logs
│   │   ├── weight-actions.ts          # Create/update/delete body weight logs
│   │   └── kidney-lab-actions.ts      # Create/update/delete kidney lab logs
│   ├── components/
│   │   ├── auth/
│   │   │   └── LoginForm.tsx          # Password input + visibility toggle + submit state
│   │   ├── layout/
│   │   │   ├── AppShell.tsx           # Responsive full-width desktop dashboard + mobile shell
│   │   │   ├── SidebarNav.tsx         # Collapsible desktop left sidebar with grouped links
│   │   │   ├── DesktopTopBar.tsx      # Full-width desktop top bar with quick action
│   │   │   ├── MobileHeader.tsx       # Compact mobile header with ProfileSwitcher
│   │   │   ├── ProfileSwitcher.tsx    # 1-tap family member selector pill/sheet
│   │   │   ├── ThemeToggle.tsx        # Light/Dark mode switch with persistence
│   │   │   └── BottomNav.tsx          # Thumb-zone 4-tab mobile bottom navigation
│   │   ├── settings/
│   │   │   ├── FamilyMemberList.tsx   # Manage family profiles & default indicator
│   │   │   ├── FamilyMemberForm.tsx   # Add/edit member, modules & custom target ranges
│   │   │   └── DataBackupCard.tsx     # CSV export & logout controls
│   │   ├── dashboard/
│   │   │   ├── GlucoseSummaryCard.tsx # Latest blood sugar + status badge
│   │   │   ├── BpSummaryCard.tsx      # Latest systolic/diastolic/pulse card
│   │   │   ├── WeightSummaryCard.tsx  # Latest weight + fluid retention delta
│   │   │   ├── KidneyLabSnapshot.tsx  # Latest Creatinine, eGFR, K, Hb + prior delta
│   │   │   ├── QuickLogGrid.tsx       # 4 thumb-friendly "+ Catat" action buttons
│   │   │   └── TodayActivityList.tsx  # Today's recorded entries list
│   │   ├── forms/
│   │   │   ├── LogCategoryTabs.tsx    # Top switcher (Gula, Tensi, Berat, Lab)
│   │   │   ├── SourceToggleField.tsx  # Mandiri (Rumah) vs RS/Dokter + facility input
│   │   │   ├── RecordedAtField.tsx    # Default "Sekarang" + backdate datetime picker
│   │   │   ├── QuickNoteChips.tsx     # One-tap clinical context chips + note textarea
│   │   │   ├── GlucoseForm.tsx        # Blood glucose & context pill form
│   │   │   ├── BpForm.tsx             # Auto-advancing Systolic / Diastolic / Pulse form
│   │   │   ├── WeightForm.tsx         # Weight & edema pill form
│   │   │   ├── KidneyLabForm.tsx      # Primary kidney/Hb/K fields
│   │   │   └── SecondaryLabFields.tsx # Collapsible Na, Cl & Urine Protein inputs
│   │   ├── history/
│   │   │   ├── HistoryFilterBar.tsx   # Category & source filter pills
│   │   │   ├── HistoryItemCard.tsx    # Single timeline entry card
│   │   │   ├── EditLogSheet.tsx       # Bottom drawer for editing an existing record
│   │   │   └── DeleteConfirmDialog.tsx # Safe deletion confirmation modal
│   │   ├── reports/
│   │   │   ├── PeriodSelector.tsx     # 7 / 30 / 90 days / All selector
│   │   │   ├── AveragesSummaryGrid.tsx # Fasting/post-meal & AM/PM BP averages
│   │   │   ├── GlucoseTrendChart.tsx  # Blood sugar line chart with target band
│   │   │   ├── BpTrendChart.tsx       # Systolic & diastolic dual-line chart
│   │   │   ├── WeightTrendChart.tsx   # Body weight progression chart
│   │   │   ├── KidneyLabTable.tsx     # Multi-visit lab comparison table with deltas
│   │   │   └── ShareSummaryButton.tsx # Copy formatted WhatsApp text for doctor/family
│   │   └── ui/
│   │       ├── StatusBadge.tsx        # Normal / Warning / Critical visual badge
│   │       ├── SourceBadge.tsx        # Mandiri vs RS/Dokter tag
│   │       ├── DeltaIndicator.tsx     # Up/Down change indicator vs prior reading
│   │       ├── PillGroup.tsx          # Accessible large-tap segmented pill selector
│   │       └── NumericInput.tsx       # High-contrast tabular numeric input primitive
│   ├── db/
│   │   ├── index.ts                   # Conditional PGlite (local) / pg Pool (Neon) client
│   │   ├── schema.ts                  # Drizzle PostgreSQL table definitions
│   │   ├── seed.ts                    # Realistic sample data generator for local testing
│   │   └── queries/
│   │       ├── patient-queries.ts     # Fetch family profiles & resolve active profile
│   │       ├── dashboard-queries.ts   # Latest vitals & today's feed queries (by patient_id)
│   │       ├── history-queries.ts     # Filtered & paginated timeline queries (by patient_id)
│   │       └── report-queries.ts      # Aggregations, averages & chart series (by patient_id)
│   └── lib/
│       ├── auth.ts                    # JWT sign/verify & constant-time password check
│       ├── active-patient.ts          # Read/write ht_active_patient cookie with default fallback
│       ├── clinical-status.ts         # Threshold evaluation & delta calculation logic
│       ├── formatters.ts              # Indonesian date/time & tabular number formatters
│       ├── whatsapp-summary.ts        # Plain-text Indonesian summary builder
│       └── validations/
│           ├── patient-schema.ts      # Zod validation for family member profiles
│           ├── glucose-schema.ts      # Zod validation for glucose logs
│           ├── bp-schema.ts           # Zod validation for blood pressure logs
│           ├── weight-schema.ts       # Zod validation for weight logs
│           └── kidney-lab-schema.ts   # Zod validation for kidney/electrolyte/Hb logs
├── .env.example
├── drizzle.config.ts
└── package.json
```

---

## 4. Database Schema Specification (`src/db/schema.ts`)

Every measurement table references `patients.id` (`patient_id`, indexed with `recorded_at DESC`) and stores source metadata (`home` vs `clinic`).

### Entity Relationship Overview

```mermaid
erDiagram
    PATIENTS ||--o{ BLOOD_GLUCOSE_LOGS : "has"
    PATIENTS ||--o{ BLOOD_PRESSURE_LOGS : "has"
    PATIENTS ||--o{ KIDNEY_LAB_LOGS : "has"
    PATIENTS ||--o{ WEIGHT_LOGS : "has"

    PATIENTS {
        uuid id PK
        text name "e.g. Ibu, Ayah"
        text relationship "nullable"
        int birth_year "nullable"
        jsonb enabled_modules "['glucose','bp','weight','kidney']"
        jsonb target_overrides "nullable per-person clinical targets"
        boolean is_default "true for Ibu initially"
        timestamptz archived_at "nullable (safe soft-archive)"
        timestamptz created_at
        timestamptz updated_at
    }
    BLOOD_GLUCOSE_LOGS {
        uuid id PK
        uuid patient_id FK
        timestamptz recorded_at
        text source_type "home | clinic"
        text facility_name "nullable"
        int value_mg_dl
        text reading_context "fasting | pre_meal | post_meal_2h | random | bedtime"
        numeric hba1c "nullable (%)"
        text notes "nullable"
        timestamptz created_at
    }
    BLOOD_PRESSURE_LOGS {
        uuid id PK
        uuid patient_id FK
        timestamptz recorded_at
        text source_type "home | clinic"
        text facility_name "nullable"
        int systolic
        int diastolic
        int pulse "nullable (bpm)"
        text arm_side "nullable (left | right)"
        text notes "nullable"
        timestamptz created_at
    }
    KIDNEY_LAB_LOGS {
        uuid id PK
        uuid patient_id FK
        timestamptz recorded_at
        text source_type "clinic | home"
        text facility_name "nullable"
        numeric creatinine "nullable (mg/dL)"
        numeric urea "nullable (mg/dL - Ureum)"
        numeric egfr "nullable (mL/min/1.73m2)"
        numeric uric_acid "nullable (mg/dL - Asam Urat)"
        numeric potassium "nullable (mmol/L - Kalium)"
        numeric sodium "nullable (mmol/L - Natrium)"
        numeric chloride "nullable (mmol/L - Klorida)"
        numeric hemoglobin "nullable (g/dL - Hb)"
        text urine_protein "nullable (Negatif, +1, +2, etc.)"
        text notes "nullable"
        timestamptz created_at
    }
    WEIGHT_LOGS {
        uuid id PK
        uuid patient_id FK
        timestamptz recorded_at
        text source_type "home | clinic"
        text facility_name "nullable"
        numeric weight_kg "kg (e.g. 54.5)"
        text edema_level "none | mild | moderate"
        text notes "nullable"
        timestamptz created_at
    }
```

### Column Details & Validation Bounds

1. **`blood_glucose_logs`**
   - `value_mg_dl`: Integer (`20`–`900` mg/dL).
   - `reading_context`:
     - `fasting` -> UI: **Puasa (GDP)**
     - `pre_meal` -> UI: **Sebelum Makan**
     - `post_meal_2h` -> UI: **2 Jam Setelah Makan**
     - `random` -> UI: **Sewaktu (GDS)**
     - `bedtime` -> UI: **Sebelum Tidur**
   - `hba1c`: Numeric(4,2) (`3.0`-`20.0` %), optional, typically filled when `source_type = 'clinic'`.

2. **`blood_pressure_logs`**
   - `systolic`: Integer (`50`-`300` mmHg), UI: **Sistolik (Atas)**.
   - `diastolic`: Integer (`30`-`200` mmHg), UI: **Diastolik (Bawah)**.
   - `pulse`: Integer (`30`-`250` bpm), optional, UI: **Detak Jantung / Nadi**.

3. **`kidney_lab_logs`** *(All lab metrics nullable; Zod enforces at least 1 metric present)*
   - **Primary Fields (Always visible on Lab Form):**
     - `creatinine`: Numeric(5,2) `mg/dL`, UI: **Kreatinin**
     - `urea`: Numeric(6,2) `mg/dL`, UI: **Ureum**
     - `egfr`: Numeric(5,1) `mL/min/1.73m²`, UI: **eGFR (Fungsi Ginjal)**
     - `potassium`: Numeric(4,2) `mmol/L`, UI: **Kalium (K)**
     - `hemoglobin`: Numeric(4,1) `g/dL`, UI: **Hemoglobin (Hb)**
     - `uric_acid`: Numeric(4,2) `mg/dL`, UI: **Asam Urat**
   - **Secondary Electrolyte & Urine Fields (Collapsible section "Elektrolit Lain & Urin"):**
     - `sodium`: Numeric(5,1) `mmol/L`, UI: **Natrium (Na)**
     - `chloride`: Numeric(5,1) `mmol/L`, UI: **Klorida (Cl)**
     - `urine_protein`: Text, UI: **Protein Urin** (Quick pills: `Negatif`, `+1`, `+2`, `+3`, `+4`, or custom text)

4. **`weight_logs`**
   - `weight_kg`: Numeric(5,2) (`20.0`-`250.0` kg), UI: **Berat Badan (kg)**.
   - `edema_level`: Enum text (`none`, `mild`, `moderate`), UI: **Kondisi Bengkak (Kaki/Tangan)**: `Tidak Ada`, `Ringan`, `Jelas` *(helps detect fluid retention early in CKD patients)*.

---

## 5. Clinical Reference Indicators & Delta Logic

Visual indicators help family caregivers spot concerning numbers quickly while avoiding alarm fatigue on chronic baseline values.

### Daily Vitals Thresholds (Default Targets, Customizable in Settings)

| Metric | Merah (Perlu Perhatian Khusus) | Kuning (Waspada) | Hijau (Terkendali) |
| :--- | :--- | :--- | :--- |
| **Gula Darah (Puasa / Sebelum Makan)** | `< 70` *(Hipoglikemia)* or `> 180` mg/dL | `131 – 180` mg/dL | `70 – 130` mg/dL |
| **Gula Darah (2 Jam Setelah Makan / Sewaktu)** | `< 70` *(Hipoglikemia)* or `> 250` mg/dL | `181 – 250` mg/dL | `70 – 180` mg/dL |
| **HbA1c** | `> 8.0 %` | `7.0 – 8.0 %` | `< 7.0 %` |
| **Tensi (Sistolik / Diastolik)** | `< 90/60` *(Rendah)* or `>= 140/90` mmHg | `130–139` or `80–89` mmHg | `< 130` AND `< 80` mmHg |
| **Kalium (Elektrolit)** | `< 3.5` or `> 5.5` mmol/L | `5.1 – 5.5` mmol/L | `3.5 – 5.0` mmol/L |
| **Hemoglobin (Hb - CKD Context)** | `< 9.5` g/dL | `9.5 – 10.4` g/dL | `10.5 – 15.0` g/dL |

### Smart Delta Display for CKD Lab Metrics & Weight
For **Creatinine, Ureum, eGFR, and Weight**, absolute reference ranges for healthy young adults are less useful than **stability over time**. Each card displays both the value and its **change from the previous entry**:
- Example Lab Display: `Kreatinin: 2.1 mg/dL (↓ 0.2 dibanding 12 Nov)`
- Example Weight Alert: Rapid weight gain (`>= +1.5 kg` within 3-5 days) highlights an informational note: *"Kenaikan berat cepat: perhatikan kemungkinan retensi cairan atau bengkak."*

---

## 6. Local-to-Neon Database Switching Mechanism

`src/db/index.ts` abstracts the connection driver behind a single exported `db` instance:

1. **Phase 1–5 (Local Development):**
   - `.env.local` leaves `DATABASE_URL` empty.
   - Application automatically boots `@electric-sql/pglite` at `./.local-db`.
   - `drizzle.config.ts` uses `driver: "pglite"` with `url: "./.local-db"` when `DATABASE_URL_UNPOOLED` is absent.
2. **Phase 6 (Neon Cloud Integration):**
   - `DATABASE_URL` is set to Neon's **pooled** connection string (`...-pooler...:5432/...`) for fast serverless queries on Vercel.
   - `DATABASE_URL_UNPOOLED` is set to Neon's **direct** connection string for running `drizzle-kit push` / `drizzle-kit migrate` safely.
   - Zero changes needed in `schema.ts`, Server Actions, or UI components.

---

## 7. Authentication & Security Specification

- **Environment Variables:**
  ```ini
  # Required in both Local (.env.local) and Vercel Production
  APP_PASSWORD="your-strong-family-password"
  AUTH_SECRET="32-char-minimum-random-hex-secret"

  # Leave empty during local PGlite phase; populate during Neon integration
  DATABASE_URL=""
  DATABASE_URL_UNPOOLED=""
  ```
- **Login Flow:**
  1. User enters password on `/login`.
  2. Server Action hashes both input and `APP_PASSWORD` with SHA-256 into fixed-length buffers and compares them via `crypto.timingSafeEqual` (prevents timing leaks regardless of password length).
  3. On failure: waits 600ms before returning *"Kata sandi belum sesuai, silakan coba lagi."*
  4. On success: mints an HS256 JWT via `jose` (`exp: "60d"`) stored in an `httpOnly`, `sameSite: "lax"`, `secure` (in production) cookie named `ht_session`.
- **Defense in Depth:**
  - `middleware.ts` / `proxy.ts` blocks unauthenticated navigation to all routes except `/login`, `/manifest.webmanifest`, and static icons.
  - Every Server Action and `/api/export/csv` route independently calls `await requireAuth()` before touching the database.

---

## 8. Mobile UI & UX Specification (Bahasa Indonesia Copy Map)

### Navigation Tabs (Bottom Bar)
| Route | Icon | Indonesian Label | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `HeartPulse` | **Beranda** | Latest vitals snapshot, quick `+ Catat` buttons, today's entries |
| `/log/glucose` *(+ switcher)* | `PlusCircle` | **Catat** | Fast single-screen entry with category tabs at top |
| `/history` | `ClipboardList` | **Riwayat** | Full chronological log with category & source filters |
| `/reports` | `LineChart` | **Mode Dokter** | Charts, 7/30/90-day averages, kidney lab comparison, WA/CSV export |

### Ergonomic Mobile Details
- **Font Sizes:** Base body `16px` (prevents iOS Safari auto-zoom on input focus); primary numeric readings `28px–32px` tabular numerals (`tabular-nums`) for clean alignment.
- **Checkup Source Badge:**
  - `home` -> Badge: **Mandiri (Rumah)** (Soft Blue/Slate)
  - `clinic` -> Badge: **RS / Dokter** (Soft Purple/Emerald + Facility Name if provided, e.g., *RS Siloam / dr. Budi*)
- **WhatsApp Doctor/Family Summary Generator:**
  Generates a clean plain-text block ready to paste into WhatsApp:
  ```text
  Ringkasan Kesehatan Ibu (30 Hari Terakhir)
  • Tensi Terakhir: 128/78 mmHg, Nadi 74 (Mandiri - 2 Des 08:00)
  • Rata-rata Tensi (30 hr): 131/80 mmHg
  • Gula Puasa Rata-rata: 118 mg/dL | Setelah Makan: 164 mg/dL
  • Berat Badan Terakhir: 54.2 kg (Stabil)
  • Lab Ginjal Terakhir (RS - 15 Nov): Kreatinin 1.9, Ureum 58, eGFR 31, Kalium 4.4, Hb 11.1
  ```

---

## 9. Engineering Standards: `antislop` Suite & Modular Code Rules

### A. Installed `antislop` Skill Suite (`miqdadbadjuber/anti-slop` + `karpathy-guidelines`)
All 7 `antislop` skills are installed globally (`~/.gemini/config/skills/` and `~/.agents/skills/`) and govern UI, layout, copy, and code:
1. **`antislop` (Core) & `antislop-ui`:**
   - Author `docs/DESIGN.md` before building UI (R-37) with explicit `ENERGY / RHYTHM / MOTION` dials and one-line reasons for palette, typography, layout, spacing, and icons (R-31).
   - Every view must implement real **Empty, Loading, and Error states** (R-27), full keyboard navigation & visible focus states (R-32), native interactive semantics (`<button>`, `<a href>`, visible `<label>`, R-39), and WCAG AA contrast >= 4.5:1 (R-25).
   - Run the mandatory 4-block **Delivery Gate** with concrete element-by-element verification (R-35).
2. **`antislop-layoutmobile`:**
   - Treat mobile as a primary designed layout that genuinely reflows across phone (1-column thumb layout), tablet (2-column cards), and desktop (structured multi-column view) without horizontal overflow or rigid fixed-pixel widths (R-03).
3. **`antislop-copywriting` & `antislop-human`:**
   - **Zero em dashes** in UI text or generated prose; use commas, periods, colons, or parentheses instead (R-02).
   - Calm, specific Indonesian clinical microcopy (e.g., *"Simpan Catatan"*, *"Belum ada catatan hari ini"*), with zero generic CTAs or buzzwords (R-15, R-16).
4. **`antislop-code`:**
   - Strip decorative comment banners, workflow narration (`// Step 1`), and comments that restate obvious code. Keep short, high-signal comments only for clinical rules, security invariants, or PGlite/Neon driver behavior.

### B. Strict Component Decomposition & File-Length Guardrails
To keep the codebase clean, readable, and easy to maintain:
1. **One Exported Component Per File:** Never declare helper React components in the same file if they exceed ~20 lines or represent a distinct UI piece; move them to their own file in `src/components/`.
2. **Line Count Budgets:**
   - **Route `page.tsx` / `layout.tsx`:** Target **<= 80-100 lines** (data fetching + layout composition only).
   - **Feature & Form Components:** Target **<= 150-180 lines**, with a **hard maximum of 200 lines**. If a form or report view approaches 180 lines, extract field groups (e.g., `SecondaryLabFields.tsx`, `SourceToggleField.tsx`, `QuickNoteChips.tsx`) into separate components.
   - **Server Actions & Queries:** Split by domain (`patient-actions.ts`, `glucose-actions.ts`, `bp-actions.ts`, `kidney-lab-actions.ts`, `weight-actions.ts`) rather than dumping all CRUD logic into a single long file.

