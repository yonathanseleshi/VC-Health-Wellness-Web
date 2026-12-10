export type EmploymentStatus = 'active' | 'inactive' | 'separated' | 'on_leave';
export type AccountStatus = 'active' | 'pending_provisioning' | 'suspended' | 'inactive';
export type RoleCode =
  | 'employee'
  | 'wellness_admin'
  | 'support_admin'
  | 'system_admin';

export type PermissionCode =
  | 'employee.portal.access'
  | 'admin.portal.access'
  | 'admin.employees.read'
  | 'admin.employees.manage'
  | 'admin.programs.manage'
  | 'admin.incentives.verify'
  | 'admin.activity.read'
  | 'admin.reports.export'
  | 'admin.announcements.publish'
  | 'admin.notifications.configure'
  | 'admin.health.monitor'
  | 'admin.support.manage'
  | 'admin.system.roles'
  | 'admin.system.audit'
  | 'admin.system.settings';

/** DM001 Employee — Official County employee identity */
export interface Employee {
  id: string;
  employeeNumber: string; // EEID string, preserves leading zeros (e.g., DEMO-001042)
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  employmentStatus: EmploymentStatus;
  directorySource: string;
  lastVerifiedAt: string;
  hireDate: string;
}

/** DM002 UserAccount — Application authentication account */
export interface UserAccount {
  id: string;
  employeeId: string;
  authIssuer: string;
  authSubject: string;
  status: AccountStatus;
  lastSignInAt: string | null;
  createdAt: string;
}

/** DM003 UserProfile — Employee profile preferences */
export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  bio: string | null;
  preferredPronouns: string | null;
  updatedAt: string;
}

/** DM004 OrganizationUnit — County Agency or Department */
export interface OrganizationUnit {
  id: string;
  name: string;
  code: string;
  type: 'agency' | 'department';
  parentId: string | null;
  status: 'active' | 'inactive';
}

/** DM005 EmployeeOrganizationMembership */
export interface EmployeeOrganizationMembership {
  id: string;
  employeeId: string;
  organizationUnitId: string;
  departmentUnitId: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  isPrimary: boolean;
}

/** DM006 Role */
export interface Role {
  id: string;
  code: RoleCode;
  name: string;
  description: string;
  permissions: PermissionCode[];
  status: 'active' | 'inactive';
}

/** DM007 Permission */
export interface Permission {
  id: string;
  code: PermissionCode;
  resource: string;
  action: string;
  description: string;
}

/** DM009 UserRoleAssignment */
export interface UserRoleAssignment {
  id: string;
  userId: string;
  roleCode: RoleCode;
  scopeOrganizationId: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
}

/** DM010 UserPreferences */
export interface UserPreferences {
  userId: string;
  compactDensity: boolean;
  emailDigestEnabled: boolean;
  showPersonalGoalOnDashboard: boolean;
  privacySummaryAcknowledged: boolean;
  privacyNoticeVersion: string;
}

/** DM011 OnboardingProgress */
export interface OnboardingProgress {
  userId: string;
  flowVersion: string;
  currentStep: number;
  completedSteps: number[];
  completedAt: string | null;
  selectedMobilePlatform: 'ios' | 'android' | 'undecided';
}

export interface DemoPersona {
  id: string;
  label: string;
  subtitle: string;
  employeeId: string;
  userId: string;
  roles: RoleCode[];
  defaultPortal: 'employee' | 'admin';
  description: string;
}
