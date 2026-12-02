# Implementation Plan: Family Health Tracker (Ibu & Family Profiles)

## 1. Goal & Scope

Build a mobile-first, password-protected family health tracking web application initially focused on monitoring **Ibu** (**Diabetes**, **Hypertension**, and **Chronic Kidney Disease / CKD**), while natively supporting **multiple family member profiles** (`patients`) from Day 1 so other family members can be added anytime without database refactoring.

- **Multi-Profile Architecture:** Every health record belongs to a `patient_id`. `"Ibu"` is seeded as the default profile (0 extra taps on daily open), with a 1-tap **Profile Switcher** in the header and customizable active modules per family member (e.g., Ibu tracks Glucose + BP + Weight + Kidney Labs, while another member might only track BP + Weight).
- **Development Strategy:** Local-first development using an embedded PostgreSQL engine (`@electric-sql/pglite`) with Drizzle ORM, followed by seamless zero-rewrite migration to **Neon (Lakebase Postgres)** and **Vercel** deployment.
- **Language Convention:**
  - **Codebase, comments, database schema, variables, commits, and documentation:** 100% English.
  - **Application User Interface (UI), labels, statuses, and exported reports:** 100% Bahasa Indonesia.
- **Quality & Architecture Standards:**
  - **`antislop` Skill Suite Enforcement:** Apply the installed 7-skill `antislop` suite (`antislop`, `antislop-ui`, `antislop-layoutmobile`, `antislop-code`, `antislop-copywriting`, `antislop-human`, `antislop-pixel`) alongside `karpathy-guidelines`. Author `docs/DESIGN.md` before UI work (R-37) with explicit `ENERGY / RHYTHM / MOTION` dials and one-line reasons for every visual choice (R-31), forbid em dashes in copy (R-02), design genuine multi-breakpoint reflow (`antislop-layoutmobile`), and run the full `antislop` Delivery Gate before completing UI phases.
  - **Strict Modular Component Rule (No Long Monolithic Files):**
    - `page.tsx` files must remain thin server data-orchestration shells (target **<= 80–100 lines**).
    - Every distinct UI block, form, card, filter bar, modal/sheet, and chart must live in its own dedicated file under `src/components/` (target **<= 150–180 lines per file**, hard cap **200 lines**).
    - Database read queries (`src/db/queries/`), mutations (`src/actions/`), validations (`src/lib/validations/`), and clinical calculations (`src/lib/clinical-status.ts`) are separated into small, single-purpose modules.

---

## 2. Phased Delivery Roadmap

### Phase 1: Project Scaffolding & Local Database Foundation
**Objective:** Initialize the Next.js application, verify agent skills (`antislop`), configure styling, and set up a real PostgreSQL schema running locally without external database dependencies.

1. Establish `docs/DESIGN.md` defining visual identity, color tokens, typography rationale, icon rationale, and `ENERGY / RHYTHM / MOTION` dials per `antislop` R-31 & R-37.
2. Initialize **Next.js (App Router, TypeScript, Tailwind CSS)** in the workspace root (preserving `/docs`).
3. Configure **Drizzle ORM (`drizzle-orm/pg-core`)** and `drizzle-kit`.
4. Set up dual-mode database client (`src/db/index.ts`):
   - **Local Dev Mode (Default):** Uses `@electric-sql/pglite` persisted to `./.local-db` (gitignored) when `DATABASE_URL` is unset.
   - **Cloud Mode (Later Phase):** Uses `node-postgres` (`pg`) with `@vercel/functions` pool attachment when `DATABASE_URL` points to Neon.
5. Implement modular PostgreSQL schema (`src/db/schema.ts`) and dedicated query modules (`src/db/queries/`), scoped by `patient_id`:
   - `patients` (Family member profiles: `id`, `name`, `relationship`, `birth_year`, `enabled_modules`, `target_overrides`, `is_default`, `archived_at`)
   - `blood_glucose_logs` (linked via `patient_id`)
   - `blood_pressure_logs` (linked via `patient_id`)
   - `kidney_lab_logs` (linked via `patient_id`: Creatinine, Urea, eGFR, Uric Acid, Potassium, Sodium, Chloride, Hemoglobin, Urine Protein)
   - `weight_logs` (linked via `patient_id`: Weight in kg + optional edema/swelling indicator)
6. Create database push/seed utility scripts (`npm run db:push`, `npm run db:seed`) seeding `"Ibu"` as the default profile along with realistic sample vitals and lab data for local UI testing.

- **Verification:** `npm run db:push` creates local tables in `./.local-db`; `npm run build` and TypeScript typecheck pass cleanly.

---

### Phase 2: Password Gate & Security Layer
**Objective:** Protect all pages and server mutations behind a single shared password with long-lived mobile sessions.

1. Configure `.env.example` and `.env.local` (`APP_PASSWORD`, `AUTH_SECRET`).
2. Implement stateless JWT session signing and verification (`src/lib/auth.ts`) using `jose` and constant-time password comparison (`crypto.timingSafeEqual`).
3. Create `/login` page (Bahasa Indonesia UI) optimized for mobile screens with show/hide password toggle and clear error feedback.
4. Implement route protection (`src/middleware.ts` / `src/proxy.ts`) redirecting unauthenticated requests to `/login`, plus a `requireAuth()` guard inside all Server Actions and API route handlers.
5. Add logout action in the settings/header menu.

- **Verification:** Unauthenticated visits to `/`, `/history`, or `/reports` redirect to `/login`; valid password issues a 60-day `httpOnly` cookie and unlocks the app; invalid password returns an Indonesian error message after a brief anti-brute-force delay.

---

### Phase 3: Mobile Shell & Fast Logging Flows (< 10 Seconds)
**Objective:** Deliver thumb-friendly navigation and rapid data entry forms for daily home measurements and periodic clinic/lab results.

1. Build responsive app shell (`antislop-layoutmobile`): thumb-first mobile bottom bar on `< 1024px`, and a **full-width desktop admin dashboard shell** on `>= 1024px` (collapsible left sidebar with grouped navigation, full-width top bar, and full-width multi-column workspace grid), with **Active Profile Switcher** persisting `patient_id` in `ht_active_patient` cookie (defaulting to `"Ibu"`).
2. Implement clinical status evaluator (`src/lib/clinical-status.ts`) returning standardized severity badges (`normal`, `warning`, `critical`) and previous-reading deltas (`↑` / `↓`).
3. Build reusable mobile form primitives:
   - **Source Segmented Control:** `Mandiri (Rumah)` vs `RS / Dokter / Lab` (revealing optional `Nama RS / Dokter` field when clinic is selected).
   - **Large Numeric Inputs:** `inputMode="decimal"` / `inputMode="numeric"` with auto-advance between Systolic -> Diastolic -> Pulse.
   - **Quick Note Chips:** One-tap context tags (`Sudah minum obat`, `Belum minum obat`, `Pusing / Lemas`, `Kaki agak bengkak`, `Habis makan`) appending to free-text notes.
   - **Timestamp Picker:** Defaults to current local time with 1-tap edit for backdated entries.
4. Implement Server Actions + Zod validation (`src/actions/health-logs.ts`) and logging screens/drawers for all 4 categories:
   - **Gula Darah** (Value `mg/dL`, Context pill: *Puasa*, *Sebelum Makan*, *2 Jam Setelah Makan*, *Sewaktu*, plus optional *HbA1c %* when source is Clinic).
   - **Tensi & Nadi** (Systolic `mmHg`, Diastolic `mmHg`, Pulse `bpm`).
   - **Berat Badan** (Weight `kg` + Edema status pill: *Tidak Bengkak*, *Bengkak Ringan*, *Bengkak Jelas*).
   - **Hasil Lab Ginjal & Darah** (Creatinine, Urea/Ureum, eGFR, Uric Acid, Potassium/Kalium, Hemoglobin/Hb, plus collapsible Sodium/Natrium, Chloride/Klorida, and Urine Protein; requires at least 1 lab value).

- **Verification:** All 4 log types can be created, validated, edited, and deleted on a 375px mobile viewport without horizontal scrolling; status badges accurately reflect clinical thresholds including hypoglycemia (`< 70 mg/dL`).

---

### Phase 4: Home Dashboard, History & "Doctor Mode" Reports
**Objective:** Make recorded data actionable for daily family monitoring and concise during doctor consultations.

1. **Home Dashboard (`/`):**
   - Latest status cards for Blood Glucose, Blood Pressure, Weight (with change vs previous reading), and Latest Kidney Lab snapshot.
   - Quick-add buttons directly reachable by thumb.
   - Today's recorded timeline.
2. **History Timeline (`/history`):**
   - Chronological feed across all log types.
   - Filter pills by category (`Semua`, `Gula`, `Tensi`, `Berat`, `Lab Ginjal`) and by checkup source (`Semua`, `Mandiri`, `RS / Dokter`).
   - Inline Edit & Delete confirmation sheet.
3. **Doctor Mode & Analytics (`/reports`):**
   - Date range selector (`7 Hari`, `30 Hari`, `90 Hari`, `Semua`).
   - Summary averages card (Average Fasting vs Post-Meal Glucose, Average Morning vs Evening BP, Min/Max readings).
   - Interactive mobile-friendly charts (`recharts`):
     - Blood Glucose trend with target zone band.
     - Blood Pressure (Systolic & Diastolic) trend.
     - Body Weight trend (fluid retention indicator).
     - Kidney & Lab progression table + trend chart (Creatinine, eGFR, Potassium, Hemoglobin) highlighting delta from prior lab test.

- **Verification:** Filtering, period switching, charts, and delta calculations render accurately against seeded multi-week history data.

---

### Phase 5: Backup Export & PWA Mobile Polish
**Objective:** Enable offline-like home-screen installation on phones and one-click data portability.

1. Add **CSV Backup Export** (`/api/export/csv`) and **Copy WhatsApp Summary** button (generates a neat Indonesian text summary of recent vitals & latest labs to share with family or doctors).
2. Configure **PWA Web App Manifest** (`src/app/manifest.ts`), app icons, and mobile viewport metadata (`appleWebApp` capable) for "Add to Home Screen" on iOS & Android.
3. Add Settings & Family Profiles page (`/settings`) to add/edit family member profiles (`+ Tambah Anggota Keluarga`), toggle active tracking modules per person, customize clinical target ranges, export CSV (per member or all), and logout.

- **Verification:** CSV downloads cleanly in Excel/Numbers; WhatsApp summary copies formatted Indonesian text to clipboard; `npm run lint` and `npm run build` succeed with zero errors.

---

### Phase 6: Neon Integration & Vercel Deployment (Post-Local Approval)
**Objective:** Connect production cloud database and deploy for mobile access. *(Executed only after local development is reviewed and approved.)*

1. Provision/link **Neon (Lakebase Postgres)** project (`aws-ap-southeast-1` Singapore recommended for low latency in Indonesia).
2. Configure `DATABASE_URL` (pooled `-pooler` connection for app queries) and `DATABASE_URL_UNPOOLED` (direct connection for Drizzle schema migrations).
3. Run `npm run db:push` against Neon to create production tables.
4. Push repository to private GitHub repo, deploy to Vercel, set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `APP_PASSWORD`, and `AUTH_SECRET` in Vercel Environment Variables, and verify live mobile login + logging.

---

## 3. Pre-Implementation Checklist

Before starting **Phase 1**, confirm:
- [x] `antislop` skill suite installed globally (`antislop`, `antislop-ui`, `antislop-layoutmobile`, `antislop-code`, `antislop-copywriting`, `antislop-human`, `antislop-pixel`).
- [ ] Select `antislop` usage mode (**1: DURING** or **2: AFTER**).
- [ ] Multi-family profile support (`patients` + `patient_id`) & modular component limits (`<= 180-200 lines`) match expectations.
- [ ] Ready to initialize Next.js project in `/Users/tantriabenk/Sites/nextjs/health-tracker`.
