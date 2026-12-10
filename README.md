# Ventura County Employee Health & Wellness Platform (Web Application)

An Angular 21 standalone, zoneless web application for the **Ventura County Employee Health & Wellness Platform** (replacing Terryberry Be Well). It delivers the **Public Experience**, **Employee Wellness Portal** (`/app/*`), and **Wellness Administration Portal** (`/admin/*`) backed by a single reactive in-memory synthetic dataset.

---

## Architecture & Technology Stack

- **Framework**: Angular `21.0.0` (Standalone Components, Zoneless, Signals, `ChangeDetectionStrategy.OnPush`, Reactive Forms)
- **Styling**: Tailwind CSS v4 + Centralized County Design System CSS custom properties (`/src/styles/tokens.css`)
- **Iconography**: Angular Material Icons (`@angular/material/icon`, solid-filled style)
- **Testing**: Vitest (`npm test`) + Angular ESLint (`npm run lint`)
- **Directory Layout**:
  - `src/app/core/`: Development-only mock authentication adapter (`AuthSessionAdapter`, `AuthService`) and RBAC route guards (`authGuard`, `employeeGuard`, `adminGuard`, `permissionGuard`, `featureFlagGuard`)
  - `src/app/domain/`: Typed domain entities aligned with the Data Model Inventory (`identity`, `health`, `activity`, `programs`, `communications`, `reporting`)
  - `src/app/data-access/`: Deterministic 120-employee synthetic dataset fixture (`synthetic-dataset.fixture.ts`), centralized reactive store (`WellnessDemoStore`), and mock repositories
  - `src/app/design-system/`: Reusable County-branded UI components (`BrandLockup`, `PageHeader`, `MetricCard`, `StatusLabel`, `StepProgressRing`, `WeeklyActivityChart`, `IncentiveProgressCard`, `ActivityCalendar`, `PrototypeBanner`)
  - `src/app/layouts/`: `PublicLayout` and Side-Menu `AuthenticatedShell` (`EmployeeShell`, `AdminShell`)
  - `src/app/features/public/`: Landing, Sign-In (Demo Persona selector), Help, Mobile Companion Apps, Privacy, Accessibility, Access Denied, Not Found
  - `src/app/features/employee/`: Dashboard, Activity & History (Calendar, Daily Detail, Personal Goals), Programs & Rewards, Health Connections (Read-Only Web Sync Status), Notifications/Announcements/Resources, Profile/Settings/Help/Onboarding
  - `src/app/features/administration/`: Administration Dashboard, Employees Directory & Detail, Agencies & Departments, Programs & Program Editor, Incentives Verification Queue, Activity Records & Discrepancy Review, Stakeholder CSV Reports & Export History, Announcements & Notification Policies, Health Integrations Monitor, Support Cases, Roles & Permissions, Audit Logs, and System Settings / Feature Flags

---

## Commands

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm start

# Production build
npm run build

# Lint codebase & Angular templates
npm run lint

# Run unit tests (Vitest)
npm test -- --watch=false
```

---

## Demo Personas & Simulated Baseline

- **Simulated Current Date**: **July 15, 2027** (`America/Los_Angeles`) — Day 196 of the 273-day **2027 Ventura County Wellness Incentive** (`Jan 1 – Sep 30, 2027`, `5,000` eligible steps/day, `220` qualifying days required).
- **Synthetic Dataset**: 120 deterministic employees across 8 Ventura County Agencies and 16 Departments.

| Persona | Employee ID | Role | Portal Access | Highlights |
|---|---|---|---|---|
| **Maria Rivera** | `DEMO-001042` | County Employee | Employee Portal only | **6,420** eligible steps today (128.4%), **156 / 220** qualifying days (70.91%, 64 remaining), includes missing (`Jul 11`), confirmed-zero (`Jul 3`), pending-validation (`Jul 12`), and manual-excluded (`Jun 5`) days |
| **David Chen** | `DEMO-001002` | Wellness Administrator | Employee + Admin Portal | Full program, employee, incentive verification, CSV reporting, and announcement publishing access |
| **Sarah Patel** | `DEMO-001003` | System Administrator | Employee + Admin + System | Full governance including Roles & Permissions, Audit Logs, Feature Flags, and Reset Demo Data |

---

## Design System & Brand Alignment

- **Lighter County Palette**: Ocean Blue (`#0033A1`), Forest Green (`#007934`), Sun Yellow (`#F7BE00`, accent only — never icon color and never white text on Sun Yellow), White (`#FFFFFF`), Black (`#000000`), and light tints `50 / 100 / 200` only. No dark shades (`300 / 700 / 900`) or dark-mode admin themes.
- **Typography**: `Barlow Condensed` (headings), `Oswald` (subheadings), `Plus Jakarta Sans` (body), `IBM Plex Mono` (identifiers/codes) with `tabular-nums` for numeric figures.
- **Navigation**: Side Menu Navigation (expanded `256px`, collapsed `72px`, responsive drawer on small viewports) across both Employee and Administration portals.

---

## Stakeholder CSV Reporting Contract

Available at `/admin/reports` and `/admin/reports/history`:

- **Encoding**: UTF-8 with BOM (`\uFEFF`)
- **Fixed Columns**: `EEID,Username,First Name,Last Name,Date Range,"# days 5,000+"`
- **Dynamic Daily Columns**: Chronological `M/D/YYYY` step columns (or Totals Only mode)
- **Data Semantics**: Confirmed zero days export as `0`; missing or pending-validation days export as blank (`""`). Text cells are sanitized against spreadsheet formula injection.

---

## Prototype Boundaries & Production Integration Notes

- **Mock Authentication Only**: The demo persona sign-in is strictly isolated behind `AuthSessionAdapter` (`src/app/core/auth/auth.contract.ts`). Production deployments must replace this adapter with the **Ventura County Authentication API + Duo MFA** and backend-enforced RBAC.
- **Read-Only Mobile Health Sync on Web**: Browsers cannot directly read Apple HealthKit or Android Health Connect. All web activity screens reflect server-synchronized mobile companion records; employees cannot manually enter step counts and administrators cannot directly edit official step values.
- **No External Persistence**: All state lives in memory (`WellnessDemoStore`) and can be restored anytime via **System Settings → Reset Demo Data** or the top prototype banner.
