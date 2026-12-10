# Ventura County Employee Health & Wellness Platform

# Angular Web Application Guide

## 1. Document Information

| Attribute | Definition |
|---|---|
| Application | Ventura County Health & Wellness Web Application |
| Document | web-application.guide.md |
| Document Version | 1.0 |
| Target Application Version | 1.0.0 |
| Application Framework | Angular |
| Application Type | Responsive Web Application |
| Authentication | VC Auth API |
| Multifactor Authentication | Duo MFA |
| Navigation | Side Menu Navigation |
| Initial Application Scaffolding | Google AI Studio |
| Development Environment | Visual Studio Code |
| Development Methodology | GRD |
| Quality Engineering | Playwright |
| Business Owner | Ventura County Wellness Team |
| Technology Owner | Ventura County IT Services |
| Status | Initial Application Guide |
| Last Updated | December 7, 2026 |

---

## 2. Purpose

The Angular Web Application Guide establishes the foundational definition, architecture, functional composition, information architecture, user experience, development standards, and implementation direction for the Ventura County Health & Wellness Web Application.

This guide shall serve as a primary reference for:

- Initial application scaffolding using Google AI Studio.
- Application architecture.
- Application Design System integration.
- Public and authenticated application experiences.
- Employee Wellness Portal development.
- Wellness Administration Portal development.
- Application navigation and page structure.
- VC Auth API integration.
- Backend API integration.
- Reusable application components.
- Feature Packet implementation.
- Automated Quality Engineering.
- Production readiness validation.

This guide shall be used in conjunction with:

- platform.definition.md
- platform.feature-inventory.md
- platform.design-system.md, when established.
- platform.architecture.md, when established.
- Version 1.0.0 definition.
- Individual Feature Packet definitions.

---

## 3. Application Overview

The Ventura County Health & Wellness Web Application is a responsive Angular application providing Ventura County employees and authorized administrators with centralized access to the County's employee wellness platform.

The Web Application shall operate as one of three primary client applications within the platform:

1. Angular Web Application.
2. Android Application.
3. iOS Application.

The Web Application shall provide employees with access to synchronized physical activity records, wellness programs, incentive progress, activity history, personal goals, notifications, wellness resources, and approved employee engagement capabilities.

The Web Application shall also provide the primary administrative experience for the Ventura County Wellness Team and authorized IT Services personnel.

Unlike the Android and iOS applications, the Web Application shall not directly retrieve activity records from Apple HealthKit or Android Health Connect.

Instead, the Web Application shall retrieve previously synchronized and processed activity information from the shared platform backend.

---

## 4. Application Objectives

### 4.1 Employee Wellness Access

Provide employees with convenient browser-based access to their wellness activity, program participation, and incentive progress.

### 4.2 Unified Employee Experience

Maintain functional and visual convergence with the Android and iOS applications.

Employees shall be able to access consistent activity information and wellness program progress across all supported applications.

### 4.3 Wellness Administration

Provide the Ventura County Wellness Team with a comprehensive administrative experience for managing employee wellness programs, incentive qualification, reporting, communications, and employee support.

### 4.4 Secure County Authentication

Utilize the existing Ventura County VC Auth API and Duo MFA authentication infrastructure.

The application shall leverage approved County authentication practices rather than establishing an unnecessary independent credential management system.

### 4.5 Configurable Wellness Programs

Enable authorized administrators to configure and manage wellness programs and incentive requirements without requiring routine application code changes.

### 4.6 Accessible Application Experience

Provide an accessible, intuitive, modern, responsive, and advertisement-free Web experience.

### 4.7 Sustainable Application Architecture

Establish a modular Angular architecture capable of supporting current requirements and future employee health and wellness capabilities.

---

## 5. Application Boundaries

### 5.1 Web Application Responsibilities

The Web Application shall be responsible for:

- Employee-facing application presentation.
- Administrative application presentation.
- Authentication integration.
- Authentication state management.
- Application navigation.
- User interaction.
- Form management.
- API consumption.
- Presentation of synchronized activity records.
- Presentation of wellness program information.
- Presentation of incentive calculations.
- Administrative configuration interfaces.
- Reporting interfaces.
- Export initiation and download.
- Notification and announcement experiences.
- Application accessibility.
- Responsive layouts.
- Client-side error handling.

### 5.2 Shared Backend Responsibilities

The shared platform backend shall be responsible for authoritative:

- Employee identity associations.
- User profile persistence.
- Authorization enforcement.
- Activity record persistence.
- Activity validation.
- Step aggregation.
- Historical activity reconciliation.
- Wellness program business rules.
- Incentive qualification calculations.
- Reporting calculations.
- CSV generation.
- Notification processing.
- Administrative operations.
- Audit logging.
- Data governance.

### 5.3 Native Mobile Application Responsibilities

The Android and iOS applications shall be responsible for:

- HealthKit and Health Connect authorization.
- Native health-data retrieval.
- Native health platform connection management.
- Historical activity retrieval.
- Foreground synchronization.
- Supported background synchronization.
- Offline activity transfer management.
- Mobile health integration diagnostics.

### 5.4 Web Health Integration Boundary

The Web Application may display:

- Connected health platforms.
- Last successful synchronization.
- Previously synchronized activity records.
- Synchronization history.
- Missing-data indicators.
- Supported device information.
- Connection troubleshooting guidance.

The Web Application shall not:

- Request native HealthKit permissions.
- Request native Health Connect permissions.
- Directly access mobile health stores.
- Fabricate or manually create employee step records.
- Represent a backend refresh as a native health-data synchronization.

Employees requiring health-data synchronization shall be guided to the appropriate mobile application.

---

## 6. Application User Personas

### 6.1 Employee

A Ventura County employee accessing the platform to monitor personal activity and participate in wellness programs.

Employee capabilities include:

- Authenticate using County credentials.
- View and manage approved profile information.
- Review daily step counts.
- Review historical activity.
- Track daily activity goals.
- Participate in wellness programs.
- Track incentive progress.
- Review health connection status.
- Receive notifications and announcements.
- Access wellness resources.
- Access employee support.
- Participate in optional engagement features.

### 6.2 Wellness Program Administrator

An authorized Ventura County Wellness Team member responsible for administering wellness programs.

Administrative capabilities include:

- Monitor wellness program participation.
- Manage wellness program configurations.
- Configure incentive requirements.
- Review employee participation.
- Review authorized activity information.
- Generate reports and CSV exports.
- Verify incentive qualification.
- Publish announcements.
- Configure approved notification behavior.
- Coordinate employee support.

### 6.3 Wellness Support Administrator

An authorized user responsible for assisting employees with platform usage and synchronization issues.

Support capabilities may include:

- Employee account lookup.
- Identity association review.
- Synchronization diagnostics.
- Health integration troubleshooting.
- Employee-reported issue investigation.
- Approved account correction processes.
- Support escalation.

### 6.4 Agency or Group Coordinator

A potential user responsible for approved agency or group wellness activities.

Capabilities may include:

- Coordinate group challenges.
- Manage approved wellness groups.
- Communicate with group participants.
- Review authorized aggregate participation information.

This role shall only be implemented if approved.

### 6.5 System Administrator

An authorized IT Services user responsible for technical administration and operational governance.

Capabilities may include:

- Role and permission management.
- Application configuration.
- Feature availability management.
- Integration monitoring.
- Synchronization monitoring.
- Audit log access.
- Operational diagnostics.
- Incident support.
- System maintenance.

---

## 7. Application Experience Architecture

The Angular Web Application shall contain three primary application experiences.

### 7.1 Unauthenticated Experience

Provides application introduction, authentication access, public support information, privacy information, and application access guidance.

### 7.2 Employee Wellness Portal

Provides the authenticated employee-facing health and wellness experience.

### 7.3 Wellness Administration Portal

Provides permission-controlled administrative functionality for Wellness Team and IT Services personnel.

The Employee Wellness Portal and Wellness Administration Portal shall operate within the same Angular application while maintaining distinct navigation, authorization, and presentation boundaries.

Authorized administrators may switch between their personal employee experience and administrative experience without authenticating separately, provided the existing authentication session satisfies applicable access requirements.

Administrative access shall not be automatically granted based on navigation visibility or employee status.

---

## 8. Unauthenticated Application Experience

### 8.1 Landing Page

**Proposed Route:** /

The Landing Page shall introduce the Ventura County Health & Wellness Platform.

The Landing Page shall provide:

- Ventura County branding.
- Application name.
- Brief platform introduction.
- Primary Sign In action.
- Overview of employee wellness capabilities.
- Introduction to the annual wellness incentive program.
- Web and mobile application availability.
- Mobile application download information.
- Employee support information.
- Link to the County Wellness website.
- Privacy and accessibility information.

The Landing Page shall maintain a professional, County-branded appearance.

The Landing Page shall not display advertisements, commercial pricing plans, or unrelated promotional content.

### 8.2 Login Page

**Proposed Route:** /login

The Login Page shall provide access to the approved VC Auth API authentication process.

Potential interface elements include:

- Ventura County identity and branding.
- County account sign-in instructions.
- Authentication initiation.
- Authentication progress.
- Duo MFA guidance.
- Authentication failure messages.
- Employee account support information.
- Return to Landing Page.

The precise credential entry and authentication interaction model shall conform to the existing VC Auth API integration requirements.

### 8.3 Authentication Processing Experience

**Proposed Route:** /auth/processing

The application shall support an appropriate authentication processing experience where required by the VC Auth API integration flow.

This experience may include:

- Authentication status.
- Multifactor authentication status.
- Session initialization.
- Employee account provisioning status.
- Authentication error handling.
- Secure navigation into the authenticated application.

The final route and callback structure shall be determined by the approved authentication contract.

### 8.4 Unauthorized Access Page

**Proposed Route:** /access-denied

The application shall provide an informative experience when an authenticated user attempts to access functionality for which they are not authorized.

The page shall provide:

- Access denied information.
- Return to Employee Portal action.
- Approved support information.

### 8.5 Public Support and Policy Pages

Potential public routes include:

| Page | Route |
|---|---|
| Employee Help | /help |
| Privacy Notice | /privacy |
| Accessibility Statement | /accessibility |
| Mobile Applications | /mobile-apps |
| Terms of Use, if required | /terms |

Public pages shall not expose employee-specific activity or administrative information.

---

## 9. Authentication and Employee Identity Architecture

### 9.1 Authentication Provider

The Web Application shall utilize the Ventura County VC Auth API for authentication.

Duo MFA shall be incorporated through the approved County authentication workflow.

The Web Application shall not establish its own independent password database or alternative MFA implementation.

### 9.2 Authentication Integration Principles

The application shall:

- Utilize the existing County-approved VC Auth API integration pattern.
- Follow established County authentication requirements.
- Support Duo MFA through the approved authentication flow.
- Maintain secure authentication state.
- Support session initialization.
- Support session expiration.
- Support authorized session renewal where available.
- Support logout.
- Handle authentication failures.
- Prevent unauthorized application access.
- Redirect authenticated users appropriately.
- Support authorization-aware route access.

### 9.3 Conceptual Authentication Flow

The intended authentication flow is:

1. User accesses the Web Application.
2. User initiates County authentication.
3. VC Auth API processes the approved authentication request.
4. Duo MFA is completed when required.
5. The application receives an authorized authentication result through the approved contract.
6. The platform establishes or retrieves the corresponding employee account.
7. Employee identity and application permissions are resolved.
8. The application initializes the authenticated session.
9. The user is directed to the appropriate application experience.

This sequence represents the intended logical flow. Actual endpoints, authentication methods, redirects, session artifacts, and MFA orchestration shall be determined by the VC Auth API contract.

### 9.4 Authentication Versus Application Authorization

Successful County authentication shall establish user identity.

Application authorization shall separately determine:

- Whether the user is eligible to access the wellness platform.
- Whether an employee account exists.
- Whether initial account provisioning is required.
- Which application roles have been assigned.
- Which administrative capabilities are available.
- Which employee records may be accessed.

Angular route guards shall support the user experience but shall not replace backend authorization enforcement.

### 9.5 Employee Identity Resolution

The platform shall establish a trusted relationship between the authenticated County identity and the official employee record.

Potential employee attributes include:

- Official Employee ID.
- County username.
- First name.
- Last name.
- Display name.
- Email address.
- Agency.
- Department.
- Employment status.

The authoritative source of each attribute shall be established during identity integration discovery.

Authentication through the VC Auth API shall not be assumed to provide every required employee directory attribute.

### 9.6 First-Time Employee Access

The first-time employee access experience shall support:

- County authentication.
- Employee identity resolution.
- Employee account provisioning.
- Profile initialization.
- Required privacy acknowledgment.
- Wellness program introduction.
- Mobile application setup guidance.
- Health connection guidance.
- Initial onboarding completion.

Independent public account registration shall not be introduced unless a separately approved requirement establishes the need for it.

### 9.7 Authentication State Management

The application shall maintain a centralized authentication state.

Potential authentication states include:

- Unauthenticated.
- Authenticating.
- MFA in progress, where exposed by the approved contract.
- Authenticated.
- Employee profile provisioning.
- Authenticated but not authorized.
- Session expired.
- Authentication error.

### 9.8 Authentication Security

The application shall:

- Utilize approved secure session management.
- Avoid unnecessary credential persistence.
- Avoid logging passwords, authentication tokens, or MFA responses.
- Avoid storing long-lived authentication secrets in browser storage.
- Apply approved cookie or token handling practices.
- Protect authentication redirects and return URLs.
- Handle expired sessions appropriately.
- Prevent unauthorized access to cached employee information.
- Clear appropriate application state during logout.

### 9.9 Authentication Scaffolding Requirements

The initial Google AI Studio scaffold shall include a replaceable mock authentication provider.

The scaffold shall not attempt to establish a production VC Auth API connection.

It shall not:

- Invent VC Auth API endpoints.
- Invent authentication payloads or response contracts.
- Simulate an actual successful Duo MFA transaction.
- Include real County credentials.
- Include production authentication tokens.
- Introduce Firebase Authentication as a replacement for VC Auth API.

The production authentication implementation shall be completed during the Foundation Authentication Wave using approved VC Auth API documentation and County reference implementations.

---

## 10. Authenticated Application Shell

### 10.1 Shell Overview

The Authenticated Application Shell shall provide the foundational layout and navigation experience for the Angular Web Application.

The application shall use Side Menu Navigation as the primary authenticated navigation pattern.

The shell shall provide a consistent framework for:

- Employee application pages.
- Administrative application pages.
- Application navigation.
- User identity information.
- Notifications.
- Page context.
- Application status.
- Responsive layout management.

### 10.2 Desktop Shell Structure

The desktop Authenticated Application Shell shall contain:

1. Left Side Navigation Menu.
2. Application Header.
3. Main Application Content Area.
4. Page-level header and actions.
5. User account menu.
6. Notification access.

The desktop Side Menu shall remain available across authenticated pages.

### 10.3 Side Menu Navigation

The Side Menu shall contain:

- Ventura County Health & Wellness branding.
- Application logo or approved brand identifier.
- Primary navigation items.
- Navigation section labels where appropriate.
- Navigation icons.
- Active navigation indicators.
- Expandable navigation groups where required.
- Employee or administrative experience context.
- Employee support access.
- User settings access.
- Authorized portal-switching controls.

The Side Menu shall support expanded and collapsed desktop states.

### 10.4 Expanded Side Menu

The expanded Side Menu shall display:

- Navigation icons.
- Navigation labels.
- Section headings.
- Nested navigation items where appropriate.
- Active page indicators.

A preliminary desktop width of approximately 240–272 pixels is recommended, subject to the shared Design System.

### 10.5 Collapsed Side Menu

The collapsed Side Menu shall display:

- Navigation icons.
- Active navigation indicators.
- Accessible navigation labels or tooltips.
- Expand navigation control.

A preliminary collapsed width of approximately 64–80 pixels is recommended.

### 10.6 Application Header

The Application Header shall remain relatively compact and shall contain appropriate elements such as:

- Side Menu toggle.
- Current page title or breadcrumb.
- Notification access.
- User account menu.
- Contextual application actions where appropriate.

The header shall not duplicate the complete Side Menu Navigation.

### 10.7 Main Application Content Area

The Main Application Content Area shall provide:

- Page title.
- Page description where appropriate.
- Primary page actions.
- Page-specific content.
- Responsive content containers.
- Loading states.
- Empty states.
- Error states.

Employee-facing pages should utilize comfortable content widths and readable layouts.

Administrative pages may utilize a wider content area to accommodate tables, reporting interfaces, and operational dashboards.

### 10.8 User Account Menu

The User Account Menu shall provide access to:

- Employee name.
- Profile.
- Settings.
- Help and support.
- Administrative Portal, when authorized.
- Return to Employee Portal, when applicable.
- Sign Out.

Sensitive identifiers such as Employee ID shall not be unnecessarily displayed within global navigation.

### 10.9 Responsive Side Menu

On smaller screen sizes, the Side Menu shall transition into an accessible overlay navigation drawer.

The responsive shell shall support:

- Menu toggle.
- Drawer open and close.
- Appropriate focus management.
- Keyboard dismissal.
- Outside interaction dismissal where appropriate.
- Active navigation state.
- Navigation after route selection.

The responsive Web Application shall retain Side Menu Navigation as its navigation model rather than introducing a separate mobile Web bottom-navigation system.

### 10.10 Navigation Authorization

Navigation items shall be determined by:

- Authenticated user status.
- Assigned application roles.
- Application permissions.
- Feature availability.
- Approved release scope.

Unavailable or unauthorized functionality shall not be presented as accessible navigation.

---

## 11. Employee Wellness Portal Information Architecture

### 11.1 Primary Employee Navigation

The Employee Side Menu shall organize functionality into coherent employee-facing areas.

The initial recommended navigation structure is:

#### Overview

- Dashboard.

#### My Wellness

- Activity.
- Wellness Programs.
- Rewards.

#### Engagement — If Enabled

- Challenges.
- Leaderboards.
- Groups.
- Community.
- Messages.

#### Information and Support

- Announcements.
- Wellness Resources.
- Help & Support.

#### Account

- My Profile.
- Health Connections.
- Settings.

Notifications shall be accessible through the global Application Header and an appropriate notification center.

### 11.2 Navigation Design Principles

The application shall not create a separate primary navigation item for every Feature Packet.

Related functional capabilities shall be composed into unified application experiences.

For example:

- Step Tracking, Activity History, Personal Goals, and Activity Insights may be composed within the Activity experience.
- Achievements may be included within the Rewards or employee profile experience.
- Direct messages and group conversations may be combined within a unified Messages experience.
- Health Integration and Synchronization shall be represented through Health Connections and contextual activity status.

The navigation shall remain simple enough to support employees whose primary objective is checking daily steps and wellness incentive progress.

---

## 12. Employee Application Page Inventory

### 12.1 Employee Dashboard

**Route:** /app/dashboard

**Primary Feature Packet:** FP013

**Supporting Feature Packets:** FP007, FP008, FP010, FP011, FP015, FP016, FP022, FP032.

The Employee Dashboard shall provide the primary landing experience following successful authentication and onboarding.

The dashboard shall prioritize:

- Today's eligible step count.
- Progress toward the daily 5,000-step program requirement.
- Daily goal completion.
- Current incentive progress.
- Qualifying-day count.
- Remaining qualifying days.
- Recent activity history.
- Last successful synchronization.
- Health connection status.
- Wellness announcements.
- Quick access to activity history and rewards.

#### Proposed Dashboard Layout

**Page Header**

- Employee greeting.
- Current date.
- Relevant status information.

**Primary Activity Section**

- Today's Steps card.
- Daily Step Progress visualization.
- Daily Goal Completion status.
- Last Synchronization information.

**Wellness Incentive Section**

- Active incentive program.
- 220-day progress indicator.
- Completed qualifying days.
- Remaining qualifying days.
- Program period.
- View Program or Rewards action.

**Recent Activity Section**

- Seven-day step activity chart.
- Daily goal reference.
- Recent goal completion indicators.
- View Activity History action.

**Announcements Section**

- Recent Wellness Team announcements.
- Program reminders.
- Important notices.

**Optional Engagement Section**

- Active challenges.
- Group activity.
- Recent milestones.

Optional engagement content shall not displace the primary step tracking and incentive progress experience.

### 12.2 Activity Page

**Route:** /app/activity

**Primary Feature Packets:** FP010, FP011, FP012.

The Activity Page shall provide a unified physical activity experience.

Potential internal views include:

- Overview.
- History.
- Personal Goals.
- Insights, if enabled.

#### Activity Overview

The Activity Overview shall provide:

- Selected date.
- Daily step count.
- Eligible step count.
- Daily goal.
- Daily progress.
- Daily qualification status.
- Activity source information.
- Last synchronization.
- Recent activity trends.
- Connection guidance.

#### Activity History

The Activity History experience shall provide:

- Calendar navigation.
- Daily activity list.
- Weekly history.
- Monthly history.
- Custom date-range selection.
- Daily step totals.
- Qualifying-day indicators.
- Below-goal indicators.
- Missing-data indicators.
- Daily activity details.

Missing or unsynchronized activity shall remain distinguishable from confirmed zero activity.

#### Personal Goals

The Personal Goals experience may provide:

- Personal daily step goal.
- Weekly activity goals.
- Goal management.
- Goal progress.
- Goal history.

Personal goals shall remain independent of official incentive qualification rules.

#### Activity Insights

If approved, the Activity Insights experience may provide:

- Weekly summaries.
- Monthly summaries.
- Average daily steps.
- Total steps.
- Goal completion trends.
- Historical comparisons.

### 12.3 Activity Detail Page

**Route:** /app/activity/:date

**Primary Feature Packets:** FP010, FP011, FP009.

The Activity Detail Page shall provide additional information for a selected activity day.

Potential information includes:

- Activity date.
- Recorded step total, where appropriate.
- Eligible step total.
- Daily program threshold.
- Daily goal progress.
- Qualification status.
- Synchronization timestamp.
- Activity source summary.
- Missing or unresolved activity status.
- Historical correction information where appropriate.

The application shall not provide controls for manually increasing or editing employee step totals.

### 12.4 Wellness Programs Page

**Route:** /app/programs

**Primary Feature Packet:** FP015.

The Wellness Programs Page shall display available County-sponsored wellness programs.

Potential capabilities include:

- Active wellness programs.
- Upcoming wellness programs.
- Program descriptions.
- Program dates.
- Participation requirements.
- Enrollment status.
- Program progress.
- Completed programs.
- Historical programs.

### 12.5 Wellness Program Detail Page

**Route:** /app/programs/:programId

The Wellness Program Detail Page shall display:

- Program name.
- Program description.
- Program objectives.
- Program dates.
- Eligibility requirements.
- Activity requirements.
- Enrollment information.
- Participation status.
- Employee progress.
- Related incentives.
- Program announcements.
- Program support information.

Program participation and enrollment actions shall follow approved business rules.

### 12.6 Rewards Page

**Route:** /app/rewards

**Primary Feature Packet:** FP016.

The Rewards Page shall provide employees with centralized access to their wellness incentive opportunities and qualification progress.

The page shall prioritize the active 2027 Step Incentive Program.

#### Required Program Information

| Attribute | Initial Program Value |
|---|---|
| Program | 2027 Step Incentive Program |
| Start Date | January 1, 2027 |
| End Date | September 30, 2027 |
| Program Days | 273 |
| Daily Eligible Steps | 5,000 |
| Required Qualifying Days | 220 |

#### Functional Capabilities

- Active incentive opportunities.
- Qualification requirements.
- Completed qualifying days.
- Required qualifying days.
- Remaining qualifying days.
- Program completion percentage.
- Remaining program days.
- Qualification status.
- Historical incentive participation.
- Pending verification status.
- Verified qualification status.
- Reward information where approved.

The application shall distinguish between meeting the activity requirement and final incentive approval or distribution.

### 12.7 Reward Detail Page

**Route:** /app/rewards/:rewardId

The Reward Detail Page shall provide a detailed incentive participation experience.

Potential information includes:

- Incentive name.
- Incentive description.
- Qualification criteria.
- Employee participation.
- Qualifying-day progress.
- Historical qualifying days.
- Program calendar.
- Relevant deadlines.
- Verification status.
- Incentive instructions.
- Approved alternative qualification information.

The page shall consume authoritative incentive calculations provided by the shared backend.

### 12.8 Health Connections Page

**Route:** /app/health-connections

**Primary Feature Packets:** FP007, FP008.

The Health Connections Page shall display synchronized information concerning the employee's connected mobile health ecosystem.

Potential information includes:

- Connected health platform.
- Associated mobile application.
- Last reported connection status.
- Last synchronization attempt.
- Last successful synchronization.
- Available activity source information.
- Synchronization history.
- Reported synchronization issues.
- Historical synchronization coverage.
- Supported wearable guidance.
- Mobile application setup instructions.

The page shall clearly explain that HealthKit and Health Connect authorization and synchronization occur through the mobile applications.

A Web action to refresh synchronized information shall not be labeled in a way that implies direct retrieval from the employee's mobile health store.

### 12.9 Challenges Page

**Route:** /app/challenges

**Primary Feature Packet:** FP018.

If enabled, the Challenges Page shall provide:

- Active challenges.
- Available challenges.
- Upcoming challenges.
- Individual challenges.
- Group challenges.
- Agency challenges.
- Challenge participation.
- Challenge progress.
- Completed challenges.

### 12.10 Challenge Detail Page

**Route:** /app/challenges/:challengeId

Potential information includes:

- Challenge description.
- Challenge rules.
- Challenge dates.
- Challenge objective.
- Employee participation status.
- Individual or group progress.
- Challenge participants.
- Related leaderboard.
- Challenge communication, if enabled.

### 12.11 Leaderboards Page

**Route:** /app/leaderboards

**Primary Feature Packet:** FP019.

If enabled, the Leaderboards Page may provide:

- Individual rankings.
- Group rankings.
- Agency rankings.
- Challenge rankings.
- Date or period filters.
- Personal ranking.
- Opt-in participation controls.

Leaderboard visibility shall operate according to approved employee privacy and participation policies.

### 12.12 Groups Page

**Route:** /app/groups

**Primary Feature Packet:** FP020.

If enabled, the Groups Page may provide:

- Employee wellness groups.
- Employee agency participation.
- Group membership.
- Available groups.
- Group invitations.
- Group challenges.
- Group activity summaries.

### 12.13 Community Page

**Route:** /app/community

**Primary Feature Packet:** FP021.

If enabled, the Community Page may provide:

- Employee connections.
- Employee discovery.
- Connection requests.
- Approved employee profiles.
- Daily activity comparisons.
- Employee encouragement.
- Challenge invitations.

A general-purpose social media feed is not a baseline requirement.

### 12.14 Messages Page

**Route:** /app/messages

**Primary Feature Packets:** FP030, FP031.

If approved, the Messages Page may provide:

- Direct employee conversations.
- Group conversations.
- Agency conversations.
- Conversation history.
- Unread indicators.
- Message composition.
- Conversation preferences.
- Reporting and blocking capabilities.

Messaging shall remain subject to approved County governance, acceptable-use, moderation, and records retention requirements.

### 12.15 Notifications Page

**Route:** /app/notifications

**Primary Feature Packet:** FP022.

The Notifications Page shall provide:

- Notification history.
- Unread notifications.
- Read and unread states.
- Wellness program reminders.
- Synchronization alerts.
- Goal reminders.
- Incentive updates.
- Administrative announcements.
- Notification navigation.
- Notification preferences access.

### 12.16 Announcements Page

**Route:** /app/announcements

**Primary Feature Packet:** FP032.

The Announcements Page shall provide:

- Published Wellness Team announcements.
- Recent announcements.
- Announcement details.
- Announcement publication dates.
- Program-related announcements.
- Relevant employee communications.

### 12.17 Wellness Resources Page

**Route:** /app/resources

**Primary Feature Packet:** FP024.

The Wellness Resources experience shall provide convenient access to the existing Ventura County Wellness website:

https://wellness.venturacounty.gov/

The initial implementation may include:

- County Wellness website link.
- Wellness Team contact information.
- Approved external resource links.
- Relevant announcements.

An independent content management system is not required.

### 12.18 My Profile Page

**Route:** /app/profile

**Primary Feature Packet:** FP003.

The My Profile Page shall provide:

- Employee name.
- Display name.
- County username.
- Employee ID.
- Email address.
- Agency.
- Department.
- Account information.
- Wellness program participation.
- Personal goals.
- Health connection summary.
- Approved profile preferences.

County-managed employee identity attributes shall remain read-only unless an approved correction process exists.

### 12.19 Settings Page

**Route:** /app/settings

**Primary Feature Packet:** FP005.

The Settings Page shall provide appropriate access to:

- Account preferences.
- Display preferences.
- Notification preferences.
- Privacy preferences.
- Health connection information.
- Approved consent controls.
- Optional engagement preferences.
- Application information.
- Account support.
- Approved account lifecycle requests.

### 12.20 Help & Support Page

**Route:** /app/help

**Primary Feature Packet:** FP023.

The Help & Support Page shall provide:

- Getting started information.
- Frequently asked questions.
- Mobile application setup.
- Apple Health setup.
- Android Health Connect setup.
- Wearable connection instructions.
- Historical synchronization guidance.
- Missing-step troubleshooting.
- Device replacement instructions.
- Wellness program information.
- Incentive qualification guidance.
- Wellness Team contact information.
- Approved support request or referral process.

---

## 13. Wellness Administration Portal

### 13.1 Administrative Experience Definition

The Wellness Administration Portal shall provide authorized administrators with the primary operational interface for managing the Ventura County Health & Wellness Platform.

The Administration Portal shall be optimized primarily for desktop and large-screen usage while maintaining responsive and accessible functionality.

### 13.2 Administrative Shell

The administrative experience shall utilize the same foundational Side Menu Navigation and shared Design System as the employee experience.

However, the administrative shell shall provide:

- Administrative navigation.
- Administrative page titles.
- Operational dashboards.
- Data management interfaces.
- Administrative tables.
- Reporting tools.
- Configuration interfaces.
- Permission-aware actions.
- Administrative audit information where appropriate.

The shell shall clearly indicate that the user is operating within the Administration Portal.

### 13.3 Portal Switching

Authorized users shall be able to switch between:

- Employee Wellness Portal.
- Wellness Administration Portal.

Portal switching shall preserve the authorized application session.

The application shall verify administrative authorization before allowing access to administrative routes and data.

### 13.4 Administrative Navigation

The recommended administrative Side Menu structure is:

#### Overview

- Dashboard.

#### People & Organization

- Employees.
- Agencies.
- Groups, if enabled.

#### Wellness Management

- Wellness Programs.
- Incentive Programs.
- Challenges, if enabled.

#### Activity & Reporting

- Activity Records.
- Reports & Exports.

#### Communications

- Announcements.
- Notification Management.

#### Operations

- Health Integrations.
- Employee Support.

#### System

- Roles & Permissions.
- Audit Logs.
- System Settings.

System administration navigation shall only be available to appropriately authorized roles.

---

## 14. Administrative Page Inventory

### 14.1 Administration Dashboard

**Route:** /admin/dashboard

**Primary Feature Packet:** FP025.

The Administration Dashboard shall provide a centralized operational overview.

Potential metrics include:

- Registered employees.
- Active program participants.
- Daily step synchronization coverage.
- Wellness program participation.
- Daily goal completion.
- Incentive activity requirement completion.
- Employees requiring synchronization assistance.
- Agency participation.
- Active wellness programs.
- Outstanding support issues.

Potential dashboard sections include:

- Program Participation Summary.
- Incentive Qualification Summary.
- Activity Synchronization Summary.
- Agency Participation.
- Recent Administrative Activity.
- Quick Administrative Actions.

Aggregate metrics shall be prioritized over unnecessary exposure of employee-level health information.

### 14.2 Employee Management Page

**Route:** /admin/employees

**Primary Feature Packet:** FP026.

The Employee Management Page shall provide an authorized employee directory.

Potential table columns include:

- Employee name.
- Employee ID.
- County username.
- Agency.
- Account status.
- Program participation.
- Health synchronization status.
- Last synchronization.

Functional capabilities include:

- Employee search.
- Employee filtering.
- Agency filtering.
- Account status filtering.
- Employee detail navigation.
- Approved employee support actions.

### 14.3 Employee Detail Page

**Route:** /admin/employees/:employeeId

The Employee Detail Page shall provide permission-controlled access to employee administration information.

Potential internal sections include:

- Overview.
- Identity.
- Program Participation.
- Activity Records.
- Incentive Qualification.
- Health Connections.
- Support.
- Audit History.

Administrative users shall only be permitted to access sections required for their assigned responsibilities.

Sensitive activity information shall not automatically be available to every administrator.

### 14.4 Agency Management Page

**Route:** /admin/agencies

**Primary Feature Packets:** FP004, FP020, FP026.

The Agency Management Page may provide:

- County agency directory.
- Department information.
- Employee associations.
- Agency participation metrics.
- Approved agency administration.

Authoritative agency data shall be obtained from the approved County source where available.

Employee-facing group and agency engagement functionality remains optional.

### 14.5 Wellness Program Management Page

**Route:** /admin/programs

**Primary Feature Packet:** FP027.

The Wellness Program Management Page shall provide:

- Existing wellness programs.
- Draft programs.
- Active programs.
- Upcoming programs.
- Closed programs.
- Archived programs.
- Program search.
- Program creation.
- Program editing.
- Program status management.

### 14.6 Wellness Program Editor

**Routes:**

- /admin/programs/create
- /admin/programs/:programId/edit

The Wellness Program Editor shall support configuration of approved program attributes.

Potential sections include:

1. General Information.
2. Program Dates.
3. Eligibility.
4. Enrollment.
5. Activity Requirements.
6. Incentive Requirements.
7. Reporting and Verification.
8. Review and Publication.

The initial program configuration shall support:

- January 1, 2027 start date.
- September 30, 2027 end date.
- 5,000 eligible steps per qualifying day.
- 220 required qualifying days.
- All County employees as the eligible population.

Program publication shall validate required configuration and applicable business rules.

Changes to active or finalized programs shall be governed by approved modification policies.

### 14.7 Incentive Program Management Page

**Route:** /admin/incentives

**Primary Feature Packets:** FP016, FP027.

The Incentive Program Management Page shall provide:

- Incentive program directory.
- Active incentive programs.
- Incentive requirements.
- Program participation.
- Qualification progress.
- Verification status.
- Approved exception handling.
- Incentive reporting access.
- Historical incentive programs.

Wellness Programs and Incentive Programs may be presented as separate administrative views while sharing the underlying program configuration framework.

### 14.8 Activity Records Page

**Route:** /admin/activity-records

**Primary Feature Packets:** FP009, FP011, FP026.

The Activity Records Page shall provide restricted administrative access to employee activity information.

Potential capabilities include:

- Employee filtering.
- Agency filtering.
- Date-range selection.
- Daily eligible step records.
- Qualification status.
- Missing-data records.
- Validation status.
- Synchronization information.
- Activity discrepancy investigation.

The application shall not provide unrestricted manual editing of employee step counts.

Any approved correction or exception process shall be explicitly authorized, validated, and audited.

### 14.9 Reports & Exports Page

**Route:** /admin/reports

**Primary Feature Packet:** FP028.

The Reports & Exports Page is a core administrative feature.

The page shall enable authorized administrators to configure, preview, generate, and download approved employee activity and incentive reports.

#### Report Types

Potential report types include:

- Employee Daily Step Records.
- Employee Activity Summary.
- Qualifying-Day Report.
- Incentive Qualification Report.
- Wellness Program Participation Report.
- Agency Participation Report.
- Missing Activity Report.
- Synchronization Status Report.

#### Report Filters

The reporting interface shall accommodate approved filters such as:

- Custom date range.
- Entire wellness program period.
- All available dates.
- Employee.
- Agency.
- Department.
- Wellness program.
- Total activity.
- Qualifying days.
- Incentive qualification status.

The final filter definitions shall be established through FP028.

#### Stakeholder CSV Format

The application shall support the employee-per-row export format supplied by the Ventura County Wellness Team.

| CSV Field | Description |
|---|---|
| EEID | Official Employee ID |
| Username | Approved employee username |
| First Name | Employee first name |
| Last Name | Employee last name |
| Date Range | Applicable reporting period |
| # days 5,000+ | Qualifying-day count according to approved reporting rules |
| Individual Date Columns | Daily step totals for the applicable reporting dates |

Date columns shall be generated dynamically according to the selected reporting period.

#### Export Workflow

1. Administrator selects the report type.
2. Administrator configures reporting parameters.
3. Administrator reviews report configuration.
4. Administrator initiates report generation.
5. Backend validates authorization and reporting parameters.
6. Backend generates the report.
7. Application provides report status.
8. Administrator downloads the generated CSV.
9. Export activity is audited.

The Angular application shall not be the authoritative source of employee activity or incentive calculations.

### 14.10 Export History Page

**Route:** /admin/reports/history

Potential capabilities include:

- Previous report executions.
- Report type.
- Reporting period.
- Generation date.
- Requested-by information where authorized.
- Export status.
- Approved download availability.
- Failed export information.

Report retention and download availability shall follow approved County policies.

### 14.11 Announcements Management Page

**Route:** /admin/announcements

**Primary Feature Packet:** FP032.

The Announcements Management Page shall provide:

- Announcement directory.
- Draft announcements.
- Published announcements.
- Expired announcements.
- Archived announcements.
- Announcement creation.
- Announcement editing.
- Announcement preview.
- Announcement publication.

Potential additional capabilities include:

- Publication scheduling.
- Expiration date.
- Audience targeting.
- Program-specific announcements.
- Agency-specific announcements.
- Delivery-channel selection.

Advanced targeting and scheduling shall be implemented only if approved.

### 14.12 Announcement Editor

**Routes:**

- /admin/announcements/create
- /admin/announcements/:announcementId/edit

Potential editor fields include:

- Announcement title.
- Announcement content.
- Announcement status.
- Associated wellness program.
- Publication date.
- Expiration date.
- Approved audience.
- Approved delivery channels.

The editor shall provide preview and confirmation before publication.

### 14.13 Notification Management Page

**Route:** /admin/notifications

**Primary Feature Packets:** FP022, FP032.

The Notification Management Page shall allow authorized Wellness administrators to control approved notification behavior.

Potential notification categories include:

- Daily goal reminders.
- Missing activity reminders.
- Synchronization alerts.
- Health connection reminders.
- Program reminders.
- Program deadlines.
- Incentive progress.
- Incentive completion.
- Administrative announcements.

Potential configuration capabilities include:

- Enable or disable approved notification types.
- Configure notification frequency.
- Configure applicable audience.
- Configure approved delivery channels.
- Review notification delivery information.

### 14.14 Health Integrations Administration Page

**Route:** /admin/health-integrations

**Primary Feature Packets:** FP007, FP008, FP029.

The Health Integrations Administration Page shall provide operational visibility into health synchronization.

Potential information includes:

- Reported health platform connections.
- Apple HealthKit participation.
- Android Health Connect participation.
- Recent synchronization activity.
- Failed synchronization attempts.
- Historical synchronization coverage.
- Synchronization delay indicators.
- Employees requiring assistance.
- Integration error categories.

Connection and authorization status shall be represented only to the extent that reliable status information is available.

### 14.15 Employee Support Page

**Route:** /admin/support

**Primary Feature Packets:** FP023, FP026.

The Employee Support Page may provide:

- Employee support lookup.
- Employee-reported synchronization problems.
- Connection troubleshooting.
- Account association issues.
- Activity discrepancy investigation.
- Support status.
- Approved diagnostic information.
- Support escalation.

A full independent IT ticketing system is not assumed to be required.

### 14.16 Roles & Permissions Page

**Route:** /admin/system/roles

**Primary Feature Packet:** FP029.

Potential capabilities include:

- Application role directory.
- Role details.
- Permission definitions.
- Approved role assignment.
- Administrative access management.

The final implementation shall conform to the approved County authorization architecture.

### 14.17 Audit Logs Page

**Route:** /admin/system/audit-logs

Potential audit categories include:

- Administrative actions.
- Employee identity changes.
- Program configuration changes.
- Incentive verification.
- Reporting and export activity.
- Notification configuration.
- Announcement publication.
- Approved activity corrections.

Audit information shall only be accessible to authorized personnel.

### 14.18 System Settings Page

**Route:** /admin/system/settings

Potential capabilities include:

- Application configuration.
- Feature availability.
- Integration configuration status.
- Operational settings.
- Supported application versions.
- Environment information.
- Retention configuration where authorized.

Secrets and infrastructure credentials shall not be exposed through ordinary administrative configuration interfaces.

---

## 15. Application Route Architecture

### 15.1 Route Organization

Routes shall be organized into distinct application domains.

| Route Domain | Responsibility |
|---|---|
| / | Public Landing Page |
| /login | Authentication initiation |
| /auth/* | Approved authentication processing |
| /help | Public support |
| /privacy | Privacy information |
| /accessibility | Accessibility information |
| /app/* | Authenticated Employee Portal |
| /admin/* | Authorized Administration Portal |
| /access-denied | Unauthorized access |
| Not Found | Invalid route handling |

### 15.2 Employee Routes

| Route | Page |
|---|---|
| /app/dashboard | Employee Dashboard |
| /app/onboarding | Employee Onboarding |
| /app/activity | Activity |
| /app/activity/:date | Activity Detail |
| /app/programs | Wellness Programs |
| /app/programs/:programId | Wellness Program Detail |
| /app/rewards | Rewards |
| /app/rewards/:rewardId | Reward Detail |
| /app/health-connections | Health Connections |
| /app/challenges | Challenges |
| /app/challenges/:challengeId | Challenge Detail |
| /app/leaderboards | Leaderboards |
| /app/groups | Groups |
| /app/community | Community |
| /app/messages | Messages |
| /app/notifications | Notifications |
| /app/announcements | Announcements |
| /app/resources | Wellness Resources |
| /app/profile | My Profile |
| /app/settings | Settings |
| /app/help | Help & Support |

### 15.3 Administrative Routes

| Route | Page |
|---|---|
| /admin/dashboard | Administration Dashboard |
| /admin/employees | Employees |
| /admin/employees/:employeeId | Employee Detail |
| /admin/agencies | Agencies |
| /admin/groups | Groups |
| /admin/programs | Wellness Programs |
| /admin/programs/create | Create Program |
| /admin/programs/:programId/edit | Edit Program |
| /admin/incentives | Incentive Programs |
| /admin/challenges | Challenges |
| /admin/activity-records | Activity Records |
| /admin/reports | Reports & Exports |
| /admin/reports/history | Export History |
| /admin/announcements | Announcements |
| /admin/announcements/create | Create Announcement |
| /admin/announcements/:announcementId/edit | Edit Announcement |
| /admin/notifications | Notification Management |
| /admin/health-integrations | Health Integrations |
| /admin/support | Employee Support |
| /admin/system/roles | Roles & Permissions |
| /admin/system/audit-logs | Audit Logs |
| /admin/system/settings | System Settings |

Optional routes shall only be exposed when the associated features are approved and enabled.

All proposed routes shall be reviewed during application architecture and Design System convergence.

### 15.4 Route Guards

The application shall establish appropriate route protection mechanisms, potentially including:

- Authentication Guard.
- Employee Access Guard.
- Onboarding Guard.
- Administrative Access Guard.
- Permission Guard.
- Feature Availability Guard.
- Unsaved Changes Guard.

Backend services shall independently validate authorization for protected operations.

---

## 16. Angular Application Architecture

### 16.1 Architecture Principles

The Angular application shall follow a modular, feature-oriented architecture.

The initial recommended Angular approach shall utilize:

- TypeScript.
- Standalone Angular components.
- Angular Router.
- Dependency injection.
- Angular Signals for appropriate local and shared state.
- RxJS for asynchronous data streams and HTTP workflows.
- Angular HttpClient.
- Reactive Forms.
- Lazy-loaded feature routes.
- Shared Design System components.
- Typed service contracts.
- Environment-specific configuration.

The exact Angular version and dependency versions shall be selected according to County development standards and repository initialization requirements.

### 16.2 Architectural Layers

#### Application Core

Responsible for:

- Application initialization.
- Authentication.
- Session management.
- API configuration.
- Authorization.
- Route guards.
- HTTP interceptors.
- Global error handling.
- Application configuration.

#### Application Shells

Responsible for:

- Public application layout.
- Employee authenticated layout.
- Administrative authenticated layout.
- Side Menu Navigation.
- Global Application Header.
- Portal switching.

#### Feature Layer

Responsible for:

- Employee-facing functional domains.
- Administrative functional domains.
- Feature-specific pages.
- Feature-specific components.
- Feature state.
- Feature interaction orchestration.

#### Shared UI Layer

Responsible for:

- Reusable components.
- Design tokens.
- Layout components.
- Form components.
- Data visualization components.
- Tables.
- Status indicators.
- Interaction patterns.

#### Data Access Layer

Responsible for:

- Backend API communication.
- Typed request and response models.
- Data transformation.
- Client-side data access abstractions.
- API error handling.
- Mock service implementations during scaffolding.

### 16.3 Feature-Oriented Folder Structure

The initial proposed application structure is:

    src/
      app/
        core/
          auth/
          authorization/
          config/
          guards/
          http/
          interceptors/
          error-handling/
          services/

        layouts/
          public-layout/
          employee-shell/
          admin-shell/
          components/
            side-menu/
            application-header/
            user-menu/
            portal-switcher/

        features/
          public/
            landing/
            login/
            help/
            privacy/
            accessibility/

          employee/
            onboarding/
            dashboard/
            activity/
            programs/
            rewards/
            health-connections/
            challenges/
            leaderboards/
            groups/
            community/
            messages/
            notifications/
            announcements/
            resources/
            profile/
            settings/
            help/

          administration/
            dashboard/
            employees/
            agencies/
            groups/
            programs/
            incentives/
            challenges/
            activity-records/
            reports/
            announcements/
            notifications/
            health-integrations/
            support/
            system/

        shared/
          components/
          directives/
          pipes/
          models/
          utilities/
          design-system/

        data-access/
          contracts/
          services/
          adapters/
          mocks/

        app.component.ts
        app.config.ts
        app.routes.ts

      environments/
      styles/
        tokens/
        themes/
        components/
        layouts/
        utilities/

      assets/
        branding/
        icons/
        images/

The final structure shall be aligned with the County's existing Angular application standards and GRD repository architecture.

### 16.4 Feature Internal Structure

Individual features may utilize an internal structure such as:

    activity/
      pages/
      components/
      models/
      services/
      state/
      activity.routes.ts

Features shall remain appropriately modular without introducing unnecessary architectural complexity.

### 16.5 Shared Component Principles

Shared components shall:

- Provide clearly defined responsibilities.
- Utilize typed inputs and outputs.
- Follow the shared Design System.
- Support accessibility.
- Avoid unnecessary business logic.
- Be reusable across appropriate application experiences.
- Remain independent of unrelated feature implementations.

Feature-specific components shall remain within their associated feature domain unless there is a demonstrated shared use case.

---

## 17. Application State Management

### 17.1 Global Application State

Global application state may include:

- Authentication state.
- Current employee identity.
- Current user profile.
- User roles.
- User permissions.
- Feature availability.
- Current portal context.
- Application preferences.
- Notification summary.
- Global application status.

### 17.2 Feature State

Individual feature domains shall maintain appropriate feature-specific state.

Examples include:

- Selected activity date.
- Activity date range.
- Activity history filters.
- Wellness program selection.
- Incentive progress.
- Employee directory filters.
- Report configuration.
- Report generation status.
- Announcement editor state.

### 17.3 State Management Principles

The application shall:

- Avoid duplicating authoritative backend records unnecessarily.
- Avoid storing unrelated feature state globally.
- Provide predictable loading and error states.
- Support appropriate data refresh.
- Prevent stale employee information following identity changes.
- Clear protected state during logout.
- Maintain consistency between related application views.

A dedicated global state management library shall only be introduced when application complexity establishes a justified need.

---

## 18. Backend API Integration

### 18.1 API Integration Principles

The Web Application shall consume shared platform APIs.

API integrations shall utilize:

- Typed request contracts.
- Typed response contracts.
- Centralized API configuration.
- Approved authentication propagation.
- Standardized error handling.
- Appropriate request cancellation.
- Pagination where required.
- Filtering and sorting.
- Consistent loading and empty states.

### 18.2 Logical API Service Domains

The application shall establish logical API service boundaries for:

| Service Domain | Responsibility |
|---|---|
| Authentication | VC Auth API integration |
| Identity | Employee identity and eligibility |
| Profile | Employee profile information |
| Activity | Daily and historical activity |
| Health Connections | Synchronization and connection information |
| Goals | Personal activity goals |
| Programs | Wellness programs |
| Rewards | Incentive progress and qualification |
| Challenges | Optional challenge functionality |
| Groups | Optional group functionality |
| Community | Optional employee social functionality |
| Messaging | Optional employee conversations |
| Notifications | Employee notifications |
| Announcements | Wellness communications |
| Administration | Authorized administrative operations |
| Reporting | Report generation and export |
| Governance | Roles, permissions and audit access |

Specific endpoint paths, request structures, and response contracts shall be defined by the Backend API Guide.

### 18.3 API Abstraction During Scaffolding

The initial Google AI Studio scaffold shall provide mock data access implementations behind defined service interfaces.

Pages and components shall not depend directly on hardcoded mock data files when the same functionality is expected to consume backend services.

Mock implementations should be replaceable with production HTTP implementations without requiring extensive redesign of application pages.

### 18.4 Error Handling

The application shall establish consistent handling for:

- Authentication failures.
- Unauthorized access.
- Invalid requests.
- Missing records.
- Network failures.
- Service unavailability.
- Validation failures.
- Session expiration.
- Report generation failures.
- Unexpected application errors.

Error messages shall provide actionable information without exposing internal implementation details or sensitive information.

---

## 19. Shared Design System Integration

### 19.1 Design System Relationship

The Angular Web Application shall utilize the shared Ventura County Health & Wellness Design System.

The Design System shall establish visual and interaction convergence across the Web, Android, and iOS applications.

The Angular application shall provide Web-specific implementations of shared design standards.

### 19.2 Design Direction

The initial design direction shall emphasize:

- Modern employee wellness application design.
- Professional County branding.
- Simple navigation.
- Clear daily activity information.
- Encouraging but restrained wellness presentation.
- Accessible visual contrast.
- Consistent spacing.
- Readable typography.
- Strong information hierarchy.
- Responsive layouts.
- Efficient administrative interfaces.

StepUp may serve as an experience reference for simplicity and step visualization, but its interface shall not be copied directly.

### 19.3 Design Token Architecture

The application shall establish reusable design tokens for:

- Primary colors.
- Secondary colors.
- Accent colors.
- Surface colors.
- Text colors.
- Border colors.
- Success states.
- Warning states.
- Error states.
- Informational states.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Responsive breakpoints.
- Navigation dimensions.
- Component sizing.

The initial scaffold may use a provisional color palette until the formal shared Design System is established.

### 19.4 Employee Experience Design

Employee-facing interfaces should emphasize:

- Daily step progress.
- Clear wellness program information.
- Easily understandable incentive progress.
- Readable activity visualizations.
- Minimal unnecessary interface density.
- Encouraging language.
- Clear synchronization information.

### 19.5 Administration Experience Design

Administrative interfaces should emphasize:

- Operational efficiency.
- Information density appropriate to desktop usage.
- Search and filtering.
- Readable tables.
- Clear configuration interfaces.
- Administrative action visibility.
- Confirmation for consequential actions.
- Consistent data visualization.
- Permission awareness.

### 19.6 UI Library Selection

The initial scaffold shall avoid introducing multiple overlapping component frameworks.

The final selection of Angular component libraries, charting libraries, icon libraries, and styling methodology shall be established through application and Design System architecture.

---

## 20. Reusable Component Inventory

### 20.1 Application Layout Components

- Public Layout.
- Employee Application Shell.
- Administration Application Shell.
- Side Menu.
- Navigation Group.
- Navigation Item.
- Application Header.
- User Menu.
- Portal Switcher.
- Breadcrumb.
- Page Header.
- Page Actions.
- Content Container.

### 20.2 General UI Components

- Button.
- Icon Button.
- Card.
- Badge.
- Status Indicator.
- Alert.
- Tooltip.
- Modal.
- Confirmation Dialog.
- Drawer.
- Tabs.
- Dropdown.
- Search Field.
- Filter Panel.
- Empty State.
- Error State.
- Loading State.
- Skeleton Loader.
- Pagination.
- Data Table.
- Date Picker.
- Date Range Picker.

### 20.3 Wellness Components

- Daily Step Count Card.
- Step Progress Ring.
- Daily Goal Progress Bar.
- Goal Completion Indicator.
- Activity Summary Card.
- Activity Calendar.
- Activity Calendar Day.
- Activity History List.
- Daily Activity Detail.
- Weekly Activity Chart.
- Monthly Activity Chart.
- Step Goal Reference.
- Health Connection Status.
- Synchronization Status Indicator.
- Last Synchronization Display.
- Missing Activity Indicator.
- Activity Source Summary.

### 20.4 Wellness Program Components

- Wellness Program Card.
- Program Status Indicator.
- Program Detail Header.
- Program Date Range.
- Program Requirement List.
- Program Participation Indicator.
- Program Progress Card.
- Program Enrollment Action.

### 20.5 Reward Components

- Incentive Program Card.
- Incentive Progress Bar.
- Qualifying-Day Counter.
- Remaining Qualifying Days.
- Incentive Requirement Summary.
- Qualification Status Indicator.
- Program Deadline Indicator.
- Qualifying-Day Calendar.
- Incentive Verification Status.

### 20.6 Administrative Components

- Administration Metric Card.
- Employee Directory Table.
- Employee Status Indicator.
- Agency Filter.
- Administrative Filter Bar.
- Program Configuration Form.
- Report Configuration Form.
- Report Preview Table.
- Export Status Indicator.
- Export History Table.
- Announcement Editor.
- Notification Configuration Form.
- Synchronization Health Summary.
- Audit Log Table.

### 20.7 Optional Engagement Components

- Challenge Card.
- Challenge Progress.
- Leaderboard Table.
- Leaderboard Entry.
- Group Card.
- Employee Connection Card.
- Activity Comparison Card.
- Conversation List.
- Message Thread.
- Message Composer.

Optional engagement components shall not introduce dependencies into core step-tracking and incentive features.

---

## 21. Activity and Incentive Presentation Requirements

### 21.1 Authoritative Activity Values

The application shall display activity information provided by the backend.

The application may calculate presentation-only values, such as progress percentages, from authoritative inputs.

The application shall not independently establish official qualifying-day or incentive eligibility decisions.

### 21.2 Daily Activity States

Activity components shall distinguish between:

- Goal achieved.
- Below goal.
- Confirmed zero activity.
- Missing or unsynchronized activity.
- Pending validation.
- Rejected or unresolved activity where applicable.

Activity status shall not be communicated solely through color.

### 21.3 Synchronization States

Potential synchronization presentation states include:

- Successfully synchronized.
- Synchronization in progress, where reported.
- Synchronization delayed.
- Connection or authorization issue reported.
- Synchronization failed.
- No synchronization history.
- Synchronization status unavailable.

The application shall not infer authorization revocation solely from an absence of step records.

### 21.4 Incentive Progress Presentation

The employee incentive experience shall clearly display:

- Applicable program dates.
- Daily step requirement.
- Required qualifying days.
- Completed qualifying days.
- Remaining qualifying days.
- Program completion percentage.
- Activity requirement completion status.
- Verification status where applicable.

The progress experience shall support employees who exceed the required qualifying-day threshold.

Visual progress indicators may be capped at 100 percent while retaining the actual qualifying-day count.

### 21.5 Historical Calendar

The activity calendar shall provide accessible navigation between months.

Each calendar day may display:

- Date.
- Daily step count.
- Goal completion.
- Qualification status.
- Missing-data status.

Calendar components shall support keyboard navigation and accessible descriptions.

---

## 22. Responsive Application Requirements

### 22.1 Desktop Experience

The desktop experience shall prioritize:

- Persistent Side Menu Navigation.
- Compact Application Header.
- Multi-column dashboard layouts.
- Activity charts.
- Administrative tables.
- Reporting interfaces.
- Efficient use of available screen space.

### 22.2 Tablet Experience

The tablet experience shall support:

- Expanded or collapsed Side Menu where space permits.
- Responsive dashboard layouts.
- Touch-friendly interactions.
- Appropriate table adaptations.
- Accessible forms and actions.

### 22.3 Mobile Web Experience

The mobile Web experience shall support:

- Responsive Side Menu drawer.
- Single-column dashboard layouts.
- Stacked activity cards.
- Responsive activity history.
- Employee profile and settings.
- Wellness program and incentive information.
- Mobile application setup guidance.

The mobile Web experience shall remain functional without requiring the Android or iOS application for ordinary account, activity history, or incentive information access.

Native health connection and synchronization requirements shall direct users to the appropriate mobile application.

### 22.4 Responsive Administrative Experience

Administrative pages shall remain usable across supported screen sizes.

Complex reporting tables may utilize approved horizontal scrolling or responsive table patterns rather than removing required data.

Desktop shall remain the primary optimization target for administrative operations.

---

## 23. Accessibility Requirements

The application shall comply with applicable County accessibility requirements.

WCAG 2.2 AA is recommended as an engineering target, subject to confirmation of the applicable County standard.

The application shall support:

- Keyboard-accessible navigation.
- Visible keyboard focus.
- Accessible Side Menu interactions.
- Semantic page structure.
- Accessible form labels.
- Accessible validation messages.
- Screen reader compatibility.
- Sufficient color contrast.
- Text resizing.
- Accessible dialogs and drawers.
- Accessible tables.
- Alternative textual information for charts.
- Reduced-motion preferences where appropriate.
- Accessible calendar navigation.
- Non-color status indicators.
- Responsive content reflow.

Accessibility shall be incorporated during scaffolding and component development rather than deferred until production readiness.

---

## 24. Security and Privacy Requirements

### 24.1 Authentication

The Web Application shall utilize VC Auth API and Duo MFA through approved County integration mechanisms.

### 24.2 Authorization

Administrative functionality shall be protected through role-based and appropriately scoped authorization.

Client-side authorization shall not replace backend enforcement.

### 24.3 Sensitive Information

The application shall minimize unnecessary exposure of:

- Employee IDs.
- Employee recovery information.
- Health activity records.
- Authentication artifacts.
- Administrative records.
- Synchronization diagnostics.
- Employee incentive qualification.

### 24.4 Browser Storage

The application shall avoid unnecessary persistence of sensitive employee activity information in browser storage.

Authentication and session storage shall conform to approved County standards.

### 24.5 Reporting Security

The application shall:

- Restrict reporting access.
- Restrict employee-level exports.
- Avoid unauthorized report previews.
- Utilize approved secure report download mechanisms.
- Support export auditing.
- Avoid exposing export files beyond their authorized retention period.

CSV generation shall account for spreadsheet formula-injection risks in fields containing externally supplied text.

### 24.6 Logging

Application logs and error telemetry shall not unnecessarily include:

- Employee step records.
- Authentication tokens.
- Credentials.
- Duo MFA responses.
- Sensitive employee identifiers.
- Private employee messages.

### 24.7 Third-Party Services

The application shall not introduce advertising services or unauthorized third-party analytics.

Any external telemetry, analytics, content delivery, or monitoring services shall be approved according to County technology and privacy policies.

---

## 25. Nonfunctional Application Requirements

### 25.1 Performance

The application shall utilize:

- Lazy-loaded feature routes.
- Appropriate component rendering strategies.
- Efficient API data retrieval.
- Pagination for large datasets.
- Appropriate request cancellation.
- Optimized assets.
- Reasonable dependency management.

### 25.2 Reliability

The application shall provide:

- Consistent loading states.
- Recoverable error states.
- Appropriate retry actions.
- Session recovery behavior.
- Clear service availability information.

### 25.3 Maintainability

The application shall establish:

- Consistent coding standards.
- Feature-oriented architecture.
- Reusable components.
- Typed models.
- Documented service contracts.
- Controlled dependencies.
- Automated testing.
- Clear configuration management.

### 25.4 Browser Compatibility

Supported browser versions shall be established according to County browser standards and employee access requirements.

### 25.5 Operational Readiness

The application shall support appropriate:

- Environment configuration.
- Application version identification.
- Error monitoring.
- Deployment validation.
- Release management.
- Production diagnostics.

---

## 26. Quality Engineering

### 26.1 Automated Testing

The Web Application shall utilize Playwright as the primary automated end-to-end testing framework.

Additional unit and component testing approaches shall be established during Foundation Waves.

### 26.2 Testing Architecture

The Quality Engineering environment shall support:

- Employee personas.
- Wellness Administrator personas.
- System Administrator personas.
- Synthetic employee records.
- Synthetic activity history.
- Synthetic wellness programs.
- Synthetic incentive progress.
- Mock health synchronization states.
- Mock report generation.
- Approved authentication testing mechanisms.

Automated testing shall not require bypassing production Duo MFA or weakening production authentication controls.

### 26.3 Critical Employee Test Journeys

- Successful authentication through the approved test mechanism.
- Employee profile provisioning.
- Employee onboarding.
- Dashboard access.
- Daily step visualization.
- Activity history navigation.
- Historical calendar interaction.
- Incentive progress visualization.
- Wellness program access.
- Health connection status.
- Notification access.
- Profile and settings.
- Logout.
- Unauthorized administrative access prevention.

### 26.4 Critical Administrative Test Journeys

- Authorized Administration Portal access.
- Employee search and filtering.
- Employee detail access.
- Wellness program configuration.
- Incentive requirement configuration.
- Reporting configuration.
- CSV generation and download.
- Announcement creation and publication.
- Notification configuration.
- Permission enforcement.
- Audit log access.

### 26.5 Application Shell Testing

Playwright tests shall validate:

- Side Menu Navigation.
- Expanded navigation state.
- Collapsed navigation state.
- Active route indicators.
- Responsive navigation drawer.
- Employee navigation.
- Administrative navigation.
- Portal switching.
- Feature availability.
- Permission-aware navigation.
- Keyboard interaction.

### 26.6 Stable Test Selectors

Interactive components should provide stable and meaningful test identifiers where accessibility-based selectors are insufficient.

Test selectors shall not depend unnecessarily on styling classes or visual implementation details.

---

## 27. Initial Google AI Studio Scaffolding Strategy

### 27.1 Scaffolding Objective

Google AI Studio shall be utilized to generate the initial Angular application scaffold and interactive user experience prototype.

The initial scaffold shall establish:

- Angular application structure.
- Public application experience.
- Authenticated employee application shell.
- Authenticated administration application shell.
- Side Menu Navigation.
- Initial visual design direction.
- Reusable application components.
- Primary employee pages.
- Primary administrative pages.
- Responsive layouts.
- Realistic synthetic data.
- Functional application navigation.
- Representative user interactions.

The initial scaffold is intended to establish the application foundation and user experience, not to complete production Feature Packet implementations.

### 27.2 Angular Framework Requirement

The generated application shall utilize Angular and TypeScript.

Google AI Studio shall not substitute React, Next.js, Vue, or another Web framework.

If the selected Google AI Studio generation environment cannot generate or execute an Angular application directly, the resulting prototype shall not be accepted as the final Angular scaffold.

In that scenario, the generated design may be used as a visual reference while the Angular application is established through the approved local development workflow.

### 27.3 Prototype Authentication

The scaffold shall provide a clearly identified development-only authentication experience.

The prototype should allow reviewers to access representative:

- Employee experience.
- Wellness Administrator experience.
- System Administrator experience where appropriate.

Prototype authentication shall be isolated behind a replaceable authentication abstraction.

The scaffold shall not include real County credentials, real employee information, production authentication endpoints, or unauthorized connections to County infrastructure.

The production VC Auth API and Duo MFA integration shall replace the prototype authentication implementation during the Foundation Authentication Wave.

### 27.4 Initial Scaffolded Public Pages

The initial scaffold shall include:

- Landing Page.
- Login Page.
- Help Page.
- Privacy Page placeholder.
- Accessibility Page placeholder.
- Mobile Application information.

Policy placeholders shall be clearly identified and shall not be represented as approved County policy.

### 27.5 Initial Scaffolded Employee Pages

The initial scaffold shall provide substantive prototype experiences for:

- Employee Dashboard.
- Activity.
- Activity History.
- Activity Detail.
- Wellness Programs.
- Wellness Program Detail.
- Rewards.
- Reward Detail.
- Health Connections.
- Notifications.
- Announcements.
- Wellness Resources.
- My Profile.
- Settings.
- Help & Support.

Optional engagement pages may be established as disabled features or lightweight prototypes, but shall not dominate the initial employee experience.

### 27.6 Initial Scaffolded Administrative Pages

The initial scaffold shall provide substantive prototype experiences for:

- Administration Dashboard.
- Employee Management.
- Employee Detail.
- Wellness Program Management.
- Wellness Program Editor.
- Incentive Program Management.
- Activity Records.
- Reports & Exports.
- Announcements Management.
- Announcement Editor.
- Notification Management.
- Health Integrations.
- Employee Support.

System administration pages may initially utilize clearly labeled placeholder experiences until the authorization and governance architecture is established.

### 27.7 Mock Data Requirements

The prototype shall utilize centralized synthetic data.

Mock data should include:

- Fictional employee profiles.
- Fictional employee identifiers.
- Sample County agency associations.
- Daily activity records.
- Historical activity records.
- Missing activity dates.
- Daily goal completion.
- Wellness program records.
- Incentive progress.
- Health connection summaries.
- Synchronization status.
- Announcements.
- Notifications.
- Administrative participation metrics.
- Sample report records.

The prototype shall utilize the actual confirmed program configuration:

- January 1, 2027 through September 30, 2027.
- 273 program days.
- 5,000 eligible steps per qualifying day.
- 220 required qualifying days.

Historical prototype activity and participation records shall be internally consistent with the prototype's simulated date.

All employee records and metrics shall be fictional and identified as demonstration data.

### 27.8 Prototype Interaction Requirements

The scaffold should support meaningful client-side prototype interactions, including:

- Application navigation.
- Side Menu expansion and collapse.
- Responsive navigation drawer.
- Employee and administrator experience switching.
- Activity calendar navigation.
- Activity date selection.
- Activity history filtering.
- Wellness program detail navigation.
- Incentive progress exploration.
- Employee search.
- Employee directory filtering.
- Administrative program configuration.
- Report type selection.
- Date-range selection.
- Agency filtering.
- Sample CSV export.
- Announcement creation and preview.
- Notification configuration.
- Profile and settings interactions.

Prototype actions shall not imply successful production operations.

### 27.9 Prototype Service Architecture

The scaffold shall separate:

- Presentation components.
- Feature-specific state.
- Mock authentication.
- Mock backend services.
- Data models.
- Shared design components.

Mock API and authentication services shall be designed for replacement during subsequent implementation waves.

### 27.10 Scaffold Quality Expectations

The scaffold shall:

- Compile successfully.
- Use a valid Angular project structure.
- Provide functional application routes.
- Provide reusable components.
- Avoid duplicated page layouts.
- Avoid unnecessary dependencies.
- Maintain consistent design.
- Support responsive layouts.
- Provide accessible primary interactions.
- Avoid exposing sensitive information.
- Clearly identify incomplete functionality.

### 27.11 Prototype Scope Exclusions

The initial scaffold shall not attempt to complete:

- Production VC Auth API integration.
- Production Duo MFA integration.
- County directory integration.
- Production database integration.
- Production backend API integration.
- Native HealthKit access.
- Native Health Connect access.
- Production incentive qualification calculations.
- Production employee reporting.
- Real notification delivery.
- Production messaging infrastructure.
- Production application deployment.

These capabilities shall be implemented through Foundation Waves and approved Feature Packets.

---

## 28. Initial Scaffolding Acceptance Criteria

The initial Google AI Studio scaffold shall be considered acceptable when:

1. The generated project is an actual Angular application.
2. The application can be installed and executed locally.
3. The public application experience is available.
4. The Employee Wellness Portal is available.
5. The Wellness Administration Portal is available.
6. Both authenticated experiences utilize Side Menu Navigation.
7. Navigation routes operate correctly.
8. The application supports expanded and collapsed desktop navigation.
9. Smaller screen sizes utilize responsive drawer navigation.
10. Employee and administrator experiences remain visually distinguishable.
11. Employee Dashboard displays daily steps and incentive progress.
12. Activity History provides calendar and historical record experiences.
13. Wellness Programs and Rewards are represented.
14. Health Connections clearly communicates mobile synchronization boundaries.
15. Employee Management provides representative search and filtering.
16. Wellness Program Administration provides a representative configuration interface.
17. Reports & Exports supports the stakeholder-provided CSV structure using fictional data.
18. Announcements and Notification Management provide representative interactions.
19. Reusable components are established.
20. Mock authentication and mock data access are isolated from production integration logic.
21. Optional features can remain disabled without affecting core functionality.
22. No real County employee information or authentication credentials are included.
23. The project is suitable for transfer into the VSCode Workspace.
24. The application builds without unresolved compilation errors.

Meeting these criteria establishes scaffold readiness, not production readiness.

---

## 29. GRD Foundation Implementation Waves

Following completion of the initial scaffold, the Angular application shall proceed through the GRD Foundation Waves.

### Wave 00 — Initial Application Scaffolding

- Generate initial application through Google AI Studio.
- Establish public application experiences.
- Establish Employee Application Shell.
- Establish Administration Application Shell.
- Establish initial Side Menu Navigation.
- Generate primary employee and administrative pages.
- Establish demonstration data.
- Export and integrate the generated application into the VSCode Workspace.

### Wave 01 — Application Architecture and Repository Convergence

- Review generated application architecture.
- Review dependencies.
- Establish approved Angular configuration.
- Normalize repository structure.
- Establish application coding standards.
- Establish environment configuration.
- Establish reusable feature boundaries.
- Remove unnecessary generated functionality.

### Wave 02 — Shared Design System Convergence

- Establish Design System tokens.
- Align color and typography standards.
- Establish reusable UI components.
- Align application shells.
- Align page layouts.
- Establish accessibility standards.
- Converge employee and administrative design.

### Wave 03 — VC Auth API and Duo MFA Integration

- Retrieve approved VC Auth API integration documentation.
- Review existing County application implementations.
- Establish production authentication adapter.
- Integrate approved Duo MFA workflow.
- Establish authentication state management.
- Establish session handling.
- Establish protected route behavior.
- Replace development-only authentication behavior.

### Wave 04 — Employee Identity and Authorization Foundation

- Establish employee identity resolution.
- Establish employee profile provisioning.
- Establish Employee ID mapping.
- Establish role and permission handling.
- Establish administrative authorization.
- Establish first-time employee onboarding.
- Establish permission-aware navigation.

### Wave 05 — Backend API Integration Foundation

- Establish shared API client.
- Establish typed data contracts.
- Establish API service domains.
- Establish request and error handling.
- Establish authentication propagation.
- Establish data access adapters.
- Establish controlled mock-to-production service replacement.

### Wave 06 — Application Shell and Navigation Completion

- Complete employee navigation.
- Complete administrative navigation.
- Complete portal switching.
- Establish feature availability controls.
- Validate responsive layouts.
- Complete global application states.
- Validate authorized and unauthorized access experiences.

### Wave 07 — Quality Engineering Foundation

- Establish Playwright project integration.
- Establish test personas.
- Establish synthetic test data.
- Establish application shell tests.
- Establish authentication test strategy.
- Establish initial employee journey tests.
- Establish initial administrative journey tests.
- Establish test reporting.

### Wave 08 — Operational and Deployment Foundation

- Establish environment-specific configuration.
- Establish application build workflows.
- Establish deployment prerequisites.
- Establish approved application monitoring.
- Establish release versioning.
- Establish initial security validation.
- Establish deployment and rollback documentation.

### Wave 09 — Foundation Validation

- Validate application architecture.
- Validate Design System convergence.
- Validate authentication integration.
- Validate authorization.
- Validate application navigation.
- Validate API integration foundation.
- Validate automated testing.
- Validate accessibility foundation.
- Validate readiness for Feature Packet implementation.

The final Foundation Wave Plan shall provide detailed tasks, dependencies, acceptance criteria, and implementation instructions.

---

## 30. Feature Packet Alignment

The Angular Web Application shall implement applicable capabilities from the centralized Platform Feature Inventory.

| Feature Packet | Web Application Responsibility |
|---|---|
| FP000 — Quality Engineering | Automated Web testing and validation |
| FP001 — Authenticated Shell | Employee and administrative layouts and navigation |
| FP002 — User Authentication | VC Auth API and Duo MFA integration |
| FP003 — User Profile | Employee profile experience |
| FP004 — Employee Identity | Employee identity and eligibility presentation |
| FP005 — Settings | Account, privacy and preferences |
| FP006 — Onboarding | Employee setup and mobile connection guidance |
| FP007 — Health Integration | Connection status and setup guidance |
| FP008 — Synchronization | Synchronization status and historical coverage |
| FP009 — Data Integrity | Validated results and authorized administrative review |
| FP010 — Step Tracking | Daily activity experience |
| FP011 — Activity History | Historical activity and calendar |
| FP012 — Personal Goals | Personal goal management |
| FP013 — Employee Dashboard | Primary employee landing experience |
| FP014 — Activity Insights | Optional employee analytics |
| FP015 — Wellness Programs | Employee program participation |
| FP016 — Rewards & Incentives | Incentive progress and administrative review |
| FP017 — Achievements | Optional accomplishment presentation |
| FP018 — Challenges | Optional employee and administrative experiences |
| FP019 — Leaderboards | Optional comparative rankings |
| FP020 — Groups & Agencies | Organizational and optional group experiences |
| FP021 — Social & Community | Optional employee interaction |
| FP022 — Notifications | Notification center and preferences |
| FP023 — Help & Support | Employee guidance and approved support |
| FP024 — Wellness Resources | County Wellness website and resource access |
| FP025 — Admin Dashboard | Administrative operational overview |
| FP026 — Employee Administration | Authorized employee management |
| FP027 — Program Administration | Wellness program configuration |
| FP028 — Reporting & Export | Reporting filters and CSV downloads |
| FP029 — Governance | Authorized administration and audit interfaces |
| FP030 — Employee Messaging | Optional direct messaging |
| FP031 — Group & Agency Chat | Optional group conversations |
| FP032 — Communication Administration | Announcements and notification configuration |

Individual Feature Packets shall define detailed implementation and production readiness requirements.

---

## 31. Application Production Readiness

The Angular Web Application shall be considered production ready when applicable approved requirements have been implemented and validated.

Production readiness shall include:

### Application Architecture

- Approved Angular architecture.
- Validated application dependencies.
- Modular feature implementation.
- Shared Design System convergence.
- Environment-specific configuration.
- Maintainable application structure.

### Authentication and Authorization

- Approved VC Auth API integration.
- Approved Duo MFA integration.
- Secure session management.
- Employee identity association.
- Protected employee routes.
- Protected administrative routes.
- Backend-enforced authorization.

### Employee Experience

- Employee Dashboard.
- Daily step information.
- Historical activity.
- Wellness program participation.
- Incentive progress.
- Health synchronization status.
- Employee profile.
- Notifications.
- Employee support.

### Administrative Experience

- Employee Management.
- Wellness Program Administration.
- Incentive administration.
- Activity record review.
- Reporting and CSV exports.
- Administrative announcements.
- Notification configuration.
- Approved operational diagnostics.

### Security and Governance

- Approved privacy controls.
- Appropriate employee data protection.
- Restricted administrative access.
- Secure reporting.
- Auditability.
- Accessibility validation.
- County information security review.

### Quality Engineering

- Critical employee journey validation.
- Critical administrative journey validation.
- Authentication and authorization validation.
- Responsive application validation.
- Activity presentation validation.
- Incentive presentation validation.
- Reporting validation.
- Regression testing.

Prototype authentication, synthetic production data, and development-only service adapters shall not be active in production.

---

## 32. Outstanding Architectural Decisions

The following decisions shall be resolved during Foundation Waves and subsequent architecture development.

| Decision Area | Outstanding Definition |
|---|---|
| Angular Version | Approved Angular version and dependency baseline |
| VC Auth API | Exact integration contract and reference implementation |
| Duo MFA | Approved MFA initiation, completion and session interaction |
| Employee Directory | Authoritative Employee ID and agency data source |
| Authorization | Application role and permission model |
| Personal Device Access | Approved County identity access requirements |
| UI Libraries | Shared component and visualization libraries |
| Design System | Approved colors, typography, icons and tokens |
| Backend API | Shared platform API contracts |
| Data Architecture | Activity, program and employee models |
| Hosting | Approved Web application hosting environment |
| Deployment | County build and deployment workflow |
| Monitoring | Approved operational monitoring services |
| Reporting | Final CSV semantics and reporting filters |
| Engagement | Approved inclusion of optional features |
| Accessibility | Applicable County accessibility standard |
| Browser Support | Approved supported browser baseline |

These outstanding decisions shall not prevent creation of the initial scaffolded application when appropriate abstractions and documented assumptions are established.

---

## 33. Application Guide Summary

The Ventura County Health & Wellness Web Application shall be a responsive Angular application providing a unified employee wellness experience and a comprehensive Wellness Administration Portal.

The application shall utilize:

- Angular and TypeScript.
- VC Auth API authentication.
- Duo MFA.
- Side Menu Navigation.
- A shared platform Design System.
- Shared backend services.
- Modular feature-oriented architecture.
- Playwright Quality Engineering.

The employee experience shall prioritize daily step activity, historical records, wellness programs, incentive progress, synchronization status, and employee support.

The administrative experience shall prioritize employee management, wellness program configuration, incentive qualification, reporting, CSV exports, announcements, notification management, and approved operational governance.

The initial application scaffold shall be generated using Google AI Studio and shall establish the application structure, navigation, reusable components, representative employee and administrative pages, and initial responsive design.

Production authentication, backend integration, authoritative business logic, operational infrastructure, and complete Feature Packet functionality shall be implemented through subsequent GRD Foundation and Feature Implementation Waves.

The Web Application shall operate as a unified component of the broader Ventura County Employee Health & Wellness Platform alongside the Android and iOS applications.

---

**End of Angular Web Application Guide**