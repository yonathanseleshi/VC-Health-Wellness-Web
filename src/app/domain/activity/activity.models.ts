export type ActivityCoverageStatus =
  | 'reported'
  | 'confirmed_zero'
  | 'missing'
  | 'pending_sync'
  | 'future';

export type ActivityValidationStatus =
  | 'validated'
  | 'pending_validation'
  | 'rejected'
  | 'manual_excluded'
  | 'unresolved';

/** DM025 ActivityType */
export interface ActivityType {
  id: string;
  code: 'steps';
  name: string;
  unit: 'steps';
  enabled: boolean;
}

/** DM031 DailyActivitySummary */
export interface DailyActivitySummary {
  id: string;
  employeeId: string;
  activityTypeCode: 'steps';
  activityDate: string; // ISO YYYY-MM-DD
  timezone: string;
  recordedCount: number | null; // null if missing
  eligibleCount: number | null; // null if missing or pending
  excludedManualCount: number;
  coverageStatus: ActivityCoverageStatus;
  validationStatus: ActivityValidationStatus;
  sourceSummary: string | null;
  calculationVersion: string;
  calculatedAt: string;
  lastSyncAt: string | null;
}

/** DM032 DailyActivityRevision */
export interface DailyActivityRevision {
  id: string;
  dailySummaryId: string;
  revision: number;
  previousEligibleCount: number | null;
  newEligibleCount: number | null;
  reason: string;
  policyVersion: string;
  calculatedAt: string;
}

/** DM033 ActivityReviewCase */
export interface ActivityReviewCase {
  id: string;
  employeeId: string;
  activityDate: string;
  issueType: 'missing_sync_window' | 'manual_exclusion_inquiry' | 'device_overlap_review';
  status: 'open' | 'under_review' | 'resolved';
  assignedTo: string;
  notes: string;
  createdAt: string;
  resolvedAt: string | null;
}

/** DM034 PersonalGoal */
export interface PersonalGoal {
  id: string;
  userId: string;
  activityTypeCode: 'steps';
  periodType: 'daily' | 'weekly';
  targetCount: number;
  startDate: string;
  endDate: string | null;
  status: 'active' | 'paused' | 'archived';
  updatedAt: string;
}

/** DM035 GoalProgress */
export interface GoalProgress {
  goalId: string;
  periodStart: string;
  periodEnd: string;
  actualCount: number;
  targetCount: number;
  percentComplete: number;
  achieved: boolean;
}

/** DM036 ActivityPeriodSummary */
export interface ActivityPeriodSummary {
  employeeId: string;
  rangeStart: string;
  rangeEnd: string;
  totalEligibleSteps: number;
  knownDays: number;
  missingDays: number;
  confirmedZeroDays: number;
  pendingDays: number;
  qualifyingDays: number;
  averageStepsPerKnownDay: number;
}
