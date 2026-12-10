export type ReportType =
  | 'employee_daily_steps'
  | 'incentive_qualification'
  | 'agency_participation'
  | 'missing_activity'
  | 'sync_status';

export type DateRangePreset =
  | 'sample_17_days'
  | 'last_30_days'
  | 'program_to_date'
  | 'full_program_period'
  | 'all_available_dates'
  | 'totals_only'
  | 'custom';

export type QualificationCohortFilter =
  | 'all'
  | 'activity_achieved'
  | 'pending_verification'
  | 'verified_qualification'
  | 'in_progress'
  | 'no_qualifying_days'
  | 'has_missing_activity'
  | 'has_confirmed_zero'
  | 'illustrative_behind_pace';

export type ExportDailyCellState =
  | 'validated'
  | 'confirmed_zero'
  | 'missing'
  | 'pending_validation'
  | 'rejected'
  | 'future';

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
  qualificationFilter: QualificationCohortFilter;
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
  /** Fixed stakeholder CSV metric: count of distinct validated days with >= 5,000 eligible steps in range */
  qualifyingDaysInRange: number;
  programQualifyingDays: number;
  programRequiredDays: number;
  programQualificationStatus: string;
  totalEligibleStepsInRange: number;
  missingDaysInRange: number;
  confirmedZeroDaysInRange: number;
  pendingDaysInRange: number;
  syncStatus: string;
  syncProvider: string;
  dailyStepsByDate: Record<string, number | null>;
  dailyStatesByDate?: Record<string, ExportDailyCellState>;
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
