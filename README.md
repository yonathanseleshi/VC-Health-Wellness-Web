# Ventura County Employee Health & Wellness Web Application (`vc-health-wellness-web`)

**Scaffold Version:** `0.2.0-scaffold` (Pre-GRD Foundation Wave Refinement)  
**Framework:** Angular 21 (Standalone Components, Zoneless Change Detection, Signals, `OnPush`, Reactive Forms)

An Angular 21 web application scaffold for the **Ventura County Employee Health & Wellness Platform** (replacing Terryberry Be Well). It implements the **Public Experience**, **Employee Wellness Portal** (`/app/*`), and **Wellness Administration Portal** (`/admin/*`) backed by a deterministic 120-employee synthetic dataset and centralized domain rules.

> **Important:** This repository is a **pre-production development scaffold** (`0.2.0-scaffold`) prepared for transfer into the Ventura County Health & Wellness GRD development workspace. It does **not** connect to production County authentication, databases, or mobile health APIs.

---

## Environment & Prerequisites

- **Node.js:** `>= 20.19.0` (verified on `v22.23.5`)
- **npm:** `>= 10.0.0` (verified on `10.9.9`)
- **Lockfile:** `package-lock.json` is committed for deterministic `npm ci` installations.
- **External API Keys Required:** **None.** All AI runtime packages (`@google/genai`) and unused animation packages (`motion`) have been removed. See `.env.example`.

---

## Cross-Platform Development Commands

Development scripts use a cross-platform Node launcher (`scripts/dev-server.mjs`) compatible with Windows (PowerShell / CMD), macOS, Linux, and hosted preview containers.

```bash
# Deterministic clean install from committed lockfile
npm ci

# Start local development server on port 3000
npm start

# Equivalent dev alias
npm run dev

# Production build (client + minimal SSR server bundle)
npm run build

# Lint TypeScript and Angular templates
npm run lint

# Run Vitest unit & regression test suite (single pass)
npm test -- --watch=false
```

### Angular SSR Retention Note

Minimal `@angular/ssr` wiring (`src/server.ts`, `src/main.server.ts`, `src/app/app.routes.server.ts`) is intentionally retained with `RenderMode.Client` for all routes so the build output remains directly deployable in Node/Express preview and container environments while client-side authentication, route guards, and interactive dashboards execute cleanly in the browser. Production GRD deployment may either retain this Express host or switch to pure static SPA hosting (`outputMode: "static"`) depending on Ventura County ITS hosting standards.

---

## Architecture & Directory Layout

- `src/app/core/`: Development-only mock authentication adapter (`AuthSessionAdapter`, `AuthService`) and UX route guards (`authGuard`, `employeeGuard`, `onboardingGuard`, `adminGuard`, `permissionGuard`, `featureFlagGuard`).
- `src/app/domain/`: Typed domain models (`identity`, `health`, `activity`, `programs`, `communications`, `reporting`) and centralized pure rule evaluation (`src/app/domain/rules/activity-incentive.rules.ts`).
- `src/app/data-access/`: Deterministic 120-employee synthetic dataset (`synthetic-dataset.fixture.ts`), reactive in-memory store (`WellnessDemoStore`), and mock repositories (`wellness-repositories.ts`).
- `src/app/design-system/`: Reusable County-branded UI components (`BrandLockup`, `PageHeader`, `MetricCard`, `StatusLabel`, `FeedbackBanner`, `PaginationBar`, `StepProgressRing`, `WeeklyActivityChart`, `IncentiveProgressCard`, `ActivityCalendar`, `PrototypeBanner`).
- `src/app/layouts/`: `PublicLayout` and Side-Menu `AuthenticatedShell` (`EmployeeShell`, `AdminShell`).
- `src/app/features/public/`: Landing, Sign-In (Demo Persona selector), Help, Mobile Companion Apps, Privacy, Accessibility, Access Denied, Not Found.
- `src/app/features/employee/`: Dashboard, Activity & History (Calendar, Daily Detail, Personal Goals), Programs & Rewards, Health Connections (Read-Only Web Sync Status), Notifications/Announcements/Resources, Profile/Settings/Help/Onboarding.
- `src/app/features/administration/`: Administration Dashboard, Employees Directory & Detail, Agencies & Departments, Programs & Rule-Protected Program Editor, Incentives Verification Queue, Activity Records & Discrepancy Review, Multi-Type Reporting & Stakeholder CSV Exports, Export History, Announcements & Notification Policies, Health Integrations Monitor, Support Cases, Roles & Permissions, Audit Logs, and System Settings / Feature Flags.
- `docs/reference/`: Non-shipped planning and specification reference documents (excluded from Angular build assets and `dist/`).
- `docs/SCAFFOLD_REFINEMENT_REPORT.md`: Detailed engineering audit and refinement summary for the GRD transfer.

---

## Demo Personas & Simulated Baseline

- **Simulated Current Date:** **July 15, 2027** (`America/Los_Angeles`) — Day 196 of the 273-day **2027 Ventura County Wellness Incentive** (`Jan 1 – Sep 30, 2027`, `5,000` eligible steps/day, `220` qualifying days required).
- **Synthetic Dataset:** 120 deterministic fictional employees across 8 Ventura County Agencies and 16 Departments.

| Persona | Employee ID | Role | Portal Access | Purpose / Highlights |
|---|---|---|---|---|
| **Maria Rivera** | `DEMO-001042` | County Employee | Employee Portal only | Pre-onboarded direct Dashboard access; **6,420** eligible steps today (128.4%), **156 / 220** qualifying days (70.91%, 64 remaining); includes missing (`Jul 11`), confirmed-zero (`Jul 3`), pending-validation (`Jul 12`), and manual-excluded (`Jun 5`) days |
| **First-Time County Employee** | `DEMO-001053` | County Employee | Employee Portal only | Incomplete onboarding (`USR-004`); demonstrates `onboardingGuard` redirection to `/app/onboarding` while keeping Help, Privacy, and Logout accessible |
| **David Chen** | `DEMO-001002` | Wellness Administrator | Employee + Admin Portal | Full program, employee, incentive verification, multi-type reporting, CSV exports, and announcement publishing access |
| **Sarah Patel** | `DEMO-001003` | System Administrator | Employee + Admin + System | Full governance including Roles & Permissions, Audit Logs, Feature Flags, and Reset Demo Data |

Any signed-in employee can also re-test the onboarding guard flow via **Settings → Simulate First-Time Onboarding**.

---

## Design System, Fonts & External Asset Disclosures

- **Lighter County Palette (Stakeholder-Approved Direction):** Ocean Blue (`#0033A1`), Forest Green (`#007934`), Sun Yellow (`#F7BE00`, accent only — never icon color, never white text on Sun Yellow), White (`#FFFFFF`), Brand Black (`#000000`), and light tint levels **50 / 100 / 200 only**. Darker derived shades (`300 / 700 / 900`) and dark admin themes are excluded.
- **Semantic Tokens:** Defined in `src/styles/tokens.css` and bound into Tailwind CSS v4 `@theme` in `src/styles.css`. Primary body copy defaults to County Brand Black (`#000000`), while `#2D3748` / `#4A5568` are documented as `[PROPOSED]` secondary metadata/caption tones.
- **Navigation:** Side Menu Navigation (`256px` expanded / `72px` collapsed / mobile drawer) across both Employee and Administration portals. Native Bottom Navigation applies only to future iOS/Android mobile applications.
- **Provisional Prototype Fonts & External CDN Dependencies:**
  - `src/index.html` and `src/styles.css` currently load **Barlow Condensed** (provisional substitute for Futura PT Condensed Bold), **Oswald**, **Plus Jakarta Sans** (provisional substitute for Futura PT Medium), **IBM Plex Mono**, and **Google Material Icons** from Google Fonts CDNs.
  - **Production Self-Hosting Strategy:** Prior to County production release, replace CDN links with locally self-hosted WOFF2 font files (using County-licensed Futura PT / approved fonts and self-hosted Material Icons) bundled via Angular assets to eliminate external CDN dependencies and support locked-down County network environments.
- **Prototype Imagery Provenance:** `src/assets/images/ventura_coastal_trail_1796932294132.jpg` is a **generated prototype placeholder illustration** used on the public landing page. Replace with an official Ventura County-approved photograph prior to production launch.

---

## Activity Rules, Program Rule Protection & Reporting Conventions

- **Centralized Rule Engine (`src/app/domain/rules/activity-incentive.rules.ts`):**
  - Each calendar date counts at most once.
  - Only validated, non-future records within the inclusive program period count toward qualifying days.
  - Missing, confirmed-zero, pending-validation, and rejected dates never qualify.
  - Identifiable manually entered steps are excluded from `eligibleCount`.
  - Unknown or invalid edition IDs return an explicit invalid progress state (`isValid: false`) rather than silently falling back to another edition.
- **Published Program Rule Protection:**
  - Draft programs are editable and strictly validated (inclusive dates, positive whole-number threshold, required days `<=` total program days).
  - Active/published, closed, and archived programs are locked against in-place modification; administrators use **Create Draft Revision for Next Edition** to clone into a new draft with an incremented rule version.
- **Administrative Reporting & CSV Contract (`/admin/reports`, `/admin/reports/history`):**
  - Distinct preview schemas and CSV structures for all 5 report types (`employee_daily_steps`, `incentive_qualification`, `agency_participation`, `missing_activity`, `sync_status`).
  - Dynamic date-range presets (`program_to_date`, `full_program_period` preserving Sep 30 with future blank cells, `all_available_dates`, `last_30_days`, `totals_only`, `custom`), strict date validation, and stale-preview protection preventing mismatched CSV exports.
  - **Stakeholder Daily Step CSV:** UTF-8 with BOM (`\uFEFF`), fixed columns `EEID,Username,First Name,Last Name,Date Range,"# days 5,000+"`, plus chronological `M/D/YYYY` daily columns. The `"# days 5,000+"` column is intentionally tracked as a fixed 5,000-step stakeholder reporting metric independent of future custom program thresholds.
  - **Cell Semantics:** Confirmed zero exports as `0`; missing, pending-validation, rejected, and future dates export as blank (`""`). All text cells are escaped per RFC 4180 and hardened against spreadsheet formula injection (`=`, `+`, `-`, `@`, leading whitespace, `\t`, `\r`, `\n`).
- **Open Stakeholder Decisions (Retained Explicitly for Confirmation):**
  - Formal program enrollment workflow (automatic all-eligible vs explicit opt-in confirmation).
  - Final production Privacy Policy copy, Employee Support contact details, and official County imagery/font licensing.
  - Whether future editions with a non-5,000 threshold should rename `"# days 5,000+"` or preserve it alongside a rule-threshold column.

---

## Known Scaffold Boundaries & GRD Foundation Wave Handoff

- **Direct `WellnessDemoStore` Coupling:** Several administrative and employee views currently read signals directly from `WellnessDemoStore` alongside repository facades (`ActivityRepository`, `ProgramRepository`, `HealthRepository`, `CommunicationRepository`). During the GRD Foundation Waves, migrate remaining direct store reads to typed HTTP repository implementations backed by Ventura County APIs.
- **Deferred Production Capabilities (Out of Scope for Scaffold):**
  - Ventura County VC Auth API + Duo MFA integration and server-side RBAC enforcement.
  - Production PostgreSQL / County backend persistence and audit storage.
  - Native iOS (Apple HealthKit) and Android (Health Connect) companion apps and background 365-day sync pipelines.
  - Financial/payroll incentive disbursement workflows and external email/SMS/push delivery providers.
  - Dedicated Playwright end-to-end test suite in CI/CD.
