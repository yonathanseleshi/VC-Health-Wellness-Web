export type ReportType =
  | 'employee_daily_steps'
  | 'incentive_qualification'
  | 'agency_participation'
  | 'missing_activity'
  | 'sync_status';

export type DateRangePreset =
  | 'sample_17_days'
  | 'last_30_days'
  | 'full_2027_program'
  | 'custom'
  | 'all_available_totals';

export interface ReportFilterConfig {
  reportType: ReportType;
  preset: DateRangePreset;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  includeDailyColumns: boolean;
  agencyId: string; // 'all' or org unit ID
  departmentId: string; // 'all' or dept unit ID
  programEditionId: string;
  employeeSearch: string;
  qualificationFilter:
    | 'all'
    | 'on_track'
    | 'needs_attention'
    | 'achieved_or_verified'
    | 'no_activity';
}

/** DM082 EmployeeStepExportRow — Pivoted CSV projection */
export interface EmployeeStepExportRow {
  employeeId: string;
  eeid: string;
  username: string;
  firstName: string;
  lastName: string;
  agencyName: string;
  departmentName: string;
  dateRangeLabel: string;
  qualifyingDaysInRange: number;
  programQualifyingDays: number;
  totalEligibleStepsInRange: number;
  missingDaysInRange: number;
  dailyStepsByDate: Record<string, number | null>;
}

/** DM080 ReportExportJob */
export interface ReportExportJob {
  id: string;
  reportType: ReportType;
  reportTypeLabel: string;
  dateRangeLabel: string;
  filterSummary: string;
  requestedAt: string;
  requestedBy: string;
  status: 'completed' | 'failed';
  recordCount: number;
  columnCount: number;
  filename: string;
  csvPayload: string;
}

/** DM078 AdminDashboardMetrics (Derived Read Model) */
export interface AdminDashboardMetrics {
  asOfDate: string;
  registeredEmployees: number;
  activeEmployees: number;
  activeProgramParticipants: number;
  achievingDailyGoalToday: number;
  satisfyingIncentive2027: number;
  verifiedHistorical2026: number;
  pendingVerificationCount: number;
  recentSyncCoverageCount: number;
  recentSyncCoveragePercent: number;
  syncAssistanceRequiredCount: number;
  activeProgramsCount: number;
  openSupportCasesCount: number;
  agencySummaries: AgencyParticipationSummary[];
}

export interface AgencyParticipationSummary {
  agencyId: string;
  agencyName: string;
  agencyCode: string;
  totalEmployees: number;
  activeParticipants: number;
  recentlySyncedCount: number;
  achievedTodayCount: number;
  averageQualifyingDays: number;
}

/** DM088 AuditEvent */
export interface AuditEvent {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  resourceType:
    | 'program'
    | 'announcement'
    | 'report_export'
    | 'incentive_qualification'
    | 'notification_policy'
    | 'support_case'
    | 'system_setting';
  resourceId: string;
  summary: string;
  outcome: 'success' | 'denied';
  occurredAt: string;
}

/** DM090 FeatureFlag */
export interface FeatureFlag {
  key:
    | 'activity_insights'
    | 'achievements'
    | 'challenges'
    | 'leaderboards'
    | 'groups'
    | 'community'
    | 'employee_messaging';
  name: string;
  description: string;
  enabled: boolean;
  classification: 'Optional' | 'Proposed';
}
