import {ActivityPeriodSummary, DailyActivitySummary} from '../activity/activity.models';
import {Announcement} from '../communications/communications.models';
import {
  IncentiveDefinition,
  IncentiveProgress,
  IncentiveQualification,
  ProgramEdition,
} from '../programs/programs.models';
import {daysBetweenInclusive} from '../../shared/utilities/date.utils';

export type ActivityCoverageDisplayState =
  | 'future'
  | 'missing'
  | 'pending_validation'
  | 'rejected'
  | 'confirmed_zero'
  | 'qualifying'
  | 'below_threshold';

let idSequence = 0;

/**
 * Generates collision-resistant prototype entity identifiers without relying on
 * same-millisecond Date.now() collisions.
 */
export function createCollisionResistantId(prefix: string): string {
  idSequence += 1;
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    const shortUuid = globalThis.crypto.randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
    return `${prefix}-${shortUuid}-${String(idSequence).padStart(3, '0')}`;
  }
  const timePart = Date.now().toString(36).toUpperCase();
  const randPart = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, '0')
    .toUpperCase();
  return `${prefix}-${timePart}-${randPart}-${String(idSequence).padStart(3, '0')}`;
}

/**
 * Strictly validates a YYYY-MM-DD calendar date string (rejects invalid dates like 2027-02-30).
 */
export function isValidIsoDate(iso: string | null | undefined): boolean {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return false;
  }
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Determines whether a daily activity summary is eligible for threshold evaluation.
 * Excludes future dates, missing coverage, pending validation, rejected records, and null eligible counts.
 */
export function isDailyRecordEligibleForEvaluation(
  record: DailyActivitySummary | null | undefined,
  simulatedDateIso: string,
): boolean {
  if (!record) return false;
  if (!isValidIsoDate(record.activityDate)) return false;
  if (record.activityDate > simulatedDateIso) return false;
  if (record.coverageStatus === 'missing') return false;
  if (record.validationStatus !== 'validated') return false;
  if (record.eligibleCount === null || !Number.isFinite(record.eligibleCount)) return false;
  return record.eligibleCount >= 0;
}

/**
 * Determines whether a daily activity record satisfies a positive daily eligible-step threshold.
 */
export function satisfiesStepThreshold(
  record: DailyActivitySummary | null | undefined,
  threshold: number,
  simulatedDateIso: string,
): boolean {
  if (!Number.isFinite(threshold) || threshold <= 0) return false;
  if (!isDailyRecordEligibleForEvaluation(record, simulatedDateIso)) return false;
  return (record!.eligibleCount ?? 0) >= threshold;
}

/**
 * Classifies a daily activity record into a single authoritative coverage/validation display state.
 * Never coerces null/missing data into confirmed zero.
 */
export function determineActivityCoverageState(
  record: DailyActivitySummary | null | undefined,
  threshold: number,
  simulatedDateIso: string,
  isoDateOverride?: string,
): ActivityCoverageDisplayState {
  const effectiveDate = isoDateOverride ?? record?.activityDate;
  if (effectiveDate && effectiveDate > simulatedDateIso) {
    return 'future';
  }
  if (!record || record.coverageStatus === 'missing') {
    return 'missing';
  }
  if (record.validationStatus === 'rejected') {
    return 'rejected';
  }
  if (record.validationStatus === 'pending_validation') {
    return 'pending_validation';
  }
  if (record.coverageStatus === 'confirmed_zero' || record.eligibleCount === 0) {
    return 'confirmed_zero';
  }
  if (record.eligibleCount !== null && record.eligibleCount >= threshold) {
    return 'qualifying';
  }
  return 'below_threshold';
}

/**
 * Deduplicates daily activity records by calendar date so duplicate records for the
 * same date are never double-counted. Prefers validated records over pending/missing/rejected.
 */
export function deduplicateDailyActivitiesByDate(
  records: readonly DailyActivitySummary[],
): Map<string, DailyActivitySummary> {
  const precedence = (rec: DailyActivitySummary): number => {
    if (rec.validationStatus === 'validated' && rec.coverageStatus !== 'missing' && rec.eligibleCount !== null) {
      return 4;
    }
    if (rec.validationStatus === 'pending_validation') return 3;
    if (rec.validationStatus === 'rejected') return 2;
    return 1;
  };

  const byDate = new Map<string, DailyActivitySummary>();
  for (const rec of records) {
    if (!isValidIsoDate(rec.activityDate)) continue;
    const existing = byDate.get(rec.activityDate);
    if (!existing) {
      byDate.set(rec.activityDate, rec);
      continue;
    }
    const existingScore = precedence(existing);
    const nextScore = precedence(rec);
    if (
      nextScore > existingScore ||
      (nextScore === existingScore && (rec.eligibleCount ?? -1) > (existing.eligibleCount ?? -1))
    ) {
      byDate.set(rec.activityDate, rec);
    }
  }
  return byDate;
}

/**
 * Counts distinct qualifying calendar dates within [startDate, min(endDate, simulatedDateIso)]
 * satisfying the given positive step threshold.
 */
export function countDistinctQualifyingDates(
  records: readonly DailyActivitySummary[],
  startDate: string,
  endDate: string,
  simulatedDateIso: string,
  threshold: number,
): {count: number; qualifyingDates: string[]; missingDates: string[]} {
  if (
    !isValidIsoDate(startDate) ||
    !isValidIsoDate(endDate) ||
    !isValidIsoDate(simulatedDateIso) ||
    endDate < startDate ||
    !Number.isFinite(threshold) ||
    threshold <= 0
  ) {
    return {count: 0, qualifyingDates: [], missingDates: []};
  }

  const effectiveEnd = endDate < simulatedDateIso ? endDate : simulatedDateIso;
  const byDate = deduplicateDailyActivitiesByDate(records);
  const qualifyingDates: string[] = [];
  const missingDates: string[] = [];

  for (const [isoDate, rec] of byDate.entries()) {
    if (isoDate < startDate || isoDate > effectiveEnd) continue;
    if (rec.coverageStatus === 'missing') {
      missingDates.push(isoDate);
    } else if (satisfiesStepThreshold(rec, threshold, simulatedDateIso)) {
      qualifyingDates.push(isoDate);
    }
  }

  qualifyingDates.sort();
  missingDates.sort();
  return {count: qualifyingDates.length, qualifyingDates, missingDates};
}

/**
 * Computes an aggregate ActivityPeriodSummary over [startIso, endIso] using a specified daily threshold.
 * Deduplicates dates and excludes future dates from evaluation.
 */
export function computeActivityPeriodSummary(
  employeeId: string,
  records: readonly DailyActivitySummary[],
  startIso: string,
  endIso: string,
  simulatedDateIso: string,
  dailyThreshold: number,
): ActivityPeriodSummary {
  const byDate = deduplicateDailyActivitiesByDate(records);
  let totalEligibleSteps = 0;
  let knownDays = 0;
  let missingDays = 0;
  let confirmedZeroDays = 0;
  let pendingDays = 0;
  let qualifyingDays = 0;

  for (const [isoDate, d] of byDate.entries()) {
    if (isoDate < startIso || isoDate > endIso || isoDate > simulatedDateIso) continue;

    if (d.coverageStatus === 'missing') {
      missingDays++;
    } else if (d.validationStatus === 'pending_validation') {
      pendingDays++;
    } else if (d.validationStatus === 'rejected') {
      // Excluded from eligible totals and qualifying days
    } else if (d.coverageStatus === 'confirmed_zero') {
      confirmedZeroDays++;
      knownDays++;
    } else if (d.validationStatus === 'validated' && d.eligibleCount !== null) {
      knownDays++;
      totalEligibleSteps += d.eligibleCount;
      if (d.eligibleCount >= dailyThreshold) {
        qualifyingDays++;
      }
    }
  }

  return {
    employeeId,
    rangeStart: startIso,
    rangeEnd: endIso,
    totalEligibleSteps,
    knownDays,
    missingDays,
    confirmedZeroDays,
    pendingDays,
    qualifyingDays,
    averageStepsPerKnownDay: knownDays > 0 ? Math.round(totalEligibleSteps / knownDays) : 0,
  };
}

export interface ProgramConfigValidationInput {
  name: string;
  startDate: string;
  endDate: string;
  dailyThreshold: number;
  requiredQualifyingDays: number;
}

export function validateProgramConfiguration(
  input: ProgramConfigValidationInput,
): {valid: boolean; errors: string[]; totalProgramDays: number} {
  const errors: string[] = [];

  if (!input.name || input.name.trim().length < 3) {
    errors.push('Program name is required and must be at least 3 characters.');
  }

  const startValid = isValidIsoDate(input.startDate);
  const endValid = isValidIsoDate(input.endDate);
  if (!startValid) {
    errors.push('Start date must be a valid calendar date (YYYY-MM-DD).');
  }
  if (!endValid) {
    errors.push('End date must be a valid calendar date (YYYY-MM-DD).');
  }

  let totalProgramDays = 0;
  if (startValid && endValid) {
    if (input.endDate < input.startDate) {
      errors.push('End date must be on or after start date.');
    } else {
      totalProgramDays = daysBetweenInclusive(input.startDate, input.endDate);
    }
  }

  if (!Number.isInteger(input.dailyThreshold) || input.dailyThreshold < 1) {
    errors.push('Daily eligible step threshold must be a positive whole number.');
  }

  if (!Number.isInteger(input.requiredQualifyingDays) || input.requiredQualifyingDays < 1) {
    errors.push('Required qualifying days must be a positive whole number.');
  }

  if (
    totalProgramDays > 0 &&
    Number.isInteger(input.requiredQualifyingDays) &&
    input.requiredQualifyingDays > totalProgramDays
  ) {
    errors.push(
      `Required qualifying days (${input.requiredQualifyingDays}) cannot exceed total program days (${totalProgramDays}).`,
    );
  }

  return {valid: errors.length === 0, errors, totalProgramDays};
}

/**
 * Evaluates IncentiveProgress safely from normalized DailyActivitySummary records and an
 * IncentiveRuleVersion. Never silently falls back to an unrelated program and never produces NaN/Infinity.
 */
export function evaluateIncentiveProgress(params: {
  employeeId: string;
  edition: ProgramEdition | null | undefined;
  incentive: IncentiveDefinition | null | undefined;
  records: readonly DailyActivitySummary[];
  simulatedDateIso: string;
  historicalQualification?: IncentiveQualification | null;
}): IncentiveProgress {
  const {employeeId, edition, incentive, records, simulatedDateIso, historicalQualification} = params;

  if (!edition || !incentive) {
    return {
      employeeId,
      editionId: edition?.id ?? 'INVALID',
      incentiveId: incentive?.id ?? 'INVALID',
      ruleVersionNumber: 0,
      dailyThreshold: 0,
      qualifyingDays: 0,
      requiredDays: 0,
      remainingDays: 0,
      elapsedProgramDays: 0,
      programDaysRemaining: 0,
      missingDays: 0,
      progressPercent: 0,
      displayProgressPercent: 0,
      calculatedAt: simulatedDateIso,
      isValid: false,
      invalidReason: 'Selected program edition or incentive rule definition was not found.',
      canReachFromFutureDaysAlone: false,
      illustrativePaceDays: 0,
    };
  }

  const rule = incentive.ruleVersion;
  const configCheck = validateProgramConfiguration({
    name: edition.name,
    startDate: edition.startDate,
    endDate: edition.endDate,
    dailyThreshold: rule.dailyThreshold,
    requiredQualifyingDays: rule.requiredQualifyingDays,
  });

  if (!configCheck.valid) {
    return {
      employeeId,
      editionId: edition.id,
      incentiveId: incentive.id,
      ruleVersionNumber: rule.version,
      dailyThreshold: rule.dailyThreshold,
      qualifyingDays: 0,
      requiredDays: rule.requiredQualifyingDays,
      remainingDays: Math.max(0, rule.requiredQualifyingDays),
      elapsedProgramDays: 0,
      programDaysRemaining: 0,
      missingDays: 0,
      progressPercent: 0,
      displayProgressPercent: 0,
      calculatedAt: simulatedDateIso,
      isValid: false,
      invalidReason: configCheck.errors.join(' '),
      canReachFromFutureDaysAlone: false,
      illustrativePaceDays: 0,
    };
  }

  const totalProgramDays = configCheck.totalProgramDays;
  const requiredDays = rule.requiredQualifyingDays;

  // Closed historical editions rely on their finalized qualification snapshot when present
  if (edition.status === 'closed' && historicalQualification) {
    const qDays = Math.max(0, historicalQualification.qualifyingDaysSnapshot);
    const pct = Number(((qDays / requiredDays) * 100).toFixed(2));
    return {
      employeeId,
      editionId: edition.id,
      incentiveId: incentive.id,
      ruleVersionNumber: rule.version,
      dailyThreshold: rule.dailyThreshold,
      qualifyingDays: qDays,
      requiredDays,
      remainingDays: Math.max(0, requiredDays - qDays),
      elapsedProgramDays: totalProgramDays,
      programDaysRemaining: 0,
      missingDays: 0,
      progressPercent: pct,
      displayProgressPercent: Math.min(100, pct),
      calculatedAt: simulatedDateIso,
      isValid: true,
      invalidReason: null,
      canReachFromFutureDaysAlone: qDays >= requiredDays,
      illustrativePaceDays: requiredDays,
    };
  }

  const elapsedProgramDays =
    simulatedDateIso < edition.startDate
      ? 0
      : simulatedDateIso > edition.endDate
        ? totalProgramDays
        : daysBetweenInclusive(edition.startDate, simulatedDateIso);

  const programDaysRemaining = Math.max(0, totalProgramDays - elapsedProgramDays);

  const distinctResult = countDistinctQualifyingDates(
    records,
    edition.startDate,
    edition.endDate,
    simulatedDateIso,
    rule.dailyThreshold,
  );

  const qualifyingDays = distinctResult.count;
  const remainingDays = Math.max(0, requiredDays - qualifyingDays);
  const progressPercent = Number(((qualifyingDays / requiredDays) * 100).toFixed(2));
  const illustrativePaceDays = Math.round((elapsedProgramDays / totalProgramDays) * requiredDays);

  return {
    employeeId,
    editionId: edition.id,
    incentiveId: incentive.id,
    ruleVersionNumber: rule.version,
    dailyThreshold: rule.dailyThreshold,
    qualifyingDays,
    requiredDays,
    remainingDays,
    elapsedProgramDays,
    programDaysRemaining,
    missingDays: distinctResult.missingDates.length,
    progressPercent,
    displayProgressPercent: Math.min(100, progressPercent),
    calculatedAt: simulatedDateIso,
    isValid: true,
    invalidReason: null,
    canReachFromFutureDaysAlone: remainingDays <= programDaysRemaining,
    illustrativePaceDays,
  };
}

/**
 * Evaluates whether an announcement should be visible to a specific employee at simulatedNowIso.
 * Enforces status === 'published', publishAt <= simulatedNowIso, non-expired, and audience rules.
 */
export function isAnnouncementVisibleToEmployee(params: {
  announcement: Announcement;
  agencyId: string | null;
  enrolledEditionIds: ReadonlySet<string>;
  simulatedNowIso: string;
}): boolean {
  const {announcement, agencyId, enrolledEditionIds, simulatedNowIso} = params;
  if (announcement.status !== 'published') return false;
  if (announcement.publishAt > simulatedNowIso) return false;
  if (announcement.expiresAt && announcement.expiresAt < simulatedNowIso) return false;

  if (announcement.audienceType === 'specific_agency') {
    return Boolean(agencyId && announcement.audienceAgencyId === agencyId);
  }
  if (announcement.audienceType === 'program_participants') {
    if (!announcement.editionId) return enrolledEditionIds.size > 0;
    return enrolledEditionIds.has(announcement.editionId);
  }
  return true;
}
