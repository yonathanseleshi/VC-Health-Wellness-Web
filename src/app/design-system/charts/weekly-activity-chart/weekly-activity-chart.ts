import {ChangeDetectionStrategy, Component, computed, input, output} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {DailyActivitySummary} from '../../../domain/activity/activity.models';
import {formatShortDate, formatWeekdayShort} from '../../../shared/utilities/date.utils';

@Component({
  selector: 'app-weekly-activity-chart',
  imports: [DecimalPipe, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4 text-sm text-[#2D3748]">
        <div class="flex flex-wrap items-center gap-4">
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block w-3 h-3 bg-[#007934]" aria-hidden="true"></span>
            Qualifying (&ge; {{ goal() | number }})
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block w-3 h-3 bg-[#0033A1]" aria-hidden="true"></span>
            Below goal
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block w-3 h-3 border border-[#8099D0] cov-pattern-missing" aria-hidden="true"></span>
            Missing data
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="inline-block w-3 h-3 border border-[#FBDE80] cov-pattern-pending" aria-hidden="true"></span>
            Pending validation
          </span>
        </div>
        <span class="font-medium text-[#007934]">
          Goal line: {{ goal() | number }} steps
        </span>
      </div>

      <div class="relative pt-6 pb-2">
        <!-- 5,000-step dashed reference line -->
        <div
          class="absolute left-0 right-0 border-t-2 border-dashed border-[#007934] pointer-events-none z-10"
          [style.bottom.px]="goalLineBottomPx()"
          aria-hidden="true"
        >
          <span class="absolute right-0 -top-5 text-xs font-semibold text-[#007934] bg-white px-1">
            {{ goal() | number }}
          </span>
        </div>

        <div class="grid grid-cols-7 gap-2 sm:gap-3 items-end h-[200px]">
          @for (day of chartDays(); track day.activityDate) {
            <button
              type="button"
              (click)="selectDate.emit(day.activityDate)"
              class="group flex flex-col items-center justify-end h-full focus-visible:outline-2 focus-visible:outline-[#0033A1] cursor-pointer"
              [attr.aria-label]="day.ariaLabel"
            >
              <span class="text-xs font-medium tabular-nums mb-1 text-[#2D3748]">
                @if (day.isMissing) {
                  Missing
                } @else if (day.isPending) {
                  Pending
                } @else {
                  {{ day.displaySteps | number }}
                }
              </span>

              <div class="w-full max-w-[44px] h-[140px] flex items-end justify-center bg-[#F6F8FC] border border-[#E6EBF6] relative overflow-hidden">
                @if (day.isMissing) {
                  <div class="w-full h-full cov-pattern-missing flex items-center justify-center">
                    <mat-icon class="icon-sm text-[#4A5568]" aria-hidden="true">help_outline</mat-icon>
                  </div>
                } @else if (day.isPending) {
                  <div
                    class="w-full cov-pattern-pending border-t-2 border-[#0033A1] flex items-center justify-center"
                    [style.height.%]="day.heightPct"
                  >
                    <mat-icon class="icon-sm text-black" aria-hidden="true">schedule</mat-icon>
                  </div>
                } @else if (day.isConfirmedZero) {
                  <div class="w-full h-1 bg-[#4A5568]" aria-hidden="true"></div>
                } @else {
                  <div
                    class="w-full transition-all duration-200 group-hover:opacity-90"
                    [class.bg-[#007934]]="day.isQualifying"
                    [class.bg-[#0033A1]]="!day.isQualifying"
                    [style.height.%]="day.heightPct"
                  ></div>
                }
              </div>

              <div class="mt-2 flex flex-col items-center leading-tight">
                <span class="text-xs font-semibold text-black">{{ day.weekday }}</span>
                <span class="text-xs text-[#4A5568] tabular-nums">{{ day.shortDate }}</span>
                <span class="mt-0.5 h-4 flex items-center justify-center" aria-hidden="true">
                  @if (day.isQualifying) {
                    <mat-icon class="icon-sm text-[#007934]">check_circle</mat-icon>
                  } @else if (day.isMissing) {
                    <mat-icon class="icon-sm text-[#4A5568]">remove_circle_outline</mat-icon>
                  } @else if (day.isPending) {
                    <mat-icon class="icon-sm text-black">hourglass_top</mat-icon>
                  }
                </span>
              </div>
            </button>
          }
        </div>
      </div>

      <!-- Accessible textual alternative for screen readers -->
      <table class="sr-only">
        <caption>Recent seven-day step activity</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Eligible Steps</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          @for (day of chartDays(); track day.activityDate) {
            <tr>
              <td>{{ day.shortDate }}</td>
              <td>{{ day.isMissing ? 'Missing' : (day.displaySteps | number) }}</td>
              <td>{{ day.statusText }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class WeeklyActivityChart {
  readonly days = input.required<DailyActivitySummary[]>();
  readonly goal = input<number>(5000);
  readonly selectDate = output<string>();

  readonly maxSteps = computed(() => {
    const vals = this.days().map((d) => d.eligibleCount ?? d.recordedCount ?? 0);
    return Math.max(this.goal() * 1.4, ...vals, 8500);
  });

  readonly goalLineBottomPx = computed(() => {
    // Bar container height is 140px + ~52px bottom labels
    const ratio = this.goal() / this.maxSteps();
    return Math.round(54 + ratio * 140);
  });

  readonly chartDays = computed(() => {
    const max = this.maxSteps();
    const g = this.goal();
    return this.days().map((d) => {
      const isMissing = d.coverageStatus === 'missing';
      const isPending = d.validationStatus === 'pending_validation';
      const isConfirmedZero = d.coverageStatus === 'confirmed_zero';
      const displaySteps = isPending ? (d.recordedCount ?? 0) : (d.eligibleCount ?? 0);
      const isQualifying = !isMissing && !isPending && d.validationStatus === 'validated' && (d.eligibleCount ?? 0) >= g;
      const heightPct = isMissing ? 100 : Math.min(100, Math.max(4, Math.round((displaySteps / max) * 100)));
      const statusText = isMissing
        ? 'Missing activity data'
        : isPending
          ? 'Pending validation (not yet counted)'
          : isConfirmedZero
            ? 'Confirmed zero steps'
            : isQualifying
              ? 'Qualifying day achieved'
              : 'Below daily step goal';

      return {
        activityDate: d.activityDate,
        weekday: formatWeekdayShort(d.activityDate),
        shortDate: formatShortDate(d.activityDate),
        isMissing,
        isPending,
        isConfirmedZero,
        isQualifying,
        displaySteps,
        heightPct,
        statusText,
        ariaLabel: `${formatShortDate(d.activityDate)}: ${isMissing ? 'Missing activity data' : displaySteps.toLocaleString() + ' steps'}, ${statusText}. Select for details.`,
      };
    });
  });
}
