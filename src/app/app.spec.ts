import {TestBed} from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import {AuthService} from './core/auth/auth.service';
import {
  adminGuard,
  onboardingGuard,
  permissionGuard,
} from './core/guards/route.guards';
import {WellnessDemoStore} from './data-access/mocks/wellness-store';
import {CommunicationRepository} from './data-access/repositories/wellness-repositories';
import {DailyActivitySummary} from './domain/activity/activity.models';
import {IncentiveDefinition, ProgramEdition} from './domain/programs/programs.models';
import {
  countDistinctQualifyingDates,
  createCollisionResistantId,
  evaluateIncentiveProgress,
  validateProgramConfiguration,
} from './domain/rules/activity-incentive.rules';
import {
  buildReportCsvByType,
  buildStakeholderEmployeeStepsCsv,
  sanitizeAndEscapeCsvCell,
} from './shared/utilities/csv.utils';

function makeDailyRecord(
  overrides: Partial<DailyActivitySummary> & {activityDate: string},
): DailyActivitySummary {
  return {
    id: `REC-${overrides.activityDate}`,
    employeeId: 'EMP-TEST',
    activityTypeCode: 'steps',
    timezone: 'America/Los_Angeles',
    recordedCount: 6000,
    eligibleCount: 6000,
    excludedManualCount: 0,
    coverageStatus: 'reported',
    validationStatus: 'validated',
    sourceSummary: 'Apple Watch Series 10',
    calculationVersion: '1.0',
    calculatedAt: '2027-07-15T12:00:00-07:00',
    lastSyncAt: '2027-07-15T12:00:00-07:00',
    ...overrides,
  };
}

describe('Ventura County Health & Wellness Platform (Scaffold Refinement Suite)', () => {
  let store: WellnessDemoStore;
  let auth: AuthService;
  let commRepo: CommunicationRepository;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    store = TestBed.inject(WellnessDemoStore);
    auth = TestBed.inject(AuthService);
    commRepo = TestBed.inject(CommunicationRepository);
    router = TestBed.inject(Router);
    store.resetDemoData();
    auth.signOut();
  });

  // ---------------------------------------------------------------------------
  // 1. Synthetic Dataset & Primary Fixture Invariants
  // ---------------------------------------------------------------------------
  describe('Synthetic dataset and Maria Rivera primary invariants', () => {
    it('seeds exactly 120 synthetic employees with unique EEIDs and Maria Rivera invariants', () => {
      expect(store.employees().length).toBe(120);
      expect(new Set(store.employees().map((e) => e.employeeNumber)).size).toBe(120);
      expect(store.simulatedDate()).toBe('2027-07-15');

      const maria = store.employees().find((e) => e.id === 'EMP-001');
      expect(maria?.employeeNumber).toBe('DEMO-001042');

      const today = store.getDailyActivityByDate('EMP-001', '2027-07-15');
      expect(today?.eligibleCount).toBe(6420);
      expect(today?.validationStatus).toBe('validated');

      const progress = store.computeIncentiveProgress('EMP-001', 'ED-2027-STEP');
      expect(progress.isValid).toBe(true);
      expect(progress.dailyThreshold).toBe(5000);
      expect(progress.qualifyingDays).toBe(156);
      expect(progress.requiredDays).toBe(220);
      expect(progress.remainingDays).toBe(64);
      expect(progress.progressPercent).toBe(70.91);

      expect(store.getDailyActivityByDate('EMP-001', '2027-07-11')?.coverageStatus).toBe('missing');
      expect(store.getDailyActivityByDate('EMP-001', '2027-07-03')?.coverageStatus).toBe('confirmed_zero');
      expect(store.getDailyActivityByDate('EMP-001', '2027-07-12')?.validationStatus).toBe('pending_validation');
      expect(store.getDailyActivityByDate('EMP-001', '2027-06-05')?.excludedManualCount).toBeGreaterThan(0);
    });

    it('generates collision-resistant entity IDs across sequential creations', () => {
      const ids = new Set<string>();
      for (let i = 0; i < 50; i++) {
        ids.add(createCollisionResistantId('TEST'));
      }
      expect(ids.size).toBe(50);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Centralized Activity & Incentive Rules
  // ---------------------------------------------------------------------------
  describe('Centralized activity and incentive rules', () => {
    const sampleEdition: ProgramEdition = {
      id: 'ED-CUSTOM',
      programId: 'PROG-CUSTOM',
      name: 'Custom Threshold Edition',
      year: 2028,
      startDate: '2027-07-01',
      endDate: '2027-07-20',
      totalProgramDays: 20,
      timezone: 'America/Los_Angeles',
      eligibilitySummary: 'All active County employees',
      enrollmentMode: 'automatic_all_eligible',
      status: 'active',
    };

    const sampleIncentive: IncentiveDefinition = {
      id: 'INC-CUSTOM',
      editionId: 'ED-CUSTOM',
      programId: 'PROG-CUSTOM',
      name: 'Custom 7,500-Step Incentive',
      description: 'Test edition with 7,500 daily step threshold.',
      rewardSummary: 'Verification subject to County approval.',
      status: 'active',
      ruleVersion: {
        id: 'RULE-CUSTOM-V1',
        incentiveId: 'INC-CUSTOM',
        version: 1,
        activityTypeCode: 'steps',
        dailyThreshold: 7500,
        requiredQualifyingDays: 10,
        effectiveFrom: '2027-07-01',
        approvalStatus: 'published',
        immutableAfterPublish: true,
      },
    };

    it('counts duplicate calendar dates once, excludes out-of-range/future/invalid states, and honors configurable threshold', () => {
      const records: DailyActivitySummary[] = [
        // Outside range before start (excluded)
        makeDailyRecord({activityDate: '2027-06-30', eligibleCount: 9000}),
        // Duplicate valid date — must count only once
        makeDailyRecord({id: 'DUP-1', activityDate: '2027-07-01', eligibleCount: 8100}),
        makeDailyRecord({id: 'DUP-2', activityDate: '2027-07-01', eligibleCount: 8200}),
        // Valid >= 7,500
        makeDailyRecord({activityDate: '2027-07-02', eligibleCount: 7500}),
        // Below 7,500 (even though >= 5,000!) -> should NOT qualify under 7,500 rule
        makeDailyRecord({activityDate: '2027-07-03', eligibleCount: 6400}),
        // Confirmed zero -> NOT qualifying
        makeDailyRecord({
          activityDate: '2027-07-04',
          recordedCount: 0,
          eligibleCount: 0,
          coverageStatus: 'confirmed_zero',
        }),
        // Missing -> NOT qualifying
        makeDailyRecord({
          activityDate: '2027-07-05',
          recordedCount: null,
          eligibleCount: null,
          coverageStatus: 'missing',
        }),
        // Pending validation -> NOT qualifying
        makeDailyRecord({
          activityDate: '2027-07-06',
          eligibleCount: 9500,
          validationStatus: 'pending_validation',
        }),
        // Rejected -> NOT qualifying
        makeDailyRecord({
          activityDate: '2027-07-07',
          eligibleCount: 10200,
          validationStatus: 'rejected',
        }),
        // Manual excluded: recorded 9,000, excluded 2,000 -> eligible 7,000 (< 7,500) -> NOT qualifying
        makeDailyRecord({
          activityDate: '2027-07-08',
          recordedCount: 9000,
          excludedManualCount: 2000,
          eligibleCount: 7000,
        }),
        // Future date after simulatedDate 2027-07-15 -> excluded
        makeDailyRecord({activityDate: '2027-07-16', eligibleCount: 11000}),
      ];

      const progress = evaluateIncentiveProgress({
        employeeId: 'EMP-TEST',
        edition: sampleEdition,
        incentive: sampleIncentive,
        records,
        simulatedDateIso: '2027-07-15',
      });

      expect(progress.isValid).toBe(true);
      expect(progress.dailyThreshold).toBe(7500);
      expect(progress.qualifyingDays).toBe(2); // 2027-07-01 (counted once) and 2027-07-02
      expect(progress.requiredDays).toBe(10);
      expect(progress.remainingDays).toBe(8);
      expect(progress.elapsedProgramDays).toBe(15);
      expect(progress.programDaysRemaining).toBe(5); // Jul 16..20
      expect(progress.canReachFromFutureDaysAlone).toBe(false); // 8 needed > 5 remaining

      // Fixed 5,000-step stakeholder count evaluates the same dataset independently
      const fixed5000 = countDistinctQualifyingDates(
        records,
        '2027-07-01',
        '2027-07-20',
        '2027-07-15',
        5000,
      );
      expect(fixed5000.count).toBe(4); // Jul 1, Jul 2, Jul 3 (6,400), Jul 8 (7,000)
    });

    it('returns safe invalid progress result for unknown edition ID instead of silently falling back', () => {
      const invalid = store.computeIncentiveProgress('EMP-001', 'ED-DOES-NOT-EXIST');
      expect(invalid.isValid).toBe(false);
      expect(invalid.invalidReason).toBeTruthy();
      expect(invalid.qualifyingDays).toBe(0);
      expect(invalid.requiredDays).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. Program Configuration Validation & Published Rule Protection
  // ---------------------------------------------------------------------------
  describe('Program configuration validation and published rule protection', () => {
    it('rejects invalid dates, non-positive/non-integer thresholds, and required days exceeding program length', () => {
      const validation = validateProgramConfiguration({
        name: 'No',
        startDate: '2027-09-30',
        endDate: '2027-01-01',
        dailyThreshold: 0,
        requiredQualifyingDays: 300,
      });
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThanOrEqual(3);

      const nonInteger = validateProgramConfiguration({
        name: 'Decimal Rule Program',
        startDate: '2028-01-01',
        endDate: '2028-01-10',
        dailyThreshold: 5000.5,
        requiredQualifyingDays: 15, // exceeds 10-day inclusive window
      });
      expect(nonInteger.valid).toBe(false);
      expect(nonInteger.errors.some((e) => e.includes('whole number'))).toBe(true);
      expect(nonInteger.errors.some((e) => e.includes('cannot exceed'))).toBe(true);
    });

    it('blocks in-place edits to active/closed programs and allows creating an editable draft revision', () => {
      expect(store.isProgramRuleLocked('active')).toBe(true);
      expect(store.isProgramRuleLocked('closed')).toBe(true);
      expect(store.isProgramRuleLocked('draft')).toBe(false);

      const blockedActive = store.saveProgramConfiguration(
        {
          id: 'PROG-2027-STEP',
          name: 'Tampered 2027 Incentive',
          description: 'Attempting to mutate active published rules in place.',
          programType: 'step_incentive',
          status: 'active',
          startDate: '2027-01-01',
          endDate: '2027-09-30',
          dailyThreshold: 8000,
          requiredQualifyingDays: 180,
          enrollmentMode: 'automatic_all_eligible',
          eligibilitySummary: 'All eligible County employees',
          rewardSummary: 'Verification subject to County approval.',
        },
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(blockedActive.ok).toBe(false);
      expect(blockedActive.errors[0]).toContain('protected');
      // Active 2027 threshold must remain untouched at 5,000 / 220
      expect(store.activeProgramRule().dailyThreshold).toBe(5000);
      expect(store.activeProgramRule().requiredQualifyingDays).toBe(220);

      // Creating a draft revision clones safely with incremented version and editable draft state
      const revision = store.createDraftRevisionFromProgram(
        'PROG-2027-STEP',
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(revision.ok).toBe(true);
      expect(revision.program?.status).toBe('draft');
      expect(store.isProgramRuleLocked(revision.program!.status)).toBe(false);

      // Editing the draft revision succeeds cleanly
      const updatedDraft = store.saveProgramConfiguration(
        {
          id: revision.program!.id,
          name: '2028 Wellness Incentive (Draft Revision)',
          description: 'Draft next-edition configuration with updated daily threshold.',
          programType: 'step_incentive',
          status: 'draft',
          startDate: '2028-01-01',
          endDate: '2028-09-30',
          dailyThreshold: 6000,
          requiredQualifyingDays: 210,
          enrollmentMode: 'automatic_all_eligible',
          eligibilitySummary: 'All active County employees',
          rewardSummary: 'Verification subject to County approval.',
        },
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(updatedDraft.ok).toBe(true);
      // Original 2027 program remains intact
      expect(store.activeProgramRule().dailyThreshold).toBe(5000);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Administrative Reporting & CSV Hardening
  // ---------------------------------------------------------------------------
  describe('Administrative reporting projections and hardened CSV generation', () => {
    it('generates UTF-8 BOM stakeholder CSV with dynamic M/D/YYYY headers and missing vs confirmed-zero distinction', () => {
      const report = store.buildEmployeeStepReport({
        reportType: 'employee_daily_steps',
        preset: 'custom',
        startDate: '2027-07-03', // Maria confirmed zero
        endDate: '2027-07-12', // includes Jul 11 missing & Jul 12 pending_validation
        includeDailyColumns: true,
        agencyId: 'all',
        departmentId: 'all',
        programEditionId: 'ED-2027-STEP',
        employeeSearch: 'DEMO-001042',
        qualificationFilter: 'all',
      });

      expect(report.validationErrors.length).toBe(0);
      expect(report.rows.length).toBe(1);
      const row = report.rows[0];
      expect(row.dailyStepsByDate['2027-07-03']).toBe(0);
      expect(row.dailyStatesByDate?.['2027-07-03']).toBe('confirmed_zero');
      expect(row.dailyStepsByDate['2027-07-11']).toBeNull();
      expect(row.dailyStatesByDate?.['2027-07-11']).toBe('missing');
      expect(row.dailyStepsByDate['2027-07-12']).toBeNull();
      expect(row.dailyStatesByDate?.['2027-07-12']).toBe('pending_validation');

      const csv = buildStakeholderEmployeeStepsCsv(report.rows, report.orderedIsoDates, true);
      expect(csv.startsWith('\uFEFF')).toBe(true);
      const lines = csv.slice(1).split('\r\n');
      expect(lines[0]).toBe(
        'EEID,Username,First Name,Last Name,Date Range,"# days 5,000+",7/3/2027,7/4/2027,7/5/2027,7/6/2027,7/7/2027,7/8/2027,7/9/2027,7/10/2027,7/11/2027,7/12/2027',
      );
      // Jul 3 exports as 0; Jul 11 & Jul 12 export as empty string (trailing ,,)
      expect(lines[1]).toContain(',0,');
      expect(lines[1].endsWith(',,')).toBe(true);
    });

    it('preserves full program period through Sep 30 with future dates blank, supports totals-only and dynamic all_available_dates', () => {
      const fullPeriod = store.buildEmployeeStepReport({
        reportType: 'employee_daily_steps',
        preset: 'full_program_period',
        startDate: '2027-01-01',
        endDate: '2027-09-30',
        includeDailyColumns: true,
        agencyId: 'all',
        departmentId: 'all',
        programEditionId: 'ED-2027-STEP',
        employeeSearch: 'DEMO-001042',
        qualificationFilter: 'all',
      });
      expect(fullPeriod.orderedIsoDates.length).toBe(273);
      expect(fullPeriod.orderedIsoDates[fullPeriod.orderedIsoDates.length - 1]).toBe('2027-09-30');
      expect(fullPeriod.rows[0].dailyStatesByDate?.['2027-09-30']).toBe('future');
      expect(fullPeriod.rows[0].dailyStepsByDate['2027-09-30']).toBeNull();

      const totalsOnly = store.buildEmployeeStepReport({
        reportType: 'employee_daily_steps',
        preset: 'totals_only',
        startDate: '2027-01-01',
        endDate: '2027-07-15',
        includeDailyColumns: false,
        agencyId: 'all',
        departmentId: 'all',
        programEditionId: 'ED-2027-STEP',
        employeeSearch: 'DEMO-001042',
        qualificationFilter: 'all',
      });
      const totalsResult = buildReportCsvByType({
        reportType: 'employee_daily_steps',
        rows: totalsOnly.rows,
        orderedIsoDates: totalsOnly.orderedIsoDates,
        includeDailyColumns: false,
      });
      expect(totalsResult.csv.slice(1).split('\r\n')[0]).toBe(
        'EEID,Username,First Name,Last Name,Date Range,"# days 5,000+",Total Eligible Steps',
      );

      const bounds = store.availableActivityDateBounds();
      expect(bounds.earliestDate).toBe('2027-01-01');
      expect(bounds.latestDate).toBe('2027-07-15');
    });

    it('produces distinct CSV schemas for all five administrative report types', () => {
      const result = store.buildEmployeeStepReport({
        reportType: 'employee_daily_steps',
        preset: 'last_30_days',
        startDate: '2027-06-16',
        endDate: '2027-07-15',
        includeDailyColumns: false,
        agencyId: 'all',
        departmentId: 'all',
        programEditionId: 'ED-2027-STEP',
        employeeSearch: '',
        qualificationFilter: 'all',
      });
      const agencySummaries = store.adminDashboardMetrics().agencySummaries;

      const headers = new Set<string>();
      const types = [
        'employee_daily_steps',
        'incentive_qualification',
        'agency_participation',
        'missing_activity',
        'sync_status',
      ] as const;

      for (const reportType of types) {
        const built = buildReportCsvByType({
          reportType,
          rows: result.rows,
          orderedIsoDates: result.orderedIsoDates,
          includeDailyColumns: false,
          agencySummaries,
        });
        expect(built.csv.startsWith('\uFEFF')).toBe(true);
        const headerLine = built.csv.slice(1).split('\r\n')[0];
        headers.add(headerLine);
      }
      expect(headers.size).toBe(5);
    });

    it('sanitizes spreadsheet formula injection and RFC 4180 special characters in CSV cells', () => {
      expect(sanitizeAndEscapeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
      expect(sanitizeAndEscapeCsvCell('+1234')).toBe("'+1234");
      expect(sanitizeAndEscapeCsvCell('-1+1')).toBe("'-1+1");
      expect(sanitizeAndEscapeCsvCell('@HYPERLINK("http://x")')).toBe('"\'@HYPERLINK(""http://x"")"');
      expect(sanitizeAndEscapeCsvCell('   =CMD|calc')).toBe("'   =CMD|calc");
      expect(sanitizeAndEscapeCsvCell('\t=1+1')).toBe("'\t=1+1");
      expect(sanitizeAndEscapeCsvCell('Rivera, "Maria"\nPublic Health')).toBe(
        '"Rivera, ""Maria""\nPublic Health"',
      );
      expect(sanitizeAndEscapeCsvCell(null)).toBe('');
      expect(sanitizeAndEscapeCsvCell(undefined)).toBe('');
      expect(sanitizeAndEscapeCsvCell(0)).toBe('0');
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Auth, Onboarding Guard, RBAC & Announcement Visibility
  // ---------------------------------------------------------------------------
  describe('Authentication, onboarding guard, RBAC, and communications visibility', () => {
    it('redirects un-onboarded first-time employees to /app/onboarding while allowing Help and Onboarding without loops', async () => {
      // Maria Rivera is pre-onboarded
      await auth.signInWithPersona('persona-employee');
      expect(auth.requiresOnboarding()).toBe(false);
      const mariaCheck = TestBed.runInInjectionContext(() =>
        onboardingGuard(
          {} as ActivatedRouteSnapshot,
          {url: '/app/dashboard'} as RouterStateSnapshot,
        ),
      );
      expect(mariaCheck).toBe(true);

      // First-time employee (USR-004) requires onboarding
      await auth.signInWithPersona('persona-new-employee');
      expect(auth.requiresOnboarding()).toBe(true);

      const blockedDashboard = TestBed.runInInjectionContext(() =>
        onboardingGuard(
          {} as ActivatedRouteSnapshot,
          {url: '/app/dashboard'} as RouterStateSnapshot,
        ),
      );
      expect(blockedDashboard instanceof UrlTree).toBe(true);
      expect(router.serializeUrl(blockedDashboard as UrlTree)).toBe('/app/onboarding');

      const allowedHelp = TestBed.runInInjectionContext(() =>
        onboardingGuard(
          {} as ActivatedRouteSnapshot,
          {url: '/app/help'} as RouterStateSnapshot,
        ),
      );
      expect(allowedHelp).toBe(true);

      const allowedOnboarding = TestBed.runInInjectionContext(() =>
        onboardingGuard(
          {} as ActivatedRouteSnapshot,
          {url: '/app/onboarding'} as RouterStateSnapshot,
        ),
      );
      expect(allowedOnboarding).toBe(true);

      // Completing onboarding unlocks /app/dashboard
      store.updateOnboardingProgress('USR-004', {
        currentStep: 8,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        completedAt: '2027-07-15T15:00:00-07:00',
      });
      expect(auth.requiresOnboarding()).toBe(false);
      const unlockedDashboard = TestBed.runInInjectionContext(() =>
        onboardingGuard(
          {} as ActivatedRouteSnapshot,
          {url: '/app/dashboard'} as RouterStateSnapshot,
        ),
      );
      expect(unlockedDashboard).toBe(true);
    });

    it('enforces persona RBAC guard boundaries between Employee, Wellness Admin, and System Admin', async () => {
      await auth.signInWithPersona('persona-employee');
      expect(auth.canAccessAdminPortal()).toBe(false);
      const empAdminGuard = TestBed.runInInjectionContext(() =>
        adminGuard({} as ActivatedRouteSnapshot, {url: '/admin/dashboard'} as RouterStateSnapshot),
      );
      expect(router.serializeUrl(empAdminGuard as UrlTree)).toBe('/access-denied');

      await auth.signInWithPersona('persona-wellness-admin');
      expect(auth.canAccessAdminPortal()).toBe(true);
      expect(auth.hasPermission('admin.reports.export')).toBe(true);
      const welSysGuard = TestBed.runInInjectionContext(() =>
        permissionGuard('admin.system.roles')(
          {} as ActivatedRouteSnapshot,
          {url: '/admin/system/roles'} as RouterStateSnapshot,
        ),
      );
      expect(router.serializeUrl(welSysGuard as UrlTree)).toBe('/access-denied');

      await auth.signInWithPersona('persona-system-admin');
      expect(auth.hasPermission('admin.system.roles')).toBe(true);
      expect(auth.hasPermission('admin.system.settings')).toBe(true);
    });

    it('filters announcements by publishAt, expiresAt, and audience scope, and scopes employee notifications accurately', async () => {
      await auth.signInWithPersona('persona-employee'); // Maria Rivera = ORG-HCA
      const initialUnread = auth.unreadNotificationCount();

      // 1. Future-scheduled announcement: must NOT be visible or notify Maria yet
      const futureAnn = store.saveAnnouncement(
        {
          title: 'Future Scheduled Notice',
          summary: 'Scheduled for next month.',
          body: 'Not yet published.',
          authorName: 'David Chen',
          authorId: 'USR-002',
          editionId: null,
          editionName: null,
          audienceType: 'all_employees',
          audienceAgencyId: null,
          audienceLabel: 'All County Employees',
          status: 'published',
          publishAt: '2027-08-01T09:00:00-07:00',
          expiresAt: null,
        },
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(commRepo.isAnnouncementVisible(futureAnn.id, 'EMP-001')).toBeNull();
      expect(auth.unreadNotificationCount()).toBe(initialUnread);

      // 2. Expired announcement: must NOT be visible
      const expiredAnn = store.saveAnnouncement(
        {
          title: 'Expired Wellness Notice',
          summary: 'Already expired.',
          body: 'Expired notice body.',
          authorName: 'David Chen',
          authorId: 'USR-002',
          editionId: null,
          editionName: null,
          audienceType: 'all_employees',
          audienceAgencyId: null,
          audienceLabel: 'All County Employees',
          status: 'published',
          publishAt: '2027-06-01T09:00:00-07:00',
          expiresAt: '2027-07-01T00:00:00-07:00',
        },
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(commRepo.isAnnouncementVisible(expiredAnn.id, 'EMP-001')).toBeNull();

      // 3. Agency-restricted announcement for ITS (not HCA): hidden from Maria (EMP-001), visible to Sarah (EMP-003)
      const itsAnn = store.saveAnnouncement(
        {
          title: 'ITS Department Walk Reminder',
          summary: 'For IT Services only.',
          body: 'ITS lunch walk starts at 12:15 PM.',
          authorName: 'David Chen',
          authorId: 'USR-002',
          editionId: null,
          editionName: null,
          audienceType: 'specific_agency',
          audienceAgencyId: 'ORG-ITS',
          audienceLabel: 'Information Technology Services',
          status: 'published',
          publishAt: '2027-07-15T12:00:00-07:00',
          expiresAt: null,
        },
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(commRepo.isAnnouncementVisible(itsAnn.id, 'EMP-001')).toBeNull();
      expect(commRepo.isAnnouncementVisible(itsAnn.id, 'EMP-003')).not.toBeNull();
      expect(auth.unreadNotificationCount()).toBe(initialUnread);

      // 4. All-employees active announcement: visible to Maria and increments unread notifications
      const activeAnn = store.saveAnnouncement(
        {
          title: 'County-Wide Summer Sync Reminder',
          summary: 'Open your County mobile app this week.',
          body: 'Detailed sync instructions for all employees.',
          authorName: 'David Chen',
          authorId: 'USR-002',
          editionId: 'ED-2027-STEP',
          editionName: '2027 Ventura County Wellness Incentive',
          audienceType: 'all_employees',
          audienceAgencyId: null,
          audienceLabel: 'All County Employees',
          status: 'published',
          publishAt: '2027-07-15T14:00:00-07:00',
          expiresAt: null,
        },
        'David Chen',
        'Wellness Program Administrator',
      );
      expect(commRepo.isAnnouncementVisible(activeAnn.id, 'EMP-001')).not.toBeNull();
      expect(auth.unreadNotificationCount()).toBe(initialUnread + 1);

      store.markAllNotificationsAsRead('USR-001');
      expect(auth.unreadNotificationCount()).toBe(0);
    });
  });
});
