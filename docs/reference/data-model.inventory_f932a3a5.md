# Ventura County Employee Health & Wellness Platform
# Platform Data Model Inventory

**Version:** 1.0 draft | **Target:** 1.0.0 | **Date:** December 10, 2026

## 1. Purpose and authority

Logical entity inventory for Angular, Kotlin/Compose, SwiftUI and the shared backend. This is not an approved physical schema, API contract, or migration. References: platform.definition.md, platform.feature-inventory.md, web-application.guide.md, android-application.guide.md, ios-application.guide.md, platform.design-system.md, stakeholder-edited feature list and Sample Export.csv. Latest stakeholder decisions supersede previous mobile drawer and darker tint recommendations. Feature classifications and proposed entities remain subject to release scope and security review.

## 2. Established business requirements

- VC Auth API with Duo MFA; trusted County identity association; all County employees eligible for the initial program. Actual roster source and identity contract remain open.
- 2027 incentive: January 1–September 30 inclusive (273 days), 5,000 eligible steps on at least 220 distinct days, one threshold. No assumption of automatic payment.
- At least 365 days of available authorized history, native HealthKit/Health Connect, identifiable manual entries excluded, no self-reporting. Background execution and historical data availability are not guaranteed.
- Admin date-range, total and agency filtering and employee-row CSV layout; announcements and administrative notification control. Messaging/group/agency chat and other engagement subject to approved scope.
- Web consumes synchronized server data; mobile retrieves native health data. No health records or credentials in prototype fixtures.

## 3. Modeling conventions

Logical names use PascalCase entities and camelCase attributes; physical naming is deferred. Each persistent entity normally has id (opaque UUID candidate), createdAt, updatedAt; mutable records may use version for optimistic concurrency. Foreign keys use entityId. UTC instants for events, date-only ISO YYYY-MM-DD for program/activity days, IANA timezone for program boundaries (America/Los_Angeles proposed). Counts are nonnegative integers; missing is null, never implicitly zero. Status enums listed here are proposed. Store only approved minimum attributes; sensitive provenance and raw records require retention and access review. Read models are derived, not independently editable. Account, employee, device and health source are distinct identities. Never use username/email as immutable primary key. Do not store County passwords or Duo secrets. Local native tokens/anchors remain protected on device; backend records operational checkpoints only. All listed attributes beyond established requirements are candidate fields.

## 4. Entity inventory

Key: **P** persistent logical record; **R** derived read model; **L** local-only native record; **O** optional/deferred persistent record. FP numbers align with existing guides; final feature scope remains authoritative. Common fields above are omitted from individual rows. Entity names do not imply one physical table each.

### 4.1 Identity, organization and access

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM001 Employee | P / 003,004,026 | employeeNumber (EEID string), username, firstName, lastName, email, employmentStatus, directorySource, directorySubject, lastVerifiedAt | Official employee identity; unique EEID subject to County identifier policy |
| DM002 UserAccount | P / 002,004 | employeeId, authIssuer, authSubject, status, lastSignInAt | One active account per employee; unique issuer + subject; no credentials |
| DM003 UserProfile | P / 003 | userId, displayName, optionalAvatarAssetId, optionalBio | One per account; verified identity fields from Employee, not editable duplicates |
| DM004 OrganizationUnit | P / 004,020 | name, code, type (agency/department), parentId, status, externalKey | Hierarchical County organizational units |
| DM005 EmployeeOrganizationMembership | P / 004,020 | employeeId, organizationUnitId, effectiveFrom, effectiveTo, isPrimary | Historical agency/department affiliation; reporting attribution policy TBD |
| DM006 Role | P / 029 | code, name, description, status | Employee, wellness administrator and other approved roles |
| DM007 Permission | P / 029 | code, resource, action | Granular privileges including exports and sensitive record access |
| DM008 RolePermission | P / 029 | roleId, permissionId | Many-to-many assignment |
| DM009 UserRoleAssignment | P / 029 | userId, roleId, scopeOrganizationId nullable, effectiveFrom, effectiveTo | Explicit scope; agency membership alone grants no health access |
| DM010 UserPreferences | P / 005 | userId, appearance, locale, accessibilityPreferences, optionalSocialVisibility | One per user; native system settings respected |
| DM011 OnboardingProgress | P / 006 | userId, flowVersion, currentStep, completedSteps, completedAt | Resumable setup; no inference of health access from completion |
| DM012 IdentityResolutionCase | P / 004,026 | employeeId nullable, userId nullable, issueType, status, assignedTo, resolution | Duplicate or incorrect identity review |
| DM013 RosterImportJob | P / 004,026 | source, initiatedBy, status, counts, startedAt, completedAt | Candidate if directory synchronization/import is approved |

### 4.2 Health integration and synchronization

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM014 AppInstallation | P / 007,022 | userId, installationKey, platform, appVersion, osVersion, lastSeenAt, status | Pseudonymous installation; no unnecessary hardware identifiers |
| DM015 HealthConnection | P / 007 | employeeId, installationId, provider (healthkit/health-connect), associationStatus, linkedAt, lastDataRetrievedAt, lastSyncAt, revokedAt | Employee-to-health-store association; many over time |
| DM016 HealthCapabilitySnapshot | P / 007 | connectionId, observedAt, availability, stepAccess, historyAccess, backgroundAccess, evidence | Android observed grants; iOS read access unknown unless evidence supports limited claims |
| DM017 ActivitySource | P / 007,009 | provider, sourceKey, originatingAppId, displayName, sourceType, eligibilityPolicyId | Canonical origin catalog; origin app is not proof of physical device |
| DM018 ConnectionSource | P / 007 | connectionId, sourceId, firstSeenAt, lastSeenAt | Sources observed per connection |
| DM019 SyncRun | P / 008 | connectionId, mode, requestedStart, requestedEnd, status, startedAt, completedAt, retrievedCount, acceptedCount, rejectedCount, errorCode | Initial, incremental, foreground, background, manual, recovery runs |
| DM020 SyncBatch | P / 008 | syncRunId, clientBatchKey, sequence, payloadHash, receivedAt, processingStatus, counts | Idempotent upload acknowledgment, separate from processing result |
| DM021 SyncCoverage | R / 008 | connectionId, requestedRange, processedRanges, gaps, lastSuccessfulRetrievalAt, lastProcessedAt | Coverage is evidence of query/processing, not proof every day has records |
| DM022 SyncIssue | P / 008,023 | connectionId, syncRunId, category, severity, status, occurredAt, resolvedAt, sanitizedDetails | Operational diagnostics, no raw health payload in logs |
| DM023 LocalSyncCheckpoint | L / 008 | localConnectionKey, queryFingerprint, opaqueAnchorOrToken, baselineDate, updatedAt | Device-local HealthKit anchor/Health Connect changes token |
| DM024 LocalPendingActivityBatch | L / 008 | localEmployeeKey, batchKey, protectedPayload, operation, retryCount, nextRetryAt, state | Durable encrypted/protected queue, account isolated; atomic checkpoint handoff |

### 4.3 Activity and integrity

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM025 ActivityType | P / 010 | code, name, unit, enabled | Initially steps/count only; no authorization for additional health types |
| DM026 ActivityRecord | P / 008,009 | employeeId, connectionId, sourceId, activityTypeId, providerRecordKey, startAt, endAt, count, startZoneOffset, endZoneOffset, recordingMethod, sourceRevision, providerModifiedAt, ingestionBatchId, recordStatus | Restricted native provenance record, if approved; upsert identity scoped to provider/store/source as validated |
| DM027 ActivityRecordChange | P / 008,009 | recordId, operation, sourceEventKey, batchId, observedAt, previousRevision, newRevision | Add/update/delete evidence; absence or revoked permissions not deletion |
| DM028 ActivityValidationPolicy | P / 009 | policyVersion, effectiveFrom, rules, approvalStatus, approvedBy | Versioned eligibility, manual entry and unknown source policy |
| DM029 SourceEligibilityRule | P / 009 | policyId, sourceId nullable, recordingMethod nullable, disposition, reason | Accepted/rejected/review; explicit manual entries excluded |
| DM030 ActivityValidationResult | P / 009 | recordId, recordRevision, policyId, disposition, reasonCode, evaluatedAt | Auditable per-record eligibility result; metadata not proof against fraud |
| DM031 DailyActivitySummary | P / 010,011 | employeeId, activityTypeId, activityDate, timezone, recordedCount nullable, eligibleCount nullable, coverageStatus, validationStatus, calculationVersion, calculatedAt, lastSyncAt | Authoritative materialized day total; unique employee/type/date/timezone under current calculation policy |
| DM032 DailyActivityRevision | P / 009,011 | dailySummaryId, revision, previousCounts, newCounts, reason, policyVersion, calculatedAt | Traceable corrections and recalculation history |
| DM033 ActivityReviewCase | P / 009,023 | employeeId, activityDate, issueType, status, assignedTo, decision, resolvedAt | Disputes, missing records and controlled review; no arbitrary step inflation |
| DM034 PersonalGoal | P / 012 | userId, activityTypeId, periodType, targetCount, startDate, endDate, status | Personal goal independent of official program criteria |
| DM035 GoalProgress | R / 012 | goalId, periodStart, periodEnd, actualCount, progress, coverageStatus | Derived from daily activity under defined personal-goal policy |
| DM036 ActivityPeriodSummary | R / 011,014 | employeeId, rangeStart, rangeEnd, totalEligibleSteps, knownDays, missingDays, averageSteps, goalDays | Weekly/monthly/yearly summaries; denominator explicit |
| DM037 EmployeeDashboard | R / 013 | employeeId, activityDate, todaySummary, recentActivity, incentiveProgress, syncSummary, announcements, unreadCount | Composed read model, not separate source of truth |

### 4.4 Wellness programs and incentives

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM038 WellnessProgram | P / 015,027 | name, description, programType, status, ownerId | Program identity; one or many incentive definitions |
| DM039 ProgramEdition | P / 015,027 | programId, name, year, startDate, endDate, timezone, enrollmentMode, status | Versioned annual occurrence; inclusive program dates |
| DM040 ProgramEligibilityRule | P / 015,027 | editionId, ruleVersion, eligibilityType, criteria, effectiveFrom, status | Initial rule all County employees; employment timing TBD |
| DM041 ProgramParticipation | P / 015 | employeeId, editionId, eligibilityStatus, enrollmentStatus, enrolledAt, endedAt | Unique employee + edition; enrollment workflow TBD |
| DM042 IncentiveDefinition | P / 016,027 | editionId, name, description, status, rewardDescription nullable | Incentive offering; no payment assumption |
| DM043 IncentiveRuleVersion | P / 016,027 | incentiveId, version, activityTypeId, dailyThreshold, requiredQualifyingDays, effectiveFrom, approvalStatus | Published rule immutable; initial 5000 / 220 |
| DM044 IncentiveDayEvaluation | P / 016 | participationId, incentiveRuleVersionId, activityDate, dailySummaryId nullable, summaryRevision nullable, eligibleCount nullable, evaluationStatus, calculatedAt | One evaluation per participation/rule/date; qualifying, below, missing, pending, out-of-scope |
| DM045 IncentiveProgress | R / 016 | participationId, incentiveId, ruleVersion, qualifyingDays, requiredDays, remainingDays, programDaysRemaining, missingDays, progressPercent, calculatedAt | Derived from evaluations; progress separate from verification |
| DM046 IncentiveQualification | P / 016,027 | participationId, incentiveId, ruleVersion, status, achievedAt, verifiedAt, verifiedBy, approvedAt nullable | Official qualification lifecycle; separate from derived progress |
| DM047 IncentiveQualificationRevision | P / 016,027 | qualificationId, priorStatus, newStatus, reason, actorId, occurredAt | Auditable status transitions and historical recalculation |
| DM048 ProgramException | P / 027 | participationId, incentiveId nullable, exceptionType, approvedRuleReference, status, decisionBy, effectiveDates | Only approved exceptions/accommodations; avoid medical details |
| DM049 ProgramVerificationRun | P / 027 | editionId, ruleVersion, initiatedBy, status, asOfAt, completedAt, counts | Candidate batch verification/finalization workflow |

### 4.5 Communications and support

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM050 Announcement | P / 032 | title, body, authorId, editionId nullable, status, publishAt, expiresAt | Admin-managed draft/published/archive content |
| DM051 AnnouncementAudience | P / 032 | announcementId, audienceType, organizationId nullable, editionId nullable | Approved targeting; all employees default where appropriate |
| DM052 AnnouncementReceipt | P / 032 | announcementId, userId, readAt | Optional read tracking subject to minimization |
| DM053 NotificationPolicy | P / 022,032 | eventType, enabled, allowedChannels, schedule, templateId, version | Administrative control over what is sent |
| DM054 NotificationTemplate | P / 022,032 | name, channel, titleTemplate, bodyTemplate, version, status | Approved content; minimize lock-screen health details |
| DM055 NotificationPreference | P / 022 | userId, category, channel, enabled | Employee preferences subject to approved mandatory notices |
| DM056 Notification | P / 022 | userId, eventType, title, body, relatedEntityType, relatedEntityId, createdAt, readAt | In-app inbox; authorized deep links |
| DM057 PushRegistration | P / 022 | installationId, userId, provider, protectedToken, status, lastRegisteredAt | Revoke association on logout/account change |
| DM058 NotificationDelivery | P / 022 | notificationId, channel, status, attemptCount, sentAt, errorCode | Delivery tracking; no guarantee of receipt |
| DM059 SupportArticle | P / 023 | title, category, platform, content, status, version | Validated instructions/FAQ; may be static configuration |
| DM060 SupportRequest | P / 023 | employeeId, category, subject, description, status, assignedTo, resolvedAt | Proposed support workflow; external ticket integration possible |
| DM061 SupportRequestEvent | P / 023 | requestId, actorId, eventType, message, occurredAt | Case history with restricted visibility |
| DM062 ResourceLink | P / 024 | label, url, enabled, sortOrder | County Wellness website link; can be configuration, no CMS required |

### 4.6 Optional engagement (feature-gated)

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM063 AchievementDefinition | O / 017 | code, title, description, criteria, status | Optional achievement rules; no assumed badges beyond approved scope |
| DM064 EmployeeAchievement | O / 017 | employeeId, achievementId, earnedAt, relatedEntityId | Award record |
| DM065 WellnessGroup | O / 020 | name, description, groupType, organizationId nullable, ownerId, visibility, status | Voluntary group separate from authoritative agency membership |
| DM066 GroupMembership | O / 020 | groupId, userId, role, status, joinedAt | Group membership |
| DM067 Challenge | O / 018 | name, description, startDate, endDate, participationType, metric, target, status | Individual/group/agency challenge |
| DM068 ChallengeParticipation | O / 018 | challengeId, participantType, participantId, status, joinedAt | Enforce typed participant references and authorization |
| DM069 ChallengeProgress | R / 018 | challengeId, participantId, metricValue, progress, calculatedAt | Derived from eligible activity and challenge rules |
| DM070 LeaderboardDefinition | O / 019 | scope, challengeId nullable, metric, period, visibility, status | Opt-in ranking rules |
| DM071 LeaderboardEntry | R / 019 | leaderboardId, participantId, displayName, score, rank, asOfAt | Privacy-aware derived ranking |
| DM072 EmployeeConnection | O / 021 | requesterId, recipientId, status, requestedAt, respondedAt | Unique unordered pair; request/accept/block policy |
| DM073 EngagementPreference | O / 019,021 | userId, leaderboardOptIn, activitySharingScope, discoverability | Private by default until policy approved |
| DM074 Conversation | O / 030,031 | type (direct/group/agency), groupId nullable, organizationId nullable, title, status | Messaging channel; authorized membership |
| DM075 ConversationMembership | O / 030,031 | conversationId, userId, role, joinedAt, leftAt, lastReadAt | Participation and unread state |
| DM076 Message | O / 030,031 | conversationId, senderId, body, sentAt, editedAt, status | Governed communications, retention and moderation required |
| DM077 ModerationReport | O / 021,030,031 | reporterId, targetType, targetId, reason, status, reviewedBy | Optional social/message safety workflow |

### 4.7 Administration, reporting and governance

| ID / Entity | Kind / FP | Candidate attributes | Responsibility / relationships |
|---|---|---|---|
| DM078 AdminDashboard | R / 025 | asOfAt, employeeCount, participationCounts, qualificationCounts, syncHealthCounts, scopedAgencySummaries | Authorized aggregate view; definitions and denominator explicit |
| DM079 ReportDefinition | P / 028 | code, name, schemaVersion, filterSchema, requiredPermission, enabled | Report catalog; initial employee steps matrix |
| DM080 ReportExportJob | P / 028 | reportDefinitionId, requestedBy, filters, resolvedDateRange, snapshotAt, status, rowCount, completedAt, artifactId, expiresAt | Authorized asynchronous export; immutable request filter snapshot |
| DM081 ExportArtifact | P / 028 | exportJobId, protectedStorageKey, filename, contentType, checksum, size, expiresAt | Restricted file, not public URL; access rechecked at download |
| DM082 EmployeeStepExportRow | R / 028 | eeid, username, firstName, lastName, dateRange, qualifyingDayCount, dailyStepsByDate | Pivoted export projection, not a physical daily-column table |
| DM083 Asset | P / 003,028,032 | storageKey, mediaType, ownerId, classification, status | Approved files; no arbitrary health attachments |
| DM084 PrivacyNoticeVersion | P / 005,006,029 | version, contentReference, effectiveAt, status | Approved notice/version |
| DM085 PrivacyAcknowledgment | P / 006,029 | userId, noticeVersionId, acknowledgedAt | Not equivalent to OS permission or legally sufficient consent |
| DM086 HealthDataAuthorizationRecord | P / 029 | userId, purpose, scope, noticeVersionId, status, grantedAt, withdrawnAt | County-approved authorization/consent workflow if applicable; separate from OS permissions |
| DM087 PrivacyRequest | P / 005,029 | userId, requestType, status, requestedAt, resolvedAt, decisionReference | Access/deletion/correction requests subject to records obligations |
| DM088 AuditEvent | P / 029 | actorId, action, resourceType, resourceId, scope, outcome, occurredAt, correlationId | Append-only protected audit; no tokens/raw health data |
| DM089 RetentionPolicy | P / 029 | dataClass, retentionPeriod, disposition, legalHoldBehavior, version, approvalStatus | Approved lifecycle configuration |
| DM090 FeatureFlag | P / 029 | key, enabled, environment, audience, version | Disable optional engagement; not an authorization control |
| DM091 PlatformConfiguration | P / 029 | key, typedValue, environment, version, effectiveAt | Nonsecret configuration only |
| DM092 OperationalIncident | P / 029 | category, severity, status, openedAt, resolvedAt, correlationReference | Sanitized operational tracking; external monitoring possible |

## 5. Relationship overview

```mermaid
erDiagram
 Employee ||--o| UserAccount : has
 UserAccount ||--o| UserProfile : has
 Employee ||--o{ EmployeeOrganizationMembership : belongs
 OrganizationUnit ||--o{ EmployeeOrganizationMembership : includes
 UserAccount ||--o{ AppInstallation : uses
 Employee ||--o{ HealthConnection : associates
 AppInstallation ||--o{ HealthConnection : hosts
 HealthConnection ||--o{ SyncRun : runs
 SyncRun ||--o{ SyncBatch : uploads
 HealthConnection ||--o{ ActivityRecord : retrieves
 ActivitySource ||--o{ ActivityRecord : originates
 Employee ||--o{ DailyActivitySummary : owns
 ActivityRecord ||--o{ ActivityValidationResult : evaluated
 WellnessProgram ||--o{ ProgramEdition : occurs
 ProgramEdition ||--o{ ProgramParticipation : enrolls
 Employee ||--o{ ProgramParticipation : participates
 ProgramEdition ||--o{ IncentiveDefinition : offers
 IncentiveDefinition ||--o{ IncentiveRuleVersion : defines
 ProgramParticipation ||--o{ IncentiveDayEvaluation : accrues
 IncentiveRuleVersion ||--o{ IncentiveDayEvaluation : governs
 DailyActivitySummary o|--o{ IncentiveDayEvaluation : informs
 ProgramParticipation ||--o{ IncentiveQualification : earns
 UserAccount ||--o{ Notification : receives
 ReportExportJob ||--o| ExportArtifact : produces
```

ActivityRecord to DailyActivitySummary is a calculated many-to-many contribution across day boundaries, not a simple FK. Preserve sufficient versioned calculation evidence to reproduce totals; physical contribution ledger design is deferred to FP009. Membership and role history must be time-aware. Optional modules may not introduce dependencies into core step/incentive paths.

## 6. Authoritative activity and incentive calculations

1. Native client queries authorized steps, preserving approved provenance. Persist pending changes and checkpoint atomically before advancing local cursor; upload idempotently.
2. Server validates authenticated employee association, input range/count, source and record revisions. Explicit manual entries excluded; unknown provenance policy approved before production.
3. Reconcile overlap across phone/watch, apps, devices and platforms. Never blindly sum raw samples; validate source-priority and interval allocation algorithm with real-device evidence. Deletions and updates trigger affected-day recalculation; revoked access is not deletion.
4. Materialize DailyActivitySummary with separate coverage and validation state. A missing day has null eligibleCount; confirmed zero requires sufficient evidence. Record source policy and calculation revision.
5. Evaluate each program day in program timezone under published rule version. Qualifying iff within period, eligible participation, authoritative validated count >= 5000 for initial rule. Pending/missing days do not count but are not silently classified as zero.
6. Count distinct qualifying dates. remainingDays = max(0, requiredDays - qualifyingDays); progressPercent = min(100, 100 * qualifyingDays / requiredDays). Program days remaining and remaining qualifying days are different. Historical corrections recalculate provisional progress; approved qualification changes follow controlled review policy.
7. Verification and final approval are distinct from calculation. No payment system in initial scope.

## 7. Reporting contract: supplied CSV

Source header (UTF-8 BOM present in sample):

```csv
EEID,Username,First Name,Last Name,Date Range,"# days 5,000+",1/2/2027,1/3/2027,1/4/2027,1/5/2027,1/6/2027,1/7/2027,1/8/2027,1/9/2027,1/10/2027,1/11/2027,1/12/2027,1/13/2027,1/14/2027,1/15/2027,1/16/2027,1/17/2027,1/18/2027
```

The sample is header-only, with 17 daily columns. Jan 2 is the sample range start, not the program start. Generate dynamic date columns in chronological M/D/YYYY order for selected inclusive range; one employee per row. EEID remains string, preserve leading zeros. Suggested date-range format M/D/YYYY – M/D/YYYY; confirm exact value formatting. Daily cells use validated eligible steps; blank for missing/pending and 0 only for confirmed zero (proposed, pending stakeholder confirmation). '# days 5,000+' counts qualifying threshold days in the selected report range, not necessarily annual program qualification; clarify whether report should restrict count to program dates and eligibility. The sample has no data rows or agency column. Agency is a filter, not an assumed output field. Support date range, no-date and total options only after their exact semantics are confirmed. Do not silently treat no-date as unlimited all-time export. Enforce scope, audit request/download, protect generated files, set expiry and mitigate spreadsheet formula injection in text fields. Export snapshot must use consistent authoritative revisions. CSV is an output projection, not a storage schema.

## 8. Cross-platform data ownership

| Domain | Web | Android / iOS | Shared backend |
|---|---|---|---|
| Identity/profile | Read/update authorized fields | Same | Authoritative association and authorization |
| Native permissions | Reported status only | OS-specific observation/request | Last reported evidence, not OS authority |
| Native records | No direct retrieval | Authorized read and protected queue | Approved ingestion and reconciliation |
| Daily activity | Read | Read; local pending clearly labeled | Authoritative validated summary |
| Programs/rewards | Employee read; admin configure | Employee read/participation | Rules, evaluations and qualification |
| Communications | Employee inbox; admin publish | Employee inbox/push | Policy, targeting and delivery |
| Reporting | Admin only | Not exposed | Scoped query and export generation |
| Governance | Authorized admin views | Consent/preferences/support | Enforcement, audit, retention |

## 9. Angular prototype data contracts

Generate TypeScript types for employee, profile, organization, role/capability, daily activity, activity period summary, program edition, incentive rule, progress, qualification, health connection summary, sync run, announcement, notification, report filters and export rows. Do not generate 92 tables or services just because the inventory contains 92 logical entities. Use typed mock repositories with async interfaces, centralized seeded fixtures, derived selectors and a replaceable API adapter boundary. Separate employee/admin routes; mock roles are demonstration only. Use null counts, explicit coverage/validation status, ISO dates and consistent program configuration. Web refresh retrieves mock backend state, never claims direct native sync. Optional modules disabled unless approved.

Suggested fixture: simulated July 15, 2027; 156 qualifying days through that date, including today at 6,420 steps; 64 remaining of 220; generate historical dates deterministically so exactly 156 eligible days meet threshold and include at least one missing day and one confirmed zero. Ensure all dashboard, calendar, reward and CSV views derive from same records. No real names/EEIDs; prefix fictional identifiers with DEMO. Mock CSV generation must use exact supplied header labels and dynamic date columns. Use latest design system package as visual reference, not React source as Angular implementation.

## 10. Indexes, constraints and security candidates

Unique employee identifier under approved directory scope; unique identity issuer/subject; unique participation per employee/edition; unique current daily summary per employee/type/date/timezone; unique evaluation per participation/rule/date; idempotent batch keys scoped to authorized installation/employee. Candidate indexes on employee/date, connection/time, program/participation, organization membership effective dates, export requester/status and notification user/read status. Enforce foreign keys and account isolation; prohibit unauthorized cross-employee query and export. Encrypt transport and protected storage; minimize raw health data, consent records and diagnostics; define deletion/retention and legal holds before production. No unrestricted agency-supervisor health data access. Physical partitioning, encryption implementation, database selection and exact constraints deferred to architecture.

## 11. Feature Packet traceability

| FP | Data models |
|---|---|
| 000 Quality Engineering | Synthetic fixture/test contracts across all domains; no required production test entities |
| 001 Shell | DM002,003,009,037,056,090 |
| 002 Authentication | DM001,002,009 |
| 003 Profile | DM001–003,083 |
| 004 Identity | DM001,002,004,005,012,013 |
| 005 Settings | DM010,055,087 |
| 006 Onboarding | DM011,015,084–086 |
| 007 Health integration | DM014–018 |
| 008 Synchronization | DM019–027 |
| 009 Integrity | DM025–033 |
| 010 Steps | DM025,031 |
| 011 History | DM031,032,036 |
| 012 Goals | DM034,035 |
| 013 Dashboard | DM037 |
| 014 Insights | DM036 |
| 015 Programs | DM038–041 |
| 016 Rewards | DM042–049 |
| 017 Achievements | DM063,064 |
| 018 Challenges | DM067–069 |
| 019 Leaderboards | DM070,071,073 |
| 020 Groups/Agencies | DM004,005,065,066 |
| 021 Community | DM072,073,077 |
| 022 Notifications | DM053–058 |
| 023 Support | DM022,033,059–061 |
| 024 Resources | DM062 |
| 025 Admin dashboard | DM078 |
| 026 Employee admin | DM001–013 |
| 027 Program admin | DM038–049 |
| 028 Reporting | DM079–082,088 |
| 029 Governance | DM006–009,084–092 |
| 030 Direct messaging | DM074–077 |
| 031 Group/agency chat | DM065,066,074–077 |
| 032 Communication admin | DM050–055,058 |

## 12. Outstanding decisions and release gates

- Directory/roster contract, authoritative EEID, employment timing, automatic versus explicit enrollment, agency attribution date.
- Supported devices, health permissions, historical data coverage, source eligibility and manual/unknown recording policy, overlap algorithm, cross-platform deduplication, timezone, correction/finalization rules.
- Raw sample persistence versus minimized evidence architecture, legal basis/employee authorization, retention, access scopes, reporting blank/zero and no-date/total semantics, export storage and expiration.
- Optional engagement scope, social consent, moderation and records retention; notification channels and mandatory notices.
- Physical database, migrations, API schemas, integration contracts, production signing and distribution. No database, native integration or API has been implemented or validated by this inventory.

## 13. Acceptance criteria

All approved Feature Packets map to logical data or explicitly require none; entity ownership and relationships clear; report projection matches supplied header; activity missing/zero/validation distinct; program rules configurable/versioned; account isolation and auditable corrections defined; optional entities gated; mock data consistent; unresolved stakeholder and technical decisions documented. Review before physical schema and API architecture.
