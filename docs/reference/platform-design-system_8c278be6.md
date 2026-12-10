# Ventura County Employee Health & Wellness Platform

# Shared Platform Design System Definition

## 1. Document Information

| Attribute | Definition |
|---|---|
| Platform | Ventura County Employee Health & Wellness |
| Document | platform.design-system.md |
| Document Version | 1.0 |
| Target Application Version | 1.0.0 |
| Status | Initial Design System Definition |
| Design Environment | Claude Design |
| Brand Reference | County of Ventura Brand Guidelines & Standards v2.0.0 |
| Web Implementation | Angular |
| Android Implementation | Kotlin and Jetpack Compose |
| iOS Implementation | Swift and SwiftUI |
| Business Owner | Ventura County Wellness Team |
| Technology Owner | Ventura County IT Services |
| Last Updated | December 8, 2026 |

---

## 2. Purpose

The Shared Platform Design System establishes a unified visual identity, design foundation, component system, navigation architecture, interaction standards, accessibility requirements, and application experience across the Ventura County Employee Health & Wellness Platform.

The Design System shall support:

1. Angular Web Application.
2. Native Android Application.
3. Native iOS Application.
4. Web-based Wellness Administration Portal.
5. Future approved Health & Wellness application capabilities.

The Design System shall serve as the authoritative application design reference following appropriate review and approval.

It shall establish design convergence before initial application scaffolding and throughout subsequent GRD Foundation Waves and Feature Packet implementations.

---

## 3. Reference Documents

The Design System shall be established using the following references:

- brand-guidelines-standards.md
- platform.definition.md
- platform.feature-inventory.md
- web-application.guide.md
- android-application.guide.md
- ios-application.guide.md
- Version 1.0.0 definition, when established.
- Individual Feature Packet definitions.

The County of Ventura Brand Guidelines & Standards shall take precedence over provisional visual design recommendations contained within the initial application guides.

---

## 4. Design System Vision

Create a modern, accessible, trustworthy, and engaging employee health and wellness application experience that reflects the official County of Ventura identity.

The platform shall combine the simplicity and usability of a contemporary personal wellness application with the professionalism, accessibility, and trust expected of a County government application.

The Design System shall support two complementary experiences:

### 4.1 Employee Wellness Experience

A personal, welcoming, activity-focused experience emphasizing:

- Daily physical activity.
- Daily step goals.
- Activity history.
- Wellness program participation.
- Incentive progress.
- Reliable health synchronization.
- Employee support.
- Approved employee engagement.

### 4.2 Wellness Administration Experience

A professional, operational, data-oriented experience emphasizing:

- Employee administration.
- Wellness program management.
- Incentive administration.
- Activity records.
- Reporting and data exports.
- Employee communications.
- Synchronization monitoring.
- Administrative efficiency.

Both experiences shall share a common visual identity and component foundation.

---

## 5. Design Principles

### 5.1 County Brand First

All application experiences shall align with the County of Ventura Brand Guidelines & Standards.

The platform shall not establish an independent commercial wellness brand that competes with or replaces the County identity.

### 5.2 Employee-Centered Design

Employees shall be able to quickly understand:

- How many eligible steps they have completed today.
- Whether they have achieved their daily goal.
- How much progress they have made toward their wellness incentive.
- Whether their activity information is current.
- Whether any action is required.

### 5.3 Clarity Before Decoration

Visual elements shall improve comprehension, usability, navigation, or information hierarchy.

Unnecessary decorative elements shall not distract from core wellness information.

### 5.4 Cross-Platform Convergence

The Angular Web, Android, and iOS applications shall share:

- Visual identity.
- Semantic design tokens.
- Typography hierarchy.
- Navigation terminology.
- Component responsibilities.
- Interaction principles.
- Business information presentation.
- Accessibility requirements.

### 5.5 Native Platform Experiences

Cross-platform convergence shall not require pixel-identical implementations.

Each application shall respect its native platform conventions and accessibility mechanisms.

### 5.6 Accessibility by Design

Accessibility shall be incorporated into design foundations and component specifications rather than deferred until production readiness.

### 5.7 Encouraging and Inclusive

The application shall encourage employee wellness participation without introducing shame, guilt, inappropriate competition, or misleading health claims.

### 5.8 Data Transparency

The application shall clearly distinguish between synchronized, pending, unavailable, and officially validated activity information.

### 5.9 Design for Future Expansion

The Design System shall support future wellness programs, activity categories, challenges, employee groups, and additional approved health and wellness capabilities.

---

## 6. Brand Governance and Provenance

The Design System shall preserve the provenance categories established within the County brand reference.

| Classification | Meaning |
|---|---|
| [BRAND] | Explicit County brand requirement |
| [DERIVED] | Value derived directly from an established brand requirement |
| [PROPOSED] | Digital application design recommendation requiring County approval |
| [Not Specified] | Requirement or value not established by the source guidelines |

Every newly introduced application token, component pattern, or design rule shall be classified appropriately.

Claude Design shall not represent proposed application components or digital design extensions as officially approved County standards.

Any conflict between the application guides and binding County brand requirements shall be identified and resolved in favor of the County brand requirements, unless an authorized exception is obtained.

---

## 7. Brand Identity

### 7.1 Application Display Name

Proposed product display name:

Ventura County Health & Wellness

The final application display name shall be reviewed with the Wellness Team.

### 7.2 Official County Logo

The application shall utilize the original County of Ventura logo assets for approved branding placements.

The official County logo shall not be:

- Recreated.
- Redrawn.
- Retyped.
- Recolored.
- Distorted.
- Rotated.
- Combined with the official County seal.
- Combined with an unapproved branding mark.

Only approved original assets shall be used.

### 7.3 Logo Variations

The application shall support appropriate original logo variations:

- Stacked.
- Side-by-side.
- Horizontal.
- Full-color.
- Mixed-color, as appropriate to approved backgrounds.

### 7.4 Logo Minimum Sizes

The County source establishes the following digital minimum widths:

| Logo Variation | Minimum Width |
|---|---:|
| Stacked | 300px |
| Side-by-side | 300px |
| Horizontal | 450px |

Original proportions and required clear zones shall be maintained.

Compact mobile layouts and narrow Web side menus may not accommodate these minimum widths.

Claude Design shall not silently reduce the logo below the specified minimum.

The Design System shall provide:

- Compliant full-logo placements where space permits.
- Text-only application identifiers for compact interface prototypes.
- Clearly identified compact branding alternatives requiring County approval.

### 7.5 Official County Seal

The official County seal shall not be utilized as the default Health & Wellness application identity.

The source guidelines reserve its use primarily for contexts directly related to the Board of Supervisors.

### 7.6 Application Icon

An approved application icon shall be established for:

- iOS application icon.
- Android adaptive application icon.
- Android notification icon, where applicable.
- Web favicon.
- Web application icon, where applicable.

The application icon shall not automatically use the isolated County Logomark without appropriate approval.

Initial prototypes may utilize a clearly identified temporary application icon.

### 7.7 Brand Asset Management

The project shall obtain approved original branding assets from the County Executive Office.

Claude Design shall use labeled placeholders when original assets have not been provided.

---

## 8. Color System

### 8.1 Preferred Brand Theme

The Health & Wellness Design System shall utilize the County's preferred main color theme.

| Color | HEX | Role |
|---|---|---|
| Ocean Blue | #0033A1 | Dominant brand color |
| Forest Green | #007934 | Secondary brand color |
| Sun Yellow | #F7BE00 | Accent brand color |
| White | #FFFFFF | Approved neutral |
| Black | #000000 | Approved neutral |

### 8.2 Color Proportions

The County establishes a 60/20/20 brand color composition.

Ocean Blue shall remain the dominant brand color.

The application-specific interpretation of the ratio for functional interfaces containing substantial white surfaces shall be documented and reviewed.

The application shall not introduce additional decorative brand colors beyond the approved theme.

### 8.3 Primary Color Roles

Proposed Ocean Blue application roles include:

- Application identity.
- Primary buttons.
- Primary navigation emphasis.
- Selected navigation states.
- Page headlines.
- Important activity visualizations.
- Primary links, subject to approved text-role treatment.
- Focus indicators where contrast permits.
- Administrative primary actions.

### 8.4 Secondary Color Roles

Proposed Forest Green application roles include:

- Subheadlines.
- Secondary visual emphasis.
- Wellness-related graphics.
- Secondary actions where appropriate.
- Selected activity visualization elements.

Forest Green shall not automatically be established as the universal success-status color.

### 8.5 Accent Color Roles

Proposed Sun Yellow application roles include:

- Selective decorative emphasis.
- Wellness incentive highlights.
- Program graphics.
- Important numerical callouts where contrast permits.
- Brand accent rules.

Sun Yellow shall not be used as an icon color.

White text shall not be placed on Sun Yellow backgrounds.

### 8.6 Restricted Colors

Rich Brown (#51312D) shall be restricted to original logo usage.

The secondary County palette shall not be introduced into the main Health & Wellness theme unless an approved alternative color combination is established.

### 8.7 Color Ramps

The Design System shall inherit the color tint ramps established in the brand reference.

| Step | Ocean Blue | Forest Green | Sun Yellow |
|---|---|---|---|
| 50 | #E6EBF6 | #E6F2EB | #FEF8E6 |
| 100 | #BFCCE8 | #BFDECC | #FDEFBF |
| 200 | #8099D0 | #80BC9A | #FBDE80 |
| 300 | #4066B8 | #409A67 | #F9CE40 |
| 500 | #0033A1 | #007934 | #F7BE00 |
| 700 | #002471 | #005524 | #AD8500 |
| 900 | #001748 | #003617 | #6F5600 |

The 500 values are binding brand colors.

The 50–300 values are derived tints.

The 700 and 900 values are proposed shades requiring approval.

### 8.8 Semantic Color Tokens

The Design System shall establish semantic color tokens for:

- Primary.
- Primary subtle.
- Primary hover.
- Primary active.
- Secondary.
- Accent.
- Surface.
- Brand surface.
- Text default.
- Text inverse.
- Heading on light.
- Heading on dark.
- Subheading on light.
- Subheading on dark.
- Border.
- Focus indicator.
- Disabled presentation.

Semantic tokens shall inherit approved primitive brand values.

### 8.9 Status and Feedback Colors

The County brand reference does not establish approved success, warning, error, and information colors.

Claude Design shall not invent an officially approved status palette.

Initial designs shall communicate status through:

- Explicit status labels.
- Accessible filled icons.
- Borders.
- Layout.
- Typography.
- Patterns where appropriate.
- Approved non-semantic brand treatments.

Status color extensions may be proposed separately for County review.

### 8.10 Contrast

All color pairings shall be independently contrast-validated.

The Design System shall support:

- At least 4.5:1 contrast for normal text.
- At least 3:1 contrast for qualifying large text.
- At least 3:1 contrast for essential non-text interface indicators.

Pale brand tints shall not be used as the sole visible boundary of an essential interactive component unless the resulting component satisfies applicable contrast requirements.

---

## 9. Typography System

### 9.1 Brand Typeface Roles

| Role | Typeface | Weight |
|---|---|---|
| Headline | Futura PT Condensed | Bold 700 |
| Subheadline | Oswald | Regular 400 |
| Body | Futura PT | Medium 500 |
| Body emphasis | Futura PT | Demi or Bold |

### 9.2 Headlines

Headlines shall:

- Utilize Futura PT Condensed Bold.
- Appear visually uppercase.
- Utilize Ocean Blue on light backgrounds.
- Utilize white on approved dark or colored backgrounds.
- Maintain accessible semantic text representations.

### 9.3 Subheadlines

Subheadlines shall:

- Utilize Oswald Regular.
- Remain smaller than their associated headlines.
- Utilize Forest Green on light backgrounds.
- Utilize white or permitted Sun Yellow on appropriate colored backgrounds.

### 9.4 Body Copy

Body copy shall:

- Utilize Futura PT Medium.
- Utilize black or white.
- Maintain a minimum base digital size of 16px.
- Support readable line spacing.
- Support native text scaling.
- Avoid unnecessary all-uppercase presentation.

### 9.5 Proposed Application Type Scale

The source brand reference includes a proposed type scale intended primarily for Web implementation.

The Health & Wellness Design System may establish a more compact application-specific scale for functional dashboards and native mobile interfaces.

The following shall serve as candidate design sizes for review:

| Role | Desktop Web | Mobile Base |
|---|---:|---:|
| Display headline | 56px | 40 |
| Page headline | 40px | 32 |
| Section headline | 28px | 24 |
| Subheadline | 20px | 18 |
| Large body | 18px | 18 |
| Default body | 16px | 16 |
| Navigation label | 16px | 16 |
| Button label | 16px | 16 |
| Supporting text | 16px | 16 |
| Primary step metric | 56px | 48 |
| Secondary metric | 32px | 28 |

All sizes in this table are proposed application specifications, except the established digital text floor.

Mobile values shall be translated into platform-appropriate scalable typography units.

Android shall utilize sp for text.

iOS shall utilize point-based typography with appropriate Dynamic Type scaling.

### 9.6 Numerical Typography

Activity counts and incentive metrics shall use:

- Clearly distinguishable numerals.
- Consistent number formatting.
- Stable alignment where appropriate.
- Appropriate numerical emphasis.
- Accessible spoken descriptions.

Numerical display roles shall be separately specified rather than assuming all activity metrics are headlines.

### 9.7 Font Licensing

The project shall confirm appropriate licensing and distribution rights for:

- Futura PT Condensed.
- Futura PT.
- Oswald.

Web font licensing and native application embedding rights shall be evaluated separately.

Impact and Tahoma are documented County fallback families for specified Office and unofficial collateral contexts. Their use in production Web or native mobile applications shall require appropriate review.

Temporary platform-system fonts may be utilized in prototypes when licensed font assets are unavailable.

Such substitutions shall be clearly documented and shall not be treated as approved production typography.

---

## 10. Spacing System

The Design System shall inherit the proposed four-unit base spacing system from the County brand reference.

| Token | Value | Application Role |
|---|---:|---|
| space-0 | 0 | Reset |
| space-1 | 4 | Tight spacing |
| space-2 | 8 | Inline elements |
| space-3 | 12 | Compact padding |
| space-4 | 16 | Default padding |
| space-5 | 24 | Card and section padding |
| space-6 | 32 | Component separation |
| space-8 | 48 | Section separation |
| space-10 | 64 | Major layout spacing |
| space-12 | 96 | Large content sections |
| space-16 | 128 | Page-level spacing |

Spacing values are proposed and shall be reviewed as part of Design System approval.

Platform implementations shall translate spacing into:

- CSS rem or appropriate CSS layout units.
- Android dp.
- iOS layout points.

The Design System shall not assume that physical pixel values are directly interchangeable across device densities.

---

## 11. Shapes, Borders, and Elevation

### 11.1 Shape Language

The application shall maintain a rectangular visual language consistent with the County brand.

The initial component system shall favor:

- Rectangular content surfaces.
- Clear section divisions.
- Minimal corner softening.
- Restrained elevation.
- Structured alignment.
- Rectangular brand accent treatments.

### 11.2 Corner Radius

| Token | Proposed Value |
|---|---:|
| radius-none | 0 |
| radius-sm | 2 |
| radius-md | 4 |
| radius-pill | Fully rounded, restricted use |

Broad use of large rounded cards shall not be introduced without appropriate approval.

### 11.3 Circular Functional Visualizations

Circular step progress indicators and other activity visualizations may be proposed as functional interface patterns.

Their purpose is to communicate progress, not to redefine the County's general rectangular shape language.

### 11.4 Borders

The proposed border system shall include:

- Standard divider border.
- Interactive control boundary.
- Emphasis border.
- Section accent rule.
- Focus indicator.

Border colors and widths shall satisfy applicable accessibility requirements.

### 11.5 Elevation

The application should primarily use flat surfaces and borders for visual separation.

Restrained elevation may be used for:

- Modal dialogs.
- Navigation drawers.
- Menus.
- Floating interface elements.

Elevation values shall be proposed and documented.

---

## 12. Iconography

### 12.1 Brand Icon Requirements

Icons shall:

- Be clean and straightforward.
- Utilize solid-filled visual forms.
- Avoid stroke-outline visual styles.
- Utilize permitted brand colors.
- Avoid Sun Yellow as the icon color.
- Maintain appropriate legibility.

### 12.2 Semantic Icon Library

The Design System shall establish consistent semantic icons for:

- Dashboard.
- Activity.
- Steps.
- Activity history.
- Calendar.
- Wellness programs.
- Rewards.
- Achievements.
- Health connections.
- Synchronization.
- Notifications.
- Announcements.
- Wellness resources.
- Help and support.
- User profile.
- Settings.
- Challenges.
- Leaderboards.
- Groups.
- Community.
- Messages.
- Sign out.
- Administration.
- Reporting.
- Download.
- Search.
- Filter.

### 12.3 Platform Implementations

The Angular, Android, and iOS implementations may utilize approved platform-native or shared vector assets.

Filled Material-compatible icons and filled SF Symbols may be evaluated where consistent with County requirements.

Platform icons shall not introduce inconsistent semantic meanings.

System-owned icons and controls shall retain required native behavior; any unavoidable brand exceptions shall be documented.

### 12.4 Icon Accessibility

Meaningful icons shall have accessible labels.

Decorative icons shall not generate unnecessary accessibility announcements.

Icon-only controls shall provide understandable accessible names.

---

## 13. Imagery and Graphics

The Design System shall prioritize authentic Ventura County imagery.

Approved imagery may include:

- County employees participating in wellness activities.
- Real Ventura County locations.
- Recognizable parks and outdoor recreation areas.
- Walking and community activities.
- Diverse employee populations.
- Authentic County facilities and environments.

The Design System shall not utilize AI-generated front-facing people or faces.

Claude Design shall use labeled photography placeholders when approved imagery is unavailable.

Photography shall primarily support:

- Welcome screens.
- Landing pages.
- Wellness program introductions.
- Wellness resources.
- Announcements.

Routine authenticated activity experiences shall prioritize functional information over decorative photography.

Where photography uses a colored overlay, the established County overlay range of 72–90 percent shall be respected and resulting text contrast shall be validated.

---

## 14. Application Layout System

### 14.1 Angular Web Layout

The Angular application shall utilize:

- Public application layout.
- Employee Authenticated Shell.
- Wellness Administration Shell.
- Expanded Side Menu.
- Collapsed Side Menu.
- Responsive overlay Drawer.
- Application Header.
- Main Content Area.
- Page Header.
- Responsive content grid.

### 14.2 Proposed Web Layout Dimensions

| Element | Candidate Dimension |
|---|---:|
| Expanded Side Menu | 256px |
| Collapsed Side Menu | 72px |
| Application Header | 64px minimum |
| Default content padding | 24px |
| Dashboard grid gap | 24px |
| General content maximum width | 1280px |

Administrative tables may utilize wider content regions when necessary.

Dimensions are proposed and shall accommodate accessibility and approved branding requirements.

### 14.3 Mobile Application Layout

Both native mobile applications shall utilize:

- System status bar area.
- Native Application Header.
- Drawer Navigation.
- Main Content Area.
- Native feature-level navigation.
- Appropriate system safe areas or insets.
- Responsive scrolling content.

### 14.4 Proposed Mobile Layout Dimensions

| Element | Candidate Dimension |
|---|---:|
| Screen horizontal padding | 16 |
| Section spacing | 24 |
| Component spacing | 16 |
| Card padding | 16–24 |
| Drawer width | Adaptive, approximately 80–85% |
| Main content layout | Single column on compact phones |

Final dimensions shall respect platform conventions, text scaling, and compact branding constraints.

### 14.5 Responsive Design

The Design System shall support:

- Compact smartphones.
- Standard smartphones.
- Larger smartphones.
- Tablet layouts where approved.
- Mobile Web.
- Desktop Web.
- Large-screen administration.

Responsive designs shall adapt content composition rather than merely shrink desktop interfaces.

---

## 15. Authenticated Application Shell Design

### 15.1 Shared Navigation Architecture

Side Menu / Drawer Navigation shall serve as the primary top-level navigation architecture across the three applications.

### 15.2 Employee Navigation

#### Overview

- Dashboard.

#### My Wellness

- Activity.
- Wellness Programs.
- Rewards.
- Health Connections.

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
- Settings.
- Sign Out, through the appropriate account or menu interaction.

Notifications shall be accessible through the Application Header.

### 15.3 Web Side Menu

The Web Side Menu shall support:

- Expanded presentation.
- Collapsed presentation.
- Selected destination state.
- Navigation groups.
- Filled navigation icons.
- Accessible labels.
- Employee profile access.
- Administrative portal switching where authorized.
- Responsive overlay Drawer.

### 15.4 Android Drawer

The Android application shall utilize a native Jetpack Compose Drawer architecture.

The design shall support:

- Material 3 ModalNavigationDrawer.
- NavigationDrawerItem or approved equivalent.
- Top App Bar.
- Native back behavior.
- Overlay dismissal.
- Active destination indicators.
- Accessible navigation.
- System insets.

### 15.5 iOS Drawer

The iOS application shall utilize a native SwiftUI Drawer architecture.

The design shall support:

- Leading-edge Drawer presentation.
- Application Header.
- Active destination indicators.
- Overlay dismissal.
- Appropriate accessibility focus.
- Safe-area handling.
- Native NavigationStack detail navigation.

### 15.6 Navigation Convergence

Destination names, group organization, selection states, and component responsibilities shall remain consistent.

Platform-specific Drawer behavior shall preserve native interactions.

A bottom tab bar shall not replace Drawer Navigation as the primary mobile navigation architecture.

---

## 16. Employee Experience Design

### 16.1 Employee Dashboard

The Employee Dashboard shall serve as the primary visual expression of the Health & Wellness application.

The information hierarchy shall prioritize:

1. Today's eligible steps.
2. Daily goal progress.
3. Annual wellness incentive progress.
4. Health synchronization status.
5. Recent activity.
6. Wellness communications.
7. Optional engagement.

### 16.2 Daily Step Progress

The primary activity component shall display:

- Today's eligible steps.
- Applicable daily step requirement.
- Progress ring or equivalent progress visualization.
- Daily goal completion status.
- Last successful synchronization.
- Pending activity indicator where applicable.

A completed progress ring may visually cap at 100 percent while displaying the employee's actual eligible step total.

### 16.3 Wellness Incentive Progress

The incentive component shall display:

- Program name.
- Completed qualifying days.
- Required qualifying days.
- Remaining qualifying days.
- Program completion percentage.
- Program dates.
- Qualification or verification status.
- View Rewards action.

The initial demonstration program shall use:

- January 1, 2027 through September 30, 2027.
- 273 calendar days.
- 5,000 eligible steps per qualifying day.
- 220 required qualifying days.

Production values shall be obtained from the authoritative backend.

### 16.4 Activity History

The Activity History experience shall provide:

- Calendar view.
- Daily activity list.
- Weekly activity visualization.
- Monthly activity visualization.
- Date selection.
- Daily activity details.
- Qualifying-day information.
- Missing-data information.

### 16.5 Health Connections

The Health Connections experience shall provide a consistent visual structure across applications while adapting to platform-specific capabilities.

Shared presentation shall include:

- Health platform.
- Activity source information.
- Synchronization status.
- Last successful synchronization.
- Historical coverage.
- Setup and troubleshooting guidance.

Android-specific presentation shall include observable Health Connect permission states.

iOS-specific presentation shall respect HealthKit read-authorization privacy limitations.

Web presentation shall display synchronized backend information and guide employees to their mobile application for native health-data access.

### 16.6 Wellness Programs and Rewards

These experiences shall utilize a consistent program and incentive component system.

The interface shall distinguish between:

- Available program.
- Active participation.
- Activity requirement in progress.
- Activity requirement achieved.
- Pending verification.
- Verified qualification.
- Final incentive approval where applicable.

### 16.7 Employee Profile

The employee profile shall provide clear presentation of approved employee identity, account information, program participation, and health connection summaries.

Sensitive employee identifiers shall not be unnecessarily exposed within the global application shell.

---

## 17. Administration Experience Design

### 17.1 Administrative Design Direction

The Administration Portal shall utilize the same Design System as the employee applications.

It shall provide a more information-dense, operational presentation appropriate for desktop administration.

### 17.2 Administrative Navigation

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

Navigation shall remain permission-aware.

### 17.3 Administration Dashboard

The Administration Dashboard shall establish reusable layouts for:

- Operational metric cards.
- Program participation summaries.
- Incentive qualification summaries.
- Synchronization summaries.
- Agency participation.
- Active programs.
- Administrative quick actions.

### 17.4 Employee Management

Employee administration designs shall include:

- Search.
- Filters.
- Employee directory.
- Data table.
- Pagination.
- Employee detail view.
- Program participation.
- Synchronization status.
- Approved employee support actions.

### 17.5 Program Administration

Program configuration designs shall include:

- Program directory.
- Status indicators.
- Program configuration forms.
- Date-range controls.
- Eligibility settings.
- Activity thresholds.
- Incentive requirements.
- Review and publication interactions.

### 17.6 Reporting and Export

Reporting designs shall include:

- Report type selection.
- Date-range selection.
- Employee and agency filtering.
- Report configuration.
- Preview table.
- CSV export action.
- Export progress.
- Export history.
- Empty and error states.

Administrative designs shall minimize unnecessary exposure of employee health information.

---

## 18. Shared Component Library

### 18.1 Foundational Components

- Button.
- Icon Button.
- Text Link.
- Divider.
- Surface.
- Card.
- Section Header.
- Page Header.
- Badge.
- Status Label.
- Tooltip.

### 18.2 Input Components

- Text Field.
- Password Field, where required by approved authentication.
- Search Field.
- Select.
- Checkbox.
- Radio Button.
- Switch.
- Segmented Control.
- Date Picker.
- Date Range Picker.
- Filter Control.
- Form Validation Message.

### 18.3 Navigation Components

- Application Header.
- Side Menu.
- Drawer.
- Drawer Header.
- Navigation Group.
- Navigation Item.
- Breadcrumb.
- Back Navigation.
- Tabs.
- User Menu.
- Portal Switcher.
- Notification Indicator.

### 18.4 Feedback Components

- Loading Indicator.
- Skeleton.
- Empty State.
- Error State.
- Offline State.
- Inline Alert.
- Notification Message.
- Confirmation Dialog.
- Modal.
- Sheet.
- Progress Indicator.

### 18.5 Wellness Components

- Daily Step Card.
- Step Progress Ring.
- Daily Goal Progress.
- Goal Completion Indicator.
- Activity Summary Card.
- Weekly Activity Chart.
- Monthly Activity Chart.
- Activity Calendar.
- Activity Calendar Day.
- Activity History Row.
- Daily Activity Detail.
- Recorded Steps Indicator.
- Eligible Steps Indicator.
- Missing Activity Indicator.

### 18.6 Health Integration Components

- Health Platform Card.
- Health Availability Indicator.
- Health Permission Row.
- Activity Source Row.
- Synchronization Status.
- Last Synchronization Display.
- Sync Now Action.
- Synchronization Progress.
- Historical Coverage.
- Historical Synchronization Card.
- Pending Upload Indicator.
- Synchronization History Row.
- Health Setup Instructions.
- Synchronization Troubleshooting.

### 18.7 Program and Incentive Components

- Wellness Program Card.
- Program Detail Header.
- Program Status.
- Program Date Range.
- Program Requirement List.
- Program Participation Indicator.
- Incentive Progress Card.
- Qualifying-Day Counter.
- Remaining Qualifying Days.
- Incentive Progress Bar.
- Qualification Status.
- Verification Status.
- Program Deadline Indicator.

### 18.8 Communication Components

- Announcement Card.
- Announcement Detail.
- Notification Row.
- Notification List.
- Unread Indicator.
- Notification Preferences.

### 18.9 Administrative Components

- Administrative Metric Card.
- Data Table.
- Table Header.
- Table Row.
- Sort Control.
- Pagination.
- Filter Bar.
- Employee Directory Row.
- Employee Identity Summary.
- Program Configuration Form.
- Report Configuration Form.
- Report Preview.
- Export Status.
- Export History Row.
- Announcement Editor.
- Audit Log Table.

### 18.10 Optional Engagement Components

- Challenge Card.
- Challenge Progress.
- Leaderboard Entry.
- Group Card.
- Employee Connection Card.
- Achievement Card.
- Conversation Row.
- Message Thread.
- Message Composer.

Optional components shall be maintained separately from the core Version 1.0 experience.

---

## 19. Component State System

Every interactive component shall define applicable presentation states.

### General Interaction States

- Default.
- Hover, where supported.
- Pressed.
- Focused.
- Selected.
- Disabled.
- Loading.

### Form States

- Empty.
- Populated.
- Focused.
- Required.
- Valid.
- Invalid.
- Read-only.
- Disabled.

### Data States

- Loading.
- Loaded.
- Empty.
- Unavailable.
- Offline.
- Cached.
- Stale.
- Error.

### Wellness Activity States

- Goal achieved.
- Below goal.
- Confirmed zero activity.
- Missing activity.
- Pending synchronization.
- Pending validation.
- Rejected or unresolved activity.

### Health Integration States

- Available.
- Unavailable.
- Setup required.
- Permission action required.
- Historical access limited.
- Background access limited.
- Synchronization pending.
- Synchronization in progress.
- Successfully synchronized.
- Synchronization failed.
- Status unknown.

### Incentive States

- Not started.
- In progress.
- Activity requirement achieved.
- Pending verification.
- Verified qualification.
- Final approval where applicable.
- Program ended.

State presentation shall not depend on color alone.

Status terminology shall be consistent across application platforms.

---

## 20. Data Visualization System

### 20.1 Progress Rings

Progress rings shall provide:

- Clear start and completion presentation.
- Readable central activity value.
- Applicable goal.
- Accessible progress description.
- Appropriate reduced-motion behavior.

The initial proposed ring treatment shall utilize Ocean Blue as the primary progress color and an appropriate approved brand tint as the track.

### 20.2 Progress Bars

Progress bars shall support:

- Daily goals.
- Qualifying-day progress.
- Wellness program progress.
- Synchronization progress.

Determinate and indeterminate progress states shall remain distinguishable.

### 20.3 Activity Charts

Activity visualizations shall support:

- Daily step totals.
- Seven-day activity.
- Weekly activity.
- Monthly activity.
- Goal reference lines.
- Missing-data representation.

Charts shall not imply zero activity when data is missing or unavailable.

### 20.4 Activity Calendar

The calendar shall distinguish between:

- Qualifying days.
- Below-goal days.
- Confirmed zero activity.
- Missing activity.
- Pending validation.
- Future dates.
- Dates outside the active program.
- Selected date.

Calendar indicators shall include accessible labels and non-color distinctions.

### 20.5 Administrative Data Visualization

Administrative charts may include:

- Program participation.
- Incentive qualification.
- Synchronization coverage.
- Agency participation.
- Historical activity trends.

Chart designs shall maintain the approved palette and utilize labels, patterns, line styles, or other distinctions when multiple data series are represented.

### 20.6 Accessible Visualizations

All important chart information shall have an accessible textual representation.

Visualizations shall not depend exclusively on hue, animation, spatial interpretation, or hover interactions.

---

## 21. Interaction Design Standards

The Design System shall establish consistent interaction behavior for:

- Navigation.
- Selection.
- Filtering.
- Search.
- Form submission.
- Form validation.
- Data refresh.
- Synchronization.
- Confirmation.
- Error recovery.
- Empty-state guidance.
- Offline recovery.
- Notifications.
- External links.
- Back navigation.
- Application logout.

Consequential actions shall provide appropriate confirmation.

Synchronization actions shall clearly communicate the operation being performed.

The Web Application shall not present a backend refresh as a direct HealthKit or Health Connect synchronization.

---

## 22. Accessibility Standards

The Design System shall incorporate the County's established accessibility minimums and the AA-oriented accessibility baseline adopted in the consolidated brand reference.

The project shall confirm the applicable County accessibility compliance standard before production release.

### 22.1 Visual Accessibility

- Minimum required text contrast.
- Essential non-text contrast.
- Readable typography.
- Non-color status indicators.
- Clear focus indicators.
- Appropriate visual hierarchy.
- Accessible charts.

### 22.2 Web Accessibility

- Semantic HTML.
- Keyboard navigation.
- Accessible menus and dialogs.
- Visible keyboard focus.
- Text resizing.
- Responsive reflow.
- Accessible tables.
- Appropriate alternative text.

### 22.3 Android Accessibility

- TalkBack support.
- Compose accessibility semantics.
- System font scaling.
- Accessible touch targets.
- Appropriate content descriptions.
- Accessible navigation and focus.

A 48dp interactive target is proposed as the normal Android design baseline.

### 22.4 iOS Accessibility

- VoiceOver support.
- Dynamic Type.
- Accessible controls.
- Accessible navigation.
- Accessible Drawer presentation.
- Accessible progress descriptions.
- Reduced-motion support.

A 44-point interactive target is proposed as the normal iOS design baseline.

### 22.5 Accessibility Validation

Every primary component shall document:

- Accessible name.
- Accessible role.
- Applicable state.
- Keyboard or native interaction behavior.
- Focus behavior.
- Text scaling behavior.
- Contrast requirements.

---

## 23. Brand Voice and UX Writing

The application shall reflect the established County brand voice:

- Down to earth.
- Inclusive.
- Welcoming.
- Relatable.
- Clear.

The application shall avoid language that is:

- Pretentious.
- Elitist.
- Cold.
- Unwelcoming.
- Stiff.

Wellness communications shall encourage progress without shaming employees.

### Example Application Copy

Dashboard:

"Here's your wellness progress for today."

Daily goal achieved:

"You've reached today's step goal."

Below daily goal:

"1,240 steps remaining toward today's goal."

Synchronization pending:

"Your latest activity is waiting to sync."

Missing activity:

"No activity data is available for this date."

Health setup required:

"Connect your health app to begin syncing your steps."

Historical access limited:

"Your current health permissions limit the activity we can retrieve."

Incentive progress:

"You have completed 156 of 220 qualifying days."

Activity requirement achieved:

"You've completed the step requirement for this wellness incentive."

Error recovery:

"We couldn't complete your sync. Try again when you're connected."

The application shall avoid presenting unavailable health information as an employee's failure to participate.

---

## 24. Design Token Architecture

### 24.1 Token Layers

The Design System shall establish three primary token layers.

#### Primitive Tokens

Represent foundational values:

- Brand colors.
- Color tints.
- Typeface families.
- Font weights.
- Font sizes.
- Spacing.
- Radius.
- Borders.
- Opacity.

#### Semantic Tokens

Represent application intent:

- Primary action.
- Secondary action.
- Text default.
- Surface.
- Heading.
- Focus.
- Navigation selection.
- Activity progress.
- Chart series.
- Component boundary.

#### Component Tokens

Represent specific component properties:

- Button background.
- Button label color.
- Drawer width.
- Navigation item padding.
- Card border.
- Step ring track.
- Step ring fill.
- Chart goal line.
- Input focus indicator.
- Incentive progress fill.

### 24.2 Naming Convention

Canonical tokens shall utilize:

- Lowercase.
- Kebab-case.
- Consistent category names.
- Consistent semantic roles.
- The cov prefix where namespacing is needed.

Example canonical token names:

- color-ocean-blue-500
- color-primary
- color-text-default
- color-surface
- font-family-heading
- font-size-body
- space-4
- radius-sm
- component-drawer-width
- component-step-ring-fill
- component-incentive-progress-fill

### 24.3 Token Metadata

Tokens shall document:

- Name.
- Value.
- Type.
- Description.
- Provenance.
- Source reference.
- Approval status.
- Platform applicability.

### 24.4 Canonical Token Format

A machine-readable JSON token manifest is recommended as the canonical cross-platform token source.

The project should evaluate compatibility with the design-token format already included in the County brand reference.

Platform-specific token representations shall remain traceable to the canonical source.

---

## 25. Platform Design System Implementations

### 25.1 Angular Web Implementation

The Angular implementation shall provide:

- CSS custom properties.
- Shared typography styles.
- Shared layout styles.
- Shared theme configuration.
- Reusable Angular components.
- Responsive layout primitives.
- Accessible component states.
- Employee and administrative application shells.

Components shall consume semantic tokens rather than duplicate brand values throughout feature styles.

### 25.2 Android Implementation

The Android implementation shall provide:

- Centralized Material 3 ColorScheme.
- Shared Compose Typography.
- Shared Shapes.
- Application-specific design tokens.
- Reusable Composable components.
- Native Drawer components.
- Shared layout and spacing values.
- Accessible component semantics.

The Material 3 defaults shall be explicitly mapped to the approved County application design.

Dynamic color shall not override the approved brand palette without a separately approved design decision.

Undefined Material status roles shall be resolved through an approved application theme rather than silently presented as County-approved status colors.

### 25.3 iOS Implementation

The iOS implementation shall provide:

- Shared SwiftUI color definitions.
- Approved font definitions.
- Dynamic Type-compatible typography.
- Shared spacing tokens.
- Shared shape definitions.
- Reusable SwiftUI views.
- Native Drawer components.
- Shared layout primitives.
- Accessible component configurations.

Native system-controlled elements shall preserve required operating-system behavior.

### 25.4 Cross-Platform Token Convergence

Each platform may utilize native naming conventions in generated implementation code.

However, every native implementation token shall remain traceable to its canonical Design System token.

### 25.5 Component Convergence

Equivalent components across platforms shall maintain consistent:

- Functional responsibility.
- Content hierarchy.
- Terminology.
- Semantic design roles.
- Interaction expectations.
- State representation.
- Accessibility requirements.

Pixel-identical implementation shall not be required.

---

## 26. Design System Showcase

Claude Design shall create an interactive Design System showcase that functions as a reference for application developers and stakeholders.

The showcase shall contain:

### Foundations

- Brand identity.
- Color palette.
- Color tints.
- Typography.
- Spacing.
- Shapes.
- Borders.
- Elevation.
- Iconography.
- Imagery.
- Accessibility.

### Components

- General UI components.
- Navigation components.
- Form components.
- Feedback components.
- Wellness components.
- Health integration components.
- Program and incentive components.
- Administrative components.

### Patterns

- Application shells.
- Navigation patterns.
- Authentication.
- Onboarding.
- Activity tracking.
- Synchronization.
- Forms.
- Reporting.
- Error recovery.

### Screens

- Web employee experiences.
- Web administration experiences.
- Android employee experiences.
- iOS employee experiences.

### Governance

- Binding brand requirements.
- Derived values.
- Proposed tokens.
- Approval requirements.
- Known design limitations.
- Outstanding decisions.

The showcase is a design and implementation reference and shall not connect to production County systems.

---

## 27. Initial Screen Design Inventory

### 27.1 Employee Experiences Across All Platforms

Claude Design shall establish designs for:

1. Welcome.
2. Login.
3. Employee Onboarding.
4. Employee Dashboard.
5. Activity Overview.
6. Activity History.
7. Daily Activity Detail.
8. Personal Goals.
9. Wellness Programs.
10. Wellness Program Detail.
11. Rewards.
12. Reward Detail.
13. Health Connections.
14. Notifications.
15. Announcements.
16. Wellness Resources.
17. My Profile.
18. Settings.
19. Help & Support.

### 27.2 Native Mobile-Specific Experiences

Android and iOS designs shall additionally include:

- Health platform setup.
- Health permission explanation.
- Wearable setup guidance.
- Synchronization progress.
- Historical synchronization.
- Synchronization history.
- Permission recovery.
- Offline activity.

### 27.3 Web Administration Experiences

Claude Design shall establish designs for:

1. Administration Dashboard.
2. Employee Directory.
3. Employee Detail.
4. Wellness Program Management.
5. Wellness Program Editor.
6. Incentive Program Management.
7. Activity Records.
8. Reports & Exports.
9. Announcements Management.
10. Announcement Editor.
11. Notification Management.
12. Health Integrations.
13. Employee Support.

### 27.4 Initial Design Priorities

The first visual design iteration shall prioritize:

- Shared design foundations.
- Web Employee Shell.
- Android Drawer Shell.
- iOS Drawer Shell.
- Employee Dashboard across all platforms.
- Activity History.
- Rewards.
- Health Connections.
- Web Administration Shell.
- Administration Dashboard.
- Employee Directory.
- Reports & Exports.

Remaining screen designs shall inherit the approved foundations and reusable component system.

---

## 28. Design System Repository Organization

The proposed Design System documentation structure is:

    Design-System/
      platform.design-system.md
      design-system.foundations.md
      design-system.components.md
      design-system.patterns.md
      design-system.accessibility.md
      design-system.governance.md

      Brand/
        brand-guidelines-standards.md
        approved-assets/
        asset-register.md

      Tokens/
        brand.tokens.json
        semantic.tokens.json
        component.tokens.json
        token-register.md

      Components/
        General/
        Navigation/
        Forms/
        Feedback/
        Wellness/
        Health-Integration/
        Programs/
        Administration/

      Patterns/
        Authentication/
        Onboarding/
        Navigation/
        Activity/
        Synchronization/
        Reporting/

      Screens/
        Web/
          Employee/
          Administration/
        Android/
        iOS/

      Implementation/
        Angular/
        Android/
        iOS/

      Reviews/
        brand-compliance-review.md
        accessibility-review.md
        design-decisions.md
        approval-register.md

The final structure shall be aligned with the existing GRD documentation and repository conventions.

---

## 29. Design System Governance

### 29.1 Ownership

The Design System shall be maintained as a shared platform resource.

### 29.2 Versioning

The Design System shall establish independent versioning.

Changes shall document:

- Modified tokens.
- Modified components.
- Modified interaction standards.
- Affected application platforms.
- Migration requirements.
- Approval status.

### 29.3 Component Changes

New feature implementations shall utilize existing Design System components where appropriate.

New components shall be evaluated for reuse before becoming feature-specific implementations.

### 29.4 Brand Compliance

Proposed digital design extensions shall be reviewed through the appropriate County approval process.

### 29.5 Feature Packet Alignment

Individual Feature Packets shall reference approved Design System components and patterns.

Feature implementations shall not independently establish conflicting visual systems.

### 29.6 Cross-Platform Review

Design changes affecting shared experiences shall be reviewed across Web, Android, and iOS.

---

## 30. Design System Acceptance Criteria

The initial Design System shall be considered ready for stakeholder review when:

1. The County brand reference has been incorporated.
2. Binding, derived, and proposed requirements are distinguishable.
3. The official main color theme is represented.
4. Typography roles align with County requirements.
5. Font licensing requirements are documented.
6. Logo usage constraints are documented.
7. Compact branding constraints are identified.
8. Shared design tokens are established.
9. The proposed spacing and shape systems are established.
10. Solid-filled iconography is represented.
11. Web Side Menu Navigation is designed.
12. Android Drawer Navigation is designed.
13. iOS Drawer Navigation is designed.
14. Employee Dashboard designs are established across all three applications.
15. Activity History designs are established.
16. Rewards designs are established.
17. Health Connections designs are established.
18. Administrative application shell designs are established.
19. Core administrative screen designs are established.
20. Shared components include appropriate interaction states.
21. Activity visualizations distinguish missing and zero activity.
22. Health synchronization states are represented accurately.
23. Accessibility requirements are incorporated.
24. Synthetic demonstration data is internally consistent.
25. Optional features do not dominate the initial experience.
26. Platform-specific implementation mappings are documented.
27. Outstanding approval requirements are documented.
28. The Design System can be referenced by Google AI Studio, Replit, and subsequent development agents.

Stakeholder review readiness shall not constitute final County brand approval.

---

## 31. Outstanding Design Decisions

The following decisions shall be resolved before production Design System approval:

- Final application display name.
- Approved original County logo assets.
- Compact mobile and Web branding treatments.
- Application icon and favicon approval.
- Web font licensing.
- Native mobile font embedding licensing.
- Application-specific typography scale.
- Final spacing scale.
- Final shape and radius system.
- Semantic status color extensions.
- Neutral surface extensions, if required.
- Interpretation of brand color ratios within functional application layouts.
- Approved interaction and feedback treatments.
- Dark appearance support.
- Approved photography library.
- Approved icon asset library.
- Accessibility compliance baseline.
- Native platform-specific brand exceptions.
- County Executive Office review of proposed digital components and tokens.

---

## 32. Design System Summary

The Ventura County Health & Wellness Shared Platform Design System shall establish one cohesive County-branded application experience across Angular Web, native Android, and native iOS.

The Design System shall combine:

- Official County brand identity.
- Shared visual foundations.
- Canonical design tokens.
- Reusable component specifications.
- Side Menu and Drawer Navigation.
- Employee wellness components.
- Activity and incentive visualizations.
- Health integration experiences.
- Administrative components.
- Accessibility.
- Native platform implementation standards.
- Design governance.

Claude Design shall be utilized to establish the initial visual Design System, interactive component showcase, and representative application designs.

The approved Design System shall subsequently guide initial application scaffolding through Google AI Studio and Replit, followed by GRD Foundation and Feature Packet implementation.

---

**End of Shared Platform Design System Definition**