import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {AuthService} from './core/auth/auth.service';
import {WellnessDemoStore} from './data-access/mocks/wellness-store';
import {
  buildStakeholderEmployeeStepsCsv,
  sanitizeAndEscapeCsvCell,
} from './shared/utilities/csv.utils';

describe('Ventura County Health & Wellness Platform', () => {
  let store: WellnessDemoStore;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    store = TestBed.inject(WellnessDemoStore);
    auth = TestBed.inject(AuthService);
    store.resetDemoData();
    auth.signOut();
  });

  it('seeds exactly 120 synthetic employees with Maria Rivera primary fixture invariants', () => {
    expect(store.employees().length).toBe(120);
    expect(new Set(store.employees().map((e) => e.employeeNumber)).size).toBe(120);
    expect(store.simulatedDate()).toBe('2027-07-15');

    const maria = store.employees().find((e) => e.id === 'EMP-001');
    expect(maria?.employeeNumber).toBe('DEMO-001042');

    const today = store.getDailyActivityByDate('EMP-001', '2027-07-15');
    expect(today?.eligibleCount).toBe(6420);
    expect(today?.validationStatus).toBe('validated');

    const progress = store.computeIncentiveProgress('EMP-001', 'ED-2027-STEP');
    expect(progress.qualifyingDays).toBe(156);
    expect(progress.requiredDays).toBe(220);
    expect(progress.remainingDays).toBe(64);
    expect(progress.progressPercent).toBe(70.91);

    // Distinct states: missing, confirmed zero, pending validation, manual excluded
    expect(store.getDailyActivityByDate('EMP-001', '2027-07-11')?.coverageStatus).toBe('missing');
    expect(store.getDailyActivityByDate('EMP-001', '2027-07-03')?.coverageStatus).toBe('confirmed_zero');
    expect(store.getDailyActivityByDate('EMP-001', '2027-07-12')?.validationStatus).toBe('pending_validation');
    expect(store.getDailyActivityByDate('EMP-001', '2027-06-05')?.excludedManualCount).toBeGreaterThan(0);
  });

  it('generates stakeholder UTF-8 BOM CSV with dynamic M/D/YYYY headers and formula sanitization', () => {
    const report = store.buildEmployeeStepReport({
      reportType: 'employee_daily_steps',
      preset: 'sample_17_days',
      startDate: '2027-01-02',
      endDate: '2027-01-04',
      includeDailyColumns: true,
      agencyId: 'all',
      departmentId: 'all',
      programEditionId: 'ED-2027-STEP',
      employeeSearch: 'DEMO-001042',
      qualificationFilter: 'all',
    });

    expect(report.rows.length).toBe(1);
    const csv = buildStakeholderEmployeeStepsCsv(report.rows, report.orderedIsoDates, true);
    expect(csv.startsWith('\uFEFF')).toBe(true);

    const header = csv.slice(1).split('\r\n')[0];
    expect(header).toBe(
      'EEID,Username,First Name,Last Name,Date Range,"# days 5,000+",1/2/2027,1/3/2027,1/4/2027',
    );

    // Formula-injection neutralization check
    expect(sanitizeAndEscapeCsvCell('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(sanitizeAndEscapeCsvCell('+1234')).toBe("'+1234");
  });

  it('propagates published admin announcements to employee notifications and updates read counts', async () => {
    await auth.signInWithPersona('persona-employee');
    const initialUnread = auth.unreadNotificationCount();

    store.saveAnnouncement(
      {
        title: 'Test Cross-Portal Wellness Notice',
        summary: 'Sync your mobile companion app before month end.',
        body: 'Detailed instructions for all County employees.',
        authorName: 'David Chen',
        authorId: 'USR-002',
        editionId: 'ED-2027-STEP',
        editionName: '2027 Ventura County Wellness Incentive',
        audienceType: 'all_employees',
        audienceAgencyId: null,
        audienceLabel: 'All County Employees',
        status: 'published',
        publishAt: '2027-07-15T14:30:00-07:00',
        expiresAt: null,
      },
      'David Chen',
      'Wellness Program Administrator',
    );

    expect(store.announcements()[0].title).toBe('Test Cross-Portal Wellness Notice');
    expect(auth.unreadNotificationCount()).toBe(initialUnread + 1);

    store.markAllNotificationsAsRead('USR-001');
    expect(auth.unreadNotificationCount()).toBe(0);
  });

  it('enforces persona RBAC boundaries between Employee, Wellness Admin, and System Admin', async () => {
    await auth.signInWithPersona('persona-employee');
    expect(auth.canAccessAdminPortal()).toBe(false);
    expect(auth.hasPermission('admin.reports.export')).toBe(false);

    await auth.signInWithPersona('persona-wellness-admin');
    expect(auth.canAccessAdminPortal()).toBe(true);
    expect(auth.hasPermission('admin.reports.export')).toBe(true);
    expect(auth.hasPermission('admin.system.roles')).toBe(false);

    await auth.signInWithPersona('persona-system-admin');
    expect(auth.canAccessAdminPortal()).toBe(true);
    expect(auth.hasPermission('admin.system.roles')).toBe(true);
    expect(auth.hasPermission('admin.system.settings')).toBe(true);
  });
});
