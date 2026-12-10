import {environment} from '../../../environments/environment';
import {
  ActivityReviewCase,
  DailyActivityRevision,
  DailyActivitySummary,
  PersonalGoal,
} from '../../domain/activity/activity.models';
import {
  Announcement,
  NotificationItem,
  NotificationPolicy,
  NotificationPreference,
  ResourceLink,
  SupportRequest,
} from '../../domain/communications/communications.models';
import {
  ActivitySource,
  HealthCapabilitySnapshot,
  HealthConnection,
  HealthPlatformProvider,
  HealthSyncStatus,
  SyncCoverage,
  SyncIssue,
  SyncRun,
} from '../../domain/health/health.models';
import {
  DemoPersona,
  Employee,
  EmployeeOrganizationMembership,
  OnboardingProgress,
  OrganizationUnit,
  Permission,
  Role,
  UserAccount,
  UserPreferences,
  UserProfile,
  UserRoleAssignment,
} from '../../domain/identity/identity.models';
import {
  IncentiveDefinition,
  IncentiveQualification,
  ProgramEdition,
  ProgramParticipation,
  WellnessProgram,
} from '../../domain/programs/programs.models';
import {
  AuditEvent,
  FeatureFlag,
  ReportExportJob,
} from '../../domain/reporting/reporting.models';
import {enumerateDatesInclusive} from '../../shared/utilities/date.utils';

export interface SyntheticDatasetSnapshot {
  simulatedDate: string;
  agencies: OrganizationUnit[];
  departments: OrganizationUnit[];
  employees: Employee[];
  accounts: UserAccount[];
  profiles: UserProfile[];
  memberships: EmployeeOrganizationMembership[];
  roles: Role[];
  permissions: Permission[];
  roleAssignments: UserRoleAssignment[];
  preferencesByUser: Record<string, UserPreferences>;
  onboardingByUser: Record<string, OnboardingProgress>;
  personas: DemoPersona[];
  healthConnections: HealthConnection[];
  capabilitySnapshots: HealthCapabilitySnapshot[];
  activitySources: ActivitySource[];
  syncRuns: SyncRun[];
  syncCoverages: SyncCoverage[];
  syncIssues: SyncIssue[];
  dailyActivitiesByEmployee: Record<string, DailyActivitySummary[]>;
  activityRevisions: DailyActivityRevision[];
  activityReviewCases: ActivityReviewCase[];
  personalGoals: PersonalGoal[];
  programs: WellnessProgram[];
  editions: ProgramEdition[];
  incentives: IncentiveDefinition[];
  participations: ProgramParticipation[];
  qualifications: IncentiveQualification[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  notificationPolicies: NotificationPolicy[];
  notificationPreferencesByUser: Record<string, NotificationPreference[]>;
  supportRequests: SupportRequest[];
  resourceLinks: ResourceLink[];
  exportHistory: ReportExportJob[];
  auditEvents: AuditEvent[];
  featureFlags: FeatureFlag[];
}

/** Simple deterministic Mulberry32 PRNG */
function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AGENCIES_SEED: {
  id: string;
  code: string;
  name: string;
  departments: {id: string; code: string; name: string}[];
}[] = [
  {
    id: 'ORG-HCA',
    code: 'HCA',
    name: 'Health Care Agency',
    departments: [
      {id: 'DEPT-HCA-PH', code: 'HCA-PH', name: 'Public Health'},
      {id: 'DEPT-HCA-BH', code: 'HCA-BH', name: 'Behavioral Health'},
    ],
  },
  {
    id: 'ORG-CEO',
    code: 'CEO',
    name: 'County Executive Office',
    departments: [
      {id: 'DEPT-CEO-WEL', code: 'CEO-WEL', name: 'Employee Wellness & Benefits'},
      {id: 'DEPT-CEO-HR', code: 'CEO-HR', name: 'Human Resources'},
    ],
  },
  {
    id: 'ORG-ITS',
    code: 'ITS',
    name: 'Information Technology Services',
    departments: [
      {id: 'DEPT-ITS-APP', code: 'ITS-APP', name: 'Enterprise Applications'},
      {id: 'DEPT-ITS-INF', code: 'ITS-INF', name: 'Infrastructure & Security'},
    ],
  },
  {
    id: 'ORG-GSA',
    code: 'GSA',
    name: 'General Services Agency',
    departments: [
      {id: 'DEPT-GSA-FAC', code: 'GSA-FAC', name: 'Facilities & Materials'},
      {id: 'DEPT-GSA-PRK', code: 'GSA-PRK', name: 'County Parks'},
    ],
  },
  {
    id: 'ORG-PWA',
    code: 'PWA',
    name: 'Public Works Agency',
    departments: [
      {id: 'DEPT-PWA-TRN', code: 'PWA-TRN', name: 'Roads & Transportation'},
      {id: 'DEPT-PWA-WAT', code: 'PWA-WAT', name: 'Water & Sanitation'},
    ],
  },
  {
    id: 'ORG-HSA',
    code: 'HSA',
    name: 'Human Services Agency',
    departments: [
      {id: 'DEPT-HSA-COM', code: 'HSA-COM', name: 'Community Services'},
      {id: 'DEPT-HSA-CFS', code: 'HSA-CFS', name: 'Children & Family Services'},
    ],
  },
  {
    id: 'ORG-RMA',
    code: 'RMA',
    name: 'Resource Management Agency',
    departments: [
      {id: 'DEPT-RMA-PLN', code: 'RMA-PLN', name: 'Planning & Environmental Health'},
      {id: 'DEPT-RMA-BLD', code: 'RMA-BLD', name: 'Building & Safety'},
    ],
  },
  {
    id: 'ORG-LIB',
    code: 'LIB',
    name: 'Ventura County Library',
    departments: [
      {id: 'DEPT-LIB-OPS', code: 'LIB-OPS', name: 'Branch Operations'},
      {id: 'DEPT-LIB-OUT', code: 'LIB-OUT', name: 'Community Outreach'},
    ],
  },
];

const FIRST_NAMES = [
  'Elena', 'Carlos', 'Jordan', 'Priya', 'Marcus', 'Hannah', 'Luis', 'Naomi',
  'Trevor', 'Sofia', 'Devon', 'Alicia', 'Gabriel', 'Rachel', 'Keiko', 'Victor',
  'Maya', 'Daniel', 'Tessa', 'Omar', 'Natalie', 'Caleb', 'Monica', 'Aaron',
  'Valeria', 'Ethan', 'Denise', 'Hector', 'Lauren', 'Samuel', 'Claire', 'Mateo',
  'Brenda', 'Kevin', 'Rosa', 'Nathan', 'Grace', 'Jorge', 'Audrey', 'Isaac',
];

const LAST_NAMES = [
  'Navarro', 'Kim', 'Bennett', 'Delgado', 'Okafor', 'Vargas', 'Sullivan', 'Tran',
  'Mendoza', 'Brooks', 'Castillo', 'Foster', 'Gutierrez', 'Park', 'Ramirez', 'Price',
  'Flores', 'Howard', 'Salazar', 'Jenkins', 'Reyes', 'Sanders', 'Chavez', 'Ross',
  'Ortiz', 'Powell', 'Morales', 'Barnes', 'Ruiz', 'Henderson', 'Alvarez', 'Coleman',
  'Jimenez', 'Perry', 'Herrera', 'Long', 'Medina', 'Patterson', 'Aguilar', 'Hughes',
];

export function createSyntheticDataset(): SyntheticDatasetSnapshot {
  const rand = createSeededRandom(20270715);
  const simDate = environment.simulatedDateIso; // 2027-07-15
  const programDates2027 = enumerateDatesInclusive('2027-01-01', simDate); // 196 inclusive days

  const agencies: OrganizationUnit[] = [];
  const departments: OrganizationUnit[] = [];
  for (const ag of AGENCIES_SEED) {
    agencies.push({
      id: ag.id,
      code: ag.code,
      name: ag.name,
      type: 'agency',
      parentId: null,
      status: 'active',
    });
    for (const dept of ag.departments) {
      departments.push({
        id: dept.id,
        code: dept.code,
        name: dept.name,
        type: 'department',
        parentId: ag.id,
        status: 'active',
      });
    }
  }

  const permissions: Permission[] = [
    {id: 'PERM-01', code: 'employee.portal.access', resource: 'employee_portal', action: 'access', description: 'Access personal Employee Wellness Portal'},
    {id: 'PERM-02', code: 'admin.portal.access', resource: 'admin_portal', action: 'access', description: 'Access Wellness Administration Portal'},
    {id: 'PERM-03', code: 'admin.employees.read', resource: 'employees', action: 'read', description: 'Search and inspect employee participation directory'},
    {id: 'PERM-04', code: 'admin.employees.manage', resource: 'employees', action: 'manage', description: 'Manage employee enrollment and support cases'},
    {id: 'PERM-05', code: 'admin.programs.manage', resource: 'programs', action: 'manage', description: 'Create, configure, and publish wellness programs'},
    {id: 'PERM-06', code: 'admin.incentives.verify', resource: 'incentives', action: 'verify', description: 'Review and verify incentive qualifications'},
    {id: 'PERM-07', code: 'admin.activity.read', resource: 'activity_records', action: 'read', description: 'View authorized daily activity summaries'},
    {id: 'PERM-08', code: 'admin.reports.export', resource: 'reports', action: 'export', description: 'Generate and download employee CSV exports'},
    {id: 'PERM-09', code: 'admin.announcements.publish', resource: 'announcements', action: 'publish', description: 'Create and publish County wellness announcements'},
    {id: 'PERM-10', code: 'admin.notifications.configure', resource: 'notifications', action: 'configure', description: 'Configure automated employee notification policies'},
    {id: 'PERM-11', code: 'admin.health.monitor', resource: 'health_integrations', action: 'monitor', description: 'Monitor aggregate sync health and diagnostics'},
    {id: 'PERM-12', code: 'admin.support.manage', resource: 'support', action: 'manage', description: 'Assist employees with synchronization and account cases'},
    {id: 'PERM-13', code: 'admin.system.roles', resource: 'system_roles', action: 'manage', description: 'View and govern application roles and permissions'},
    {id: 'PERM-14', code: 'admin.system.audit', resource: 'audit_logs', action: 'read', description: 'Inspect administrative audit event history'},
    {id: 'PERM-15', code: 'admin.system.settings', resource: 'system_settings', action: 'manage', description: 'Manage feature availability and environment configuration'},
  ];

  const roles: Role[] = [
    {
      id: 'ROLE-EMP',
      code: 'employee',
      name: 'County Employee',
      description: 'Standard Ventura County employee accessing personal wellness activity, programs, and rewards.',
      permissions: ['employee.portal.access'],
      status: 'active',
    },
    {
      id: 'ROLE-WEL-ADMIN',
      code: 'wellness_admin',
      name: 'Wellness Program Administrator',
      description: 'Ventura County Wellness Team staff managing programs, incentives, reports, announcements, and support.',
      permissions: [
        'employee.portal.access',
        'admin.portal.access',
        'admin.employees.read',
        'admin.employees.manage',
        'admin.programs.manage',
        'admin.incentives.verify',
        'admin.activity.read',
        'admin.reports.export',
        'admin.announcements.publish',
        'admin.notifications.configure',
        'admin.health.monitor',
        'admin.support.manage',
      ],
      status: 'active',
    },
    {
      id: 'ROLE-SUP-ADMIN',
      code: 'support_admin',
      name: 'Wellness Support Administrator',
      description: 'Authorized support staff assisting employees with health connection troubleshooting and sync recovery.',
      permissions: [
        'employee.portal.access',
        'admin.portal.access',
        'admin.employees.read',
        'admin.health.monitor',
        'admin.support.manage',
      ],
      status: 'active',
    },
    {
      id: 'ROLE-SYS-ADMIN',
      code: 'system_admin',
      name: 'System Administrator',
      description: 'Ventura County IT Services administrator responsible for governance, roles, audit logs, and system settings.',
      permissions: permissions.map((p) => p.code),
      status: 'active',
    },
  ];

  const employees: Employee[] = [];
  const accounts: UserAccount[] = [];
  const profiles: UserProfile[] = [];
  const memberships: EmployeeOrganizationMembership[] = [];
  const roleAssignments: UserRoleAssignment[] = [];
  const preferencesByUser: Record<string, UserPreferences> = {};
  const onboardingByUser: Record<string, OnboardingProgress> = {};
  const healthConnections: HealthConnection[] = [];
  const capabilitySnapshots: HealthCapabilitySnapshot[] = [];
  const activitySources: ActivitySource[] = [];
  const syncRuns: SyncRun[] = [];
  const syncCoverages: SyncCoverage[] = [];
  const syncIssues: SyncIssue[] = [];
  const dailyActivitiesByEmployee: Record<string, DailyActivitySummary[]> = {};
  const participations: ProgramParticipation[] = [];
  const qualifications: IncentiveQualification[] = [];
  const notificationPreferencesByUser: Record<string, NotificationPreference[]> = {};

  const defaultNotifPrefs = (): NotificationPreference[] => [
    {category: 'daily_goal', label: 'Daily 5,000-step goal reminders', inApp: true, email: false, mobilePush: true, mandatory: false},
    {category: 'missing_activity', label: 'Missing activity day alerts', inApp: true, email: true, mobilePush: true, mandatory: false},
    {category: 'sync_alert', label: 'Health synchronization alerts', inApp: true, email: true, mobilePush: true, mandatory: false},
    {category: 'program_reminder', label: 'Wellness program reminders & deadlines', inApp: true, email: true, mobilePush: true, mandatory: true},
    {category: 'incentive_progress', label: 'Incentive milestone updates', inApp: true, email: true, mobilePush: true, mandatory: false},
    {category: 'announcement', label: 'Official Wellness Team announcements', inApp: true, email: true, mobilePush: false, mandatory: true},
  ];

  // Primary 3 Persona Employees + 117 generated employees = 120 total
  const seedNamedEmployees: {
    id: string;
    eeid: string;
    username: string;
    firstName: string;
    lastName: string;
    agencyIndex: number;
    deptIndex: number;
    roles: ('employee' | 'wellness_admin' | 'system_admin')[];
    provider: HealthPlatformProvider;
    syncStatus: HealthSyncStatus;
    targetQualifying2027: number;
    todaySteps: number | null;
    completed2026: number;
  }[] = [
    {
      id: 'EMP-001',
      eeid: 'DEMO-001042',
      username: 'm.rivera',
      firstName: 'Maria',
      lastName: 'Rivera',
      agencyIndex: 0, // Health Care Agency
      deptIndex: 0, // Public Health
      roles: ['employee'],
      provider: 'apple_healthkit',
      syncStatus: 'recently_synced',
      targetQualifying2027: 156, // EXACT prompt fixture requirement!
      todaySteps: 6420, // EXACT prompt fixture requirement!
      completed2026: 228,
    },
    {
      id: 'EMP-002',
      eeid: 'DEMO-001002',
      username: 'd.chen',
      firstName: 'David',
      lastName: 'Chen',
      agencyIndex: 1, // County Executive Office
      deptIndex: 0, // Employee Wellness & Benefits
      roles: ['employee', 'wellness_admin'],
      provider: 'android_health_connect',
      syncStatus: 'recently_synced',
      targetQualifying2027: 168,
      todaySteps: 7840,
      completed2026: 235,
    },
    {
      id: 'EMP-003',
      eeid: 'DEMO-001003',
      username: 's.patel',
      firstName: 'Sarah',
      lastName: 'Patel',
      agencyIndex: 2, // Information Technology Services
      deptIndex: 0, // Enterprise Applications
      roles: ['employee', 'wellness_admin', 'system_admin'],
      provider: 'apple_healthkit',
      syncStatus: 'recently_synced',
      targetQualifying2027: 142,
      todaySteps: 5310,
      completed2026: 221,
    },
  ];

  const totalEmployeeCount = 120;

  for (let i = 0; i < totalEmployeeCount; i++) {
    const named = seedNamedEmployees[i];
    const empId = named ? named.id : `EMP-${String(i + 1).padStart(3, '0')}`;
    const userId = `USR-${String(i + 1).padStart(3, '0')}`;
    const eeid = named ? named.eeid : `DEMO-${String(1050 + i).padStart(6, '0')}`;

    const firstName = named ? named.firstName : FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = named ? named.lastName : LAST_NAMES[(Math.floor(i / 3) + i * 7) % LAST_NAMES.length];
    const username = named
      ? named.username
      : `${firstName[0].toLowerCase()}.${lastName.toLowerCase()}${i >= 40 ? i % 9 : ''}`;

    const agencyObj = named ? AGENCIES_SEED[named.agencyIndex] : AGENCIES_SEED[i % AGENCIES_SEED.length];
    const deptObj = named
      ? agencyObj.departments[named.deptIndex]
      : agencyObj.departments[i % agencyObj.departments.length];

    // Representative account statuses: last 5 employees inactive/separated
    const isInactive = !named && i >= totalEmployeeCount - 5;
    const employmentStatus = isInactive ? (i % 2 === 0 ? 'inactive' : 'separated') : 'active';
    const accountStatus = isInactive ? 'inactive' : 'active';

    employees.push({
      id: empId,
      employeeNumber: eeid,
      username,
      firstName,
      lastName,
      email: `${username}@example.venturacounty.demo`,
      employmentStatus,
      directorySource: 'Ventura County Synthetic Roster (DEMO)',
      lastVerifiedAt: '2027-07-01T08:00:00-07:00',
      hireDate: `202${(i % 5) + 1}-${String((i % 12) + 1).padStart(2, '0')}-15`,
    });

    accounts.push({
      id: userId,
      employeeId: empId,
      authIssuer: 'mock-vc-auth-demo',
      authSubject: `sub-${eeid.toLowerCase()}`,
      status: accountStatus,
      lastSignInAt: isInactive ? '2027-03-10T09:15:00-07:00' : '2027-07-15T08:12:00-07:00',
      createdAt: '2025-11-10T10:00:00-08:00',
    });

    profiles.push({
      id: `PROF-${String(i + 1).padStart(3, '0')}`,
      userId,
      displayName: `${firstName} ${lastName}`,
      bio: i === 0 ? 'Public Health Analyst enjoying lunchtime walks along the Ventura coast.' : null,
      preferredPronouns: null,
      updatedAt: '2027-06-20T11:30:00-07:00',
    });

    memberships.push({
      id: `MEM-${String(i + 1).padStart(3, '0')}`,
      employeeId: empId,
      organizationUnitId: agencyObj.id,
      departmentUnitId: deptObj.id,
      effectiveFrom: '2024-01-01',
      effectiveTo: null,
      isPrimary: true,
    });

    const empRoles = named ? named.roles : (['employee'] as const);
    for (const rCode of empRoles) {
      roleAssignments.push({
        id: `RA-${empId}-${rCode}`,
        userId,
        roleCode: rCode,
        scopeOrganizationId: null,
        effectiveFrom: '2026-01-01',
        effectiveTo: null,
      });
    }

    preferencesByUser[userId] = {
      userId,
      compactDensity: false,
      emailDigestEnabled: true,
      showPersonalGoalOnDashboard: true,
      privacySummaryAcknowledged: true,
      privacyNoticeVersion: 'PROTOTYPE-DRAFT-2027.1',
    };

    onboardingByUser[userId] =
      userId === 'USR-004'
        ? {
            userId,
            flowVersion: '2027.1',
            currentStep: 1,
            completedSteps: [],
            completedAt: null,
            selectedMobilePlatform: 'undecided',
          }
        : {
            userId,
            flowVersion: '2027.1',
            currentStep: 8,
            completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
            completedAt: '2027-01-02T09:00:00-08:00',
            selectedMobilePlatform: i % 2 === 0 ? 'ios' : 'android',
          };

    notificationPreferencesByUser[userId] = defaultNotifPrefs();

    // Determine health platform & sync status distribution
    let provider: HealthPlatformProvider;
    let syncStatus: HealthSyncStatus;
    if (named) {
      provider = named.provider;
      syncStatus = named.syncStatus;
    } else if (isInactive) {
      provider = 'none';
      syncStatus = 'status_unavailable';
    } else if (i % 12 === 11) {
      provider = 'none';
      syncStatus = 'setup_required';
    } else if (i % 10 === 8) {
      provider = i % 2 === 0 ? 'apple_healthkit' : 'android_health_connect';
      syncStatus = 'sync_delayed';
    } else if (i % 15 === 13) {
      provider = 'android_health_connect';
      syncStatus = 'historical_access_limited';
    } else if (i % 19 === 17) {
      provider = 'apple_healthkit';
      syncStatus = 'sync_failed';
    } else {
      provider = i % 2 === 0 ? 'apple_healthkit' : 'android_health_connect';
      syncStatus = 'recently_synced';
    }

    const connId = `HC-${String(i + 1).padStart(3, '0')}`;
    const lastSyncAt =
      provider === 'none'
        ? null
        : syncStatus === 'recently_synced'
          ? '2027-07-15T14:18:00-07:00'
          : syncStatus === 'sync_delayed'
            ? '2027-07-11T17:40:00-07:00'
            : syncStatus === 'sync_failed'
              ? '2027-07-09T08:25:00-07:00'
              : '2027-07-14T19:05:00-07:00';

    healthConnections.push({
      id: connId,
      employeeId: empId,
      provider,
      mobileAppVersion: provider === 'none' ? null : provider === 'apple_healthkit' ? '1.0.0-demo (iOS)' : '1.0.0-demo (Android)',
      osVersion: provider === 'none' ? null : provider === 'apple_healthkit' ? 'iOS 19.4' : 'Android 16',
      associationStatus: provider === 'none' ? 'setup_required' : 'connected',
      syncStatus,
      linkedAt: provider === 'none' ? null : '2026-12-18T10:20:00-08:00',
      lastDataRetrievedAt: lastSyncAt,
      lastSyncAt,
      revokedAt: null,
    });

    capabilitySnapshots.push({
      id: `CAP-${String(i + 1).padStart(3, '0')}`,
      connectionId: connId,
      observedAt: lastSyncAt ?? '2027-07-15T00:00:00-07:00',
      availability: provider === 'none' ? 'unknown' : 'available',
      stepAccess:
        provider === 'none'
          ? 'not_requested'
          : provider === 'apple_healthkit'
            ? 'indeterminate_healthkit'
            : 'granted',
      historyAccess:
        provider === 'none'
          ? 'none'
          : syncStatus === 'historical_access_limited'
            ? 'limited_30_days'
            : provider === 'apple_healthkit'
              ? 'indeterminate_healthkit'
              : 'full_365_days',
      backgroundAccess:
        provider === 'none' ? 'unknown' : syncStatus === 'sync_delayed' ? 'restricted' : 'enabled',
      evidenceNote:
        provider === 'apple_healthkit'
          ? 'Apple HealthKit does not disclose definite read-authorization grants to apps; status reflects most recent synchronized activity received.'
          : provider === 'android_health_connect'
            ? syncStatus === 'historical_access_limited'
              ? 'Health Connect step access granted, but Read Health Data History (365-day) permission is currently limited.'
              : 'Health Connect step read and 365-day historical read permissions observed on Android mobile app.'
            : 'No mobile health platform has been linked yet. Install the County mobile app to connect Apple Health or Health Connect.',
    });

    if (provider !== 'none') {
      activitySources.push({
        id: `SRC-${empId}-1`,
        connectionId: connId,
        provider,
        originatingAppId: provider === 'apple_healthkit' ? 'com.apple.health' : 'com.google.android.apps.fitness',
        displayName: provider === 'apple_healthkit' ? 'Apple Watch Series 10 / iPhone Motion' : 'Pixel Watch / Android Health Connect',
        sourceType: 'watch',
        eligibilityDisposition: 'accepted',
        lastSeenAt: lastSyncAt ?? '2027-07-15T14:18:00-07:00',
      });
      if (i % 3 === 0) {
        activitySources.push({
          id: `SRC-${empId}-2`,
          connectionId: connId,
          provider,
          originatingAppId: provider === 'apple_healthkit' ? 'com.garmin.connect.mobile' : 'com.fitbit.FitbitMobile',
          displayName: provider === 'apple_healthkit' ? 'Garmin Connect (via Apple Health)' : 'Fitbit Companion (via Health Connect)',
          sourceType: 'wearable_companion',
          eligibilityDisposition: 'accepted',
          lastSeenAt: lastSyncAt ?? '2027-07-14T20:10:00-07:00',
        });
      }
    }

    // Generate deterministic DailyActivitySummary for 2027-01-01 through 2027-07-15 (196 days)
    const dailyRecords: DailyActivitySummary[] = [];

    if (empId === 'EMP-001') {
      // EXACT PRIMARY EMPLOYEE FIXTURE (Maria Rivera):
      // 196 elapsed days; EXACTLY 156 validated qualifying days (>= 5,000 steps) including 2027-07-15 at 6,420 steps.
      const specialDays: Record<
        string,
        {
          recorded: number | null;
          eligible: number | null;
          excludedManual: number;
          coverage: DailyActivitySummary['coverageStatus'];
          validation: DailyActivitySummary['validationStatus'];
          source: string | null;
        }
      > = {
        '2027-07-15': {
          recorded: 6420,
          eligible: 6420,
          excludedManual: 0,
          coverage: 'reported',
          validation: 'validated',
          source: 'Apple Watch Series 10 (Apple HealthKit)',
        },
        '2027-07-14': {
          recorded: 7890,
          eligible: 7890,
          excludedManual: 0,
          coverage: 'reported',
          validation: 'validated',
          source: 'Apple Watch Series 10 (Apple HealthKit)',
        },
        '2027-07-13': {
          recorded: 5640,
          eligible: 5640,
          excludedManual: 0,
          coverage: 'reported',
          validation: 'validated',
          source: 'Apple Watch Series 10 (Apple HealthKit)',
        },
        '2027-07-12': {
          recorded: 5410,
          eligible: null,
          excludedManual: 0,
          coverage: 'reported',
          validation: 'pending_validation',
          source: 'Garmin Connect (pending overlap reconciliation)',
        },
        '2027-07-11': {
          recorded: null,
          eligible: null,
          excludedManual: 0,
          coverage: 'missing',
          validation: 'unresolved',
          source: null,
        },
        '2027-07-10': {
          recorded: 4210,
          eligible: 4210,
          excludedManual: 0,
          coverage: 'reported',
          validation: 'validated',
          source: 'iPhone Motion (Apple HealthKit)',
        },
        '2027-07-09': {
          recorded: 8150,
          eligible: 8150,
          excludedManual: 0,
          coverage: 'reported',
          validation: 'validated',
          source: 'Apple Watch Series 10 (Apple HealthKit)',
        },
        '2027-07-03': {
          recorded: 0,
          eligible: 0,
          excludedManual: 0,
          coverage: 'confirmed_zero',
          validation: 'validated',
          source: 'Apple Watch Series 10 (confirmed stationary)',
        },
        '2027-06-18': {
          recorded: null,
          eligible: null,
          excludedManual: 0,
          coverage: 'missing',
          validation: 'unresolved',
          source: null,
        },
        '2027-06-05': {
          recorded: 6250,
          eligible: 4750,
          excludedManual: 1500,
          coverage: 'reported',
          validation: 'validated',
          source: 'Apple HealthKit (1,500 manually entered steps excluded)',
        },
        '2027-05-22': {
          recorded: 0,
          eligible: 0,
          excludedManual: 0,
          coverage: 'confirmed_zero',
          validation: 'validated',
          source: 'Apple Watch Series 10 (confirmed zero steps)',
        },
      };

      // Special qualifying days already defined above: 2027-07-15, 07-14, 07-13, 07-09 = 4 days.
      // Special non-qualifying days already defined above: 07-12, 07-11, 07-10, 07-03, 06-18, 06-05, 05-22 = 7 days.
      // Remaining dates: 196 - 11 = 185 dates. We need 156 - 4 = 152 qualifying days and 33 below-goal days.
      const remainingDates = programDates2027.filter((d) => !specialDays[d]);
      const nonQualifyingIndices = new Set<number>();
      // Deterministic spread of 33 below-goal days across the 185 remaining days
      for (let k = 0; k < 33; k++) {
        const idx = Math.floor((k * 185) / 33) + 1;
        nonQualifyingIndices.add(Math.min(idx, remainingDates.length - 1));
      }
      // Guarantee exact count of 33
      let fallbackIdx = 0;
      while (nonQualifyingIndices.size < 33) {
        nonQualifyingIndices.add(fallbackIdx++);
      }

      const remainingNonQualDates = new Set<string>();
      for (const idx of nonQualifyingIndices) {
        remainingNonQualDates.add(remainingDates[idx]);
      }

      for (const iso of programDates2027) {
        const spec = specialDays[iso];
        if (spec) {
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: spec.recorded,
            eligibleCount: spec.eligible,
            excludedManualCount: spec.excludedManual,
            coverageStatus: spec.coverage,
            validationStatus: spec.validation,
            sourceSummary: spec.source,
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt: spec.coverage === 'missing' ? null : '2027-07-15T14:18:00-07:00',
          });
        } else if (remainingNonQualDates.has(iso)) {
          const steps = 1850 + Math.floor(rand() * 2950); // 1,850 – 4,799
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: steps,
            eligibleCount: steps,
            excludedManualCount: 0,
            coverageStatus: 'reported',
            validationStatus: 'validated',
            sourceSummary: 'Apple Watch Series 10 (Apple HealthKit)',
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt: '2027-07-15T14:18:00-07:00',
          });
        } else {
          const steps = 5120 + Math.floor(rand() * 6800); // 5,120 – 11,919
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: steps,
            eligibleCount: steps,
            excludedManualCount: 0,
            coverageStatus: 'reported',
            validationStatus: 'validated',
            sourceSummary: 'Apple Watch Series 10 (Apple HealthKit)',
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt: '2027-07-15T14:18:00-07:00',
          });
        }
      }
    } else {
      // Other 119 employees: deterministic varied participation & sync patterns
      const noConn = provider === 'none';
      const baseQualRate = named
        ? named.targetQualifying2027 / 196
        : noConn
          ? 0
          : syncStatus === 'sync_delayed'
            ? 0.52 + rand() * 0.2
            : syncStatus === 'sync_failed'
              ? 0.4 + rand() * 0.25
              : 0.35 + rand() * 0.58; // up to ~0.93 -> max ~182 qualifying days (<= 196)

      const sourceLabel =
        provider === 'apple_healthkit'
          ? 'Apple Watch / iPhone (Apple HealthKit)'
          : provider === 'android_health_connect'
            ? 'Android Health Connect'
            : null;

      for (let dIdx = 0; dIdx < programDates2027.length; dIdx++) {
        const iso = programDates2027[dIdx];
        const isToday = iso === simDate;
        const isRecentDelayed =
          (syncStatus === 'sync_delayed' && dIdx >= programDates2027.length - 4) ||
          (syncStatus === 'sync_failed' && dIdx >= programDates2027.length - 6);

        if (noConn || isInactive || isRecentDelayed) {
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: null,
            eligibleCount: null,
            excludedManualCount: 0,
            coverageStatus: 'missing',
            validationStatus: 'unresolved',
            sourceSummary: null,
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt: null,
          });
          continue;
        }

        if (isToday && named && named.todaySteps !== null) {
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: named.todaySteps,
            eligibleCount: named.todaySteps,
            excludedManualCount: 0,
            coverageStatus: 'reported',
            validationStatus: 'validated',
            sourceSummary: sourceLabel,
            calculationVersion: 'v1.0-demo',
            calculatedAt: '2027-07-15T14:20:00-07:00',
            lastSyncAt,
          });
          continue;
        }

        const r = rand();
        if (r < 0.03) {
          // Missing day
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: null,
            eligibleCount: null,
            excludedManualCount: 0,
            coverageStatus: 'missing',
            validationStatus: 'unresolved',
            sourceSummary: null,
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt: null,
          });
        } else if (r < 0.045) {
          // Confirmed zero
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: 0,
            eligibleCount: 0,
            excludedManualCount: 0,
            coverageStatus: 'confirmed_zero',
            validationStatus: 'validated',
            sourceSummary: sourceLabel,
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt,
          });
        } else if (r < 0.045 + baseQualRate * 0.955) {
          const steps = 5020 + Math.floor(rand() * 7500);
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: steps,
            eligibleCount: steps,
            excludedManualCount: 0,
            coverageStatus: 'reported',
            validationStatus: 'validated',
            sourceSummary: sourceLabel,
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt,
          });
        } else {
          const steps = 1100 + Math.floor(rand() * 3800);
          dailyRecords.push({
            id: `DAS-${empId}-${iso}`,
            employeeId: empId,
            activityTypeCode: 'steps',
            activityDate: iso,
            timezone: environment.programTimezone,
            recordedCount: steps,
            eligibleCount: steps,
            excludedManualCount: 0,
            coverageStatus: 'reported',
            validationStatus: 'validated',
            sourceSummary: sourceLabel,
            calculationVersion: 'v1.0-demo',
            calculatedAt: `${iso}T23:55:00-07:00`,
            lastSyncAt,
          });
        }
      }
    }

    dailyActivitiesByEmployee[empId] = dailyRecords;

    // Derive qualifying days for 2027 from dailyRecords
    const qual2027 = dailyRecords.filter(
      (d) => d.validationStatus === 'validated' && d.eligibleCount !== null && d.eligibleCount >= 5000,
    ).length;
    const missingDates = dailyRecords
      .filter((d) => d.coverageStatus === 'missing')
      .map((d) => d.activityDate);

    syncCoverages.push({
      connectionId: connId,
      requestedRangeStart: '2026-07-16',
      requestedRangeEnd: simDate,
      coveredDays: provider === 'none' ? 0 : syncStatus === 'historical_access_limited' ? 30 : 365 - missingDates.length,
      missingDaysCount: missingDates.length,
      missingDates: missingDates.slice(-10),
      lastRecoveryAt: provider === 'none' ? null : '2027-06-22T09:14:00-07:00',
      historicalDaysAvailable: provider === 'none' ? 0 : syncStatus === 'historical_access_limited' ? 30 : 365,
    });

    if (provider !== 'none') {
      syncRuns.push({
        id: `SYNC-${empId}-01`,
        connectionId: connId,
        employeeId: empId,
        mode: 'incremental',
        requestedStart: '2027-07-14',
        requestedEnd: simDate,
        status: syncStatus === 'sync_failed' ? 'failed' : 'succeeded',
        startedAt: lastSyncAt ?? '2027-07-15T14:17:00-07:00',
        completedAt: syncStatus === 'sync_failed' ? null : lastSyncAt,
        retrievedCount: syncStatus === 'sync_failed' ? 0 : 28,
        acceptedCount: syncStatus === 'sync_failed' ? 0 : 28,
        rejectedManualCount: empId === 'EMP-001' ? 0 : i % 11 === 0 ? 1 : 0,
        errorCode: syncStatus === 'sync_failed' ? 'SYNC_TIMEOUT_MOBILE' : null,
      });

      if (i < 5) {
        syncRuns.push(
          {
            id: `SYNC-${empId}-02`,
            connectionId: connId,
            employeeId: empId,
            mode: 'recovery',
            requestedStart: '2027-06-01',
            requestedEnd: '2027-06-22',
            status: 'succeeded',
            startedAt: '2027-06-22T09:12:00-07:00',
            completedAt: '2027-06-22T09:14:00-07:00',
            retrievedCount: 194,
            acceptedCount: 192,
            rejectedManualCount: empId === 'EMP-001' ? 2 : 0,
            errorCode: null,
          },
          {
            id: `SYNC-${empId}-03`,
            connectionId: connId,
            employeeId: empId,
            mode: 'initial_backfill',
            requestedStart: '2026-01-01',
            requestedEnd: '2026-12-31',
            status: 'succeeded',
            startedAt: '2027-01-02T09:05:00-08:00',
            completedAt: '2027-01-02T09:08:00-08:00',
            retrievedCount: 365,
            acceptedCount: 365,
            rejectedManualCount: 0,
            errorCode: null,
          },
        );
      }
    }

    if (syncStatus === 'sync_failed' || syncStatus === 'historical_access_limited' || syncStatus === 'sync_delayed') {
      syncIssues.push({
        id: `ISSUE-${empId}`,
        connectionId: connId,
        employeeId: empId,
        syncRunId: `SYNC-${empId}-01`,
        category:
          syncStatus === 'historical_access_limited'
            ? 'historical_access_limited'
            : syncStatus === 'sync_failed'
              ? 'network_timeout'
              : 'background_delayed',
        severity: syncStatus === 'sync_failed' ? 'action_required' : 'warning',
        status: 'open',
        occurredAt: '2027-07-13T10:00:00-07:00',
        resolvedAt: null,
        sanitizedDetails:
          syncStatus === 'historical_access_limited'
            ? 'Android Health Connect historical read permission limited to 30 days.'
            : syncStatus === 'sync_failed'
              ? 'Most recent mobile sync upload timed out before acknowledgment.'
              : 'No new activity batches received from mobile app in the past 96 hours.',
        recommendedAction:
          syncStatus === 'historical_access_limited'
            ? 'Open the County Android app and enable 365-day historical read access in Health Connect settings.'
            : 'Open the Ventura County Health & Wellness mobile app on your phone to trigger a foreground sync.',
      });
    }

    // Program Participation & Qualification
    participations.push({
      id: `PART-2027-${empId}`,
      employeeId: empId,
      editionId: 'ED-2027-STEP',
      eligibilityStatus: isInactive ? 'ineligible' : 'eligible',
      enrollmentStatus: isInactive ? 'not_enrolled' : 'enrolled',
      enrolledAt: '2027-01-01T00:00:00-08:00',
    });

    qualifications.push({
      id: `QUAL-2027-${empId}`,
      employeeId: empId,
      editionId: 'ED-2027-STEP',
      incentiveId: 'INC-2027-STEP',
      ruleVersionNumber: 1,
      status: qual2027 === 0 ? 'not_started' : 'in_progress',
      qualifyingDaysSnapshot: qual2027,
      achievedAt: null,
      verifiedAt: null,
      verifiedBy: null,
      approvedAt: null,
      notes: null,
    });

    // Historical 2026 Qualification records (demonstrating verified & pending verification lifecycle)
    if (!isInactive && i < 95) {
      const qual2026Days = named ? named.completed2026 : 195 + Math.floor(rand() * 55); // 195–249
      const met2026 = qual2026Days >= 220;
      const status2026 = !met2026
        ? 'in_progress'
        : i < 45
          ? 'verified_qualification'
          : i < 60
            ? 'pending_verification'
            : 'final_approved';

      participations.push({
        id: `PART-2026-${empId}`,
        employeeId: empId,
        editionId: 'ED-2026-STEP',
        eligibilityStatus: 'eligible',
        enrollmentStatus: 'completed',
        enrolledAt: '2026-01-01T00:00:00-08:00',
      });

      qualifications.push({
        id: `QUAL-2026-${empId}`,
        employeeId: empId,
        editionId: 'ED-2026-STEP',
        incentiveId: 'INC-2026-STEP',
        ruleVersionNumber: 1,
        status: status2026,
        qualifyingDaysSnapshot: qual2026Days,
        achievedAt: met2026 ? '2026-09-12T23:55:00-07:00' : null,
        verifiedAt:
          status2026 === 'verified_qualification' || status2026 === 'final_approved'
            ? '2026-10-14T15:00:00-07:00'
            : null,
        verifiedBy:
          status2026 === 'verified_qualification' || status2026 === 'final_approved'
            ? 'David Chen (Wellness Admin)'
            : null,
        approvedAt: status2026 === 'final_approved' ? '2026-10-20T12:00:00-07:00' : null,
        notes: met2026 ? 'Historical 2026 demonstration program record.' : 'Program closed below 220-day threshold.',
      });
    }
  }

  const fourthEmp = employees[3];
  const fourthAgency = agencies.find(
    (a) => a.id === memberships.find((m) => m.employeeId === fourthEmp.id)?.organizationUnitId,
  );

  const personas: DemoPersona[] = [
    {
      id: 'persona-employee',
      label: 'County Employee',
      subtitle: 'Maria Rivera · Health Care Agency',
      employeeId: 'EMP-001',
      userId: 'USR-001',
      roles: ['employee'],
      defaultPortal: 'employee',
      description: 'Pre-onboarded employee view with 6,420 steps today and 156/220 qualifying days. Administration Portal is restricted.',
    },
    {
      id: 'persona-new-employee',
      label: 'First-Time County Employee (Onboarding)',
      subtitle: `${fourthEmp.firstName} ${fourthEmp.lastName} · ${fourthAgency?.name ?? 'County Agency'}`,
      employeeId: fourthEmp.id,
      userId: 'USR-004',
      roles: ['employee'],
      defaultPortal: 'employee',
      description: 'Simulates an authenticated employee who has not yet completed initial onboarding; demonstrates the resumable onboarding guard without blocking Help or Privacy.',
    },
    {
      id: 'persona-wellness-admin',
      label: 'Wellness Administrator',
      subtitle: 'David Chen · County Executive Office',
      employeeId: 'EMP-002',
      userId: 'USR-002',
      roles: ['employee', 'wellness_admin'],
      defaultPortal: 'admin',
      description: 'Wellness Team administrator with portal switcher, employee directory, program configuration, CSV exports, and announcements.',
    },
    {
      id: 'persona-system-admin',
      label: 'System Administrator',
      subtitle: 'Sarah Patel · IT Services',
      employeeId: 'EMP-003',
      userId: 'USR-003',
      roles: ['employee', 'wellness_admin', 'system_admin'],
      defaultPortal: 'admin',
      description: 'IT Services administrator with full access to Roles & Permissions, Audit Logs, and System Settings.',
    },
  ];

  const programs: WellnessProgram[] = [
    {
      id: 'PROG-2027-STEP',
      name: '2027 Wellness Incentive',
      description:
        'Annual Ventura County employee step-based wellness incentive program encouraging consistent daily physical activity between January 1 and September 30, 2027.',
      programType: 'step_incentive',
      status: 'active',
      ownerUnit: 'Ventura County Wellness Team',
      createdAt: '2026-10-15T09:00:00-07:00',
      updatedAt: '2027-01-01T00:00:00-08:00',
    },
    {
      id: 'PROG-2027-FALL',
      name: '2027 Autumn Active Trails Campaign',
      description:
        'Seasonal County-wide walking awareness campaign encouraging employees to explore Ventura County parks and coastal trails during October and November.',
      programType: 'seasonal_campaign',
      status: 'upcoming',
      ownerUnit: 'Ventura County Wellness Team',
      createdAt: '2027-06-10T10:30:00-07:00',
      updatedAt: '2027-07-05T14:00:00-07:00',
    },
    {
      id: 'PROG-2026-STEP',
      name: '2026 Wellness Incentive (Historical)',
      description:
        'Completed 2026 annual step incentive program retained for historical employee qualification records and verification demonstrations.',
      programType: 'step_incentive',
      status: 'closed',
      ownerUnit: 'Ventura County Wellness Team',
      createdAt: '2025-11-01T09:00:00-08:00',
      updatedAt: '2026-10-20T16:00:00-07:00',
    },
    {
      id: 'PROG-2028-DRAFT',
      name: '2028 Annual Wellness Incentive (Draft)',
      description:
        'Preliminary draft configuration for the upcoming 2028 Ventura County employee wellness incentive cycle.',
      programType: 'step_incentive',
      status: 'draft',
      ownerUnit: 'Ventura County Wellness Team',
      createdAt: '2027-07-08T11:00:00-07:00',
      updatedAt: '2027-07-14T16:45:00-07:00',
    },
  ];

  const editions: ProgramEdition[] = [
    {
      id: 'ED-2027-STEP',
      programId: 'PROG-2027-STEP',
      name: '2027 Wellness Incentive',
      year: 2027,
      startDate: '2027-01-01',
      endDate: '2027-09-30',
      totalProgramDays: 273,
      timezone: environment.programTimezone,
      enrollmentMode: 'automatic_all_eligible',
      eligibilitySummary: 'All Ventura County employees',
      status: 'active',
    },
    {
      id: 'ED-2027-FALL',
      programId: 'PROG-2027-FALL',
      name: '2027 Autumn Active Trails',
      year: 2027,
      startDate: '2027-10-01',
      endDate: '2027-11-30',
      totalProgramDays: 61,
      timezone: environment.programTimezone,
      enrollmentMode: 'employee_opt_in_demo',
      eligibilitySummary: 'All Ventura County employees (demonstration opt-in)',
      status: 'upcoming',
    },
    {
      id: 'ED-2026-STEP',
      programId: 'PROG-2026-STEP',
      name: '2026 Wellness Incentive',
      year: 2026,
      startDate: '2026-01-01',
      endDate: '2026-09-30',
      totalProgramDays: 273,
      timezone: environment.programTimezone,
      enrollmentMode: 'automatic_all_eligible',
      eligibilitySummary: 'All Ventura County employees',
      status: 'closed',
    },
    {
      id: 'ED-2028-DRAFT',
      programId: 'PROG-2028-DRAFT',
      name: '2028 Wellness Incentive (Draft)',
      year: 2028,
      startDate: '2028-01-01',
      endDate: '2028-09-30',
      totalProgramDays: 274,
      timezone: environment.programTimezone,
      enrollmentMode: 'automatic_all_eligible',
      eligibilitySummary: 'All Ventura County employees',
      status: 'draft',
    },
  ];

  const incentives: IncentiveDefinition[] = [
    {
      id: 'INC-2027-STEP',
      editionId: 'ED-2027-STEP',
      programId: 'PROG-2027-STEP',
      name: '2027 Step Incentive Qualification',
      description:
        'Complete at least 220 qualifying days of 5,000 or more eligible steps between January 1, 2027 and September 30, 2027 (273 inclusive days).',
      rewardSummary:
        'Qualification for the 2027 County Wellness Incentive (subject to official Wellness Team verification; financial distribution is handled separately outside this platform).',
      status: 'active',
      ruleVersion: {
        id: 'RULE-2027-V1',
        incentiveId: 'INC-2027-STEP',
        version: 1,
        activityTypeCode: 'steps',
        dailyThreshold: 5000,
        requiredQualifyingDays: 220,
        effectiveFrom: '2027-01-01',
        approvalStatus: 'published',
        immutableAfterPublish: true,
      },
    },
    {
      id: 'INC-2026-STEP',
      editionId: 'ED-2026-STEP',
      programId: 'PROG-2026-STEP',
      name: '2026 Step Incentive Qualification',
      description:
        'Completed 2026 annual step incentive requiring 220 qualifying days of 5,000+ eligible steps.',
      rewardSummary: '2026 County Wellness Incentive verified qualification record.',
      status: 'closed',
      ruleVersion: {
        id: 'RULE-2026-V1',
        incentiveId: 'INC-2026-STEP',
        version: 1,
        activityTypeCode: 'steps',
        dailyThreshold: 5000,
        requiredQualifyingDays: 220,
        effectiveFrom: '2026-01-01',
        approvalStatus: 'published',
        immutableAfterPublish: true,
      },
    },
  ];

  const personalGoals: PersonalGoal[] = [
    {
      id: 'PG-001',
      userId: 'USR-001',
      activityTypeCode: 'steps',
      periodType: 'daily',
      targetCount: 7500,
      startDate: '2027-05-01',
      endDate: null,
      status: 'active',
      updatedAt: '2027-06-01T08:00:00-07:00',
    },
    {
      id: 'PG-002',
      userId: 'USR-002',
      activityTypeCode: 'steps',
      periodType: 'daily',
      targetCount: 8000,
      startDate: '2027-01-15',
      endDate: null,
      status: 'active',
      updatedAt: '2027-04-10T09:00:00-07:00',
    },
    {
      id: 'PG-003',
      userId: 'USR-003',
      activityTypeCode: 'steps',
      periodType: 'daily',
      targetCount: 6000,
      startDate: '2027-02-01',
      endDate: null,
      status: 'active',
      updatedAt: '2027-05-12T10:00:00-07:00',
    },
  ];

  const activityRevisions: DailyActivityRevision[] = [
    {
      id: 'REV-001',
      dailySummaryId: 'DAS-EMP-001-2027-06-05',
      revision: 2,
      previousEligibleCount: 6250,
      newEligibleCount: 4750,
      reason: 'Automatic validation excluded 1,500 manually entered steps reported in Apple Health metadata.',
      policyVersion: 'VAL-2027.1',
      calculatedAt: '2027-06-06T03:12:00-07:00',
    },
  ];

  const activityReviewCases: ActivityReviewCase[] = [
    {
      id: 'ARC-101',
      employeeId: 'EMP-001',
      activityDate: '2027-07-12',
      issueType: 'device_overlap_review',
      status: 'under_review',
      assignedTo: 'Wellness Support Queue',
      notes: 'Overlapping Garmin Connect and Apple Watch intervals detected; automatic reconciliation queued.',
      createdAt: '2027-07-13T08:30:00-07:00',
      resolvedAt: null,
    },
    {
      id: 'ARC-102',
      employeeId: 'EMP-014',
      activityDate: '2027-07-08',
      issueType: 'missing_sync_window',
      status: 'open',
      assignedTo: 'David Chen',
      notes: 'Employee reported walking 8,000+ steps during phone upgrade; advised to run 365-day historical sync in Android app.',
      createdAt: '2027-07-11T14:20:00-07:00',
      resolvedAt: null,
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'ANN-001',
      title: 'Mid-Summer Checkpoint: 77 Program Days Remaining in the 2027 Wellness Incentive',
      summary: 'Review your qualifying-day progress and verify your mobile health app sync before August.',
      body:
        'As of July 15, 2027, there are 77 calendar days remaining through September 30, 2027 to reach 220 qualifying days of 5,000+ eligible steps.\n\nIf you recently changed phones or noticed missing days on your Activity Calendar, open the Ventura County Health & Wellness mobile app on your iPhone or Android device to run a historical sync. The mobile app supports up to 365 days of historical recovery where authorized and available.',
      authorName: 'Ventura County Wellness Team',
      authorId: 'USR-002',
      editionId: 'ED-2027-STEP',
      editionName: '2027 Wellness Incentive',
      audienceType: 'all_employees',
      audienceAgencyId: null,
      audienceLabel: 'All Ventura County Employees',
      status: 'published',
      publishAt: '2027-07-14T09:00:00-07:00',
      expiresAt: '2027-09-30T23:59:00-07:00',
      updatedAt: '2027-07-14T09:00:00-07:00',
    },
    {
      id: 'ANN-002',
      title: 'Android Health Connect 365-Day Historical Read Guidance',
      summary: 'Ensure full historical step recovery is enabled on Android devices running Health Connect.',
      body:
        'Android employees using Health Connect should verify that both "Steps" read access and "Read health data history" are enabled inside the Health Connect settings screen.\n\nWithout historical read access, Android restricts recovery to the most recent 30 days. Visit Help & Support for step-by-step instructions.',
      authorName: 'Ventura County Wellness Team',
      authorId: 'USR-002',
      editionId: 'ED-2027-STEP',
      editionName: '2027 Wellness Incentive',
      audienceType: 'all_employees',
      audienceAgencyId: null,
      audienceLabel: 'All Ventura County Employees',
      status: 'published',
      publishAt: '2027-07-06T10:15:00-07:00',
      expiresAt: null,
      updatedAt: '2027-07-06T10:15:00-07:00',
    },
    {
      id: 'ANN-003',
      title: 'Upcoming: 2027 Autumn Active Trails Campaign Opens October 1',
      summary: 'Stay active after the annual step incentive closes with our County parks walking campaign.',
      body:
        'Following the close of the 2027 Wellness Incentive on September 30, employees will be invited to join the 2027 Autumn Active Trails Campaign.\n\nWatch Wellness Programs for participation details and County park walking meetups.',
      authorName: 'Ventura County Wellness Team',
      authorId: 'USR-002',
      editionId: 'ED-2027-FALL',
      editionName: '2027 Autumn Active Trails',
      audienceType: 'all_employees',
      audienceAgencyId: null,
      audienceLabel: 'All Ventura County Employees',
      status: 'published',
      publishAt: '2027-07-01T08:00:00-07:00',
      expiresAt: '2027-11-30T23:59:00-07:00',
      updatedAt: '2027-07-01T08:00:00-07:00',
    },
    {
      id: 'ANN-004',
      title: 'Draft: September Verification & Final Synchronization Reminder',
      summary: 'Reminder of synchronization deadlines prior to final 2027 incentive verification.',
      body:
        'Draft notice scheduled for late August reminding employees to complete their final mobile health synchronization prior to Wellness Team verification.',
      authorName: 'David Chen',
      authorId: 'USR-002',
      editionId: 'ED-2027-STEP',
      editionName: '2027 Wellness Incentive',
      audienceType: 'program_participants',
      audienceAgencyId: null,
      audienceLabel: '2027 Program Participants',
      status: 'draft',
      publishAt: '2027-08-25T09:00:00-07:00',
      expiresAt: '2027-10-15T23:59:00-07:00',
      updatedAt: '2027-07-12T16:20:00-07:00',
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'NOTIF-001',
      userId: 'USR-001',
      category: 'daily_goal',
      title: 'Daily step goal achieved (6,420 steps)',
      body: 'You have reached today’s 5,000-step requirement. Your 2027 Wellness Incentive total is now 156 of 220 qualifying days.',
      routeLink: '/app/activity',
      createdAt: '2027-07-15T14:19:00-07:00',
      readAt: null,
    },
    {
      id: 'NOTIF-002',
      userId: 'USR-001',
      category: 'missing_activity',
      title: 'Missing activity data detected for July 11, 2027',
      body: 'No synchronized step records were received for Sunday, July 11. Open the iOS mobile app to check for un-synced Apple Health activity.',
      routeLink: '/app/activity/2027-07-11',
      createdAt: '2027-07-13T09:00:00-07:00',
      readAt: null,
    },
    {
      id: 'NOTIF-003',
      userId: 'USR-001',
      category: 'announcement',
      title: 'New Announcement: Mid-Summer Checkpoint',
      body: '77 program days remain in the 2027 Wellness Incentive. Review your progress and mobile sync status.',
      routeLink: '/app/announcements/ANN-001',
      createdAt: '2027-07-14T09:05:00-07:00',
      readAt: null,
    },
    {
      id: 'NOTIF-004',
      userId: 'USR-001',
      category: 'incentive_progress',
      title: 'Milestone reached: 150 qualifying days',
      body: 'Congratulations on completing 150 qualifying days in the 2027 Wellness Incentive. Keep going toward 220 days!',
      routeLink: '/app/rewards',
      createdAt: '2027-07-07T18:10:00-07:00',
      readAt: '2027-07-08T08:45:00-07:00',
    },
    {
      id: 'NOTIF-005',
      userId: 'USR-002',
      category: 'sync_alert',
      title: 'Sync Health Summary: 18 employees with delayed sync',
      body: 'Review the Health Integrations operational dashboard to assist employees who have not synchronized recently.',
      routeLink: '/admin/health-integrations',
      createdAt: '2027-07-15T08:00:00-07:00',
      readAt: null,
    },
    {
      id: 'NOTIF-006',
      userId: 'USR-003',
      category: 'program_reminder',
      title: 'Audit review reminder: Q3 Governance Check',
      body: 'Review synthetic audit logs and optional feature availability flags prior to stakeholder demonstration.',
      routeLink: '/admin/system/audit-logs',
      createdAt: '2027-07-14T11:30:00-07:00',
      readAt: null,
    },
  ];

  const notificationPolicies: NotificationPolicy[] = [
    {
      id: 'NP-01',
      category: 'daily_goal',
      name: 'Daily Goal Reminders',
      description: 'Encouraging reminder for employees approaching the 5,000 eligible step daily requirement.',
      enabled: true,
      frequency: 'daily',
      audience: 'active_participants',
      channels: ['in_app', 'mobile_push'],
      updatedAt: '2027-06-15T10:00:00-07:00',
    },
    {
      id: 'NP-02',
      category: 'missing_activity',
      name: 'Missing Activity Reminders',
      description: 'Notify employees when one or more recent calendar days have no synchronized step data.',
      enabled: true,
      frequency: 'weekly',
      audience: 'active_participants',
      channels: ['in_app', 'email'],
      updatedAt: '2027-06-15T10:00:00-07:00',
    },
    {
      id: 'NP-03',
      category: 'sync_alert',
      name: 'Synchronization Alerts',
      description: 'Alert employees when mobile health synchronization has been delayed for more than 72 hours.',
      enabled: true,
      frequency: 'event_driven',
      audience: 'sync_delayed_employees',
      channels: ['in_app', 'mobile_push', 'email'],
      updatedAt: '2027-07-01T09:00:00-07:00',
    },
    {
      id: 'NP-04',
      category: 'health_connection',
      name: 'Health Connection Reminders',
      description: 'Prompt registered employees who have not yet linked Apple Health or Health Connect on mobile.',
      enabled: true,
      frequency: 'weekly',
      audience: 'all_employees',
      channels: ['in_app', 'email'],
      updatedAt: '2027-05-10T11:00:00-07:00',
    },
    {
      id: 'NP-05',
      category: 'program_reminder',
      name: 'Program Participation Reminders',
      description: 'Periodic updates for active wellness programs and upcoming seasonal initiatives.',
      enabled: true,
      frequency: 'monthly',
      audience: 'all_employees',
      channels: ['in_app', 'email'],
      updatedAt: '2027-06-01T14:00:00-07:00',
    },
    {
      id: 'NP-06',
      category: 'program_deadline',
      name: 'Program Deadline Notices',
      description: 'Mandatory reminders 60, 30, and 14 days prior to the September 30 program close.',
      enabled: true,
      frequency: 'event_driven',
      audience: 'active_participants',
      channels: ['in_app', 'mobile_push', 'email'],
      updatedAt: '2027-06-01T14:00:00-07:00',
    },
    {
      id: 'NP-07',
      category: 'incentive_progress',
      name: 'Incentive Progress Milestones',
      description: 'Celebrate 50, 100, 150, and 200 qualifying-day progress milestones.',
      enabled: true,
      frequency: 'event_driven',
      audience: 'active_participants',
      channels: ['in_app', 'mobile_push'],
      updatedAt: '2027-04-20T08:30:00-07:00',
    },
    {
      id: 'NP-08',
      category: 'incentive_completion',
      name: 'Incentive Activity Completion Alerts',
      description: 'Confirm when an employee reaches 220 qualifying days and enters Wellness Team verification.',
      enabled: true,
      frequency: 'event_driven',
      audience: 'active_participants',
      channels: ['in_app', 'email'],
      updatedAt: '2027-04-20T08:30:00-07:00',
    },
    {
      id: 'NP-09',
      category: 'announcement',
      name: 'Wellness Team Announcements',
      description: 'Deliver published announcements from the Administration Portal to employee inboxes.',
      enabled: true,
      frequency: 'event_driven',
      audience: 'all_employees',
      channels: ['in_app', 'email'],
      updatedAt: '2027-07-01T09:00:00-07:00',
    },
  ];

  const supportRequests: SupportRequest[] = [
    {
      id: 'SUP-2041',
      employeeId: 'EMP-014',
      employeeName: `${employees[13].firstName} ${employees[13].lastName}`,
      employeeNumber: employees[13].employeeNumber,
      agencyName: AGENCIES_SEED[13 % AGENCIES_SEED.length].name,
      category: 'missing_activity',
      subject: 'Missing step totals after Android phone replacement',
      description: 'Replaced Android phone on July 6. Health Connect shows steps on device, but only the last 30 days appeared after initial sign-in.',
      status: 'investigating',
      assignedTo: 'David Chen',
      createdAt: '2027-07-12T10:15:00-07:00',
      updatedAt: '2027-07-14T15:30:00-07:00',
      resolutionNote: 'Confirmed historical_access_limited snapshot; sent Android 365-day permission instructions.',
    },
    {
      id: 'SUP-2042',
      employeeId: 'EMP-018',
      employeeName: `${employees[17].firstName} ${employees[17].lastName}`,
      employeeNumber: employees[17].employeeNumber,
      agencyName: AGENCIES_SEED[17 % AGENCIES_SEED.length].name,
      category: 'sync_delay',
      subject: 'Apple Watch steps not updating since July 9',
      description: 'Steps appear in Apple Health on iPhone, but web dashboard still shows last sync on July 9.',
      status: 'open',
      assignedTo: 'Wellness Support Queue',
      createdAt: '2027-07-14T09:40:00-07:00',
      updatedAt: '2027-07-14T09:40:00-07:00',
      resolutionNote: null,
    },
    {
      id: 'SUP-2043',
      employeeId: 'EMP-012',
      employeeName: `${employees[11].firstName} ${employees[11].lastName}`,
      employeeNumber: employees[11].employeeNumber,
      agencyName: AGENCIES_SEED[11 % AGENCIES_SEED.length].name,
      category: 'health_connection',
      subject: 'Fitbit companion app connection to Health Connect',
      description: 'Requested step-by-step guidance for routing Fitbit step data into Android Health Connect.',
      status: 'open',
      assignedTo: 'Wellness Support Queue',
      createdAt: '2027-07-13T13:20:00-07:00',
      updatedAt: '2027-07-13T13:20:00-07:00',
      resolutionNote: null,
    },
    {
      id: 'SUP-2044',
      employeeId: 'EMP-029',
      employeeName: `${employees[28].firstName} ${employees[28].lastName}`,
      employeeNumber: employees[28].employeeNumber,
      agencyName: AGENCIES_SEED[28 % AGENCIES_SEED.length].name,
      category: 'identity_association',
      subject: 'Department transfer from GSA to Public Works',
      description: 'Transferred departments in June 2027; requesting confirmation that historical 2027 qualifying days remain intact.',
      status: 'resolved',
      assignedTo: 'David Chen',
      createdAt: '2027-07-02T11:05:00-07:00',
      updatedAt: '2027-07-05T16:10:00-07:00',
      resolutionNote: 'Verified Employee ID association is preserved across department membership transitions.',
    },
    {
      id: 'SUP-2045',
      employeeId: 'EMP-001',
      employeeName: 'Maria Rivera',
      employeeNumber: 'DEMO-001042',
      agencyName: 'Health Care Agency',
      category: 'incentive_question',
      subject: 'Question on July 12 pending validation indicator',
      description: 'Noticed July 12 shows Pending Validation on the Activity Calendar while Garmin Connect and Apple Watch overlap is reconciled.',
      status: 'investigating',
      assignedTo: 'David Chen',
      createdAt: '2027-07-13T16:00:00-07:00',
      updatedAt: '2027-07-14T11:20:00-07:00',
      resolutionNote: 'Automated source-overlap reconciliation scheduled; employee advised no manual action needed.',
    },
  ];

  const resourceLinks: ResourceLink[] = [
    {
      id: 'RES-001',
      label: 'Ventura County Wellness Portal',
      description: 'Official County of Ventura employee wellness website featuring programs, events, nutrition, and well-being resources.',
      url: environment.countyWellnessUrl,
      category: 'official_portal',
      isExternal: true,
    },
    {
      id: 'RES-002',
      label: 'Employee Assistance Program (EAP) Information',
      description: 'Confidential counseling, mental health support, and work-life resources available through County benefits.',
      url: environment.countyWellnessUrl,
      category: 'benefits',
      isExternal: true,
    },
    {
      id: 'RES-003',
      label: 'Ventura County Parks & Walking Trails',
      description: 'Explore regional County parks, coastal paths, and community walking routes across Ventura County.',
      url: environment.countyWellnessUrl,
      category: 'fitness',
      isExternal: true,
    },
    {
      id: 'RES-004',
      label: 'Wellness Team Support & Program FAQs',
      description: 'Access step-by-step mobile setup guides, HealthKit and Health Connect instructions, and Wellness Team contacts.',
      url: '/app/help',
      category: 'support',
      isExternal: false,
    },
  ];

  const exportHistory: ReportExportJob[] = [
    {
      id: 'EXP-2027-014',
      reportType: 'employee_daily_steps',
      reportTypeLabel: 'Employee Daily Step Records',
      dateRangeLabel: '1/2/2027 – 1/18/2027',
      filterSummary: 'All Agencies · 2027 Wellness Incentive',
      requestedAt: '2027-07-10T10:25:00-07:00',
      requestedBy: 'David Chen',
      status: 'completed',
      recordCount: 120,
      columnCount: 23,
      filename: 'vc-wellness-steps-2027-01-02-to-2027-01-18.csv',
      csvPayload: '',
    },
    {
      id: 'EXP-2027-013',
      reportType: 'incentive_qualification',
      reportTypeLabel: 'Incentive Qualification Report',
      dateRangeLabel: '1/1/2027 – 6/30/2027',
      filterSummary: 'Health Care Agency · 2027 Wellness Incentive',
      requestedAt: '2027-07-02T14:40:00-07:00',
      requestedBy: 'David Chen',
      status: 'completed',
      recordCount: 15,
      columnCount: 7,
      filename: 'vc-wellness-hca-qualification-2027-06-30.csv',
      csvPayload: '',
    },
  ];

  const auditEvents: AuditEvent[] = [
    {
      id: 'AUD-9006',
      actorName: 'David Chen',
      actorRole: 'Wellness Program Administrator',
      action: 'ANNOUNCEMENT_PUBLISHED',
      resourceType: 'announcement',
      resourceId: 'ANN-001',
      summary: 'Published announcement "Mid-Summer Checkpoint: 77 Program Days Remaining" to All Ventura County Employees.',
      outcome: 'success',
      occurredAt: '2027-07-14T09:00:00-07:00',
    },
    {
      id: 'AUD-9005',
      actorName: 'David Chen',
      actorRole: 'Wellness Program Administrator',
      action: 'REPORT_EXPORT_GENERATED',
      resourceType: 'report_export',
      resourceId: 'EXP-2027-014',
      summary: 'Generated Employee Daily Step Records CSV (120 rows, 1/2/2027 – 1/18/2027).',
      outcome: 'success',
      occurredAt: '2027-07-10T10:25:00-07:00',
    },
    {
      id: 'AUD-9004',
      actorName: 'David Chen',
      actorRole: 'Wellness Program Administrator',
      action: 'PROGRAM_DRAFT_SAVED',
      resourceType: 'program',
      resourceId: 'PROG-2028-DRAFT',
      summary: 'Created draft configuration for 2028 Annual Wellness Incentive.',
      outcome: 'success',
      occurredAt: '2027-07-08T11:00:00-07:00',
    },
    {
      id: 'AUD-9003',
      actorName: 'Sarah Patel',
      actorRole: 'System Administrator',
      action: 'FEATURE_FLAGS_REVIEWED',
      resourceType: 'system_setting',
      resourceId: 'FLAGS-V1',
      summary: 'Confirmed optional social and engagement features remain disabled for initial release baseline.',
      outcome: 'success',
      occurredAt: '2027-07-01T15:10:00-07:00',
    },
    {
      id: 'AUD-9002',
      actorName: 'Maria Rivera',
      actorRole: 'County Employee',
      action: 'ADMIN_ROUTE_DENIED',
      resourceType: 'system_setting',
      resourceId: '/admin/dashboard',
      summary: 'Demonstration guard blocked standard employee role from accessing Wellness Administration Portal.',
      outcome: 'denied',
      occurredAt: '2027-06-28T13:45:00-07:00',
    },
  ];

  const featureFlags: FeatureFlag[] = [
    {
      key: 'activity_insights',
      name: 'Activity Insights & Summaries (FP014)',
      description: 'Extended employee activity trend comparisons and monthly averages.',
      enabled: false,
      classification: 'Optional',
    },
    {
      key: 'achievements',
      name: 'Achievements & Milestones (FP017)',
      description: 'Personal streak and cumulative step milestone recognition.',
      enabled: false,
      classification: 'Optional',
    },
    {
      key: 'challenges',
      name: 'Wellness Challenges (FP018)',
      description: 'Time-bound individual, group, and agency step challenges.',
      enabled: false,
      classification: 'Optional',
    },
    {
      key: 'leaderboards',
      name: 'Opt-In Leaderboards (FP019)',
      description: 'Privacy-aware comparative rankings across participants or agencies.',
      enabled: false,
      classification: 'Optional',
    },
    {
      key: 'groups',
      name: 'Wellness Groups (FP020)',
      description: 'Voluntary employee wellness groups and challenge teams.',
      enabled: false,
      classification: 'Optional',
    },
    {
      key: 'community',
      name: 'Social & Community Connections (FP021)',
      description: 'Employee peer encouragement and daily step comparisons.',
      enabled: false,
      classification: 'Optional',
    },
    {
      key: 'employee_messaging',
      name: 'Employee & Group Messaging (FP030/FP031)',
      description: 'Direct employee messaging and agency/group chat subject to records governance.',
      enabled: false,
      classification: 'Proposed',
    },
  ];

  return {
    simulatedDate: simDate,
    agencies,
    departments,
    employees,
    accounts,
    profiles,
    memberships,
    roles,
    permissions,
    roleAssignments,
    preferencesByUser,
    onboardingByUser,
    personas,
    healthConnections,
    capabilitySnapshots,
    activitySources,
    syncRuns,
    syncCoverages,
    syncIssues,
    dailyActivitiesByEmployee,
    activityRevisions,
    activityReviewCases,
    personalGoals,
    programs,
    editions,
    incentives,
    participations,
    qualifications,
    announcements,
    notifications,
    notificationPolicies,
    notificationPreferencesByUser,
    supportRequests,
    resourceLinks,
    exportHistory,
    auditEvents,
    featureFlags,
  };
}
