import {Routes} from '@angular/router';
import {
  adminGuard,
  authGuard,
  employeeGuard,
  onboardingGuard,
  permissionGuard,
} from './core/guards/route.guards';
import {PublicLayout} from './layouts/public-layout/public-layout';
import {AdminShell, EmployeeShell} from './layouts/authenticated-shell/authenticated-shell';

export const routes: Routes = [
  // Public Experience
  {
    path: '',
    component: PublicLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Ventura County Employee Health & Wellness',
        loadComponent: () =>
          import('./features/public/landing/landing').then((m) => m.LandingPage),
      },
      {
        path: 'login',
        title: 'Sign In · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/login/login').then((m) => m.LoginPage),
      },
      {
        path: 'help',
        title: 'Help & Support · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/info-pages/public-info-pages').then((m) => m.PublicHelpPage),
      },
      {
        path: 'mobile-apps',
        title: 'Mobile Companion Apps · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/info-pages/public-info-pages').then((m) => m.MobileAppsPage),
      },
      {
        path: 'privacy',
        title: 'Privacy Summary · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/info-pages/public-info-pages').then((m) => m.PrivacyPage),
      },
      {
        path: 'accessibility',
        title: 'Accessibility · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/info-pages/public-info-pages').then((m) => m.AccessibilityPage),
      },
      {
        path: 'access-denied',
        title: 'Access Denied · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/info-pages/public-info-pages').then((m) => m.AccessDeniedPage),
      },
    ],
  },

  // Employee Wellness Portal (/app/*)
  {
    path: 'app',
    component: EmployeeShell,
    canActivate: [authGuard, employeeGuard],
    children: [
      {path: '', pathMatch: 'full', redirectTo: 'dashboard'},
      {
        path: 'dashboard',
        title: 'Dashboard · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/dashboard/employee-dashboard').then(
            (m) => m.EmployeeDashboardPage,
          ),
      },
      {
        path: 'activity',
        title: 'Activity & History · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/activity/employee-activity').then(
            (m) => m.EmployeeActivityPage,
          ),
      },
      {
        path: 'activity/:date',
        title: 'Daily Activity Detail · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/activity/employee-activity').then(
            (m) => m.ActivityDetailPage,
          ),
      },
      {
        path: 'programs',
        title: 'Wellness Programs · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/programs/employee-programs').then(
            (m) => m.EmployeeProgramsPage,
          ),
      },
      {
        path: 'programs/:programId',
        title: 'Program Detail · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/programs/employee-programs').then(
            (m) => m.EmployeeProgramDetailPage,
          ),
      },
      {
        path: 'rewards',
        title: 'Rewards & Incentives · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/programs/employee-programs').then(
            (m) => m.EmployeeRewardsPage,
          ),
      },
      {
        path: 'rewards/:incentiveId',
        title: 'Incentive Detail · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/programs/employee-programs').then(
            (m) => m.EmployeeRewardDetailPage,
          ),
      },
      {
        path: 'health-connections',
        title: 'Health Connections · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/health-connections/employee-health-connections').then(
            (m) => m.EmployeeHealthConnectionsPage,
          ),
      },
      {
        path: 'notifications',
        title: 'Notifications · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/communications/employee-communications').then(
            (m) => m.EmployeeNotificationsPage,
          ),
      },
      {
        path: 'announcements',
        title: 'Announcements · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/communications/employee-communications').then(
            (m) => m.EmployeeAnnouncementsPage,
          ),
      },
      {
        path: 'announcements/:announcementId',
        title: 'Announcement Detail · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/communications/employee-communications').then(
            (m) => m.EmployeeAnnouncementDetailPage,
          ),
      },
      {
        path: 'resources',
        title: 'Wellness Resources · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/communications/employee-communications').then(
            (m) => m.EmployeeResourcesPage,
          ),
      },
      {
        path: 'profile',
        title: 'My Profile · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/account/employee-account').then(
            (m) => m.EmployeeProfilePage,
          ),
      },
      {
        path: 'settings',
        title: 'Settings · Employee Wellness Portal',
        canActivate: [onboardingGuard],
        loadComponent: () =>
          import('./features/employee/account/employee-account').then(
            (m) => m.EmployeeSettingsPage,
          ),
      },
      {
        path: 'help',
        title: 'Help & Support · Employee Wellness Portal',
        loadComponent: () =>
          import('./features/employee/account/employee-account').then(
            (m) => m.EmployeeHelpPage,
          ),
      },
      {
        path: 'onboarding',
        title: 'Onboarding Guide · Employee Wellness Portal',
        loadComponent: () =>
          import('./features/employee/account/employee-account').then(
            (m) => m.EmployeeOnboardingPage,
          ),
      },
    ],
  },

  // Wellness Administration Portal (/admin/*)
  {
    path: 'admin',
    component: AdminShell,
    canActivate: [authGuard, adminGuard],
    children: [
      {path: '', pathMatch: 'full', redirectTo: 'dashboard'},
      {
        path: 'dashboard',
        title: 'Administration Dashboard · Ventura County Wellness',
        loadComponent: () =>
          import('./features/administration/dashboard/admin-dashboard').then(
            (m) => m.AdminDashboardPage,
          ),
      },
      {
        path: 'employees',
        title: 'Employees · Wellness Administration',
        canActivate: [permissionGuard('admin.employees.read')],
        loadComponent: () =>
          import('./features/administration/employees/admin-employees').then(
            (m) => m.AdminEmployeesPage,
          ),
      },
      {
        path: 'employees/:employeeId',
        title: 'Employee Detail · Wellness Administration',
        canActivate: [permissionGuard('admin.employees.read')],
        loadComponent: () =>
          import('./features/administration/employees/admin-employees').then(
            (m) => m.AdminEmployeeDetailPage,
          ),
      },
      {
        path: 'agencies',
        title: 'Agencies & Departments · Wellness Administration',
        canActivate: [permissionGuard('admin.employees.read')],
        loadComponent: () =>
          import('./features/administration/employees/admin-employees').then(
            (m) => m.AdminAgenciesPage,
          ),
      },
      {
        path: 'programs',
        title: 'Wellness Programs · Wellness Administration',
        canActivate: [permissionGuard('admin.programs.manage')],
        loadComponent: () =>
          import('./features/administration/programs/admin-programs').then(
            (m) => m.AdminProgramsPage,
          ),
      },
      {
        path: 'programs/create',
        title: 'Create Program · Wellness Administration',
        canActivate: [permissionGuard('admin.programs.manage')],
        loadComponent: () =>
          import('./features/administration/programs/admin-programs').then(
            (m) => m.AdminProgramEditorPage,
          ),
      },
      {
        path: 'programs/:programId/edit',
        title: 'Configure Program · Wellness Administration',
        canActivate: [permissionGuard('admin.programs.manage')],
        loadComponent: () =>
          import('./features/administration/programs/admin-programs').then(
            (m) => m.AdminProgramEditorPage,
          ),
      },
      {
        path: 'incentives',
        title: 'Incentives & Verification · Wellness Administration',
        canActivate: [permissionGuard('admin.incentives.verify')],
        loadComponent: () =>
          import('./features/administration/programs/admin-programs').then(
            (m) => m.AdminIncentivesPage,
          ),
      },
      {
        path: 'activity-records',
        title: 'Activity Records · Wellness Administration',
        canActivate: [permissionGuard('admin.activity.read')],
        loadComponent: () =>
          import('./features/administration/activity-records/admin-activity-records').then(
            (m) => m.AdminActivityRecordsPage,
          ),
      },
      {
        path: 'reports',
        title: 'Reports & CSV Exports · Wellness Administration',
        canActivate: [permissionGuard('admin.reports.export')],
        loadComponent: () =>
          import('./features/administration/reports/admin-reports').then(
            (m) => m.AdminReportsPage,
          ),
      },
      {
        path: 'reports/history',
        title: 'Export History · Wellness Administration',
        canActivate: [permissionGuard('admin.reports.export')],
        loadComponent: () =>
          import('./features/administration/reports/admin-reports').then(
            (m) => m.AdminExportHistoryPage,
          ),
      },
      {
        path: 'announcements',
        title: 'Announcements · Wellness Administration',
        canActivate: [permissionGuard('admin.announcements.publish')],
        loadComponent: () =>
          import('./features/administration/communications/admin-communications').then(
            (m) => m.AdminAnnouncementsPage,
          ),
      },
      {
        path: 'announcements/create',
        title: 'Create Announcement · Wellness Administration',
        canActivate: [permissionGuard('admin.announcements.publish')],
        loadComponent: () =>
          import('./features/administration/communications/admin-communications').then(
            (m) => m.AdminAnnouncementEditorPage,
          ),
      },
      {
        path: 'announcements/:announcementId/edit',
        title: 'Edit Announcement · Wellness Administration',
        canActivate: [permissionGuard('admin.announcements.publish')],
        loadComponent: () =>
          import('./features/administration/communications/admin-communications').then(
            (m) => m.AdminAnnouncementEditorPage,
          ),
      },
      {
        path: 'notifications',
        title: 'Notification Policies · Wellness Administration',
        canActivate: [permissionGuard('admin.notifications.configure')],
        loadComponent: () =>
          import('./features/administration/communications/admin-communications').then(
            (m) => m.AdminNotificationsPage,
          ),
      },
      {
        path: 'health-integrations',
        title: 'Health Integrations Monitor · Wellness Administration',
        canActivate: [permissionGuard('admin.health.monitor')],
        loadComponent: () =>
          import('./features/administration/operations/admin-operations').then(
            (m) => m.AdminHealthIntegrationsPage,
          ),
      },
      {
        path: 'support',
        title: 'Employee Support · Wellness Administration',
        canActivate: [permissionGuard('admin.support.manage')],
        loadComponent: () =>
          import('./features/administration/operations/admin-operations').then(
            (m) => m.AdminSupportPage,
          ),
      },
      {
        path: 'system/roles',
        title: 'Roles & Permissions · System Administration',
        canActivate: [permissionGuard('admin.system.roles')],
        loadComponent: () =>
          import('./features/administration/operations/admin-operations').then(
            (m) => m.AdminRolesPage,
          ),
      },
      {
        path: 'system/audit-logs',
        title: 'Audit Logs · System Administration',
        canActivate: [permissionGuard('admin.system.audit')],
        loadComponent: () =>
          import('./features/administration/operations/admin-operations').then(
            (m) => m.AdminAuditLogsPage,
          ),
      },
      {
        path: 'system/settings',
        title: 'System Settings · System Administration',
        canActivate: [permissionGuard('admin.system.settings')],
        loadComponent: () =>
          import('./features/administration/operations/admin-operations').then(
            (m) => m.AdminSystemSettingsPage,
          ),
      },
    ],
  },

  // Catch-all Not Found
  {
    path: '**',
    component: PublicLayout,
    children: [
      {
        path: '',
        title: 'Page Not Found · Ventura County Health & Wellness',
        loadComponent: () =>
          import('./features/public/info-pages/public-info-pages').then((m) => m.NotFoundPage),
      },
    ],
  },
];
