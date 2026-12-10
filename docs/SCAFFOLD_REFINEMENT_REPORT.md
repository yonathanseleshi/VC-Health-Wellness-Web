# Ventura County Health & Wellness Angular Scaffold — Refinement Report

**Application:** `vc-health-wellness-web`  
**Version:** `0.2.0-scaffold`  
**Date:** December 10, 2026 (Simulated Program Baseline: July 15, 2027)  
**Target Workspace:** Ventura County Health & Wellness GRD Development Workspace

---

## 1. Executive Summary

This report documents the targeted scaffold review, refinement, and validation pass performed on the Angular 21 Ventura County Employee Health & Wellness Web Application prior to GRD workspace handoff. All existing portals, Side Menu Navigation, synthetic dataset invariants (120 unique employees; Maria Rivera at `6,420` steps on July 15, 2027 and `156 / 220` qualifying days), and stakeholder-approved light County palette were preserved while hardening repository hygiene, centralized business rules, program rule immutability, administrative reporting/CSV exports, onboarding controls, announcement visibility, and automated test coverage.

---

## 2. Priority P0 Refinements Completed

### 2.1 Repository & Dependency Hygiene
- **Identity & Versioning:** Updated `package.json` (`name: "vc-health-wellness-web"`, `version: "0.2.0-scaffold"`, `engines` specifying Node `>=20.19.0` and npm `>=10.0.0`) and `src/environments/environment.ts`.
- **Unused Dependencies Removed:** Uninstalled `@google/genai` and `motion`, removing 38 unneeded transitive packages, and removed `GEMINI_API_KEY` from `.env.example`.
- **Deterministic Installs:** Generated and committed `package-lock.json` for reproducible `npm ci` builds.
- **Cross-Platform Dev Launcher:** Replaced bash-only `DISABLE_HMR` script syntax in `package.json` with `scripts/dev-server.mjs` supporting Windows, macOS, Linux, and preview containers on port 3000.
- **Public Asset Hygiene:** Relocated all 6 planning/specification markdown files out of `public/assets/aistudio/` into `docs/reference/` so non-shipped reference documentation is never bundled into `dist/`.
- **SSR Decision:** Retained minimal `@angular/ssr` with `RenderMode.Client` in `src/app/app.routes.server.ts` for container/preview compatibility while documenting static SPA migration as a clean GRD option.

### 2.2 Centralized Activity & Incentive Rules
- Created `src/app/domain/rules/activity-incentive.rules.ts` as the single source of truth for:
  - Collision-resistant entity ID generation (`createCollisionResistantId`).
  - Strict ISO date validation (`isValidIsoDate`).
  - Record eligibility (`isDailyRecordEligibleForEvaluation`, `satisfiesStepThreshold`, `determineActivityCoverageState`).
  - Distinct-date deduplication (`deduplicateDailyActivitiesByDate`, `countDistinctQualifyingDates`).
  - Period summary calculation (`computeActivityPeriodSummary`) and official program evaluation (`evaluateIncentiveProgress`).
  - Program configuration validation (`validateProgramConfiguration`).
  - Announcement visibility checks (`isAnnouncementVisibleToEmployee`).
- Eliminated hardcoded `5000` and `220` thresholds across Employee Dashboard, Activity & History, Activity Detail, Activity Calendar, Incentive Progress Card, Programs & Rewards, Admin Dashboard, Admin Employees, Admin Agencies, and Admin Activity Records.
- Separated official program rules from personal goals and from the fixed 5,000-step `"# days 5,000+"` stakeholder CSV column.
- Eliminated silent fallback when evaluating an unknown edition ID; `evaluateIncentiveProgress` now returns `isValid: false` with a descriptive `invalidReason`.

### 2.3 Published Program Rule Protection
- Active/published, closed, and archived programs are now locked from in-place rule modification in both `WellnessDemoStore.saveProgramConfiguration` and `AdminProgramEditorPage`.
- Added a **Create Draft Revision for Next Edition** workflow (`createDraftRevisionFromProgram`) that clones a locked program into a new editable draft edition with an incremented rule version without altering historical or active rules.
- Added comprehensive form and domain validation (inclusive dates, positive whole-number step threshold, required days `<=` total program days).

### 2.4 Administrative Reporting & CSV Refinement
- Implemented distinct on-screen preview projections and distinct CSV schemas for all 5 `ReportType` values (`employee_daily_steps`, `incentive_qualification`, `agency_participation`, `missing_activity`, `sync_status`).
- Added dynamic presets (`program_to_date`, `full_program_period` preserving Sep 30 without coercing future dates to zero, `all_available_dates`, `last_30_days`, `totals_only`, `custom`), strict date validation, and stale-preview protection so exports always match the currently validated preview.
- Added row pagination (`PaginationBar`) and chronological date-column paging (`Prev Dates` / `Next Dates`) for wide date matrices.
- Replaced arbitrary cohort cutoffs with objective cohort filters (`achieved`, `in_progress`, `at_risk`, `not_started`, `missing_activity`).
- Hardened `sanitizeAndEscapeCsvCell` against formula injection (`=`, `+`, `-`, `@`, leading whitespace before formula chars, `\t`, `\r`, `\n`) and RFC 4180 quoting edge cases.

---

## 3. Priority P1 Refinements Completed

### 3.1 Design System Convergence & Shared UI Primitives
- Added Tailwind CSS v4 `@theme` semantic bindings in `src/styles.css` synchronized with `src/styles/tokens.css`, preserving the 50/100/200-only light tint constraint and Brand Black (`#000000`) primary body text default.
- Extracted reusable `FeedbackBanner` (`app-feedback-banner`) and `PaginationBar` (`app-pagination-bar`) components and adopted them across Admin Programs, Admin Reports, Admin Employees, and Admin Activity Records.
- Documented provisional Google Fonts / Material Icons CDN usage and the prototype coastal trail placeholder image (`src/assets/images/ventura_coastal_trail_1796932294132.jpg`) in `README.md`.

### 3.2 Onboarding Guard & First-Time Employee Demo Persona
- Added `persona-new-employee` (`EMP-004` / `USR-004` with incomplete onboarding) while keeping Maria Rivera (`EMP-001`) pre-onboarded for direct Dashboard evaluation.
- Added `onboardingState` / `requiresOnboarding` signals in `AuthService`, implemented `onboardingGuard`, and attached it to Employee Portal routes while explicitly keeping `/app/onboarding`, `/app/help`, `/privacy`, `/accessibility`, and sign-out accessible without redirect loops.
- Added a **Simulate First-Time Onboarding** reset control in Employee Settings (`resetOnboardingForUser`) and made `EmployeeOnboardingPage` resume from saved step progress.

### 3.3 Employee & Admin Experience Hardening
- Closed direct-URL announcement bypass by updating `EmployeeAnnouncementDetailPage` to enforce `CommunicationRepository.isAnnouncementVisible` (checking `status === 'published'`, `publishAt <= simulatedNow`, `expiresAt`, agency, and program audience).
- Scoped notification fan-out in `WellnessDemoStore.saveAnnouncement` strictly to eligible recipients of currently active announcements.
- Added an **Account / Employment Status** filter (`active`, `inactive`, `separated`) to `AdminEmployeesPage`.

---

## 4. Known Scaffold Limitations & GRD Foundation Wave Roadmap

| Area | Current Scaffold State | Planned GRD Foundation Wave Action |
|---|---|---|
| Authentication & RBAC | Development-only `AuthService` with 4 demo personas & client-side route guards | Replace `AuthSessionAdapter` with Ventura County VC Auth API + Duo MFA and backend-enforced RBAC |
| Data Access | Several feature views inject `WellnessDemoStore` directly alongside repositories | Complete repository encapsulation and replace in-memory store with authenticated County REST/GraphQL APIs |
| Fonts & Icons | Loaded via Google Fonts / Material Icons CDN | Self-host County-licensed Futura PT / approved fonts and Material Icons locally |
| Public Hero Image | Prototype generated coastal trail placeholder | Replace with approved Ventura County photography |
| Mobile Health Sync | Read-only web views backed by synthetic data | Integrate shared backend fed by native iOS (HealthKit) & Android (Health Connect) apps |
| Automated E2E Testing | Unit & integration coverage via Vitest | Add Playwright E2E CI pipeline against staging backend |
