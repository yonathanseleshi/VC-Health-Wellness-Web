/**
 * Timezone-safe ISO date-only (YYYY-MM-DD) arithmetic utilities.
 * Uses UTC midnight math to avoid browser-local DST or offset shifts.
 */

export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const dt = parseIsoDate(isoDate);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatIsoDate(dt);
}

export function daysBetweenInclusive(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso).getTime();
  const end = parseIsoDate(endIso).getTime();
  if (end < start) {
    return 0;
  }
  return Math.floor((end - start) / 86_400_000) + 1;
}

export function enumerateDatesInclusive(startIso: string, endIso: string): string[] {
  const count = daysBetweenInclusive(startIso, endIso);
  const dates: string[] = [];
  for (let i = 0; i < count; i++) {
    dates.push(addDaysIso(startIso, i));
  }
  return dates;
}

/** Format ISO YYYY-MM-DD as M/D/YYYY to match stakeholder Sample Export.csv headers */
export function formatStakeholderCsvDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${m}/${d}/${y}`;
}

/** Human readable date e.g., "July 15, 2027" */
export function formatLongDate(isoDate: string): string {
  const dt = parseIsoDate(isoDate);
  return dt.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Human readable short date e.g., "Jul 15" */
export function formatShortDate(isoDate: string): string {
  const dt = parseIsoDate(isoDate);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Short weekday e.g., "Thu" */
export function formatWeekdayShort(isoDate: string): string {
  const dt = parseIsoDate(isoDate);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  });
}

/** Month & Year label e.g., "July 2027" */
export function formatMonthYear(year: number, monthIndex0: number): string {
  const dt = new Date(Date.UTC(year, monthIndex0, 1));
  return dt.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getDaysInMonth(year: number, monthIndex0: number): number {
  return new Date(Date.UTC(year, monthIndex0 + 1, 0)).getUTCDate();
}

export function getFirstWeekdayOfMonth(year: number, monthIndex0: number): number {
  return new Date(Date.UTC(year, monthIndex0, 1)).getUTCDay();
}
