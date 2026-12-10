# Ventura County Employee Health & Wellness Platform

# Platform Feature Inventory

## 1. Document Information

| Attribute | Definition |
|---|---|
| Platform | Ventura County Employee Health & Wellness |
| Document | platform.feature-inventory.md |
| Document Version | 1.0 |
| Target Application Version | 1.0.0 |
| Status | Initial Feature Inventory |
| Business Owner | Ventura County Wellness Team |
| Technology Owner | Ventura County IT Services |
| Applications | Angular Web, Android, iOS |
| Development Methodology | GRD |
| Last Updated | December 7, 2026 |

---

## 2. Purpose

The Platform Feature Inventory establishes the centralized inventory of functional capabilities for the Ventura County Employee Health & Wellness Platform.

This inventory shall serve as a foundational reference for:

- Platform architecture.
- Application definitions.
- Angular Web Application Guide.
- Android Application Guide.
- iOS Application Guide.
- Backend API Application Guide.
- Shared Design System.
- Data architecture.
- Version definitions.
- Feature Packet definitions.
- Feature implementation planning.
- Quality Engineering.
- Stakeholder requirements validation.
- Product roadmap development.

The Feature Inventory defines the overall functional composition of the platform without requiring every identified feature to be implemented in the initial production release.

The inventory shall evolve as additional requirements are identified, existing capabilities mature, and the platform expands into broader employee health and wellness functionality.

---

## 3. Feature Organization

Platform features shall be organized according to functional domains and implemented through the GRD Feature Packet process.

Each Feature Packet shall represent a defined, independently manageable area of platform functionality.

A Feature Packet may include implementation requirements across:

- Angular Web Application.
- Android Application.
- iOS Application.
- Backend API.
- Database and data services.
- External integrations.
- Infrastructure.
- Quality Engineering.

A Feature Packet does not necessarily represent an independent application page. Some Feature Packets represent shared system capabilities, background services, integration functionality, or functionality distributed across multiple application experiences.

### 3.1 Feature Classification

| Classification | Definition |
|---|---|
| Core | Required or directly supporting the initial step-tracking and incentive-management objectives |
| Supporting | Recommended capability necessary for a complete and sustainable production platform |
| Optional | Identified capability requiring additional stakeholder prioritization |
| Proposed | Newly proposed Feature Packet boundary requiring stakeholder or architectural confirmation |
| Future | Capability intended for potential implementation in a subsequent platform version |

Feature classifications are preliminary until the formal Version 1.0 scope is approved.

### 3.2 Application Designations

| Designation | Application or System |
|---|---|
| WEB | Angular Web Application |
| AND | Android Application |
| IOS | iOS Application |
| API | Shared Backend API and Services |
| DATA | Database and Data Services |
| QE | Quality Engineering |
| OPS | Infrastructure and Platform Operations |

### 3.3 User Personas

| Persona | Description |
|---|---|
| Employee | County employee participating in wellness activities and programs |
| Wellness Administrator | Authorized Wellness Team program administrator |
| Support Administrator | Authorized employee support and troubleshooting personnel |
| Agency Coordinator | Potential authorized agency or group wellness coordinator |
| System Administrator | Authorized IT Services platform administrator |

Administrative roles and access scopes shall be established through the platform authorization model.

---

## 4. Master Feature Inventory

The initial platform inventory consists of 33 candidate Feature Packets organized into six functional domains.

### 4.1 Application Foundation and User Management

| ID | Feature | Classification |
|---|---|---|
| FP000 | Quality Engineering | Supporting |
| FP001 | Authenticated Application Shell | Supporting |
| FP002 | User Authentication | Core |
| FP003 | User Profile | Core |
| FP004 | Employee Identity & Eligibility | Core |
| FP005 | User Settings & Preferences | Supporting |
| FP006 | User Onboarding | Supporting |

### 4.2 Health Integration and Activity Tracking

| ID | Feature | Classification |
|---|---|---|
| FP007 | Health Platform Integration | Core |
| FP008 | Health Data Synchronization | Core |
| FP009 | Step Data Validation & Integrity | Core |
| FP010 | Step Tracking | Core |
| FP011 | Activity History | Core |
| FP012 | Personal Activity Goals | Supporting |
| FP013 | Employee Wellness Dashboard | Core |
| FP014 | Activity Insights & Summaries | Optional |

### 4.3 Wellness Programs, Rewards, and Engagement

| ID | Feature | Classification |
|---|---|---|
| FP015 | Wellness Programs | Core |
| FP016 | Rewards & Incentive Programs | Core |
| FP017 | Achievements & Milestones | Optional |
| FP018 | Challenges | Optional |
| FP019 | Leaderboards | Optional |

### 4.4 Organizational Participation and Social Experiences

| ID | Feature | Classification |
|---|---|---|
| FP020 | Groups & Agencies | Optional |
| FP021 | Social & Community | Optional |
| FP030 | Employee Messaging | Proposed |
| FP031 | Group & Agency Chat | Proposed |

### 4.5 Communication and Employee Support

| ID | Feature | Classification |
|---|---|---|
| FP022 | Notifications & Reminders | Supporting |
| FP023 | Help Center & Employee Support | Supporting |
| FP024 | Wellness Resources | Supporting |

### 4.6 Wellness Administration and Governance

| ID | Feature | Classification |
|---|---|---|
| FP025 | Administration Dashboard | Supporting |
| FP026 | User & Employee Administration | Supporting |
| FP027 | Wellness Program Administration | Core |
| FP028 | Reporting & Data Export | Core |
| FP029 | System Administration & Governance | Supporting |
| FP032 | Announcements & Communication Administration | Supporting; proposed packet boundary |

---

# 5. Application Foundation and User Management

## FP000 — Quality Engineering

**Domain:** Application Foundation

**Classification:** Supporting — Production Release Requirement

**Applications:** WEB, AND, IOS, API, DATA, QE

### Definition

Establish the centralized Quality Engineering environment, testing architecture, automated testing capabilities, and production readiness validation process for the entire platform.

Quality Engineering shall be integrated into platform development from the initial Foundation Waves through Feature Packet implementation and production release.

### Functional Capabilities

- FP000-01 — Quality Engineering project establishment.
- FP000-02 — Playwright Web end-to-end testing.
- FP000-03 — Appium Android end-to-end testing.
- FP000-04 — Appium iOS end-to-end testing.
- FP000-05 — Backend API integration testing.
- FP000-06 — Automated regression testing.
- FP000-07 — Test user and persona management.
- FP000-08 — Synthetic test-data generation.
- FP000-09 — Health integration testing.
- FP000-10 — Physical-device and wearable testing.
- FP000-11 — Activity synchronization validation.
- FP000-12 — Activity data integrity validation.
- FP000-13 — Incentive calculation validation.
- FP000-14 — CSV export validation.
- FP000-15 — Cross-platform functional consistency testing.
- FP000-16 — Accessibility testing.
- FP000-17 — Security and authorization testing.
- FP000-18 — Performance and reliability testing.
- FP000-19 — Automated test reporting.
- FP000-20 — Feature production readiness validation.

### Primary Outcomes

- Repeatable validation of critical employee journeys.
- Repeatable validation of administrative journeys.
- Reliable verification of activity and incentive calculations.
- Prevention of regressions across applications.
- Documented production readiness evidence.

### Dependencies

All platform Feature Packets shall integrate with Quality Engineering as appropriate.

---

## FP001 — Authenticated Application Shell

**Domain:** Application Foundation

**Classification:** Supporting

**Applications:** WEB, AND, IOS

### Definition

Provide the foundational application experience through which authenticated employees and authorized administrators access platform functionality.

The authenticated application shell shall establish consistent application layout, navigation, component usage, and interaction patterns across the Web, Android, and iOS applications.

### Functional Capabilities

- FP001-01 — Shared Design System integration.
- FP001-02 — Authenticated application layout.
- FP001-03 — Employee application navigation.
- FP001-04 — Administrative application navigation.
- FP001-05 — Responsive Web layouts.
- FP001-06 — Native mobile navigation.
- FP001-07 — Application header and toolbar components.
- FP001-08 — Mobile bottom navigation.
- FP001-09 — Web navigation sidebar.
- FP001-10 — User account menu.
- FP001-11 — Notification indicators.
- FP001-12 — Permission-aware navigation.
- FP001-13 — Feature availability controls.
- FP001-14 — Loading states.
- FP001-15 — Empty states.
- FP001-16 — Error states.
- FP001-17 — Offline states.
- FP001-18 — Session expiration handling.
- FP001-19 — Accessible navigation and interaction.
- FP001-20 — Application theme and appearance integration.

### Primary Experiences

- Employee Application Shell.
- Wellness Administration Shell.
- System Administration Shell.

The administrative shells may be implemented as role-aware areas of the same Angular Web Application.

### Dependencies

- FP002 — User Authentication.
- FP005 — User Settings & Preferences.
- FP029 — System Administration & Governance.
- Shared Platform Design System.

---

## FP002 — User Authentication

**Domain:** User Management

**Classification:** Core

**Applications:** WEB, AND, IOS, API

### Definition

Provide secure authentication and account access for Ventura County employees and authorized platform administrators.

Authentication shall support approved identity verification, session management, and account lifecycle requirements.

### Functional Capabilities

- FP002-01 — User registration where applicable.
- FP002-02 — User login.
- FP002-03 — User logout.
- FP002-04 — Email verification where applicable.
- FP002-05 — Password recovery where applicable.
- FP002-06 — Password reset where applicable.
- FP002-07 — Account recovery.
- FP002-08 — Authentication session management.
- FP002-09 — Secure token management.
- FP002-10 — Authentication state synchronization.
- FP002-11 — Session expiration.
- FP002-12 — Administrative authentication.
- FP002-13 — Administrative multifactor authentication.
- FP002-14 — County Single Sign-On integration, subject to discovery.
- FP002-15 — Account provisioning.
- FP002-16 — Authentication failure handling.
- FP002-17 — Account access restrictions.
- FP002-18 — Personal mobile device authentication.
- FP002-19 — Authentication auditing.

### Architectural Considerations

The County's existing identity provider shall be evaluated as a potential primary authentication mechanism.

Independent registration and password management may not be necessary if County SSO satisfies employee authentication, recovery, and eligibility requirements.

Authentication provider selection remains an outstanding architecture decision.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP029 — System Administration & Governance.

---

## FP003 — User Profile

**Domain:** User Management

**Classification:** Core

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with a centralized profile representing their identity, account information, wellness participation, and approved personal preferences.

### Profile Information

Potential profile attributes include:

- First name.
- Last name.
- Display name.
- Username.
- Employee ID.
- Email address.
- Agency.
- Department.
- Optional profile image.
- Account status.
- Account creation date.
- Wellness program participation.
- Personal activity goals.
- Health integration summary.

### Functional Capabilities

- FP003-01 — View personal profile.
- FP003-02 — Edit approved profile information.
- FP003-03 — Display verified employee identity.
- FP003-04 — Display Employee ID.
- FP003-05 — Display employee agency and department.
- FP003-06 — Profile image management, if enabled.
- FP003-07 — Display wellness program memberships.
- FP003-08 — Display personal activity goals.
- FP003-09 — Display achievements, if enabled.
- FP003-10 — Display approved activity summaries.
- FP003-11 — Manage profile visibility.
- FP003-12 — Manage personal account information.
- FP003-13 — Display health integration information.
- FP003-14 — Access profile settings.

### Privacy Requirements

Employee IDs, recovery email addresses, and restricted employment information shall not be exposed through social or community profiles.

Employee identity attributes obtained from an authoritative County system shall only be editable through approved processes.

### Dependencies

- FP002 — User Authentication.
- FP004 — Employee Identity & Eligibility.
- FP005 — User Settings & Preferences.

---

## FP004 — Employee Identity & Eligibility

**Domain:** User Management

**Classification:** Core

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Establish and maintain a trusted association between an application account and an eligible Ventura County employee.

All Ventura County employees are eligible for the initial wellness program, subject to approved participation and enrollment policies.

### Functional Capabilities

- FP004-01 — Unique Employee ID association.
- FP004-02 — Employee identity verification.
- FP004-03 — Employee account provisioning.
- FP004-04 — Employee roster integration or import.
- FP004-05 — County directory integration, subject to discovery.
- FP004-06 — Employee username mapping.
- FP004-07 — Duplicate account prevention.
- FP004-08 — Employee eligibility validation.
- FP004-09 — Employee agency association.
- FP004-10 — Employee department association.
- FP004-11 — Employment status management.
- FP004-12 — New employee handling.
- FP004-13 — Inactive employee handling.
- FP004-14 — Separated employee handling.
- FP004-15 — Program-specific eligibility evaluation.
- FP004-16 — Employee identity correction.
- FP004-17 — Employee identity audit history.

### Key Requirements

- Each participating employee shall have a unique verified employee association.
- Employee ID alone shall not constitute sufficient identity verification.
- Employee records shall remain associated with the correct employee following account recovery or device replacement.
- Authentication and employee roster integration shall be treated as related but distinct capabilities.

### Dependencies

- FP002 — User Authentication.
- FP026 — User & Employee Administration.
- FP029 — System Administration & Governance.

---

## FP005 — User Settings & Preferences

**Domain:** User Management

**Classification:** Supporting

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with centralized management of application preferences, account controls, notification preferences, privacy settings, and health integration information.

### Functional Capabilities

- FP005-01 — Account settings.
- FP005-02 — Authentication settings.
- FP005-03 — Display and appearance preferences.
- FP005-04 — Accessibility preferences.
- FP005-05 — Notification preferences.
- FP005-06 — Email notification preferences.
- FP005-07 — Push notification preferences.
- FP005-08 — Privacy preferences.
- FP005-09 — Profile visibility preferences.
- FP005-10 — Social participation preferences, if enabled.
- FP005-11 — Leaderboard participation preferences, if enabled.
- FP005-12 — Health connection settings.
- FP005-13 — Health permission information.
- FP005-14 — Data-sharing information.
- FP005-15 — Consent management.
- FP005-16 — Account deactivation requests.
- FP005-17 — Account deletion requests.
- FP005-18 — Privacy and data access requests.
- FP005-19 — Application information.

Account deletion and deactivation shall operate within applicable County retention and records management policies.

### Dependencies

- FP002 — User Authentication.
- FP003 — User Profile.
- FP007 — Health Platform Integration.
- FP022 — Notifications & Reminders.
- FP029 — System Administration & Governance.

---

## FP006 — User Onboarding

**Domain:** User Management

**Classification:** Supporting

**Applications:** WEB, AND, IOS, API

### Definition

Guide employees through the initial application setup process, employee identity verification, profile establishment, health platform connection, and wellness program participation.

### Functional Capabilities

- FP006-01 — Welcome experience.
- FP006-02 — Application introduction.
- FP006-03 — Employee authentication or registration.
- FP006-04 — Employee identity verification.
- FP006-05 — Initial profile establishment.
- FP006-06 — Privacy acknowledgment.
- FP006-07 — Wellness program introduction.
- FP006-08 — Mobile health platform identification.
- FP006-09 — Wearable device identification.
- FP006-10 — Wearable companion application instructions.
- FP006-11 — Apple Health connection guidance.
- FP006-12 — Health Connect connection guidance.
- FP006-13 — Health permission setup.
- FP006-14 — Initial historical synchronization.
- FP006-15 — Initial synchronization status.
- FP006-16 — Activity data availability confirmation.
- FP006-17 — Wellness program enrollment guidance.
- FP006-18 — Daily step goal introduction.
- FP006-19 — Onboarding completion status.
- FP006-20 — Resume incomplete onboarding.
- FP006-21 — Web-to-mobile setup guidance.

### Wearable Onboarding Requirements

Employees shall be provided with instructions explaining the supported health data flow:

Wearable Device → Companion Application → HealthKit or Health Connect → County Wellness Mobile Application → Platform Backend.

Device-specific instructions shall be based on technically validated integration paths.

### Dependencies

- FP002 — User Authentication.
- FP003 — User Profile.
- FP004 — Employee Identity & Eligibility.
- FP007 — Health Platform Integration.
- FP008 — Health Data Synchronization.
- FP023 — Help Center & Employee Support.

---

# 6. Health Integration and Activity Tracking

## FP007 — Health Platform Integration

**Domain:** Health Integration

**Classification:** Core

**Applications:** AND, IOS, API

### Definition

Establish reliable native integration with supported mobile health platforms to retrieve authorized employee activity records.

### Supported Health Platforms

- Apple HealthKit — iOS.
- Android Health Connect — Android.

### Functional Capabilities

- FP007-01 — Apple HealthKit availability detection.
- FP007-02 — Health Connect availability detection.
- FP007-03 — Health platform initialization.
- FP007-04 — Health authorization requests.
- FP007-05 — Step-data read permissions.
- FP007-06 — Historical data permissions.
- FP007-07 — Background read permissions where supported.
- FP007-08 — Authorized activity record retrieval.
- FP007-09 — Activity source identification.
- FP007-10 — Originating application identification.
- FP007-11 — Originating device identification where available.
- FP007-12 — Wearable integration support.
- FP007-13 — Connection status information.
- FP007-14 — Authorization issue detection where supported.
- FP007-15 — Permission recovery guidance.
- FP007-16 — Health platform reconnection.
- FP007-17 — Health synchronization disconnection.
- FP007-18 — Device replacement handling.
- FP007-19 — Application reinstallation handling.
- FP007-20 — Integration diagnostics.

### Integration Boundaries

The platform shall primarily integrate with wearable activity data through HealthKit and Health Connect.

Direct integrations with individual wearable manufacturers are outside the initial requirements unless separately approved.

The Angular Web Application shall display synchronized health information but shall not directly access native mobile health data stores.

### Dependencies

- FP002 — User Authentication.
- FP004 — Employee Identity & Eligibility.
- FP008 — Health Data Synchronization.
- FP009 — Step Data Validation & Integrity.

---

## FP008 — Health Data Synchronization

**Domain:** Health Integration

**Classification:** Core

**Applications:** AND, IOS, API, DATA

### Definition

Provide reliable retrieval, transfer, reconciliation, and persistence of employee activity data between supported mobile health platforms and the County Wellness Platform.

This feature shall address the historical synchronization and recurring connection problems identified in the existing Terryberry Be Well application.

### Functional Capabilities

- FP008-01 — Initial activity synchronization.
- FP008-02 — Historical activity backfill.
- FP008-03 — Support for retrieval of at least 365 days of available and authorized historical records.
- FP008-04 — Incremental activity synchronization.
- FP008-05 — Application launch synchronization.
- FP008-06 — Foreground synchronization.
- FP008-07 — Supported background synchronization.
- FP008-08 — User-initiated synchronization.
- FP008-09 — Synchronization progress.
- FP008-10 — Last successful synchronization timestamp.
- FP008-11 — Synchronization history.
- FP008-12 — Failed synchronization detection.
- FP008-13 — Automatic synchronization retry.
- FP008-14 — Offline synchronization queue.
- FP008-15 — Interrupted synchronization recovery.
- FP008-16 — Idempotent activity ingestion.
- FP008-17 — Historical activity reconciliation.
- FP008-18 — Modified record synchronization.
- FP008-19 — Deleted record reconciliation.
- FP008-20 — Multiple source synchronization.
- FP008-21 — Multiple device handling.
- FP008-22 — Synchronization conflict handling.
- FP008-23 — Mobile device replacement recovery.
- FP008-24 — Synchronization diagnostics.
- FP008-25 — Synchronization monitoring.
- FP008-26 — Synchronization issue notifications.

### Key Requirements

- Historical synchronization shall not be restricted to two weeks.
- Employees shall be able to recover available eligible activity records following extended application inactivity.
- Synchronization retries shall not produce duplicate activity records.
- Missing data shall not automatically be treated as confirmed zero activity.
- Existing synchronized data shall remain available across supported applications.

Historical retrieval and background synchronization remain subject to source-data availability, employee authorization, and mobile operating-system constraints.

### Dependencies

- FP007 — Health Platform Integration.
- FP009 — Step Data Validation & Integrity.
- FP010 — Step Tracking.
- FP011 — Activity History.
- FP029 — System Administration & Governance.

---

## FP009 — Step Data Validation & Integrity

**Domain:** Activity Data Management

**Classification:** Core

**Applications:** AND, IOS, API, DATA

### Definition

Validate activity records and determine which step data may contribute toward official County wellness incentive requirements.

### Functional Capabilities

- FP009-01 — Activity source validation.
- FP009-02 — Recording-method identification.
- FP009-03 — Manually entered step detection using available metadata.
- FP009-04 — Identifiable manual-entry exclusion.
- FP009-05 — Activity provenance tracking.
- FP009-06 — Originating application validation.
- FP009-07 — Originating device evaluation where available.
- FP009-08 — Approved source policies.
- FP009-09 — Unknown-source handling.
- FP009-10 — Incomplete metadata handling.
- FP009-11 — Duplicate record detection.
- FP009-12 — Overlapping activity reconciliation.
- FP009-13 — Multiple wearable reconciliation.
- FP009-14 — Activity anomaly identification.
- FP009-15 — Modified record processing.
- FP009-16 — Deleted record processing.
- FP009-17 — Daily eligible-step aggregation.
- FP009-18 — Activity eligibility classification.
- FP009-19 — Rejected activity handling.
- FP009-20 — Activity validation history.
- FP009-21 — Historical recalculation.
- FP009-22 — Authorized activity record review.
- FP009-23 — Activity discrepancy investigation.
- FP009-24 — Validation policy versioning.

### Activity Data Classifications

The platform shall distinguish between:

- Retrieved activity data.
- Validated activity data.
- Incentive-eligible activity data.
- Rejected activity data.
- Unresolved activity data.
- Derived daily activity totals.
- Derived qualifying-day records.

### Key Requirements

Identifiable manually entered records shall not contribute toward official incentive qualification.

The platform shall not claim that health-source metadata can guarantee detection of every fabricated or manipulated activity record.

Technical feasibility testing shall establish supported manual-entry exclusion, source verification, and deduplication behavior on both mobile platforms.

### Dependencies

- FP007 — Health Platform Integration.
- FP008 — Health Data Synchronization.
- FP010 — Step Tracking.
- FP016 — Rewards & Incentive Programs.

---

## FP010 — Step Tracking

**Domain:** Activity Tracking

**Classification:** Core

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with a simple and reliable experience for monitoring their daily step activity and progress toward established step goals.

### Functional Capabilities

- FP010-01 — Today's step count.
- FP010-02 — Daily recorded step total.
- FP010-03 — Daily eligible step total.
- FP010-04 — Daily step goal.
- FP010-05 — Daily goal progress.
- FP010-06 — Step progress visualization.
- FP010-07 — Daily goal completion status.
- FP010-08 — Official 5,000-step program threshold.
- FP010-09 — Personal goal comparison.
- FP010-10 — Selected activity date.
- FP010-11 — Daily activity details.
- FP010-12 — Health data source information.
- FP010-13 — Last synchronization timestamp.
- FP010-14 — Synchronization status.
- FP010-15 — Mobile synchronization action.
- FP010-16 — Missing-data indicators.
- FP010-17 — Rejected or unresolved activity indicators where appropriate.
- FP010-18 — Daily qualifying-day status.
- FP010-19 — Cross-platform activity consistency.
- FP010-20 — Activity refresh experience.

### Primary Experience

The daily step-tracking experience shall prioritize:

- Current daily step count.
- Progress toward the official daily requirement.
- Goal completion.
- Reliable synchronization status.

The official incentive requirement shall remain distinguishable from personal activity goals.

### Dependencies

- FP007 — Health Platform Integration.
- FP008 — Health Data Synchronization.
- FP009 — Step Data Validation & Integrity.
- FP012 — Personal Activity Goals.
- FP016 — Rewards & Incentive Programs.

---

## FP011 — Activity History

**Domain:** Activity Tracking

**Classification:** Core

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with access to historical activity records and historical daily goal completion.

### Functional Capabilities

- FP011-01 — Daily activity history.
- FP011-02 — Weekly activity history.
- FP011-03 — Monthly activity history.
- FP011-04 — Annual activity history.
- FP011-05 — Activity calendar.
- FP011-06 — Calendar month navigation.
- FP011-07 — Date-range selection.
- FP011-08 — Historical daily step totals.
- FP011-09 — Historical eligible step totals.
- FP011-10 — Daily activity details.
- FP011-11 — Qualifying-day indicators.
- FP011-12 — Below-goal indicators.
- FP011-13 — Missing-data indicators.
- FP011-14 — Confirmed zero-activity indicators.
- FP011-15 — Historical synchronization status.
- FP011-16 — Historical record correction visibility.
- FP011-17 — Activity trend visualization.
- FP011-18 — Historical activity summary.
- FP011-19 — Program-period history.
- FP011-20 — Historical synchronization initiation from mobile.

### Primary Experiences

- Activity History List.
- Activity Calendar.
- Daily Activity Detail.
- Historical Activity Summary.

### Dependencies

- FP008 — Health Data Synchronization.
- FP009 — Step Data Validation & Integrity.
- FP010 — Step Tracking.
- FP016 — Rewards & Incentive Programs.

---

## FP012 — Personal Activity Goals

**Domain:** Activity Tracking

**Classification:** Supporting

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Allow employees to establish personal activity objectives independently of official County incentive requirements.

### Functional Capabilities

- FP012-01 — Personal daily step goal.
- FP012-02 — Personal weekly step goal.
- FP012-03 — Goal creation.
- FP012-04 — Goal modification.
- FP012-05 — Goal activation.
- FP012-06 — Goal deactivation.
- FP012-07 — Goal progress tracking.
- FP012-08 — Goal completion status.
- FP012-09 — Goal completion history.
- FP012-10 — Personal goal reminders.
- FP012-11 — Personal goal summaries.
- FP012-12 — Personal goal milestones.

### Business Rules

Personal goals shall not change the employee's official County wellness incentive qualification requirements.

An employee may have a personal step goal that differs from the official daily program threshold.

### Dependencies

- FP010 — Step Tracking.
- FP011 — Activity History.
- FP022 — Notifications & Reminders.

---

## FP013 — Employee Wellness Dashboard

**Domain:** Employee Experience

**Classification:** Core

**Applications:** WEB, AND, IOS, API

### Definition

Provide a centralized employee landing experience displaying the most relevant wellness activity, program participation, and incentive progress.

### Functional Capabilities

- FP013-01 — Employee dashboard overview.
- FP013-02 — Today's step count.
- FP013-03 — Daily goal progress.
- FP013-04 — Daily goal completion.
- FP013-05 — Recent activity.
- FP013-06 — Weekly activity overview.
- FP013-07 — Active wellness programs.
- FP013-08 — Incentive progress.
- FP013-09 — Qualifying-day count.
- FP013-10 — Remaining qualifying days.
- FP013-11 — Program completion percentage.
- FP013-12 — Upcoming program deadlines.
- FP013-13 — Health connection status.
- FP013-14 — Last synchronization information.
- FP013-15 — Synchronization issue indicators.
- FP013-16 — Notifications.
- FP013-17 — Wellness announcements.
- FP013-18 — Quick access actions.
- FP013-19 — Active challenges, if enabled.
- FP013-20 — Recent achievements, if enabled.
- FP013-21 — Activity comparison, if enabled.

### Design Principles

The dashboard shall provide immediate access to the employee's daily steps and annual incentive progress without requiring navigation through multiple application pages.

### Dependencies

- FP003 — User Profile.
- FP010 — Step Tracking.
- FP011 — Activity History.
- FP015 — Wellness Programs.
- FP016 — Rewards & Incentive Programs.
- FP022 — Notifications & Reminders.

---

## FP014 — Activity Insights & Summaries

**Domain:** Activity Analytics

**Classification:** Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with meaningful summaries and historical insights into personal activity and wellness progress.

### Functional Capabilities

- FP014-01 — Weekly activity summaries.
- FP014-02 — Monthly activity summaries.
- FP014-03 — Annual activity summaries.
- FP014-04 — Total recorded steps.
- FP014-05 — Total eligible steps.
- FP014-06 — Average daily steps.
- FP014-07 — Most active days.
- FP014-08 — Daily goal completion rate.
- FP014-09 — Personal activity trends.
- FP014-10 — Period-to-period comparisons.
- FP014-11 — Qualifying-day trends.
- FP014-12 — Personal goal performance.
- FP014-13 — Scheduled activity summaries.
- FP014-14 — Activity summary notifications.

### Scope Notes

Basic historical totals may be included in FP011 without requiring the complete Activity Insights feature.

Advanced activity insights and automatically generated reports remain subject to Version 1.0 prioritization.

### Dependencies

- FP010 — Step Tracking.
- FP011 — Activity History.
- FP012 — Personal Activity Goals.
- FP016 — Rewards & Incentive Programs.

---

# 7. Wellness Programs, Rewards, and Engagement

## FP015 — Wellness Programs

**Domain:** Wellness Programs

**Classification:** Core

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide a configurable framework for employee participation in County-sponsored wellness programs.

The annual step-based incentive program shall represent the initial implementation of the wellness program framework.

### Functional Capabilities

- FP015-01 — Wellness program directory.
- FP015-02 — Available wellness programs.
- FP015-03 — Wellness program details.
- FP015-04 — Program descriptions.
- FP015-05 — Program requirements.
- FP015-06 — Program eligibility.
- FP015-07 — Program enrollment.
- FP015-08 — Program participation status.
- FP015-09 — Program start date.
- FP015-10 — Program end date.
- FP015-11 — Program objectives.
- FP015-12 — Program progress.
- FP015-13 — Program completion.
- FP015-14 — Active wellness programs.
- FP015-15 — Upcoming wellness programs.
- FP015-16 — Historical wellness programs.
- FP015-17 — Program announcements.
- FP015-18 — Program deadlines.
- FP015-19 — Multiple program participation.
- FP015-20 — Program participation history.

### Business Principles

Wellness programs shall be configurable and shall not be permanently restricted to the initial step-based incentive program.

Future program types may incorporate additional approved activity and wellness requirements.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP010 — Step Tracking.
- FP016 — Rewards & Incentive Programs.
- FP027 — Wellness Program Administration.

---

## FP016 — Rewards & Incentive Programs

**Domain:** Wellness Incentives

**Classification:** Core

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees and authorized administrators with the capabilities required to establish, track, verify, and report wellness incentive qualification.

### Initial 2027 Incentive Program

| Requirement | Value |
|---|---|
| Program Year | 2027 |
| Start Date | January 1, 2027 |
| End Date | September 30, 2027 |
| Total Program Days | 273 |
| Daily Step Requirement | 5,000 eligible steps |
| Required Qualifying Days | 220 |
| Qualification Thresholds | One |
| Eligible Population | All Ventura County employees |

### Functional Capabilities

- FP016-01 — Available incentive programs.
- FP016-02 — Incentive program details.
- FP016-03 — Incentive qualification requirements.
- FP016-04 — Daily activity threshold.
- FP016-05 — Required qualifying days.
- FP016-06 — Qualifying-day calculation.
- FP016-07 — Completed qualifying days.
- FP016-08 — Remaining qualifying days.
- FP016-09 — Incentive progress percentage.
- FP016-10 — Program-period progress.
- FP016-11 — Historical qualifying days.
- FP016-12 — Remaining program days.
- FP016-13 — Incentive deadlines.
- FP016-14 — Incentive activity requirement completion.
- FP016-15 — Pending verification status.
- FP016-16 — Verified qualification status.
- FP016-17 — Approved incentive status where applicable.
- FP016-18 — Incentive participation history.
- FP016-19 — Historical incentive calculation.
- FP016-20 — Activity correction recalculation.
- FP016-21 — Approved exception handling.
- FP016-22 — Approved alternative qualification criteria.
- FP016-23 — Incentive verification.
- FP016-24 — Incentive qualification reporting.
- FP016-25 — Incentive configuration history.

### Business Rules

- A qualifying day is a program day containing at least 5,000 eligible steps under the initial program configuration.
- An employee may receive no more than one qualifying day for a single calendar day under the initial program rules.
- Steps recorded outside the applicable program period shall not contribute toward program qualification.
- Identifiable manually entered steps shall not contribute toward incentive qualification.
- An employee satisfies the initial activity requirement by completing at least 220 qualifying days.
- Activity requirement completion shall remain distinct from final reward approval or distribution.
- Program dates and qualification thresholds shall be configurable.

### Scope Boundaries

Direct financial reward distribution and integration with the County's existing secured incentive website are not established Version 1.0 requirements.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP009 — Step Data Validation & Integrity.
- FP010 — Step Tracking.
- FP011 — Activity History.
- FP015 — Wellness Programs.
- FP027 — Wellness Program Administration.
- FP028 — Reporting & Data Export.

---

## FP017 — Achievements & Milestones

**Domain:** Wellness Engagement

**Classification:** Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Recognize employee progress and wellness participation through personal milestones and activity accomplishments.

### Functional Capabilities

- FP017-01 — Daily goal accomplishments.
- FP017-02 — Cumulative step milestones.
- FP017-03 — Consecutive qualifying-day streaks.
- FP017-04 — Personal goal milestones.
- FP017-05 — Wellness program milestones.
- FP017-06 — Challenge accomplishments.
- FP017-07 — Achievement history.
- FP017-08 — Milestone notifications.
- FP017-09 — Achievement visibility preferences.

### Scope Notes

Achievements and milestone recognition shall not determine official incentive qualification unless explicitly configured as part of an approved program.

A badge or gamification system is not assumed to be a Version 1.0 requirement.

### Dependencies

- FP010 — Step Tracking.
- FP011 — Activity History.
- FP012 — Personal Activity Goals.
- FP015 — Wellness Programs.
- FP018 — Challenges, if enabled.

---

## FP018 — Challenges

**Domain:** Wellness Engagement

**Classification:** Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Enable employees to participate in time-bound individual, group, or agency wellness challenges.

### Functional Capabilities

- FP018-01 — Challenge directory.
- FP018-02 — Available challenges.
- FP018-03 — Challenge details.
- FP018-04 — Challenge eligibility.
- FP018-05 — Challenge enrollment.
- FP018-06 — Individual challenges.
- FP018-07 — Group challenges.
- FP018-08 — Agency challenges.
- FP018-09 — Challenge objectives.
- FP018-10 — Challenge rules.
- FP018-11 — Challenge dates.
- FP018-12 — Challenge progress.
- FP018-13 — Challenge participants.
- FP018-14 — Challenge completion.
- FP018-15 — Challenge rankings.
- FP018-16 — Challenge notifications.
- FP018-17 — Challenge invitations.
- FP018-18 — Challenge participation history.
- FP018-19 — Challenge administration.
- FP018-20 — Challenge communication, if enabled.

### Dependencies

- FP010 — Step Tracking.
- FP015 — Wellness Programs.
- FP019 — Leaderboards, if enabled.
- FP020 — Groups & Agencies.
- FP027 — Wellness Program Administration.

---

## FP019 — Leaderboards

**Domain:** Wellness Engagement

**Classification:** Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide approved comparative rankings for employees, groups, agencies, and challenge participants.

### Functional Capabilities

- FP019-01 — Individual leaderboards.
- FP019-02 — Group leaderboards.
- FP019-03 — Agency leaderboards.
- FP019-04 — Challenge leaderboards.
- FP019-05 — Daily rankings.
- FP019-06 — Weekly rankings.
- FP019-07 — Monthly rankings.
- FP019-08 — Program-period rankings.
- FP019-09 — Configurable ranking criteria.
- FP019-10 — Personal ranking.
- FP019-11 — Ranking history.
- FP019-12 — Leaderboard participation preferences.
- FP019-13 — Opt-in participation.
- FP019-14 — Privacy-aware display names.
- FP019-15 — Aggregate group rankings.
- FP019-16 — Ranking recalculation.

### Privacy Requirements

Individual employee activity rankings shall not automatically be publicly visible.

Leaderboard participation shall operate according to approved employee privacy policies and participation preferences.

### Dependencies

- FP009 — Step Data Validation & Integrity.
- FP010 — Step Tracking.
- FP018 — Challenges.
- FP020 — Groups & Agencies.
- FP005 — User Settings & Preferences.

---

# 8. Organizational Participation and Social Experiences

## FP020 — Groups & Agencies

**Domain:** Organizational Participation

**Classification:** Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Organize employees into County agencies, departments, wellness groups, and challenge teams to support organizational wellness participation.

### Functional Capabilities

- FP020-01 — Agency directory.
- FP020-02 — Department directory.
- FP020-03 — Employee agency membership.
- FP020-04 — Employee department membership.
- FP020-05 — Wellness group directory.
- FP020-06 — Wellness group details.
- FP020-07 — Group creation, where authorized.
- FP020-08 — Group membership management.
- FP020-09 — Group invitations.
- FP020-10 — Group enrollment.
- FP020-11 — Challenge team membership.
- FP020-12 — Group participation.
- FP020-13 — Agency participation.
- FP020-14 — Group activity summaries.
- FP020-15 — Aggregate agency activity summaries.
- FP020-16 — Group challenges.
- FP020-17 — Agency challenges.
- FP020-18 — Group leaderboards.
- FP020-19 — Agency leaderboards.
- FP020-20 — Group coordinator permissions.
- FP020-21 — Group communication integration.

### Scope Distinction

Basic employee agency association and administrative agency filtering are included in the identity and reporting requirements.

The optional classification applies to employee-facing groups, agency participation, team experiences, and associated engagement functionality.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP018 — Challenges, if enabled.
- FP019 — Leaderboards, if enabled.
- FP026 — User & Employee Administration.

---

## FP021 — Social & Community

**Domain:** Social Experiences

**Classification:** Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with approved social wellness experiences that encourage interaction, participation, and mutual motivation.

### Functional Capabilities

- FP021-01 — Employee discovery, where approved.
- FP021-02 — Employee social profiles.
- FP021-03 — Employee connections.
- FP021-04 — Connection requests.
- FP021-05 — Connection management.
- FP021-06 — Daily activity comparison.
- FP021-07 — Goal completion comparison.
- FP021-08 — Employee encouragement.
- FP021-09 — Challenge invitations.
- FP021-10 — Group participation invitations.
- FP021-11 — Social visibility preferences.
- FP021-12 — Social participation preferences.
- FP021-13 — Employee blocking.
- FP021-14 — Employee reporting.
- FP021-15 — Community moderation.
- FP021-16 — Direct messaging integration, if enabled.
- FP021-17 — Group communication integration, if enabled.

### Scope Notes

The initial stakeholder feedback emphasizes daily activity comparison, employee messaging, group chat, and agency chat.

A general-purpose social media feed or extensive activity-sharing platform is not established as a required capability.

### Dependencies

- FP003 — User Profile.
- FP005 — User Settings & Preferences.
- FP010 — Step Tracking.
- FP020 — Groups & Agencies.
- FP030 — Employee Messaging, if enabled.
- FP031 — Group & Agency Chat, if enabled.

---

## FP030 — Employee Messaging

**Domain:** Social Communication

**Classification:** Proposed / Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide approved private communication capabilities between participating employees.

### Functional Capabilities

- FP030-01 — Employee messaging access.
- FP030-02 — Conversation directory.
- FP030-03 — Direct conversation creation.
- FP030-04 — Message composition.
- FP030-05 — Message delivery.
- FP030-06 — Message reception.
- FP030-07 — Conversation history.
- FP030-08 — Unread message indicators.
- FP030-09 — Message notifications.
- FP030-10 — Conversation search, if approved.
- FP030-11 — Conversation muting.
- FP030-12 — Employee blocking.
- FP030-13 — Inappropriate message reporting.
- FP030-14 — Authorized moderation processes.
- FP030-15 — Message retention policy enforcement.
- FP030-16 — Cross-platform conversation synchronization.

### Governance Requirements

Employee messaging shall be subject to approved County communication, acceptable-use, privacy, moderation, and records management requirements.

Messaging shall not be implemented as an unrestricted public communication system.

### Dependencies

- FP003 — User Profile.
- FP021 — Social & Community.
- FP022 — Notifications & Reminders.
- FP029 — System Administration & Governance.

---

## FP031 — Group & Agency Chat

**Domain:** Social Communication

**Classification:** Proposed / Optional

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide approved shared conversation experiences for wellness groups, agencies, and challenge participants.

### Functional Capabilities

- FP031-01 — Group conversation directory.
- FP031-02 — Group conversation creation.
- FP031-03 — Agency conversations.
- FP031-04 — Challenge conversations.
- FP031-05 — Group message composition.
- FP031-06 — Group message delivery.
- FP031-07 — Conversation history.
- FP031-08 — Group conversation membership.
- FP031-09 — Membership-based access control.
- FP031-10 — Unread conversation indicators.
- FP031-11 — Group message notifications.
- FP031-12 — Group conversation muting.
- FP031-13 — Group coordinator controls.
- FP031-14 — Conversation moderation.
- FP031-15 — Message reporting.
- FP031-16 — Conversation archiving.
- FP031-17 — Records retention policy enforcement.

### Dependencies

- FP020 — Groups & Agencies.
- FP021 — Social & Community.
- FP022 — Notifications & Reminders.
- FP030 — Employee Messaging.
- FP029 — System Administration & Governance.

---

# 9. Communication and Employee Support

## FP022 — Notifications & Reminders

**Domain:** Employee Communication

**Classification:** Supporting

**Applications:** WEB, AND, IOS, API, DATA

### Definition

Provide employees with relevant application notifications, wellness reminders, program communications, and synchronization alerts.

### Functional Capabilities

- FP022-01 — In-app notifications.
- FP022-02 — Android push notifications.
- FP022-03 — iOS push notifications.
- FP022-04 — Approved email notifications.
- FP022-05 — Notification center.
- FP022-06 — Unread notification indicators.
- FP022-07 — Notification history.
- FP022-08 — Notification read status.
- FP022-09 — Daily goal reminders.
- FP022-10 — Personal goal reminders.
- FP022-11 — Synchronization failure alerts.
- FP022-12 — Missing activity reminders.
- FP022-13 — Health authorization alerts.
- FP022-14 — Wellness program reminders.
- FP022-15 — Program deadline reminders.
- FP022-16 — Incentive progress notifications.
- FP022-17 — Incentive completion notifications.
- FP022-18 — Milestone notifications, if enabled.
- FP022-19 — Challenge notifications, if enabled.
- FP022-20 — Messaging notifications, if enabled.
- FP022-21 — Administrative announcement delivery.
- FP022-22 — Notification preferences.
- FP022-23 — Notification delivery history.
- FP022-24 — Administrative notification configuration integration.

### Dependencies

- FP005 — User Settings & Preferences.
- FP008 — Health Data Synchronization.
- FP010 — Step Tracking.
- FP015 — Wellness Programs.
- FP016 — Rewards & Incentive Programs.
- FP032 — Announcements & Communication Administration.

---

## FP023 — Help Center & Employee Support

**Domain:** Employee Support

**Classification:** Supporting

**Applications:** WEB, AND, IOS, API

### Definition

Provide employees with accessible instructions, troubleshooting resources, and support pathways for application usage and wellness program participation.

### Functional Capabilities

- FP023-01 — Help Center landing experience.
- FP023-02 — Getting started instructions.
- FP023-03 — Frequently asked questions.
- FP023-04 — Account access guidance.
- FP023-05 — Account recovery guidance.
- FP023-06 — Apple Health setup instructions.
- FP023-07 — Health Connect setup instructions.
- FP023-08 — Wearable integration instructions.
- FP023-09 — Companion application instructions.
- FP023-10 — Health permission troubleshooting.
- FP023-11 — Historical synchronization guidance.
- FP023-12 — Synchronization troubleshooting.
- FP023-13 — Missing-step troubleshooting.
- FP023-14 — Device replacement instructions.
- FP023-15 — Application reinstallation instructions.
- FP023-16 — Wellness program guidance.
- FP023-17 — Incentive qualification guidance.
- FP023-18 — Wellness Team contact information.
- FP023-19 — Employee support requests or approved support referral.
- FP023-20 — Application issue reporting.
- FP023-21 — Diagnostic information sharing with employee authorization.

### Dependencies

- FP006 — User Onboarding.
- FP007 — Health Platform Integration.
- FP008 — Health Data Synchronization.
- FP016 — Rewards & Incentive Programs.
- FP026 — User & Employee Administration.

---

## FP024 — Wellness Resources

**Domain:** Employee Resources

**Classification:** Supporting

**Applications:** WEB, AND, IOS

### Definition

Provide employees with convenient access to existing Ventura County wellness information and approved wellness resources.

### Initial Resource

Ventura County Wellness Website:

https://wellness.venturacounty.gov/

### Functional Capabilities

- FP024-01 — Wellness resources access.
- FP024-02 — County Wellness website link.
- FP024-03 — Approved external resource navigation.
- FP024-04 — Wellness Team contact information.
- FP024-05 — Wellness announcement access.

### Scope Boundaries

The initial stakeholder feedback indicates that a link to the existing County Wellness website is sufficient.

The following are not required for the initial implementation:

- Wellness content management system.
- Article authoring system.
- Educational content authoring.
- Wellness course management.
- Independent wellness event management.

Announcement creation and publication shall be addressed through FP032.

### Dependencies

- FP001 — Authenticated Application Shell.
- FP032 — Announcements & Communication Administration.

---

# 10. Wellness Administration and Governance

## FP025 — Administration Dashboard

**Domain:** Wellness Administration

**Classification:** Supporting

**Applications:** WEB, API, DATA

### Definition

Provide authorized Wellness administrators with a centralized overview of employee participation, wellness programs, incentive progress, and operational status.

### Functional Capabilities

- FP025-01 — Administration dashboard.
- FP025-02 — Registered employee count.
- FP025-03 — Active employee count.
- FP025-04 — Wellness program participant count.
- FP025-05 — Program enrollment statistics.
- FP025-06 — Program participation statistics.
- FP025-07 — Daily activity participation statistics.
- FP025-08 — Daily goal completion statistics.
- FP025-09 — Qualifying-day statistics.
- FP025-10 — Incentive requirement completion statistics.
- FP025-11 — Agency participation summaries.
- FP025-12 — Health integration statistics.
- FP025-13 — Synchronization status summaries.
- FP025-14 — Missing activity summaries.
- FP025-15 — Synchronization assistance indicators.
- FP025-16 — Active wellness program summaries.
- FP025-17 — Upcoming program deadlines.
- FP025-18 — Administrative announcements overview.
- FP025-19 — Outstanding support indicators.
- FP025-20 — Administrative quick actions.
- FP025-21 — Reporting access.

### Privacy Requirements

Administrative dashboard information shall primarily use aggregate metrics.

Access to individual employee activity records shall require appropriate authorization and an approved operational purpose.

### Dependencies

- FP026 — User & Employee Administration.
- FP027 — Wellness Program Administration.
- FP028 — Reporting & Data Export.
- FP029 — System Administration & Governance.

---

## FP026 — User & Employee Administration

**Domain:** Wellness Administration

**Classification:** Supporting

**Applications:** WEB, API, DATA

### Definition

Provide authorized administrators with the capabilities required to manage employee accounts, identity associations, eligibility, and employee support.

### Functional Capabilities

- FP026-01 — Employee directory.
- FP026-02 — Employee search.
- FP026-03 — Employee filtering.
- FP026-04 — Employee profile review.
- FP026-05 — Employee identity verification.
- FP026-06 — Employee ID management.
- FP026-07 — Employee username mapping.
- FP026-08 — Employee roster import.
- FP026-09 — Employee directory synchronization, where approved.
- FP026-10 — Employee agency assignment.
- FP026-11 — Employee department assignment.
- FP026-12 — Employee eligibility management.
- FP026-13 — Account activation.
- FP026-14 — Account deactivation.
- FP026-15 — Account suspension.
- FP026-16 — Duplicate account resolution.
- FP026-17 — Account recovery assistance.
- FP026-18 — Employee program membership review.
- FP026-19 — Program enrollment assistance.
- FP026-20 — Restricted employee activity review.
- FP026-21 — Health integration diagnostics.
- FP026-22 — Synchronization diagnostics.
- FP026-23 — Employee-reported issue investigation.
- FP026-24 — Authorized employee identity correction.
- FP026-25 — Employee administration audit history.

### Dependencies

- FP002 — User Authentication.
- FP003 — User Profile.
- FP004 — Employee Identity & Eligibility.
- FP008 — Health Data Synchronization.
- FP029 — System Administration & Governance.

---

## FP027 — Wellness Program Administration

**Domain:** Wellness Administration

**Classification:** Core

**Applications:** WEB, API, DATA

### Definition

Enable authorized Wellness administrators to configure and manage County wellness programs and incentive requirements without routine application code changes.

### Functional Capabilities

- FP027-01 — Wellness program directory.
- FP027-02 — Wellness program creation.
- FP027-03 — Wellness program editing.
- FP027-04 — Wellness program publication.
- FP027-05 — Wellness program activation.
- FP027-06 — Wellness program closure.
- FP027-07 — Wellness program archival.
- FP027-08 — Program description management.
- FP027-09 — Program date configuration.
- FP027-10 — Enrollment period configuration.
- FP027-11 — Program eligibility configuration.
- FP027-12 — Program activity requirement configuration.
- FP027-13 — Daily step threshold configuration.
- FP027-14 — Required qualifying-day configuration.
- FP027-15 — Incentive requirement configuration.
- FP027-16 — Program participant management.
- FP027-17 — Program progress monitoring.
- FP027-18 — Incentive qualification monitoring.
- FP027-19 — Approved exception management.
- FP027-20 — Approved alternative qualification configuration.
- FP027-21 — Incentive verification.
- FP027-22 — Reporting deadline configuration.
- FP027-23 — Historical correction cutoff configuration.
- FP027-24 — Program configuration history.
- FP027-25 — Program finalization.
- FP027-26 — Challenge administration, if enabled.
- FP027-27 — Program announcement integration.
- FP027-28 — Program report access.

### Key Requirements

The 2027 program shall be configurable using:

- January 1, 2027 start date.
- September 30, 2027 end date.
- 5,000 eligible steps per qualifying day.
- 220 required qualifying days.

Future programs shall be configurable without replacing or altering finalized historical program records outside approved correction processes.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP015 — Wellness Programs.
- FP016 — Rewards & Incentive Programs.
- FP028 — Reporting & Data Export.
- FP029 — System Administration & Governance.

---

## FP028 — Reporting & Data Export

**Domain:** Reporting and Analytics

**Classification:** Core

**Applications:** WEB, API, DATA

### Definition

Provide authorized Wellness administrators with configurable reporting and export capabilities for employee activity records, wellness program participation, and incentive qualification.

### Functional Capabilities

- FP028-01 — Reporting landing experience.
- FP028-02 — Employee daily step report.
- FP028-03 — Employee activity summary report.
- FP028-04 — Qualifying-day report.
- FP028-05 — Incentive qualification report.
- FP028-06 — Wellness program participation report.
- FP028-07 — Agency participation report.
- FP028-08 — Missing activity report.
- FP028-09 — Synchronization status report.
- FP028-10 — Custom date-range filtering.
- FP028-11 — Full program-period filtering.
- FP028-12 — Reporting without a specified date range.
- FP028-13 — Employee filtering.
- FP028-14 — Agency filtering.
- FP028-15 — Department filtering where available.
- FP028-16 — Wellness program filtering.
- FP028-17 — Incentive qualification filtering, subject to confirmation.
- FP028-18 — Total activity filtering, subject to confirmation.
- FP028-19 — Qualifying-day filtering, subject to confirmation.
- FP028-20 — CSV export generation.
- FP028-21 — Employee-per-row reporting.
- FP028-22 — Dynamic date-column generation.
- FP028-23 — Report preview.
- FP028-24 — Large export processing.
- FP028-25 — Export download.
- FP028-26 — Export history.
- FP028-27 — Export authorization.
- FP028-28 — Export auditing.
- FP028-29 — Report calculation consistency.
- FP028-30 — Finalized report handling.

### Initial CSV Export Definition

The initial CSV export shall support the stakeholder-provided employee-per-row format.

| Column | Field |
|---|---|
| 1 | EEID |
| 2 | Username |
| 3 | First Name |
| 4 | Last Name |
| 5 | Date Range |
| 6 | # days 5,000+ |
| 7 onward | Individual activity date columns |

The daily activity date columns shall be generated based on the applicable reporting period.

Each date column shall contain the employee's applicable daily step total according to the approved reporting rules.

### Reporting Decisions Requiring Confirmation

- Employee username source.
- Exact date formatting.
- Date Range field formatting.
- Missing versus zero activity representation.
- Eligible versus raw recorded step totals.
- Qualifying-day calculation period.
- Meaning of total filters.
- Inclusion of employees without activity.
- Additional agency or department fields.
- Historical report corrections.
- Finalized report retention.
- Report file naming conventions.

### Architectural Requirements

Underlying activity records should remain independent of the pivoted CSV presentation.

The reporting service shall transform normalized employee activity information into the stakeholder-required export structure.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP009 — Step Data Validation & Integrity.
- FP010 — Step Tracking.
- FP011 — Activity History.
- FP016 — Rewards & Incentive Programs.
- FP026 — User & Employee Administration.
- FP027 — Wellness Program Administration.
- FP029 — System Administration & Governance.

---

## FP029 — System Administration & Governance

**Domain:** Platform Governance

**Classification:** Supporting — Production Release Requirement

**Applications:** WEB, API, DATA, OPS

### Definition

Provide the security, operational, configuration, governance, and administrative capabilities required to operate and maintain the platform.

### Functional Capabilities

- FP029-01 — System administration access.
- FP029-02 — Role management.
- FP029-03 — Permission management.
- FP029-04 — Role assignment.
- FP029-05 — Scoped administrative permissions.
- FP029-06 — Application configuration.
- FP029-07 — Feature configuration.
- FP029-08 — Feature availability controls.
- FP029-09 — Administrative audit logs.
- FP029-10 — Authentication audit logs.
- FP029-11 — Sensitive data access auditing.
- FP029-12 — Reporting and export auditing.
- FP029-13 — Program configuration auditing.
- FP029-14 — Activity correction auditing.
- FP029-15 — Consent management.
- FP029-16 — Privacy request management.
- FP029-17 — Data retention configuration.
- FP029-18 — Records lifecycle management.
- FP029-19 — Health integration monitoring.
- FP029-20 — Synchronization monitoring.
- FP029-21 — Background service monitoring.
- FP029-22 — Application health monitoring.
- FP029-23 — Operational diagnostics.
- FP029-24 — Security event monitoring.
- FP029-25 — Incident management support.
- FP029-26 — Application version management.
- FP029-27 — Supported application version controls.
- FP029-28 — Environment configuration.
- FP029-29 — Backup and recovery support.
- FP029-30 — Moderation governance, if applicable.

### Governance Principles

- Least-privilege authorization.
- Data minimization.
- Separation of administrative responsibilities.
- Protection of employee activity information.
- Traceable administrative operations.
- Controlled reporting and data exports.
- Compliance with applicable County policies.
- Secure operational support.

### Dependencies

All platform features shall comply with the security and governance capabilities established through FP029.

---

## FP032 — Announcements & Communication Administration

**Domain:** Communication Administration

**Classification:** Supporting; Proposed Feature Packet Boundary

**Applications:** WEB, API, DATA

### Definition

Provide authorized Wellness administrators with the ability to communicate announcements to employees and configure approved application notifications.

### Functional Capabilities

- FP032-01 — Announcement management.
- FP032-02 — Announcement creation.
- FP032-03 — Announcement editing.
- FP032-04 — Announcement preview.
- FP032-05 — Announcement publication.
- FP032-06 — Announcement expiration.
- FP032-07 — Announcement archival.
- FP032-08 — Employee announcement display.
- FP032-09 — Program-specific announcements.
- FP032-10 — Notification configuration.
- FP032-11 — Automated reminder configuration.
- FP032-12 — Enable or disable approved notification types.
- FP032-13 — Notification frequency controls.
- FP032-14 — Communication history.
- FP032-15 — Administrative communication audit history.
- FP032-16 — Announcement scheduling, if approved.
- FP032-17 — Audience targeting, if approved.
- FP032-18 — Agency-based communication, if approved.
- FP032-19 — Program participant communication, if approved.
- FP032-20 — Delivery-channel selection, if approved.
- FP032-21 — Notification delivery status.

### Key Requirements

Authorized Wellness administrators shall be able to control approved notifications sent to employees.

Authorized Wellness administrators shall be able to create and publish wellness announcements.

Advanced scheduling, audience segmentation, and delivery-channel configuration remain subject to feature discovery.

### Dependencies

- FP004 — Employee Identity & Eligibility.
- FP015 — Wellness Programs.
- FP022 — Notifications & Reminders.
- FP024 — Wellness Resources.
- FP029 — System Administration & Governance.

---

# 11. Application Capability Matrix

The following matrix defines the preliminary distribution of Feature Packets across the platform applications and shared backend services.

| Feature Packet | Web | Android | iOS | Backend |
|---|---|---|---|---|
| FP000 — Quality Engineering | Yes | Yes | Yes | Yes |
| FP001 — Application Shell | Yes | Yes | Yes | Support |
| FP002 — Authentication | Yes | Yes | Yes | Yes |
| FP003 — User Profile | Yes | Yes | Yes | Yes |
| FP004 — Employee Identity | Yes | Yes | Yes | Yes |
| FP005 — Settings | Yes | Yes | Yes | Yes |
| FP006 — Onboarding | Yes | Yes | Yes | Yes |
| FP007 — Health Integration | Status Only | Yes | Yes | Yes |
| FP008 — Health Synchronization | Status Only | Yes | Yes | Yes |
| FP009 — Data Integrity | Results | Yes | Yes | Yes |
| FP010 — Step Tracking | Yes | Yes | Yes | Yes |
| FP011 — Activity History | Yes | Yes | Yes | Yes |
| FP012 — Personal Goals | Yes | Yes | Yes | Yes |
| FP013 — Employee Dashboard | Yes | Yes | Yes | Yes |
| FP014 — Activity Insights | Yes | Yes | Yes | Yes |
| FP015 — Wellness Programs | Yes | Yes | Yes | Yes |
| FP016 — Rewards & Incentives | Yes | Yes | Yes | Yes |
| FP017 — Achievements | Yes | Yes | Yes | Yes |
| FP018 — Challenges | Yes | Yes | Yes | Yes |
| FP019 — Leaderboards | Yes | Yes | Yes | Yes |
| FP020 — Groups & Agencies | Yes | Yes | Yes | Yes |
| FP021 — Social & Community | Yes | Yes | Yes | Yes |
| FP022 — Notifications | Yes | Yes | Yes | Yes |
| FP023 — Help & Support | Yes | Yes | Yes | Support |
| FP024 — Wellness Resources | Yes | Yes | Yes | Support |
| FP025 — Admin Dashboard | Yes | No | No | Yes |
| FP026 — Employee Administration | Yes | No | No | Yes |
| FP027 — Program Administration | Yes | No | No | Yes |
| FP028 — Reporting & Export | Yes | No | No | Yes |
| FP029 — System Administration | Yes | No | No | Yes |
| FP030 — Employee Messaging | Yes | Yes | Yes | Yes |
| FP031 — Group & Agency Chat | Yes | Yes | Yes | Yes |
| FP032 — Communication Administration | Yes | No | No | Yes |

The matrix represents intended capability distribution if the associated Feature Packet is approved and enabled.

---

# 12. Preliminary Application Information Architecture

## 12.1 Employee Web Application

The employee-facing Angular Web Application may include the following application areas.

| Application Area | Associated Feature Packets |
|---|---|
| Home | FP013 |
| Activity | FP010, FP011, FP012, FP014 |
| Wellness Programs | FP015 |
| Rewards | FP016 |
| Achievements | FP017 |
| Challenges | FP018 |
| Leaderboards | FP019 |
| Groups & Agencies | FP020 |
| Community | FP021 |
| Messages | FP030, FP031 |
| Notifications | FP022 |
| Resources | FP024 |
| My Profile | FP003 |
| Settings | FP005 |
| Health Connections | FP007, FP008 — Status and guidance |
| Help & Support | FP023 |

## 12.2 Android Application

The Android Application shall provide the employee-facing functionality established for the platform, with additional native capabilities including:

- Android Health Connect integration.
- Health Connect permission setup.
- Health platform connection management.
- Native activity retrieval.
- Historical activity synchronization.
- Supported background synchronization.
- Offline synchronization.
- Native push notifications.
- Device-specific troubleshooting.

The Android Application Guide shall establish the final mobile navigation hierarchy.

## 12.3 iOS Application

The iOS Application shall provide the employee-facing functionality established for the platform, with additional native capabilities including:

- Apple HealthKit integration.
- HealthKit authorization setup.
- Apple Health connection management.
- Native activity retrieval.
- Historical activity synchronization.
- Supported background synchronization.
- Offline synchronization.
- Native push notifications.
- Device-specific troubleshooting.

The iOS Application Guide shall establish the final mobile navigation hierarchy.

## 12.4 Wellness Administration Web Application Experience

| Administration Area | Associated Feature Packets |
|---|---|
| Administration Dashboard | FP025 |
| Employees | FP026 |
| Agencies | FP004, FP020, FP026 |
| Groups | FP020 |
| Activity Records | FP009, FP026, FP028 |
| Wellness Programs | FP027 |
| Incentive Programs | FP016, FP027 |
| Challenges | FP018, FP027 |
| Reports & Exports | FP028 |
| Announcements | FP032 |
| Notification Management | FP032 |
| Health Integrations | FP007, FP008, FP029 |
| Employee Support | FP023, FP026 |
| System Administration | FP029 |

### Navigation Principles

- Navigation shall be role-aware.
- Optional features shall not appear unless approved and enabled.
- Employee and administrative experiences shall remain appropriately separated.
- Mobile navigation shall prioritize frequently accessed wellness activity.
- Related Feature Packets may be combined within a unified application experience.
- Feature Packet boundaries shall not dictate unnecessary navigation complexity.

---

# 13. Shared Platform Entities

The Feature Inventory establishes the following preliminary conceptual entities.

These entities shall be further defined through the Platform Data Architecture Guide.

## 13.1 Identity and Organization

- User.
- Employee.
- User Profile.
- Employee Identity.
- Agency.
- Department.
- User Role.
- Permission.
- User Preference.
- User Consent.

## 13.2 Health Integration and Activity

- Health Connection.
- Health Data Source.
- Health Device.
- Activity Record.
- Activity Validation Record.
- Daily Activity Summary.
- Activity Goal.
- Goal Progress.
- Synchronization Session.
- Synchronization Event.
- Synchronization Error.
- Activity Eligibility Policy.

## 13.3 Wellness Programs and Incentives

- Wellness Program.
- Program Configuration.
- Program Enrollment.
- Program Requirement.
- Incentive Program.
- Incentive Requirement.
- Qualifying Day.
- Incentive Progress.
- Incentive Verification.
- Incentive Qualification.
- Program Exception.
- Program Configuration Version.

## 13.4 Engagement and Social

- Achievement.
- Milestone.
- Challenge.
- Challenge Participant.
- Challenge Team.
- Leaderboard.
- Leaderboard Entry.
- Wellness Group.
- Group Membership.
- Employee Connection.
- Conversation.
- Conversation Participant.
- Message.

## 13.5 Communication and Administration

- Notification.
- Notification Preference.
- Notification Configuration.
- Notification Delivery.
- Announcement.
- Announcement Audience.
- Support Request or Referral.
- Report Definition.
- Report Execution.
- Export Record.
- Audit Event.
- System Configuration.
- Feature Configuration.

Conceptual entities do not imply that each entity requires an independent database table, API resource, or user interface.

The final data model shall be established during system architecture.

---

# 14. Feature Dependency Architecture

## 14.1 Identity Foundation

The employee identity foundation shall establish:

FP002 — User Authentication

→ FP004 — Employee Identity & Eligibility

→ FP003 — User Profile

→ FP005 — User Settings & Preferences

→ FP006 — User Onboarding

These features establish the employee account and verified identity required for subsequent wellness participation.

## 14.2 Health Integration and Activity Pipeline

FP007 — Health Platform Integration

→ FP008 — Health Data Synchronization

→ FP009 — Step Data Validation & Integrity

→ FP010 — Step Tracking

→ FP011 — Activity History

This dependency chain represents the primary activity-data pipeline.

## 14.3 Wellness Incentive Pipeline

Verified Employee Identity

+ Validated Daily Activity

+ Configured Wellness Program Requirements

→ FP016 — Rewards & Incentive Programs

→ FP028 — Reporting & Data Export

Authoritative incentive calculations shall utilize validated employee activity records and applicable program configuration.

## 14.4 Employee Experience

The Employee Wellness Dashboard shall aggregate capabilities from:

- User Profile.
- Step Tracking.
- Activity History.
- Personal Activity Goals.
- Wellness Programs.
- Rewards & Incentive Programs.
- Notifications.
- Health Integration.
- Optional engagement features.

## 14.5 Administrative Experience

The Administration Dashboard shall aggregate authorized information from:

- Employee Administration.
- Wellness Program Administration.
- Activity Records.
- Incentive Qualification.
- Reporting.
- Health Synchronization.
- Communication Administration.
- Platform Operations.

## 14.6 Optional Engagement Dependencies

The optional engagement capabilities shall be established through progressive dependency relationships.

Groups & Agencies → Group Challenges → Group Leaderboards.

User Profiles → Social Connections → Employee Messaging.

Groups & Agencies → Group & Agency Chat.

Optional engagement features shall not become dependencies of the core step-tracking and incentive qualification pipeline.

## 14.7 Cross-Cutting Dependencies

The following capabilities apply across the entire platform:

- FP000 — Quality Engineering.
- FP001 — Authenticated Application Shell.
- FP002 — User Authentication.
- FP029 — System Administration & Governance.
- Shared Platform Design System.
- Shared Backend Services.
- Shared Data Architecture.

---

# 15. Preliminary Implementation Priority

Feature Packet identifiers represent stable inventory identifiers and do not necessarily establish implementation order.

The final implementation sequence shall be established through the GRD Foundation Wave Plan and Version 1.0 Feature Packet Implementation Plan.

## Priority Group 1 — Application Foundation

- FP000 — Quality Engineering.
- FP001 — Authenticated Application Shell.
- FP002 — User Authentication.
- FP003 — User Profile.
- FP004 — Employee Identity & Eligibility.
- FP005 — User Settings & Preferences.
- FP029 — Foundational System Governance.

## Priority Group 2 — Health Integration and Technical Feasibility

- FP007 — Health Platform Integration.
- FP008 — Health Data Synchronization.
- FP009 — Step Data Validation & Integrity.

Health integration feasibility work should begin during Foundation Waves rather than waiting for completion of all employee-facing application features.

## Priority Group 3 — Core Employee Experience

- FP006 — User Onboarding.
- FP010 — Step Tracking.
- FP011 — Activity History.
- FP013 — Employee Wellness Dashboard.
- FP012 — Personal Activity Goals.

## Priority Group 4 — Wellness Programs and Incentives

- FP015 — Wellness Programs.
- FP016 — Rewards & Incentive Programs.
- FP027 — Wellness Program Administration.

## Priority Group 5 — Administration and Reporting

- FP025 — Administration Dashboard.
- FP026 — User & Employee Administration.
- FP028 — Reporting & Data Export.
- FP029 — Remaining System Administration & Governance.

## Priority Group 6 — Communication and Support

- FP022 — Notifications & Reminders.
- FP023 — Help Center & Employee Support.
- FP024 — Wellness Resources.
- FP032 — Announcements & Communication Administration.

## Priority Group 7 — Optional Employee Engagement

- FP014 — Activity Insights & Summaries.
- FP017 — Achievements & Milestones.
- FP018 — Challenges.
- FP019 — Leaderboards.
- FP020 — Groups & Agencies.
- FP021 — Social & Community.
- FP030 — Employee Messaging.
- FP031 — Group & Agency Chat.

Optional engagement features shall be prioritized according to stakeholder requirements, available development capacity, privacy considerations, operational support requirements, and target release dates.

---

# 16. Critical End-to-End User Journeys

The Feature Inventory shall support the following initial end-to-end platform journeys.

## Journey 001 — Employee Registration and Identity

1. Employee accesses the application.
2. Employee authenticates or registers.
3. Employee identity is verified.
4. Employee account is established.
5. Employee profile is available.
6. Employee accesses the authenticated application.

Associated Feature Packets: FP001, FP002, FP003, FP004, FP006.

## Journey 002 — Initial Health Connection

1. Employee begins health connection setup.
2. Employee receives appropriate platform instructions.
3. Employee grants the required health permissions.
4. Application accesses authorized activity records.
5. Initial historical synchronization begins.
6. Activity records are validated.
7. Daily activity totals become available.
8. Employee receives synchronization confirmation.

Associated Feature Packets: FP006, FP007, FP008, FP009, FP010.

## Journey 003 — Daily Step Tracking

1. Employee records activity through a supported device.
2. Activity becomes available through HealthKit or Health Connect.
3. The mobile application retrieves and synchronizes activity.
4. Activity records are validated and reconciled.
5. Daily eligible step totals are calculated.
6. Daily goal progress is updated.
7. Employee views current step activity.
8. Official qualifying-day progress is updated.

Associated Feature Packets: FP007, FP008, FP009, FP010, FP013, FP016.

## Journey 004 — Historical Activity Recovery

1. Employee returns after a period of application inactivity.
2. Application identifies historical synchronization requirements.
3. Available authorized historical records are retrieved.
4. Activity records are validated and deduplicated.
5. Historical daily totals are reconciled.
6. Qualifying days are recalculated.
7. Historical activity and incentive progress are updated.
8. Employee views recovered activity.

Associated Feature Packets: FP007, FP008, FP009, FP011, FP016.

## Journey 005 — Incentive Qualification

1. Employee participates in an active wellness program.
2. Employee accumulates eligible daily activity.
3. The platform calculates qualifying days.
4. Employee monitors progress.
5. Employee reaches the required qualifying-day threshold.
6. The platform records activity requirement completion.
7. Authorized administrators review qualification.
8. Qualification records become available for reporting.

Associated Feature Packets: FP010, FP011, FP015, FP016, FP027, FP028.

## Journey 006 — Administrative CSV Export

1. Administrator authenticates.
2. Administrator accesses reporting.
3. Administrator selects reporting parameters.
4. Administrator selects the applicable reporting period and filters.
5. The platform retrieves authorized employee records.
6. The platform calculates applicable qualifying-day totals.
7. The platform generates the employee-per-row CSV.
8. Administrator downloads the report.
9. The export operation is audited.

Associated Feature Packets: FP002, FP025, FP028, FP029.

## Journey 007 — Wellness Program Configuration

1. Administrator accesses Wellness Program Administration.
2. Administrator creates or configures a wellness program.
3. Administrator defines program dates.
4. Administrator defines activity requirements.
5. Administrator defines incentive qualification criteria.
6. Administrator publishes the program.
7. Eligible employees can access the program.
8. Employee progress is evaluated against the program configuration.

Associated Feature Packets: FP015, FP016, FP027, FP029.

## Journey 008 — Synchronization Issue Resolution

1. Employee encounters a synchronization issue.
2. Application displays an actionable status.
3. Employee accesses troubleshooting guidance.
4. Employee restores required permissions or connectivity.
5. Application retries synchronization.
6. Historical activity is reconciled.
7. Employee confirms activity recovery.
8. Support personnel investigate unresolved issues when necessary.

Associated Feature Packets: FP007, FP008, FP009, FP022, FP023, FP026.

## Journey 009 — Administrative Wellness Announcement

1. Administrator accesses communication administration.
2. Administrator creates an announcement.
3. Administrator configures approved delivery settings.
4. Administrator publishes the announcement.
5. Employees receive the announcement through enabled channels.
6. Employees access announcement details.
7. Communication activity is recorded.

Associated Feature Packets: FP022, FP024, FP032.

---

# 17. Future Platform Feature Inventory

The following functional areas represent potential expansion beyond the initial step-tracking and wellness incentive platform.

Future feature identifiers shall be assigned through subsequent version definitions.

| Future Feature | Description |
|---|---|
| Distance Tracking | Walking and running distance tracking |
| Workout Tracking | Exercise and workout activity records |
| Active Minutes | Daily and historical active-minute tracking |
| Expanded Activity Goals | Goals based on additional approved activity types |
| Sleep Tracking | Voluntary personal sleep activity tracking |
| Hydration Tracking | Personal hydration records and goals |
| Nutrition Tracking | Voluntary personal nutrition tracking |
| Weight Management | Voluntary personal weight goals and progress |
| Personal Health Measurements | Additional approved personal wellness measurements |
| Personal Wellness Insights | Individual wellness trends and summaries |
| Mental Wellness Resources | Approved educational and wellness resources |
| Wellness Assessments | Voluntary wellness questionnaires and assessments |
| Wellness Education | Courses, lessons, and educational programs |
| Wellness Events | Wellness event discovery and registration |
| Wellness Campaigns | County wellness initiatives and campaigns |
| Wellness Coaching | Approved personal wellness guidance |
| Advanced Wellness Programs | Multiple activity types and configurable qualification criteria |
| Expanded Incentive Programs | Additional incentive structures |
| Rewards Redemption | Approved reward selection and redemption |
| County Incentive Integration | Secure transfer of verified incentive records |
| HR System Integration | Additional authorized employee lifecycle integration |
| Enterprise SSO | County-wide authentication if not delivered in Version 1.0 |
| Expanded Wearable Integration | Additional approved health platforms or direct integrations |
| Wellness Surveys | Employee feedback and program evaluation |
| Advanced Organizational Analytics | Privacy-preserving wellness program analysis |
| AI Wellness Assistant | Approved intelligent wellness information and assistance |

Expansion into additional health measurements shall require separate privacy, security, consent, legal, and County governance review.

---

# 18. Cross-Cutting Platform Requirements

The following requirements apply across the approved Feature Packet inventory.

## 18.1 Security

- Secure authentication.
- Role-based authorization.
- Least-privilege access.
- Secure session management.
- Encryption in transit.
- Encryption at rest.
- Secure credential management.
- Administrative auditing.
- Vulnerability management.

## 18.2 Privacy

- Employee activity data minimization.
- Approved purposes for data collection.
- Appropriate health authorization and consent.
- Restricted employee information access.
- Social visibility controls.
- Approved data retention policies.
- Approved data deletion and archival processes.
- No commercial advertising or advertising-based use of health information.

## 18.3 Accessibility

- Accessible application navigation.
- Accessible forms.
- Accessible activity visualizations.
- Screen reader compatibility.
- Appropriate color contrast.
- Keyboard accessibility for Web.
- Accessible native mobile interactions.
- Clear status, error, and progress communication.

## 18.4 Data Integrity

- Unique employee identity.
- Idempotent data ingestion.
- Duplicate prevention.
- Activity provenance.
- Consistent daily activity calculations.
- Consistent incentive calculations.
- Historical reconciliation.
- Auditable corrections.

## 18.5 Reliability

- Synchronization recovery.
- Network interruption handling.
- Offline operation where appropriate.
- Retry mechanisms.
- Operational monitoring.
- Appropriate backup and recovery.

## 18.6 Cross-Platform Consistency

- Shared employee identity.
- Shared activity records.
- Shared program records.
- Shared incentive progress.
- Shared business rules.
- Shared security policies.
- Consistent design standards.

## 18.7 Quality Engineering

- Functional acceptance criteria.
- Automated testing.
- API validation.
- Integration validation.
- Physical-device validation.
- Regression testing.
- Accessibility validation.
- Security validation.
- Production readiness verification.

---

# 19. Feature Packet Documentation Requirements

Each approved Feature Packet shall establish a corresponding GRD documentation and implementation structure.

The recommended Feature Packet documentation structure is:

- feature.definition.md
- feature.production-readiness.md
- repository.context.md
- architecture.context.md
- feature.audit.md
- feature.architecture.md
- implementation.plan.md
- testing.plan.md
- implementation.status.md

Feature Packet documentation shall establish:

- Feature purpose.
- Business objectives.
- Functional requirements.
- User personas.
- Application responsibilities.
- User journeys.
- User interface requirements.
- Data requirements.
- API requirements.
- Integration requirements.
- Business rules.
- Security requirements.
- Accessibility requirements.
- Dependencies.
- Edge cases.
- Acceptance criteria.
- Testing requirements.
- Production readiness requirements.

Feature Packet implementation plans shall define the required implementation waves and associated validation activities.

The Feature Inventory shall serve as the initial functional reference rather than replacing detailed Feature Packet definitions.

---

# 20. Outstanding Feature Discovery

The following decisions require additional stakeholder discovery or technical feasibility validation.

| Discovery Area | Associated Features | Outstanding Decision |
|---|---|---|
| County Authentication | FP002 | Approved identity provider and personal mobile device access |
| Employee Directory | FP004 | Authoritative roster, Employee ID, username and agency mapping |
| Wearable Compatibility | FP006, FP007 | Validated device and companion application support |
| Historical Synchronization | FP008 | Verified 365-day historical retrieval and recovery behavior |
| Step Integrity | FP009 | Manual-entry exclusion, approved sources and unknown provenance |
| Activity Calendar | FP010, FP011 | Timezone and activity-day boundaries |
| Personal Goals | FP012 | Required initial personal goal capabilities |
| Program Enrollment | FP015 | Automatic or employee-initiated enrollment |
| Incentive Verification | FP016 | Approval process, reporting deadlines and exceptions |
| Accommodations | FP016, FP027 | Approved alternative qualification processes |
| Engagement | FP017–FP021 | Initial launch inclusion and participation rules |
| Notifications | FP022, FP032 | Notification types, frequencies and administrative controls |
| Employee Support | FP023, FP026 | Support channel and issue resolution responsibilities |
| Reporting | FP028 | Final CSV semantics, filtering and historical corrections |
| Messaging | FP030, FP031 | Launch priority, retention, moderation and conduct requirements |
| Communication Administration | FP032 | Scheduling, audience targeting and delivery channels |
| Data Governance | FP029 | Retention, consent, privacy and administrative visibility |
| Migration | Platform | Existing Terryberry record migration requirements |
| Distribution | Platform | Mobile application distribution and supported device policies |
| Release Scope | Platform | Approved Version 1.0 Feature Packets and launch timeline |

---

# 21. Feature Inventory Management

The Platform Feature Inventory shall be maintained throughout the platform lifecycle.

New functionality shall be evaluated to determine whether it represents:

- An enhancement to an existing functional capability.
- An additional capability within an existing Feature Packet.
- A new Feature Packet.
- A new functional domain.
- A future-version capability.

Existing Feature Packet identifiers shall remain stable unless a formally approved restructuring is required.

Feature Packet status may include:

- Identified.
- In Discovery.
- Defined.
- Architecture In Progress.
- Implementation Planned.
- In Implementation.
- Implemented.
- In Validation.
- Production Ready.
- Released.
- Deferred.
- Deprecated.

Feature Packet implementation status shall be maintained separately from functional scope classification.

Changes to approved release scope shall be documented and evaluated according to the platform's project governance process.

---

# 22. Feature Inventory Summary

The Ventura County Employee Health & Wellness Platform initial Feature Inventory consists of 33 candidate Feature Packets spanning:

- Application foundation and user management.
- Health platform integration.
- Activity synchronization.
- Activity data integrity.
- Step tracking.
- Historical activity.
- Wellness programs.
- Rewards and incentives.
- Employee engagement.
- Organizational participation.
- Social communication.
- Notifications and announcements.
- Employee support.
- Wellness administration.
- Reporting and export.
- System administration and governance.
- Quality Engineering.

The primary Version 1.0 objective is to establish a reliable, secure, accessible, and advertisement-free replacement for the existing Terryberry Be Well application.

The initial platform shall support the 2027 Ventura County wellness incentive requirement of 220 qualifying days with at least 5,000 eligible steps per day between January 1 and September 30, 2027.

The Feature Inventory establishes an extensible functional foundation for the Angular Web, Android, and iOS applications.

The inventory shall guide subsequent application definitions, application guides, shared Design System development, system architecture, prototype development, and GRD Feature Packet implementation.

Final Version 1.0 scope shall be established through stakeholder prioritization, technical feasibility validation, architectural definition, and formal version definition.

---

**End of Platform Feature Inventory**
