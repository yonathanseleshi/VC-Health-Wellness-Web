import {ChangeDetectionStrategy, Component, computed, input, output, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {DailyActivitySummary} from '../../../domain/activity/activity.models';
import {
  formatMonthYear,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
} from '../../../shared/utilities/date.utils';

interface CalendarCell {
  isoDate: string | null;
  dayNumber: number | null;
  record: DailyActivitySummary | null;
  state:
    | 'empty'
    | 'qualifying'
    | 'below_goal'
    | 'confirmed_zero'
    | 'missing'
    | 'pending'
    | 'future';
  ariaLabel: string;
}

@Component({
  selector: 'app-activity-calendar',
  imports: [DecimalPipe, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;" data-testid="activity.calendar">
      <!-- Month Header -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="prevMonth()"
            class="inline-flex items-center justify-center w-10 h-10 border border-[#CBD5E6] bg-white hover:bg-[#E6EBF6] text-[#0033A1] cursor-pointer"
            style="border-radius: 2px;"
            aria-label="Previous month"
          >
            <mat-icon>chevron_left</mat-icon>
          </button>
          <h3 class="cov-heading uppercase text-2xl font-bold text-[#0033A1] min-w-[160px] text-center">
            {{ monthLabel() }}
          </h3>
          <button
            type="button"
            (click)="nextMonth()"
            class="inline-flex items-center justify-center w-10 h-10 border border-[#CBD5E6] bg-white hover:bg-[#E6EBF6] text-[#0033A1] cursor-pointer"
            style="border-radius: 2px;"
            aria-label="Next month"
          >
            <mat-icon>chevron_right</mat-icon>
          </button>
        </div>

        <button
          type="button"
          (click)="jumpToSimulatedMonth()"
          class="px-3 py-1.5 text-sm font-medium border border-[#8099D0] text-[#0033A1] bg-[#E6EBF6] hover:bg-[#BFCCE8] cursor-pointer whitespace-nowrap"
          style="border-radius: 2px;"
        >
          Current Month (July 2027)
        </button>
      </div>

      <!-- Non-color Legend -->
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4 pb-3 border-b border-[#E6EBF6] text-xs text-black">
        <span class="inline-flex items-center gap-1">
          <mat-icon class="icon-sm text-[#007934]" aria-hidden="true">check_circle</mat-icon>
          Qualifying (&ge; {{ dailyGoal() | number }})
        </span>
        <span class="inline-flex items-center gap-1">
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">directions_walk</mat-icon>
          Below Goal
        </span>
        <span class="inline-flex items-center gap-1">
          <span class="inline-flex items-center justify-center w-4 h-4 border border-[#CBD5E6] font-mono text-[11px] font-bold">0</span>
          Confirmed Zero
        </span>
        <span class="inline-flex items-center gap-1">
          <span class="inline-block w-4 h-4 border border-[#8099D0] cov-pattern-missing"></span>
          Missing Data
        </span>
        <span class="inline-flex items-center gap-1">
          <mat-icon class="icon-sm text-black" aria-hidden="true">schedule</mat-icon>
          Pending Validation
        </span>
        <span class="inline-flex items-center gap-1">
          <span class="inline-block w-4 h-4 border border-dashed border-[#CBD5E6] bg-[#F6F8FC]"></span>
          Future Date
        </span>
      </div>

      <!-- Weekday Headers -->
      <div class="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-xs font-semibold uppercase text-[#4A5568]">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>

      <!-- Calendar Days Grid -->
      <div class="grid grid-cols-7 gap-1.5">
        @for (cell of cells(); track $index) {
          @if (cell.state === 'empty') {
            <div class="h-16 sm:h-20 bg-[#F6F8FC]/50"></div>
          } @else {
            <button
              type="button"
              (click)="cell.isoDate && selectDate.emit(cell.isoDate)"
              [disabled]="cell.state === 'future'"
              [attr.aria-label]="cell.ariaLabel"
              [attr.aria-pressed]="selectedDate() === cell.isoDate"
              class="h-16 sm:h-20 p-1.5 sm:p-2 border text-left flex flex-col justify-between transition-colors cursor-pointer disabled:cursor-default"
              style="border-radius: 2px;"
              [class]="cellClasses(cell)"
            >
              <div class="flex items-center justify-between w-full">
                <span class="text-xs sm:text-sm font-bold tabular-nums leading-none">
                  {{ cell.dayNumber }}
                </span>
                @switch (cell.state) {
                  @case ('qualifying') {
                    <mat-icon class="icon-sm text-[#007934]" aria-hidden="true">check_circle</mat-icon>
                  }
                  @case ('below_goal') {
                    <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">directions_walk</mat-icon>
                  }
                  @case ('pending') {
                    <mat-icon class="icon-sm text-black" aria-hidden="true">schedule</mat-icon>
                  }
                  @case ('missing') {
                    <mat-icon class="icon-sm text-[#4A5568]" aria-hidden="true">help_outline</mat-icon>
                  }
                  @case ('confirmed_zero') {
                    <span class="text-[11px] font-mono font-bold text-[#4A5568]" aria-hidden="true">0</span>
                  }
                }
              </div>

              <div class="text-[11px] sm:text-xs font-medium tabular-nums truncate w-full">
                @switch (cell.state) {
                  @case ('qualifying') {
                    <span class="text-black">{{ cell.record?.eligibleCount | number }}</span>
                  }
                  @case ('below_goal') {
                    <span class="text-[#2D3748]">{{ cell.record?.eligibleCount | number }}</span>
                  }
                  @case ('confirmed_zero') {
                    <span class="text-[#4A5568]">0 steps</span>
                  }
                  @case ('missing') {
                    <span class="text-[#4A5568]">Missing</span>
                  }
                  @case ('pending') {
                    <span class="text-black">Pending</span>
                  }
                  @case ('future') {
                    <span class="text-[#4A5568]">—</span>
                  }
                }
              </div>
            </button>
          }
        }
      </div>
    </div>
  `,
})
export class ActivityCalendar {
  readonly activities = input.required<DailyActivitySummary[]>();
  readonly simulatedDate = input<string>('2027-07-15');
  readonly selectedDate = input<string | null>(null);
  readonly dailyGoal = input<number>(5000);
  readonly selectDate = output<string>();

  readonly currentYear = signal(2027);
  readonly currentMonth = signal(6); // July = 6 (0-indexed)

  readonly monthLabel = computed(() => formatMonthYear(this.currentYear(), this.currentMonth()));

  private readonly recordByDate = computed(() => {
    const map = new Map<string, DailyActivitySummary>();
    for (const r of this.activities()) {
      map.set(r.activityDate, r);
    }
    return map;
  });

  readonly cells = computed<CalendarCell[]>(() => {
    const y = this.currentYear();
    const m = this.currentMonth();
    const firstDow = getFirstWeekdayOfMonth(y, m);
    const totalDays = getDaysInMonth(y, m);
    const map = this.recordByDate();
    const sim = this.simulatedDate();
    const goal = this.dailyGoal();

    const list: CalendarCell[] = [];
    for (let i = 0; i < firstDow; i++) {
      list.push({isoDate: null, dayNumber: null, record: null, state: 'empty', ariaLabel: ''});
    }

    for (let day = 1; day <= totalDays; day++) {
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (iso > sim) {
        list.push({
          isoDate: iso,
          dayNumber: day,
          record: null,
          state: 'future',
          ariaLabel: `${iso}, future date`,
        });
        continue;
      }

      const rec = map.get(iso) ?? null;
      if (!rec || rec.coverageStatus === 'missing') {
        list.push({
          isoDate: iso,
          dayNumber: day,
          record: rec,
          state: 'missing',
          ariaLabel: `${iso}, missing activity data`,
        });
      } else if (rec.validationStatus === 'pending_validation') {
        list.push({
          isoDate: iso,
          dayNumber: day,
          record: rec,
          state: 'pending',
          ariaLabel: `${iso}, pending validation`,
        });
      } else if (rec.coverageStatus === 'confirmed_zero' || rec.eligibleCount === 0) {
        list.push({
          isoDate: iso,
          dayNumber: day,
          record: rec,
          state: 'confirmed_zero',
          ariaLabel: `${iso}, confirmed 0 steps`,
        });
      } else if ((rec.eligibleCount ?? 0) >= goal) {
        list.push({
          isoDate: iso,
          dayNumber: day,
          record: rec,
          state: 'qualifying',
          ariaLabel: `${iso}, ${rec.eligibleCount?.toLocaleString()} steps, qualifying day achieved`,
        });
      } else {
        list.push({
          isoDate: iso,
          dayNumber: day,
          record: rec,
          state: 'below_goal',
          ariaLabel: `${iso}, ${rec.eligibleCount?.toLocaleString()} steps, below daily goal`,
        });
      }
    }

    return list;
  });

  prevMonth(): void {
    if (this.currentMonth() === 0) {
      this.currentMonth.set(11);
      this.currentYear.update((y) => y - 1);
    } else {
      this.currentMonth.update((m) => m - 1);
    }
  }

  nextMonth(): void {
    if (this.currentMonth() === 11) {
      this.currentMonth.set(0);
      this.currentYear.update((y) => y + 1);
    } else {
      this.currentMonth.update((m) => m + 1);
    }
  }

  jumpToSimulatedMonth(): void {
    this.currentYear.set(2027);
    this.currentMonth.set(6);
  }

  cellClasses(cell: CalendarCell): string {
    const isSelected = cell.isoDate !== null && this.selectedDate() === cell.isoDate;
    const selectedRing = isSelected ? 'ring-2 ring-[#0033A1] ring-offset-1 border-[#0033A1]' : '';

    switch (cell.state) {
      case 'qualifying':
        return `bg-[#E6F2EB] border-[#80BC9A] hover:bg-[#BFDECC] ${selectedRing}`;
      case 'below_goal':
        return `bg-[#E6EBF6] border-[#BFCCE8] hover:bg-[#BFCCE8] ${selectedRing}`;
      case 'confirmed_zero':
        return `bg-white border-[#CBD5E6] hover:bg-[#F6F8FC] ${selectedRing}`;
      case 'missing':
        return `cov-pattern-missing border-[#8099D0] hover:border-[#0033A1] ${selectedRing}`;
      case 'pending':
        return `cov-pattern-pending border-[#FBDE80] hover:border-[#0033A1] ${selectedRing}`;
      case 'future':
        return 'bg-[#F6F8FC] border-dashed border-[#CBD5E6] text-[#4A5568] opacity-70';
      default:
        return '';
    }
  }
}
