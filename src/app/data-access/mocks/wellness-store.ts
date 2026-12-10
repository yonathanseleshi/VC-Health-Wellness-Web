import {Injectable, computed, signal} from '@angular/core';
import {
  ActivityReviewCase,
  DailyActivitySummary,
  PersonalGoal,
} from '../../domain/activity/activity.models';
import {
  Announcement,
  NotificationItem,
  NotificationPolicy,
  NotificationPreference,
  SupportRequest,
} from '../../domain/communications/communications.models';
import {
  OnboardingProgress,
  OrganizationUnit,
  UserPreferences,
  UserProfile,
} from '../../domain/identity/identity.models';
import {
  IncentiveDefinition,
  IncentiveProgress,
  IncentiveQualificationStatus,
  ProgramEdition,
  ProgramLifecycleStatus,
  WellnessProgram,
} from '../../domain/programs/programs.models';
import {
  AdminDashboardMetrics,
  AgencyParticipationSummary,
  AuditEvent,
  EmployeeStepExportRow,
  ExportDailyCellState,
  FeatureFlag,
  ReportExportJob,
  ReportFilterConfig,
} from '../../domain/reporting/reporting.models';
import {
  countDistinctQualifyingDates,
  createCollisionResistantId,
  deduplicateDailyActivitiesByDate,
  evaluateIncentiveProgress,
  isAnnouncementVisibleToEmployee,
  isValidIsoDate,
  satisfiesStepThreshold,
  validateProgramConfiguration,
} from '../../domain/rules/activity-incentive.rules';
import {buildReportCsvByType} from '../../shared/utilities/csv.utils';
import {
  daysBetweenInclusive,
  enumerateDatesInclusive,
  formatStakeholderCsvDate,
} from '../../shared/utilities/date.utils';
import {
  SyntheticDatasetSnapshot,
  createSyntheticDataset,
} from '../fixtures/synthetic-dataset.fixture';
import {environment} from '../../../environments/environment';

export interface ProgramSaveResult {
  ok: boolean;
  program?: WellnessProgram;
  errors: string[];
}

export interface ReportGenerationResult {
  valid: boolean;
  validationErrors: string[];
  orderedIsoDates: string[];
  effectiveStartDate: string;
  effectiveEndDate: string;
  includesFutureDates: boolean;
  rows: EmployeeStepExportRow[];
  agencySummaries: AgencyParticipationSummary[];
  dateRangeLabel: string;
}

const MAX_REPORT_SPAN_DAYS = 366;

/**
 * Centralized in-memory reactive synthetic data store.
 * Both Employee Wellness Portal and Wellness Administration Portal derive all views from this single store.
 */
@Injectable({providedIn: 'root'})
export class WellnessDemoStore {
  private readonly _snapshot = signal<SyntheticDatasetSnapshot>(createSyntheticDataset());

  readonly snapshot = this._snapshot.asReadonly();
  readonly simulatedDate = computed(() => this._snapshot().simulatedDate);
  readonly simulatedNowIso = computed(() => environment.simulatedNowIso);
  readonly agencies = computed(() => this._snapshot().agencies);
  readonly departments = computed(() => this._snapshot().departments);
  readonly employees = computed(() => this._snapshot().employees);
  readonly accounts = computed(() => this._snapshot().accounts);
  readonly profiles = computed(() => this._snapshot().profiles);
  readonly memberships = computed(() => this._snapshot().memberships);
  readonly roles = computed(() => this._snapshot().roles);
  readonly permissions = computed(() => this._snapshot().permissions);
  readonly roleAssignments = computed(() => this._snapshot().roleAssignments);
  readonly personas = computed(() => this._snapshot().personas);
  readonly healthConnections = computed(() => this._snapshot().healthConnections);
  readonly capabilitySnapshots = computed(() => this._snapshot().capabilitySnapshots);
  readonly activitySources = computed(() => this._snapshot().activitySources);
  readonly syncRuns = computed(() => this._snapshot().syncRuns);
  readonly syncCoverages = computed(() => this._snapshot().syncCoverages);
  readonly syncIssues = computed(() => this._snapshot().syncIssues);
  readonly programs = computed(() => this._snapshot().programs);
  readonly editions = computed(() => this._snapshot().editions);
  readonly incentives = computed(() => this._snapshot().incentives);
  readonly participations = computed(() => this._snapshot().participations);
  readonly qualifications = computed(() => this._snapshot().qualifications);
  readonly announcements = computed(() => this._snapshot().announcements);
  readonly notifications = computed(() => this._snapshot().notifications);
  readonly notificationPolicies = computed(() => this._snapshot().notificationPolicies);
  readonly supportRequests = computed(() => this._snapshot().supportRequests);
  readonly resourceLinks = computed(() => this._snapshot().resourceLinks);
  readonly exportHistory = computed(() => this._snapshot().exportHistory);
  readonly auditEvents = computed(() => this._snapshot().auditEvents);
  readonly featureFlags = computed(() => this._snapshot().featureFlags);
  readonly activityReviewCases = computed(() => this._snapshot().activityReviewCases);

  readonly lastDataRefreshAt = signal<string>(environment.simulatedNowIso);

  /**
   * Returns the active default program edition & incentive rule configuration.
   * Eliminates hardcoded 5,000 / 220 literals across feature screens.
   */
  readonly activeProgramRule = computed(() => {
    const snap = this._snapshot();
    const edition =
      snap.editions.find((e) => e.id === environment.initialProgramConfig.editionId) ??
      snap.editions.find((e) => e.status === 'active') ??
      null;
    const incentive = edition
      ? (snap.incentives.find((inc) => inc.editionId === edition.id) ?? null)
      : null;

    return {
      edition,
      incentive,
      dailyThreshold:
        incentive?.ruleVersion.dailyThreshold ?? environment.initialProgramConfig.dailyEligibleSteps,
      requiredQualifyingDays:
        incentive?.ruleVersion.requiredQualifyingDays ??
        environment.initialProgramConfig.requiredQualifyingDays,
      startDate: edition?.startDate ?? environment.initialProgramConfig.startDate,
      endDate: edition?.endDate ?? environment.initialProgramConfig.endDate,
      totalProgramDays: edition?.totalProgramDays ?? environment.initialProgramConfig.totalProgramDays,
    };
  });

  /**
   * Dynamically derives earliest and latest available activity dates from the dataset
   * (rather than hardcoding January 1, 2027).
   */
  readonly availableActivityDateBounds = computed<{earliestDate: string; latestDate: string}>(() => {
    const snap = this._snapshot();
    let earliest: string | null = null;
    let latest: string | null = null;

    for (const records of Object.values(snap.dailyActivitiesByEmployee)) {
      for (const rec of records) {
        if (!isValidIsoDate(rec.activityDate) || rec.activityDate > snap.simulatedDate) continue;
        if (earliest === null || rec.activityDate < earliest) earliest = rec.activityDate;
        if (latest === null || rec.activityDate > latest) latest = rec.activityDate;
      }
    }

    return {
      earliestDate: earliest ?? environment.initialProgramConfig.startDate,
      latestDate: latest ?? snap.simulatedDate,
    };
  });

  resetDemoData(): void {
    this._snapshot.set(createSyntheticDataset());
    this.lastDataRefreshAt.set(environment.simulatedNowIso);
  }

  refreshBackendReadView(): void {
    this.lastDataRefreshAt.set(environment.simulatedNowIso);
  }

  getDailyActivities(employeeId: string): DailyActivitySummary[] {
    return this._snapshot().dailyActivitiesByEmployee[employeeId] ?? [];
  }

  getDailyActivityByDate(employeeId: string, isoDate: string): DailyActivitySummary | null {
    const byDate = deduplicateDailyActivitiesByDate(this.getDailyActivities(employeeId));
    return byDate.get(isoDate) ?? null;
  }

  getAgencyForEmployee(employeeId: string): OrganizationUnit | null {
    const mem = this._snapshot().memberships.find((m) => m.employeeId === employeeId && m.isPrimary);
    if (!mem) return null;
    return this._snapshot().agencies.find((a) => a.id === mem.organizationUnitId) ?? null;
  }

  getDepartmentForEmployee(employeeId: string): OrganizationUnit | null {
    const mem = this._snapshot().memberships.find((m) => m.employeeId === employeeId && m.isPrimary);
    if (!mem) return null;
    return this._snapshot().departments.find((d) => d.id === mem.departmentUnitId) ?? null;
  }

  getEnrolledEditionIds(employeeId: string): Set<string> {
    return new Set(
      this._snapshot()
        .participations.filter((p) => p.employeeId === employeeId && p.enrollmentStatus === 'enrolled')
        .map((p) => p.editionId),
    );
  }

  getPersonalGoals(userId: string): PersonalGoal[] {
    return this._snapshot().personalGoals.filter((g) => g.userId === userId);
  }

  getOnboardingProgress(userId: string): OnboardingProgress {
    return (
      this._snapshot().onboardingByUser[userId] ?? {
        userId,
        flowVersion: '2027.1',
        currentStep: 1,
        completedSteps: [],
        completedAt: null,
        selectedMobilePlatform: 'undecided',
      }
    );
  }

  getOnboardingState(userId: string): 'required' | 'in_progress' | 'completed' {
    const p = this.getOnboardingProgress(userId);
    if (p.completedAt) return 'completed';
    if (p.completedSteps.length > 0 || p.currentStep > 1) return 'in_progress';
    return 'required';
  }

  resetOnboardingForUser(userId: string): void {
    this.updateOnboardingProgress(userId, {
      currentStep: 1,
      completedSteps: [],
      completedAt: null,
      selectedMobilePlatform: 'undecided',
    });
  }

  getUserPreferences(userId: string): UserPreferences {
    return (
      this._snapshot().preferencesByUser[userId] ?? {
        userId,
        compactDensity: false,
        emailDigestEnabled: true,
        showPersonalGoalOnDashboard: true,
        privacySummaryAcknowledged: true,
        privacyNoticeVersion: 'PROTOTYPE-DRAFT-2027.1',
      }
    );
  }

  getNotificationPreferences(userId: string): NotificationPreference[] {
    return this._snapshot().notificationPreferencesByUser[userId] ?? [];
  }

  /**
   * Computes authoritative IncentiveProgress directly from DailyActivitySummary records
   * via centralized domain rules. Does NOT silently fall back to an unrelated program
   * when an invalid editionId is provided.
   */
  computeIncentiveProgress(
    employeeId: string,
    editionId: string = environment.initialProgramConfig.editionId,
  ): IncentiveProgress {
    const snap = this._snapshot();
    const edition = snap.editions.find((e) => e.id === editionId) ?? null;
    const incentive = edition
      ? (snap.incentives.find((inc) => inc.editionId === edition.id) ?? null)
      : null;
    const historicalQualification = edition
      ? (snap.qualifications.find(
          (q) => q.employeeId === employeeId && q.editionId === edition.id,
        ) ?? null)
      : null;

    return evaluateIncentiveProgress({
      employeeId,
      edition,
      incentive,
      records: snap.dailyActivitiesByEmployee[employeeId] ?? [],
      simulatedDateIso: snap.simulatedDate,
      historicalQualification,
    });
  }

  /**
   * Computes Administration Dashboard metrics 100% derived from the synthetic dataset
   * and centralized active program rules.
   */
  readonly adminDashboardMetrics = computed<AdminDashboardMetrics>(() => {
    const snap = this._snapshot();
    const simDate = snap.simulatedDate;
    const rule = this.activeProgramRule();
    const activeEditionId = rule.edition?.id ?? environment.initialProgramConfig.editionId;

    const activeEmployees = snap.employees.filter((e) => e.employmentStatus === 'active');
    const activeParticipants = snap.participations.filter(
      (p) => p.editionId === activeEditionId && p.enrollmentStatus === 'enrolled',
    );

    let achievingDailyGoalToday = 0;
    let satisfyingIncentive2027 = 0;

    for (const emp of snap.employees) {
      const records = snap.dailyActivitiesByEmployee[emp.id] ?? [];
      const todayRec = deduplicateDailyActivitiesByDate(records).get(simDate);
      if (satisfiesStepThreshold(todayRec, rule.dailyThreshold, simDate)) {
        achievingDailyGoalToday++;
      }

      const distinct = countDistinctQualifyingDates(
        records,
        rule.startDate,
        rule.endDate,
        simDate,
        rule.dailyThreshold,
      );
      if (distinct.count >= rule.requiredQualifyingDays) {
        satisfyingIncentive2027++;
      }
    }

    const verifiedHistorical2026 = snap.qualifications.filter(
      (q) =>
        q.editionId === 'ED-2026-STEP' &&
        (q.status === 'verified_qualification' || q.status === 'final_approved'),
    ).length;

    const pendingVerificationCount = snap.qualifications.filter(
      (q) => q.status === 'pending_verification',
    ).length;

    const recentSyncCoverageCount = snap.healthConnections.filter(
      (hc) => hc.syncStatus === 'recently_synced' || hc.syncStatus === 'activity_received',
    ).length;

    const syncAssistanceRequiredCount = snap.healthConnections.filter(
      (hc) =>
        hc.syncStatus === 'sync_delayed' ||
        hc.syncStatus === 'sync_failed' ||
        hc.syncStatus === 'historical_access_limited' ||
        hc.syncStatus === 'setup_required',
    ).length;

    const activeProgramsCount = snap.programs.filter((p) => p.status === 'active').length;
    const openSupportCasesCount = snap.supportRequests.filter((s) => s.status !== 'resolved').length;

    const agencySummaries: AgencyParticipationSummary[] = snap.agencies.map((ag) => {
      const empIds = snap.memberships
        .filter((m) => m.organizationUnitId === ag.id && m.isPrimary)
        .map((m) => m.employeeId);

      const empSet = new Set(empIds);
      const participantsCount = activeParticipants.filter((p) => empSet.has(p.employeeId)).length;
      const recentSynced = snap.healthConnections.filter(
        (hc) =>
          empSet.has(hc.employeeId) &&
          (hc.syncStatus === 'recently_synced' || hc.syncStatus === 'activity_received'),
      ).length;

      let achievedToday = 0;
      let totalQualDays = 0;

      for (const eId of empIds) {
        const recs = snap.dailyActivitiesByEmployee[eId] ?? [];
        const today = deduplicateDailyActivitiesByDate(recs).get(simDate);
        if (satisfiesStepThreshold(today, rule.dailyThreshold, simDate)) {
          achievedToday++;
        }
        totalQualDays += countDistinctQualifyingDates(
          recs,
          rule.startDate,
          rule.endDate,
          simDate,
          rule.dailyThreshold,
        ).count;
      }

      return {
        agencyId: ag.id,
        agencyName: ag.name,
        agencyCode: ag.code,
        totalEmployees: empIds.length,
        activeParticipants: participantsCount,
        recentlySyncedCount: recentSynced,
        achievedTodayCount: achievedToday,
        averageQualifyingDays: empIds.length > 0 ? Math.round(totalQualDays / empIds.length) : 0,
      };
    });

    return {
      asOfDate: simDate,
      registeredEmployees: snap.employees.length,
      activeEmployees: activeEmployees.length,
      activeProgramParticipants: activeParticipants.length,
      achievingDailyGoalToday,
      satisfyingIncentive2027,
      verifiedHistorical2026,
      pendingVerificationCount,
      recentSyncCoverageCount,
      recentSyncCoveragePercent: Number(
        ((recentSyncCoverageCount / Math.max(1, snap.employees.length)) * 100).toFixed(1),
      ),
      syncAssistanceRequiredCount,
      activeProgramsCount,
      openSupportCasesCount,
      agencySummaries,
    };
  });

  // --- Mutations ---

  updateProfile(
    userId: string,
    patch: Partial<Pick<UserProfile, 'displayName' | 'bio' | 'preferredPronouns'>>,
  ): void {
    this._snapshot.update((snap) => ({
      ...snap,
      profiles: snap.profiles.map((p) =>
        p.userId === userId ? {...p, ...patch, updatedAt: environment.simulatedNowIso} : p,
      ),
    }));
  }

  updateUserPreferences(userId: string, patch: Partial<UserPreferences>): void {
    this._snapshot.update((snap) => ({
      ...snap,
      preferencesByUser: {
        ...snap.preferencesByUser,
        [userId]: {
          ...this.getUserPreferences(userId),
          ...patch,
        },
      },
    }));
  }

  updateOnboardingProgress(userId: string, patch: Partial<OnboardingProgress>): void {
    this._snapshot.update((snap) => ({
      ...snap,
      onboardingByUser: {
        ...snap.onboardingByUser,
        [userId]: {
          ...this.getOnboardingProgress(userId),
          ...patch,
        },
      },
    }));
  }

  upsertPersonalGoal(
    userId: string,
    targetCount: number,
    periodType: 'daily' | 'weekly',
  ): PersonalGoal {
    const existing = this._snapshot().personalGoals.find(
      (g) => g.userId === userId && g.periodType === periodType && g.status !== 'archived',
    );
    const updatedGoal: PersonalGoal = existing
      ? {
          ...existing,
          targetCount,
          status: 'active',
          updatedAt: environment.simulatedNowIso,
        }
      : {
          id: createCollisionResistantId('PG'),
          userId,
          activityTypeCode: 'steps',
          periodType,
          targetCount,
          startDate: environment.simulatedDateIso,
          endDate: null,
          status: 'active',
          updatedAt: environment.simulatedNowIso,
        };

    this._snapshot.update((snap) => ({
      ...snap,
      personalGoals: existing
        ? snap.personalGoals.map((g) => (g.id === existing.id ? updatedGoal : g))
        : [...snap.personalGoals, updatedGoal],
    }));
    return updatedGoal;
  }

  togglePersonalGoalStatus(goalId: string): void {
    this._snapshot.update((snap) => ({
      ...snap,
      personalGoals: snap.personalGoals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              status: g.status === 'active' ? 'paused' : 'active',
              updatedAt: environment.simulatedNowIso,
            }
          : g,
      ),
    }));
  }

  markNotificationAsRead(notificationId: string): void {
    this._snapshot.update((snap) => ({
      ...snap,
      notifications: snap.notifications.map((n) =>
        n.id === notificationId && !n.readAt ? {...n, readAt: environment.simulatedNowIso} : n,
      ),
    }));
  }

  markAllNotificationsAsRead(userId: string): void {
    this._snapshot.update((snap) => ({
      ...snap,
      notifications: snap.notifications.map((n) =>
        n.userId === userId && !n.readAt ? {...n, readAt: environment.simulatedNowIso} : n,
      ),
    }));
  }

  updateNotificationPreference(
    userId: string,
    category: NotificationPreference['category'],
    patch: Partial<Pick<NotificationPreference, 'inApp' | 'email' | 'mobilePush'>>,
  ): void {
    this._snapshot.update((snap) => ({
      ...snap,
      notificationPreferencesByUser: {
        ...snap.notificationPreferencesByUser,
        [userId]: (snap.notificationPreferencesByUser[userId] ?? []).map((pref) =>
          pref.category === category ? {...pref, ...patch} : pref,
        ),
      },
    }));
  }

  saveAnnouncement(
    payload: Omit<Announcement, 'id' | 'updatedAt'> & {id?: string},
    actorName: string,
    actorRole: string,
  ): Announcement {
    const isEdit = Boolean(payload.id);
    const id = payload.id ?? createCollisionResistantId('ANN');
    const saved: Announcement = {
      ...payload,
      id,
      updatedAt: environment.simulatedNowIso,
    };

    this._snapshot.update((snap) => {
      const announcements = isEdit
        ? snap.announcements.map((a) => (a.id === id ? saved : a))
        : [saved, ...snap.announcements];

      // Generate in-app notifications ONLY for demonstration personas matching audience & publish/expiry window
      const newNotifications: NotificationItem[] = [];
      for (const persona of snap.personas) {
        const mem = snap.memberships.find((m) => m.employeeId === persona.employeeId && m.isPrimary);
        const enrolledSet = new Set(
          snap.participations
            .filter((p) => p.employeeId === persona.employeeId && p.enrollmentStatus === 'enrolled')
            .map((p) => p.editionId),
        );
        const isEligible = isAnnouncementVisibleToEmployee({
          announcement: saved,
          agencyId: mem?.organizationUnitId ?? null,
          enrolledEditionIds: enrolledSet,
          simulatedNowIso: environment.simulatedNowIso,
        });
        if (isEligible) {
          newNotifications.push({
            id: createCollisionResistantId('NOTIF'),
            userId: persona.userId,
            category: 'announcement',
            title: `Announcement: ${saved.title}`,
            body: saved.summary,
            routeLink: `/app/announcements/${saved.id}`,
            createdAt: environment.simulatedNowIso,
            readAt: null,
          });
        }
      }

      const auditEvent: AuditEvent = {
        id: createCollisionResistantId('AUD'),
        actorName,
        actorRole,
        action: saved.status === 'published' ? 'ANNOUNCEMENT_PUBLISHED' : 'ANNOUNCEMENT_SAVED',
        resourceType: 'announcement',
        resourceId: saved.id,
        summary: `${saved.status === 'published' ? 'Published' : 'Saved draft'} announcement "${saved.title}" (${saved.audienceLabel}).`,
        outcome: 'success',
        occurredAt: environment.simulatedNowIso,
      };

      return {
        ...snap,
        announcements,
        notifications: [...newNotifications, ...snap.notifications],
        auditEvents: [auditEvent, ...snap.auditEvents],
      };
    });

    return saved;
  }

  /**
   * Returns true if a program's published qualification rules are protected from direct mutation.
   */
  isProgramRuleLocked(status: ProgramLifecycleStatus): boolean {
    return status === 'active' || status === 'closed' || status === 'archived';
  }

  /**
   * Creates a new draft/published program or updates an existing DRAFT program.
   * Enforces published rule protection: active, closed, and archived programs cannot have
   * their dates, daily thresholds, or required qualifying days overwritten in place.
   */
  saveProgramConfiguration(
    input: {
      id?: string;
      name: string;
      description: string;
      programType: WellnessProgram['programType'];
      startDate: string;
      endDate: string;
      eligibilitySummary: string;
      enrollmentMode: ProgramEdition['enrollmentMode'];
      dailyThreshold: number;
      requiredQualifyingDays: number;
      rewardSummary: string;
      status: ProgramLifecycleStatus;
    },
    actorName: string,
    actorRole: string,
  ): ProgramSaveResult {
    const snap = this._snapshot();
    const isEdit = Boolean(input.id);
    const existingProgram = isEdit ? (snap.programs.find((p) => p.id === input.id) ?? null) : null;

    if (isEdit && !existingProgram) {
      return {ok: false, errors: ['The specified program record could not be found.']};
    }

    if (existingProgram && this.isProgramRuleLocked(existingProgram.status)) {
      return {
        ok: false,
        errors: [
          `Program "${existingProgram.name}" is ${existingProgram.status} and its published rules are protected from in-place modification. Create a new draft program or future edition instead.`,
        ],
      };
    }

    const validation = validateProgramConfiguration({
      name: input.name,
      startDate: input.startDate,
      endDate: input.endDate,
      dailyThreshold: input.dailyThreshold,
      requiredQualifyingDays: input.requiredQualifyingDays,
    });
    if (!validation.valid) {
      return {ok: false, errors: validation.errors};
    }

    const progId = input.id ?? createCollisionResistantId('PROG');
    const existingEdition = isEdit ? snap.editions.find((e) => e.programId === progId) : null;
    const editionId = existingEdition?.id ?? createCollisionResistantId('ED');
    const existingInc = isEdit ? snap.incentives.find((i) => i.programId === progId) : null;
    const incId = existingInc?.id ?? createCollisionResistantId('INC');

    const totalProgramDays = validation.totalProgramDays;
    const year = Number(input.startDate.slice(0, 4)) || 2027;

    const program: WellnessProgram = {
      id: progId,
      name: input.name.trim(),
      description: input.description.trim(),
      programType: input.programType,
      status: input.status,
      ownerUnit: 'Ventura County Wellness Team',
      createdAt: existingProgram ? existingProgram.createdAt : environment.simulatedNowIso,
      updatedAt: environment.simulatedNowIso,
    };

    const edition: ProgramEdition = {
      id: editionId,
      programId: progId,
      name: input.name.trim(),
      year,
      startDate: input.startDate,
      endDate: input.endDate,
      totalProgramDays,
      timezone: environment.programTimezone,
      enrollmentMode: input.enrollmentMode,
      eligibilitySummary: input.eligibilitySummary.trim(),
      status: input.status,
    };

    const nextVersion = existingInc ? existingInc.ruleVersion.version : 1;
    const incentive: IncentiveDefinition = {
      id: incId,
      editionId,
      programId: progId,
      name: `${input.name.trim()} Qualification`,
      description: `Complete ${input.requiredQualifyingDays} qualifying days of ${input.dailyThreshold.toLocaleString()}+ eligible steps.`,
      rewardSummary: input.rewardSummary.trim(),
      status: input.status,
      ruleVersion: {
        id: `${incId}-V${nextVersion}`,
        incentiveId: incId,
        version: nextVersion,
        activityTypeCode: 'steps',
        dailyThreshold: input.dailyThreshold,
        requiredQualifyingDays: input.requiredQualifyingDays,
        effectiveFrom: input.startDate,
        approvalStatus: input.status === 'draft' ? 'draft' : 'published',
        immutableAfterPublish: true,
      },
    };

    this._snapshot.update((s) => ({
      ...s,
      programs: isEdit
        ? s.programs.map((p) => (p.id === progId ? program : p))
        : [program, ...s.programs],
      editions: existingEdition
        ? s.editions.map((e) => (e.id === editionId ? edition : e))
        : [edition, ...s.editions],
      incentives: existingInc
        ? s.incentives.map((i) => (i.id === incId ? incentive : i))
        : [incentive, ...s.incentives],
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: isEdit ? 'PROGRAM_DRAFT_UPDATED' : 'PROGRAM_CREATED',
          resourceType: 'program',
          resourceId: progId,
          summary: `${isEdit ? 'Updated draft' : 'Created'} program "${program.name}" (${input.status}, ${input.dailyThreshold} steps / ${input.requiredQualifyingDays} days, rule v${incentive.ruleVersion.version}).`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...s.auditEvents,
      ],
    }));

    return {ok: true, program, errors: []};
  }

  /**
   * Clones a published/active program into a separate new DRAFT future edition so
   * administrators can prepare revisions without overwriting published rules.
   */
  createDraftRevisionFromProgram(
    sourceProgramId: string,
    actorName: string,
    actorRole: string,
  ): ProgramSaveResult {
    const snap = this._snapshot();
    const srcProg = snap.programs.find((p) => p.id === sourceProgramId);
    const srcEdition = snap.editions.find((e) => e.programId === sourceProgramId);
    const srcInc = snap.incentives.find((i) => i.programId === sourceProgramId);
    if (!srcProg || !srcEdition || !srcInc) {
      return {ok: false, errors: ['Source program configuration not found.']};
    }

    const nextYear = srcEdition.year + 1;
    const nextStart = `${nextYear}${srcEdition.startDate.slice(4)}`;
    const nextEnd = `${nextYear}${srcEdition.endDate.slice(4)}`;

    return this.saveProgramConfiguration(
      {
        name: `${nextYear} Wellness Program (Draft Revision)`,
        description: srcProg.description,
        programType: srcProg.programType,
        startDate: nextStart,
        endDate: nextEnd,
        eligibilitySummary: srcEdition.eligibilitySummary,
        enrollmentMode: srcEdition.enrollmentMode,
        dailyThreshold: srcInc.ruleVersion.dailyThreshold,
        requiredQualifyingDays: srcInc.ruleVersion.requiredQualifyingDays,
        rewardSummary: srcInc.rewardSummary,
        status: 'draft',
      },
      actorName,
      actorRole,
    );
  }

  updateQualificationStatus(
    qualificationId: string,
    newStatus: IncentiveQualificationStatus,
    notes: string,
    actorName: string,
    actorRole: string,
  ): void {
    this._snapshot.update((snap) => ({
      ...snap,
      qualifications: snap.qualifications.map((q) => {
        if (q.id !== qualificationId) return q;
        return {
          ...q,
          status: newStatus,
          verifiedAt:
            newStatus === 'verified_qualification' || newStatus === 'final_approved'
              ? environment.simulatedNowIso
              : q.verifiedAt,
          verifiedBy:
            newStatus === 'verified_qualification' || newStatus === 'final_approved'
              ? actorName
              : q.verifiedBy,
          approvedAt: newStatus === 'final_approved' ? environment.simulatedNowIso : q.approvedAt,
          notes,
        };
      }),
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: 'INCENTIVE_QUALIFICATION_UPDATED',
          resourceType: 'incentive_qualification',
          resourceId: qualificationId,
          summary: `Updated qualification ${qualificationId} to "${newStatus}". ${notes}`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));
  }

  updateNotificationPolicy(
    policyId: string,
    patch: Partial<Pick<NotificationPolicy, 'enabled' | 'frequency' | 'audience' | 'channels'>>,
    actorName: string,
    actorRole: string,
  ): void {
    const policy = this._snapshot().notificationPolicies.find((p) => p.id === policyId);
    this._snapshot.update((snap) => ({
      ...snap,
      notificationPolicies: snap.notificationPolicies.map((p) =>
        p.id === policyId ? {...p, ...patch, updatedAt: environment.simulatedNowIso} : p,
      ),
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: 'NOTIFICATION_POLICY_UPDATED',
          resourceType: 'notification_policy',
          resourceId: policyId,
          summary: `Updated notification policy "${policy?.name ?? policyId}".`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));
  }

  updateSupportRequest(
    requestId: string,
    status: SupportRequest['status'],
    resolutionNote: string | null,
    actorName: string,
    actorRole: string,
  ): void {
    this._snapshot.update((snap) => ({
      ...snap,
      supportRequests: snap.supportRequests.map((s) =>
        s.id === requestId
          ? {...s, status, resolutionNote, updatedAt: environment.simulatedNowIso}
          : s,
      ),
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: 'SUPPORT_CASE_UPDATED',
          resourceType: 'support_case',
          resourceId: requestId,
          summary: `Updated support case ${requestId} status to ${status}.`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));
  }

  createActivityReviewCase(
    employeeId: string,
    activityDate: string,
    issueType: ActivityReviewCase['issueType'],
    notes: string,
    actorName: string,
    actorRole: string,
  ): ActivityReviewCase {
    const created: ActivityReviewCase = {
      id: createCollisionResistantId('ARC'),
      employeeId,
      activityDate,
      issueType,
      status: 'open',
      assignedTo: actorName,
      notes,
      createdAt: environment.simulatedNowIso,
      resolvedAt: null,
    };
    this._snapshot.update((snap) => ({
      ...snap,
      activityReviewCases: [created, ...snap.activityReviewCases],
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: 'ACTIVITY_REVIEW_OPENED',
          resourceType: 'support_case',
          resourceId: created.id,
          summary: `Opened controlled activity discrepancy review for ${employeeId} on ${activityDate} (${issueType}). Official steps remain unaltered.`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));
    return created;
  }

  toggleFeatureFlag(key: FeatureFlag['key'], actorName: string, actorRole: string): void {
    const current = this._snapshot().featureFlags.find((f) => f.key === key);
    if (!current) return;
    const nextEnabled = !current.enabled;
    this._snapshot.update((snap) => ({
      ...snap,
      featureFlags: snap.featureFlags.map((f) => (f.key === key ? {...f, enabled: nextEnabled} : f)),
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: 'FEATURE_FLAG_TOGGLED',
          resourceType: 'system_setting',
          resourceId: key,
          summary: `Set optional feature "${current.name}" to ${nextEnabled ? 'Enabled' : 'Disabled'}.`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));
  }

  /**
   * Projects normalized DailyActivitySummary records into validated stakeholder report rows.
   * - Validates start/end calendar dates and span limits.
   * - Preserves full requested program date ranges (e.g., Sep 30, 2027) without fabricating future values.
   * - Distinguishes missing, confirmed zero, pending validation, rejected, and future dates.
   * - Keeps "# days 5,000+" strictly fixed at 5,000 eligible steps per stakeholder contract.
   */
  buildEmployeeStepReport(filters: ReportFilterConfig): ReportGenerationResult {
    const snap = this._snapshot();
    const validationErrors: string[] = [];

    if (!isValidIsoDate(filters.startDate)) {
      validationErrors.push('Start date must be a valid calendar date.');
    }
    if (!isValidIsoDate(filters.endDate)) {
      validationErrors.push('End date must be a valid calendar date.');
    }
    if (
      isValidIsoDate(filters.startDate) &&
      isValidIsoDate(filters.endDate) &&
      filters.endDate < filters.startDate
    ) {
      validationErrors.push('End date must be on or after start date.');
    }
    if (
      isValidIsoDate(filters.startDate) &&
      isValidIsoDate(filters.endDate) &&
      filters.endDate >= filters.startDate
    ) {
      const span = daysBetweenInclusive(filters.startDate, filters.endDate);
      if (span > MAX_REPORT_SPAN_DAYS) {
        validationErrors.push(
          `Requested reporting interval (${span} days) exceeds the maximum supported span of ${MAX_REPORT_SPAN_DAYS} days.`,
        );
      }
    }

    if (validationErrors.length > 0) {
      return {
        valid: false,
        validationErrors,
        orderedIsoDates: [],
        effectiveStartDate: filters.startDate,
        effectiveEndDate: filters.endDate,
        includesFutureDates: false,
        rows: [],
        agencySummaries: [],
        dateRangeLabel: 'Invalid Date Range',
      };
    }

    const orderedIsoDates = enumerateDatesInclusive(filters.startDate, filters.endDate);
    const includesFutureDates = filters.endDate > snap.simulatedDate;
    const dateRangeLabel =
      orderedIsoDates.length > 0
        ? `${formatStakeholderCsvDate(orderedIsoDates[0])} – ${formatStakeholderCsvDate(orderedIsoDates[orderedIsoDates.length - 1])}`
        : 'No Dates Selected';

    const fixedCsvStepThreshold = environment.stakeholderCsvFixedStepThreshold;
    const search = filters.employeeSearch.trim().toLowerCase();
    const connMap = new Map(snap.healthConnections.map((c) => [c.employeeId, c]));
    const qualMap = new Map(
      snap.qualifications
        .filter((q) => q.editionId === filters.programEditionId)
        .map((q) => [q.employeeId, q]),
    );

    const rows: EmployeeStepExportRow[] = [];

    for (const emp of snap.employees) {
      const mem = snap.memberships.find((m) => m.employeeId === emp.id && m.isPrimary);
      if (filters.agencyId !== 'all' && mem?.organizationUnitId !== filters.agencyId) {
        continue;
      }
      if (filters.departmentId !== 'all' && mem?.departmentUnitId !== filters.departmentId) {
        continue;
      }
      if (search) {
        const hay = `${emp.employeeNumber} ${emp.username} ${emp.firstName} ${emp.lastName}`.toLowerCase();
        if (!hay.includes(search)) continue;
      }

      const ag = snap.agencies.find((a) => a.id === mem?.organizationUnitId);
      const dept = snap.departments.find((d) => d.id === mem?.departmentUnitId);
      const conn = connMap.get(emp.id);

      const byDateMap = deduplicateDailyActivitiesByDate(
        snap.dailyActivitiesByEmployee[emp.id] ?? [],
      );

      const dailyStepsByDate: Record<string, number | null> = {};
      const dailyStatesByDate: Record<string, ExportDailyCellState> = {};
      let qualifyingDaysInRange = 0;
      let totalEligibleStepsInRange = 0;
      let missingDaysInRange = 0;
      let confirmedZeroDaysInRange = 0;
      let pendingDaysInRange = 0;

      for (const iso of orderedIsoDates) {
        if (iso > snap.simulatedDate) {
          dailyStepsByDate[iso] = null;
          dailyStatesByDate[iso] = 'future';
          continue;
        }

        const rec = byDateMap.get(iso);
        if (!rec || rec.coverageStatus === 'missing') {
          dailyStepsByDate[iso] = null;
          dailyStatesByDate[iso] = 'missing';
          missingDaysInRange++;
        } else if (rec.validationStatus === 'rejected') {
          dailyStepsByDate[iso] = null;
          dailyStatesByDate[iso] = 'rejected';
        } else if (rec.validationStatus === 'pending_validation') {
          dailyStepsByDate[iso] = null;
          dailyStatesByDate[iso] = 'pending_validation';
          pendingDaysInRange++;
        } else if (rec.coverageStatus === 'confirmed_zero' || rec.eligibleCount === 0) {
          dailyStepsByDate[iso] = 0;
          dailyStatesByDate[iso] = 'confirmed_zero';
          confirmedZeroDaysInRange++;
        } else if (rec.validationStatus === 'validated' && rec.eligibleCount !== null) {
          dailyStepsByDate[iso] = rec.eligibleCount;
          dailyStatesByDate[iso] = 'validated';
          totalEligibleStepsInRange += rec.eligibleCount;
          if (rec.eligibleCount >= fixedCsvStepThreshold) {
            qualifyingDaysInRange++;
          }
        } else {
          // Null eligibleCount without confirmed_zero is never coerced to 0
          dailyStepsByDate[iso] = null;
          dailyStatesByDate[iso] = 'missing';
          missingDaysInRange++;
        }
      }

      const progProgress = this.computeIncentiveProgress(emp.id, filters.programEditionId);
      const qualRecord = qualMap.get(emp.id);
      const programQualificationStatus =
        qualRecord?.status ??
        (progProgress.isValid && progProgress.qualifyingDays >= progProgress.requiredDays
          ? 'activity_requirement_achieved'
          : progProgress.qualifyingDays > 0
            ? 'in_progress'
            : 'not_started');

      // Objective, explainable cohort filters (no arbitrary hardcoded 140-day cutoff)
      const qf = filters.qualificationFilter;
      if (
        qf === 'activity_achieved' &&
        !(progProgress.isValid && progProgress.qualifyingDays >= progProgress.requiredDays)
      ) {
        continue;
      }
      if (qf === 'pending_verification' && programQualificationStatus !== 'pending_verification') {
        continue;
      }
      if (
        qf === 'verified_qualification' &&
        programQualificationStatus !== 'verified_qualification' &&
        programQualificationStatus !== 'final_approved'
      ) {
        continue;
      }
      if (
        qf === 'in_progress' &&
        !(
          progProgress.isValid &&
          progProgress.qualifyingDays > 0 &&
          progProgress.qualifyingDays < progProgress.requiredDays
        )
      ) {
        continue;
      }
      if (qf === 'no_qualifying_days' && progProgress.qualifyingDays > 0) {
        continue;
      }
      if (qf === 'has_missing_activity' && missingDaysInRange === 0) {
        continue;
      }
      if (qf === 'has_confirmed_zero' && confirmedZeroDaysInRange === 0) {
        continue;
      }
      if (
        qf === 'illustrative_behind_pace' &&
        !(progProgress.isValid && progProgress.qualifyingDays < progProgress.illustrativePaceDays)
      ) {
        continue;
      }

      rows.push({
        employeeId: emp.id,
        eeid: emp.employeeNumber,
        username: emp.username,
        firstName: emp.firstName,
        lastName: emp.lastName,
        agencyName: ag?.name ?? 'Unassigned',
        departmentName: dept?.name ?? 'Unassigned',
        dateRangeLabel,
        qualifyingDaysInRange,
        programQualifyingDays: progProgress.qualifyingDays,
        programRequiredDays: progProgress.requiredDays,
        programQualificationStatus,
        totalEligibleStepsInRange,
        missingDaysInRange,
        confirmedZeroDaysInRange,
        pendingDaysInRange,
        syncStatus: conn?.syncStatus ?? 'setup_required',
        syncProvider:
          conn?.provider === 'apple_healthkit'
            ? 'Apple HealthKit'
            : conn?.provider === 'android_health_connect'
              ? 'Android Health Connect'
              : 'Not Connected',
        dailyStepsByDate,
        dailyStatesByDate,
      });
    }

    const agencySummaries = this.adminDashboardMetrics().agencySummaries.filter(
      (ag) => filters.agencyId === 'all' || ag.agencyId === filters.agencyId,
    );

    return {
      valid: true,
      validationErrors: [],
      orderedIsoDates,
      effectiveStartDate: filters.startDate,
      effectiveEndDate: filters.endDate,
      includesFutureDates,
      rows,
      agencySummaries,
      dateRangeLabel,
    };
  }

  recordCsvExportJob(
    filters: ReportFilterConfig,
    reportResult: ReportGenerationResult,
    actorName: string,
    actorRole: string,
  ): ReportExportJob {
    const built = buildReportCsvByType({
      reportType: filters.reportType,
      rows: reportResult.rows,
      orderedIsoDates: reportResult.orderedIsoDates,
      includeDailyColumns: filters.includeDailyColumns,
      agencySummaries: reportResult.agencySummaries,
    });

    const reportLabels: Record<ReportFilterConfig['reportType'], string> = {
      employee_daily_steps: 'Employee Daily Step Records',
      incentive_qualification: 'Incentive Qualification Report',
      agency_participation: 'Agency Participation Report',
      missing_activity: 'Missing Activity Report',
      sync_status: 'Synchronization Status Report',
    };

    const agName =
      filters.agencyId === 'all'
        ? 'All Agencies'
        : (this._snapshot().agencies.find((a) => a.id === filters.agencyId)?.name ??
          filters.agencyId);

    const filename = `vc-wellness-${filters.reportType.replaceAll('_', '-')}-${filters.startDate}-to-${filters.endDate}.csv`;
    const job: ReportExportJob = {
      id: createCollisionResistantId('EXP'),
      reportType: filters.reportType,
      reportTypeLabel: reportLabels[filters.reportType],
      dateRangeLabel: reportResult.dateRangeLabel,
      filterSummary: `${agName} · ${filters.reportType === 'employee_daily_steps' ? (filters.includeDailyColumns ? `${reportResult.orderedIsoDates.length} daily cols` : 'Totals only') : reportLabels[filters.reportType]}`,
      requestedAt: environment.simulatedNowIso,
      requestedBy: actorName,
      status: 'completed',
      recordCount: built.rowCount,
      columnCount: built.columnCount,
      filename,
      csvPayload: built.csv,
    };

    this._snapshot.update((snap) => ({
      ...snap,
      exportHistory: [job, ...snap.exportHistory],
      auditEvents: [
        {
          id: createCollisionResistantId('AUD'),
          actorName,
          actorRole,
          action: 'REPORT_EXPORT_GENERATED',
          resourceType: 'report_export',
          resourceId: job.id,
          summary: `Exported ${job.reportTypeLabel} CSV (${job.recordCount} rows, ${reportResult.dateRangeLabel}).`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));

    return job;
  }
}
