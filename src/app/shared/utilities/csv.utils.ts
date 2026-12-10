import {EmployeeStepExportRow} from '../../domain/reporting/reporting.models';
import {formatStakeholderCsvDate} from './date.utils';

/**
 * Mitigates spreadsheet formula injection for externally supplied text fields
 * and applies RFC 4180 CSV quoting/escaping.
 */
export function sanitizeAndEscapeCsvCell(rawValue: string | number | null | undefined): string {
  if (rawValue === null || rawValue === undefined) {
    return '';
  }

  if (typeof rawValue === 'number') {
    return String(rawValue);
  }

  let value = rawValue;
  const trimmedStart = value.trimStart();
  if (
    trimmedStart.startsWith('=') ||
    trimmedStart.startsWith('+') ||
    trimmedStart.startsWith('-') ||
    trimmedStart.startsWith('@') ||
    trimmedStart.startsWith('\t') ||
    trimmedStart.startsWith('\r')
  ) {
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
 */
export function buildStakeholderEmployeeStepsCsv(
  rows: EmployeeStepExportRow[],
  orderedIsoDates: string[],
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
    const fixedValues = [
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
          // Missing/pending represented as blank; confirmed zero represented as 0
          return val === null || val === undefined ? '' : val;
        })
      : [row.totalEligibleStepsInRange];

    return [...fixedValues, ...dynamicValues]
      .map((cell) => sanitizeAndEscapeCsvCell(cell))
      .join(',');
  });

  // Prefix UTF-8 BOM matching stakeholder Sample Export.csv
  return '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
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
