export type ProgramLifecycleStatus =
  | 'draft'
  | 'upcoming'
  | 'active'
  | 'closed'
  | 'archived';

export type IncentiveQualificationStatus =
  | 'not_started'
  | 'in_progress'
  | 'activity_requirement_achieved'
  | 'pending_verification'
  | 'verified_qualification'
  | 'final_approved';

/** DM038 WellnessProgram */
export interface WellnessProgram {
  id: string;
  name: string;
  description: string;
  programType: 'step_incentive' | 'seasonal_campaign' | 'wellness_initiative';
  status: ProgramLifecycleStatus;
  ownerUnit: string;
  createdAt: string;
  updatedAt: string;
}

/** DM039 ProgramEdition */
export interface ProgramEdition {
  id: string;
  programId: string;
  name: string;
  year: number;
  startDate: string; // Inclusive YYYY-MM-DD
  endDate: string; // Inclusive YYYY-MM-DD
  totalProgramDays: number;
  timezone: string;
  enrollmentMode: 'automatic_all_eligible' | 'employee_opt_in_demo';
  eligibilitySummary: string;
  status: ProgramLifecycleStatus;
}

/** DM041 ProgramParticipation */
export interface ProgramParticipation {
  id: string;
  employeeId: string;
  editionId: string;
  eligibilityStatus: 'eligible' | 'ineligible' | 'pending_review';
  enrollmentStatus: 'enrolled' | 'not_enrolled' | 'completed';
  enrolledAt: string;
}

/** DM042 IncentiveDefinition + DM043 IncentiveRuleVersion */
export interface IncentiveDefinition {
  id: string;
  editionId: string;
  programId: string;
  name: string;
  description: string;
  rewardSummary: string;
  status: ProgramLifecycleStatus;
  ruleVersion: IncentiveRuleVersion;
}

export interface IncentiveRuleVersion {
  id: string;
  incentiveId: string;
  version: number;
  activityTypeCode: 'steps';
  dailyThreshold: number;
  requiredQualifyingDays: number;
  effectiveFrom: string;
  approvalStatus: 'published' | 'draft';
  immutableAfterPublish: boolean;
}

/** DM045 IncentiveProgress (Derived Read Model) */
export interface IncentiveProgress {
  employeeId: string;
  editionId: string;
  incentiveId: string;
  ruleVersionNumber: number;
  dailyThreshold: number;
  qualifyingDays: number;
  requiredDays: number;
  remainingDays: number;
  elapsedProgramDays: number;
  programDaysRemaining: number;
  missingDays: number;
  progressPercent: number;
  displayProgressPercent: number; // capped at 100 for bar visual
  calculatedAt: string;
  isValid: boolean;
  invalidReason: string | null;
  canReachFromFutureDaysAlone: boolean;
  illustrativePaceDays: number;
}

/** DM046 IncentiveQualification */
export interface IncentiveQualification {
  id: string;
  employeeId: string;
  editionId: string;
  incentiveId: string;
  ruleVersionNumber: number;
  status: IncentiveQualificationStatus;
  qualifyingDaysSnapshot: number;
  achievedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  approvedAt: string | null;
  notes: string | null;
}

export interface ProgramWithEdition {
  program: WellnessProgram;
  edition: ProgramEdition;
  incentive: IncentiveDefinition | null;
}
