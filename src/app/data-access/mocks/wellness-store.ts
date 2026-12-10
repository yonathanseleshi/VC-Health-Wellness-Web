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
  FeatureFlag,
  ReportExportJob,
  ReportFilterConfig,
} from '../../domain/reporting/reporting.models';
import {buildStakeholderEmployeeStepsCsv} from '../../shared/utilities/csv.utils';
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

/**
 * Centralized in-memory reactive synthetic data store.
 * Both Employee Wellness Portal and Wellness Administration Portal derive all views from this single store.
 */
@Injectable({providedIn: 'root'})
export class WellnessDemoStore {
  private readonly _snapshot = signal<SyntheticDatasetSnapshot>(createSyntheticDataset());

  readonly snapshot = this._snapshot.asReadonly();
  readonly simulatedDate = computed(() => this._snapshot().simulatedDate);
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
    const list = this.getDailyActivities(employeeId);
    return list.find((d) => d.activityDate === isoDate) ?? null;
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
   * using the configured rule version for the specified edition.
   */
  computeIncentiveProgress(employeeId: string, editionId = 'ED-2027-STEP'): IncentiveProgress {
    const snap = this._snapshot();
    const edition = snap.editions.find((e) => e.id === editionId) ?? snap.editions[0];
    const incentive = snap.incentives.find((inc) => inc.editionId === edition.id);
    const threshold = incentive?.ruleVersion.dailyThreshold ?? 5000;
    const requiredDays = incentive?.ruleVersion.requiredQualifyingDays ?? 220;

    // Historical 2026 edition uses its finalized qualification snapshot
    if (edition.id === 'ED-2026-STEP') {
      const qual = snap.qualifications.find(
        (q) => q.employeeId === employeeId && q.editionId === 'ED-2026-STEP',
      );
      const qDays = qual?.qualifyingDaysSnapshot ?? 0;
      const pct = Number(((qDays / requiredDays) * 100).toFixed(2));
      return {
        employeeId,
        editionId: edition.id,
        incentiveId: incentive?.id ?? 'INC-2026-STEP',
        ruleVersionNumber: incentive?.ruleVersion.version ?? 1,
        qualifyingDays: qDays,
        requiredDays,
        remainingDays: Math.max(0, requiredDays - qDays),
        elapsedProgramDays: edition.totalProgramDays,
        programDaysRemaining: 0,
        missingDays: 0,
        progressPercent: pct,
        displayProgressPercent: Math.min(100, pct),
        calculatedAt: snap.simulatedDate,
      };
    }

    const daily = snap.dailyActivitiesByEmployee[employeeId] ?? [];
    const inProgramDays = daily.filter(
      (d) =>
        d.activityDate >= edition.startDate &&
        d.activityDate <= edition.endDate &&
        d.activityDate <= snap.simulatedDate,
    );

    const qualifyingDays = inProgramDays.filter(
      (d) =>
        d.validationStatus === 'validated' &&
        d.eligibleCount !== null &&
        d.eligibleCount >= threshold,
    ).length;

    const missingDays = inProgramDays.filter((d) => d.coverageStatus === 'missing').length;
    const elapsedProgramDays = Math.min(
      edition.totalProgramDays,
      daysBetweenInclusive(edition.startDate, snap.simulatedDate),
    );
    const programDaysRemaining = Math.max(0, edition.totalProgramDays - elapsedProgramDays);
    const remainingDays = Math.max(0, requiredDays - qualifyingDays);
    const progressPercent = Number(((qualifyingDays / requiredDays) * 100).toFixed(2));

    return {
      employeeId,
      editionId: edition.id,
      incentiveId: incentive?.id ?? 'INC-2027-STEP',
      ruleVersionNumber: incentive?.ruleVersion.version ?? 1,
      qualifyingDays,
      requiredDays,
      remainingDays,
      elapsedProgramDays,
      programDaysRemaining,
      missingDays,
      progressPercent,
      displayProgressPercent: Math.min(100, progressPercent),
      calculatedAt: snap.simulatedDate,
    };
  }

  /**
   * Computes Administration Dashboard metrics 100% derived from the synthetic dataset.
   */
  readonly adminDashboardMetrics = computed<AdminDashboardMetrics>(() => {
    const snap = this._snapshot();
    const simDate = snap.simulatedDate;
    const activeEmployees = snap.employees.filter((e) => e.employmentStatus === 'active');
    const activeParticipants = snap.participations.filter(
      (p) => p.editionId === 'ED-2027-STEP' && p.enrollmentStatus === 'enrolled',
    );

    let achievingDailyGoalToday = 0;
    let satisfyingIncentive2027 = 0;

    for (const emp of snap.employees) {
      const records = snap.dailyActivitiesByEmployee[emp.id] ?? [];
      const todayRec = records.find((d) => d.activityDate === simDate);
      if (
        todayRec &&
        todayRec.validationStatus === 'validated' &&
        todayRec.eligibleCount !== null &&
        todayRec.eligibleCount >= 5000
      ) {
        achievingDailyGoalToday++;
      }

      const qualDays2027 = records.filter(
        (d) =>
          d.activityDate >= '2027-01-01' &&
          d.activityDate <= simDate &&
          d.validationStatus === 'validated' &&
          d.eligibleCount !== null &&
          d.eligibleCount >= 5000,
      ).length;
      if (qualDays2027 >= 220) {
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
        const today = recs.find((d) => d.activityDate === simDate);
        if (today && today.validationStatus === 'validated' && (today.eligibleCount ?? 0) >= 5000) {
          achievedToday++;
        }
        totalQualDays += recs.filter(
          (d) =>
            d.activityDate >= '2027-01-01' &&
            d.activityDate <= simDate &&
            d.validationStatus === 'validated' &&
            (d.eligibleCount ?? 0) >= 5000,
        ).length;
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

  updateProfile(userId: string, patch: Partial<Pick<UserProfile, 'displayName' | 'bio' | 'preferredPronouns'>>): void {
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

  upsertPersonalGoal(userId: string, targetCount: number, periodType: 'daily' | 'weekly'): PersonalGoal {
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
          id: `PG-${Date.now()}`,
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
    const id = payload.id ?? `ANN-${String(this._snapshot().announcements.length + 1).padStart(3, '0')}`;
    const saved: Announcement = {
      ...payload,
      id,
      updatedAt: environment.simulatedNowIso,
    };

    this._snapshot.update((snap) => {
      const announcements = isEdit
        ? snap.announcements.map((a) => (a.id === id ? saved : a))
        : [saved, ...snap.announcements];

      // When published, also surface an in-app notification for active employee personas
      const newNotifications: NotificationItem[] =
        saved.status === 'published'
          ? ['USR-001', 'USR-002', 'USR-003'].map((uid) => ({
              id: `NOTIF-ANN-${id}-${uid}-${Date.now()}`,
              userId: uid,
              category: 'announcement',
              title: `Announcement: ${saved.title}`,
              body: saved.summary,
              routeLink: `/app/announcements/${saved.id}`,
              createdAt: environment.simulatedNowIso,
              readAt: null,
            }))
          : [];

      const auditEvent: AuditEvent = {
        id: `AUD-${Date.now().toString().slice(-4)}`,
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
  ): WellnessProgram {
    const snap = this._snapshot();
    const isEdit = Boolean(input.id);
    const progId = input.id ?? `PROG-${Date.now().toString().slice(-5)}`;
    const existingEdition = isEdit ? snap.editions.find((e) => e.programId === progId) : null;
    const editionId = existingEdition?.id ?? `ED-${Date.now().toString().slice(-5)}`;
    const existingInc = isEdit ? snap.incentives.find((i) => i.programId === progId) : null;
    const incId = existingInc?.id ?? `INC-${Date.now().toString().slice(-5)}`;

    const totalProgramDays = daysBetweenInclusive(input.startDate, input.endDate);
    const year = Number(input.startDate.slice(0, 4)) || 2027;

    const program: WellnessProgram = {
      id: progId,
      name: input.name,
      description: input.description,
      programType: input.programType,
      status: input.status,
      ownerUnit: 'Ventura County Wellness Team',
      createdAt: isEdit
        ? (snap.programs.find((p) => p.id === progId)?.createdAt ?? environment.simulatedNowIso)
        : environment.simulatedNowIso,
      updatedAt: environment.simulatedNowIso,
    };

    const edition: ProgramEdition = {
      id: editionId,
      programId: progId,
      name: input.name,
      year,
      startDate: input.startDate,
      endDate: input.endDate,
      totalProgramDays,
      timezone: environment.programTimezone,
      enrollmentMode: input.enrollmentMode,
      eligibilitySummary: input.eligibilitySummary,
      status: input.status,
    };

    const incentive: IncentiveDefinition = {
      id: incId,
      editionId,
      programId: progId,
      name: `${input.name} Qualification`,
      description: `Complete ${input.requiredQualifyingDays} qualifying days of ${input.dailyThreshold.toLocaleString()}+ eligible steps.`,
      rewardSummary: input.rewardSummary,
      status: input.status,
      ruleVersion: {
        id: existingInc ? `${incId}-V${existingInc.ruleVersion.version + 1}` : `${incId}-V1`,
        incentiveId: incId,
        version: existingInc ? existingInc.ruleVersion.version + 1 : 1,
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
          id: `AUD-${Date.now().toString().slice(-4)}`,
          actorName,
          actorRole,
          action: isEdit ? 'PROGRAM_UPDATED' : 'PROGRAM_CREATED',
          resourceType: 'program',
          resourceId: progId,
          summary: `${isEdit ? 'Updated' : 'Created'} program "${input.name}" (${input.status}, ${input.dailyThreshold} steps / ${input.requiredQualifyingDays} days, rule v${incentive.ruleVersion.version}).`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...s.auditEvents,
      ],
    }));

    return program;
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
          id: `AUD-${Date.now().toString().slice(-4)}`,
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
          id: `AUD-${Date.now().toString().slice(-4)}`,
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
          id: `AUD-${Date.now().toString().slice(-4)}`,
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
      id: `ARC-${Date.now().toString().slice(-4)}`,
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
          id: `AUD-${Date.now().toString().slice(-4)}`,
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
          id: `AUD-${Date.now().toString().slice(-4)}`,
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
   * Projects normalized DailyActivitySummary records into stakeholder employee-per-row report rows.
   */
  buildEmployeeStepReport(filters: ReportFilterConfig): {
    orderedIsoDates: string[];
    rows: EmployeeStepExportRow[];
    dateRangeLabel: string;
  } {
    const snap = this._snapshot();
    const clampedEnd = filters.endDate > snap.simulatedDate ? snap.simulatedDate : filters.endDate;
    const orderedIsoDates =
      filters.startDate <= clampedEnd
        ? enumerateDatesInclusive(filters.startDate, clampedEnd)
        : [];
    const dateRangeLabel =
      orderedIsoDates.length > 0
        ? `${formatStakeholderCsvDate(orderedIsoDates[0])} – ${formatStakeholderCsvDate(orderedIsoDates[orderedIsoDates.length - 1])}`
        : 'No Dates Selected';

    const search = filters.employeeSearch.trim().toLowerCase();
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

      const dailyList = snap.dailyActivitiesByEmployee[emp.id] ?? [];
      const byDateMap = new Map<string, DailyActivitySummary>();
      for (const rec of dailyList) {
        byDateMap.set(rec.activityDate, rec);
      }

      const dailyStepsByDate: Record<string, number | null> = {};
      let qualifyingDaysInRange = 0;
      let totalEligibleStepsInRange = 0;
      let missingDaysInRange = 0;

      for (const iso of orderedIsoDates) {
        const rec = byDateMap.get(iso);
        if (!rec || rec.coverageStatus === 'missing' || rec.validationStatus !== 'validated') {
          dailyStepsByDate[iso] = null;
          missingDaysInRange++;
        } else {
          const val = rec.eligibleCount ?? 0;
          dailyStepsByDate[iso] = val;
          totalEligibleStepsInRange += val;
          if (val >= 5000) {
            qualifyingDaysInRange++;
          }
        }
      }

      const progProgress = this.computeIncentiveProgress(emp.id, filters.programEditionId);

      // Qualification filter
      if (filters.qualificationFilter === 'on_track' && progProgress.qualifyingDays < 140) {
        continue;
      }
      if (
        filters.qualificationFilter === 'needs_attention' &&
        (progProgress.qualifyingDays >= 140 || progProgress.qualifyingDays === 0)
      ) {
        continue;
      }
      if (
        filters.qualificationFilter === 'achieved_or_verified' &&
        progProgress.qualifyingDays < progProgress.requiredDays
      ) {
        continue;
      }
      if (filters.qualificationFilter === 'no_activity' && totalEligibleStepsInRange > 0) {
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
        totalEligibleStepsInRange,
        missingDaysInRange,
        dailyStepsByDate,
      });
    }

    return {orderedIsoDates, rows, dateRangeLabel};
  }

  recordCsvExportJob(
    filters: ReportFilterConfig,
    rows: EmployeeStepExportRow[],
    orderedIsoDates: string[],
    dateRangeLabel: string,
    actorName: string,
    actorRole: string,
  ): ReportExportJob {
    const csvPayload = buildStakeholderEmployeeStepsCsv(
      rows,
      orderedIsoDates,
      filters.includeDailyColumns,
    );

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
        : (this._snapshot().agencies.find((a) => a.id === filters.agencyId)?.name ?? filters.agencyId);

    const filename = `vc-wellness-${filters.reportType.replaceAll('_', '-')}-${filters.startDate}-to-${filters.endDate}.csv`;
    const job: ReportExportJob = {
      id: `EXP-2027-${String(this._snapshot().exportHistory.length + 15).padStart(3, '0')}`,
      reportType: filters.reportType,
      reportTypeLabel: reportLabels[filters.reportType],
      dateRangeLabel,
      filterSummary: `${agName} · ${filters.includeDailyColumns ? `${orderedIsoDates.length} daily cols` : 'Totals only'}`,
      requestedAt: environment.simulatedNowIso,
      requestedBy: actorName,
      status: 'completed',
      recordCount: rows.length,
      columnCount: 6 + (filters.includeDailyColumns ? orderedIsoDates.length : 1),
      filename,
      csvPayload,
    };

    this._snapshot.update((snap) => ({
      ...snap,
      exportHistory: [job, ...snap.exportHistory],
      auditEvents: [
        {
          id: `AUD-${Date.now().toString().slice(-4)}`,
          actorName,
          actorRole,
          action: 'REPORT_EXPORT_GENERATED',
          resourceType: 'report_export',
          resourceId: job.id,
          summary: `Exported ${job.reportTypeLabel} CSV (${job.recordCount} rows, ${dateRangeLabel}).`,
          outcome: 'success',
          occurredAt: environment.simulatedNowIso,
        },
        ...snap.auditEvents,
      ],
    }));

    return job;
  }
}
