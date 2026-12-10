import {
  AgencyParticipationSummary,
  EmployeeStepExportRow,
  ReportType,
} from '../../domain/reporting/reporting.models';
import {formatStakeholderCsvDate} from './date.utils';

/**
 * Mitigates common spreadsheet formula-injection patterns for text fields
 * and applies RFC 4180 CSV quoting/escaping.
 * Note: Spreadsheet applications vary in import behavior; this mitigation reduces
 * formula-execution risk in Excel/Sheets but does not guarantee absolute protection
 * across all external spreadsheet software.
 */
export function sanitizeAndEscapeCsvCell(rawValue: string | number | null | undefined): string {
  if (rawValue === null || rawValue === undefined) {
    return '';
  }

  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? String(rawValue) : '';
  }

  let value = rawValue;
  const trimmedStart = value.trimStart();
  const startsWithControlChar = value.startsWith('\t') || value.startsWith('\r') || value.startsWith('\n');
  const startsWithFormulaTrigger =
    trimmedStart.startsWith('=') ||
    trimmedStart.startsWith('+') ||
    trimmedStart.startsWith('-') ||
    trimmedStart.startsWith('@');

  if (startsWithControlChar || startsWithFormulaTrigger) {
    value = `'${value}`;
  }

  if (
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r')
  ) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
}

/**
 * Generates the stakeholder-contract employee-per-row CSV string with UTF-8 BOM:
 * EEID,Username,First Name,Last Name,Date Range,"# days 5,000+",1/2/2027,1/3/2027,...
 *
 * Conventions:
 * - "# days 5,000+" is always the fixed 5,000-step stakeholder reporting metric.
 * - Missing, pending-validation, rejected, and future dates export as blank ("").
 * - Confirmed zero activity exports as 0.
 * - EEID is preserved as a string (leading zeros preserved in CSV text; external
 *   spreadsheet auto-import may strip leading zeros if columns are not imported as text).
 */
export function buildStakeholderEmployeeStepsCsv(
  rows: readonly EmployeeStepExportRow[],
  orderedIsoDates: readonly string[],
  includeDailyColumns: boolean,
): string {
  const fixedHeaders = [
    'EEID',
    'Username',
    'First Name',
    'Last Name',
    'Date Range',
    '# days 5,000+',
  ];

  const dynamicHeaders = includeDailyColumns
    ? orderedIsoDates.map((iso) => formatStakeholderCsvDate(iso))
    : ['Total Eligible Steps'];

  const headerLine = [...fixedHeaders, ...dynamicHeaders]
    .map((h) => sanitizeAndEscapeCsvCell(h))
    .join(',');

  const dataLines = rows.map((row) => {
    const fixedValues: (string | number)[] = [
      row.eeid,
      row.username,
      row.firstName,
      row.lastName,
      row.dateRangeLabel,
      row.qualifyingDaysInRange,
    ];

    const dynamicValues = includeDailyColumns
      ? orderedIsoDates.map((iso) => {
          const val = row.dailyStepsByDate[iso];
          return val === null || val === undefined ? '' : val;
        })
      : [row.totalEligibleStepsInRange];

    return [...fixedValues, ...dynamicValues]
      .map((cell) => sanitizeAndEscapeCsvCell(cell))
      .join(',');
  });

  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
}

/**
 * Generates report-specific CSV output matched to the selected ReportType so no
 * report ever exports mismatched columns under a misleading report title.
 */
export function buildReportCsvByType(params: {
  reportType: ReportType;
  rows: readonly EmployeeStepExportRow[];
  orderedIsoDates: readonly string[];
  includeDailyColumns: boolean;
  agencySummaries?: readonly AgencyParticipationSummary[];
}): {csv: string; columnCount: number; rowCount: number} {
  const {reportType, rows, orderedIsoDates, includeDailyColumns, agencySummaries = []} = params;

  if (reportType === 'employee_daily_steps') {
    return {
      csv: buildStakeholderEmployeeStepsCsv(rows, orderedIsoDates, includeDailyColumns),
      columnCount: 6 + (includeDailyColumns ? orderedIsoDates.length : 1),
      rowCount: rows.length,
    };
  }

  if (reportType === 'incentive_qualification') {
    const headers = [
      'EEID',
      'Username',
      'First Name',
      'Last Name',
      'Agency',
      'Department',
      'Program Qualifying Days',
      'Required Qualifying Days',
      'Remaining Qualifying Days',
      'Qualification Status',
    ];
    const lines = [
      headers.map(sanitizeAndEscapeCsvCell).join(','),
      ...rows.map((r) =>
        [
          r.eeid,
          r.username,
          r.firstName,
          r.lastName,
          r.agencyName,
          r.departmentName,
          r.programQualifyingDays,
          r.programRequiredDays,
          Math.max(0, r.programRequiredDays - r.programQualifyingDays),
          r.programQualificationStatus,
        ]
          .map(sanitizeAndEscapeCsvCell)
          .join(','),
      ),
    ];
    return {csv: '\uFEFF' + lines.join('\r\n'), columnCount: headers.length, rowCount: rows.length};
  }

  if (reportType === 'agency_participation') {
    const headers = [
      'Agency Code',
      'Agency Name',
      'Registered Employees',
      'Active 2027 Participants',
      'Achieving Daily Goal Today',
      'Recent Sync Coverage Count',
      'Recent Sync Coverage %',
      'Avg Qualifying Days',
    ];
    const lines = [
      headers.map(sanitizeAndEscapeCsvCell).join(','),
      ...agencySummaries.map((ag) =>
        [
          ag.agencyCode,
          ag.agencyName,
          ag.totalEmployees,
          ag.activeParticipants,
          ag.achievedTodayCount,
          ag.recentlySyncedCount,
          ag.totalEmployees > 0
            ? `${((ag.recentlySyncedCount / ag.totalEmployees) * 100).toFixed(1)}%`
            : '0.0%',
          ag.averageQualifyingDays,
        ]
          .map(sanitizeAndEscapeCsvCell)
          .join(','),
      ),
    ];
    return {
      csv: '\uFEFF' + lines.join('\r\n'),
      columnCount: headers.length,
      rowCount: agencySummaries.length,
    };
  }

  if (reportType === 'missing_activity') {
    const headers = [
      'EEID',
      'Username',
      'First Name',
      'Last Name',
      'Agency',
      'Date Range',
      'Missing Days',
      'Pending Validation Days',
      'Confirmed Zero Days',
      'Sync Status',
    ];
    const filtered = rows.filter((r) => r.missingDaysInRange > 0 || r.pendingDaysInRange > 0);
    const lines = [
      headers.map(sanitizeAndEscapeCsvCell).join(','),
      ...filtered.map((r) =>
        [
          r.eeid,
          r.username,
          r.firstName,
          r.lastName,
          r.agencyName,
          r.dateRangeLabel,
          r.missingDaysInRange,
          r.pendingDaysInRange,
          r.confirmedZeroDaysInRange,
          r.syncStatus,
        ]
          .map(sanitizeAndEscapeCsvCell)
          .join(','),
      ),
    ];
    return {
      csv: '\uFEFF' + lines.join('\r\n'),
      columnCount: headers.length,
      rowCount: filtered.length,
    };
  }

  // sync_status
  const headers = [
    'EEID',
    'Username',
    'First Name',
    'Last Name',
    'Agency',
    'Health Platform',
    'Sync Status',
    'Missing Days in Range',
  ];
  const lines = [
    headers.map(sanitizeAndEscapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.eeid,
        r.username,
        r.firstName,
        r.lastName,
        r.agencyName,
        r.syncProvider,
        r.syncStatus,
        r.missingDaysInRange,
      ]
        .map(sanitizeAndEscapeCsvCell)
        .join(','),
    ),
  ];
  return {csv: '\uFEFF' + lines.join('\r\n'), columnCount: headers.length, rowCount: rows.length};
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
