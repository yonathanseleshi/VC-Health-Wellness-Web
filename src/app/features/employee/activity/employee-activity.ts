import {ChangeDetectionStrategy, Component, computed, inject, input, signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {DecimalPipe} from '@angular/common';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {ActivityRepository} from '../../../data-access/repositories/wellness-repositories';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {StepProgressRing} from '../../../design-system/charts/step-progress-ring/step-progress-ring';
import {ActivityCalendar} from '../../../design-system/components/activity-calendar/activity-calendar';
import {MetricCard} from '../../../design-system/components/metric-card/metric-card';
import {addDaysIso, formatLongDate, formatShortDate} from '../../../shared/utilities/date.utils';
import {DailyActivitySummary} from '../../../domain/activity/activity.models';
import {determineActivityCoverageState} from '../../../domain/rules/activity-incentive.rules';

type ActivityTab = 'overview' | 'history' | 'goals' | 'insights';

@Component({
  selector: 'app-employee-activity-page',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    PageHeader,
    StatusLabel,
    StepProgressRing,
    ActivityCalendar,
    MetricCard,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="My Wellness · Step Tracking"
        title="Activity & History"
        description="Review daily eligible step totals, interactive monthly activity calendars, and personal step goals. Official activity records are synchronized automatically from mobile health platforms."
      />

      <!-- Internal Feature Tabs -->
      <div class="mb-6 flex flex-wrap items-center gap-1 p-1 bg-[#E6EBF6] border border-[#BFCCE8] w-fit" style="border-radius: 2px;" role="tablist" aria-label="Activity sections">
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="activeTab() === 'overview'"
          (click)="activeTab.set('overview')"
          class="px-4 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
          style="border-radius: 2px;"
          [class.bg-[#0033A1]]="activeTab() === 'overview'"
          [class.text-white]="activeTab() === 'overview'"
          [class.text-[#0033A1]]="activeTab() !== 'overview'"
        >
          Overview
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="activeTab() === 'history'"
          (click)="activeTab.set('history')"
          class="px-4 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
          style="border-radius: 2px;"
          [class.bg-[#0033A1]]="activeTab() === 'history'"
          [class.text-white]="activeTab() === 'history'"
          [class.text-[#0033A1]]="activeTab() !== 'history'"
        >
          History &amp; Calendar
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="activeTab() === 'goals'"
          (click)="activeTab.set('goals')"
          class="px-4 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
          style="border-radius: 2px;"
          [class.bg-[#0033A1]]="activeTab() === 'goals'"
          [class.text-white]="activeTab() === 'goals'"
          [class.text-[#0033A1]]="activeTab() !== 'goals'"
        >
          Personal Goals
        </button>
        @if (insightsEnabled()) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="activeTab() === 'insights'"
            (click)="activeTab.set('insights')"
            class="px-4 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
            style="border-radius: 2px;"
            [class.bg-[#0033A1]]="activeTab() === 'insights'"
            [class.text-white]="activeTab() === 'insights'"
            [class.text-[#0033A1]]="activeTab() !== 'insights'"
          >
            Insights
          </button>
        }
      </div>

      <!-- TAB 1: OVERVIEW -->
      @if (activeTab() === 'overview') {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <p class="cov-subheading uppercase text-xs text-[#007934]">Selected Activity Date</p>
                <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
                  {{ formatDate(selectedDate()) }}
                </h2>
              </div>
              <app-status-label
                [label]="selectedStatusInfo().label"
                [icon]="selectedStatusInfo().icon"
                [tone]="selectedStatusInfo().tone"
              />
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-6">
              <app-step-progress-ring
                [steps]="selectedRecord()?.eligibleCount ?? null"
                [goal]="dailyThreshold()"
                [size]="184"
              />

              <dl class="flex-1 w-full space-y-2.5 text-sm">
                <div class="flex justify-between gap-2 py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Recorded Steps</dt>
                  <dd class="font-semibold tabular-nums">
                    @if (selectedRecord()?.recordedCount !== null && selectedRecord()?.recordedCount !== undefined) {
                      {{ selectedRecord()?.recordedCount | number }}
                    } @else {
                      Missing / Not Synchronized
                    }
                  </dd>
                </div>
                <div class="flex justify-between gap-2 py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Eligible Steps (Official)</dt>
                  <dd class="font-semibold text-[#0033A1] tabular-nums">
                    @if (selectedRecord()?.eligibleCount !== null && selectedRecord()?.eligibleCount !== undefined) {
                      {{ selectedRecord()?.eligibleCount | number }}
                    } @else {
                      —
                    }
                  </dd>
                </div>
                <div class="flex justify-between gap-2 py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Daily Program Threshold</dt>
                  <dd class="font-semibold tabular-nums">{{ dailyThreshold() | number }} eligible steps</dd>
                </div>
                <div class="flex justify-between gap-2 py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Activity Source</dt>
                  <dd class="font-medium text-right">{{ selectedRecord()?.sourceSummary || 'None reported' }}</dd>
                </div>
                <div class="flex justify-between gap-2 py-1.5">
                  <dt class="text-[#4A5568]">Synchronized</dt>
                  <dd class="font-medium">{{ selectedRecord()?.lastSyncAt ? 'July 15, 2027 · 2:18 PM PT' : 'Not synchronized' }}</dd>
                </div>
              </dl>
            </div>

            <div class="mt-5 pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
              <span class="text-xs text-[#4A5568]">
                Official steps cannot be manually entered or edited. Identifiable manual health entries are excluded automatically.
              </span>
              <a
                [routerLink]="['/app/activity', selectedDate()]"
                class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline whitespace-nowrap"
              >
                <span>Open Full Day Detail</span>
                <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
              </a>
            </div>
          </section>

          <aside class="lg:col-span-5 space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <app-metric-card
                label="7-Day Total Steps"
                [value]="(weeklySummary().totalEligibleSteps | number) ?? '0'"
                [subtext]="weeklySummary().qualifyingDays + ' of 7 days qualified'"
                icon="directions_walk"
                tone="ocean"
              />
              <app-metric-card
                label="30-Day Avg / Known Day"
                [value]="(monthlySummary().averageStepsPerKnownDay | number) ?? '0'"
                [subtext]="monthlySummary().qualifyingDays + ' qualifying days in 30d'"
                icon="trending_up"
                tone="forest"
              />
            </div>

            <div class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
              <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Quick Date Jump</h3>
              <p class="text-xs text-[#4A5568] mt-1">
                Inspect representative activity states in Maria Rivera's dataset:
              </p>
              <div class="mt-3 flex flex-wrap gap-2">
                <button type="button" (click)="selectedDate.set('2027-07-15')" class="px-3 py-1.5 text-xs font-semibold border border-[#80BC9A] bg-[#E6F2EB] text-black cursor-pointer" style="border-radius: 2px;">
                  Jul 15 (6,420 · Achieved)
                </button>
                <button type="button" (click)="selectedDate.set('2027-07-12')" class="px-3 py-1.5 text-xs font-semibold border border-[#FBDE80] bg-[#FEF8E6] text-black cursor-pointer" style="border-radius: 2px;">
                  Jul 12 (Pending Validation)
                </button>
                <button type="button" (click)="selectedDate.set('2027-07-11')" class="px-3 py-1.5 text-xs font-semibold border border-[#8099D0] cov-pattern-missing text-black cursor-pointer" style="border-radius: 2px;">
                  Jul 11 (Missing Data)
                </button>
                <button type="button" (click)="selectedDate.set('2027-07-03')" class="px-3 py-1.5 text-xs font-semibold border border-[#CBD5E6] bg-white text-black cursor-pointer" style="border-radius: 2px;">
                  Jul 3 (Confirmed Zero)
                </button>
                <button type="button" (click)="selectedDate.set('2027-06-05')" class="px-3 py-1.5 text-xs font-semibold border border-[#8099D0] bg-[#E6EBF6] text-[#0033A1] cursor-pointer" style="border-radius: 2px;">
                  Jun 5 (Manual Excluded)
                </button>
              </div>
            </div>
          </aside>
        </div>
      }

      <!-- TAB 2: HISTORY & CALENDAR -->
      @if (activeTab() === 'history') {
        <div class="space-y-6">
          <app-activity-calendar
            [activities]="allActivities()"
            [simulatedDate]="store.simulatedDate()"
            [selectedDate]="selectedDate()"
            [dailyGoal]="dailyThreshold()"
            (selectDate)="onCalendarSelect($event)"
          />

          <!-- Date Range Filter + Daily Activity List -->
          <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;" data-testid="activity.date-filter">
            <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
              <div>
                <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Daily Activity History</h2>
                <p class="text-sm text-[#2D3748]">
                  Filter synchronized records by date range. Showing {{ filteredHistory().length }} days ({{ filteredSummary().qualifyingDays }} qualifying, {{ filteredSummary().missingDays }} missing).
                </p>
              </div>

              <div class="flex flex-wrap items-end gap-3">
                <div>
                  <label for="hist-start" class="block text-xs font-semibold text-[#2D3748] mb-1">Start Date</label>
                  <input
                    id="hist-start"
                    type="date"
                    [formControl]="filterStartCtrl"
                    min="2027-01-01"
                    max="2027-07-15"
                    class="px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
                    style="border-radius: 2px;"
                  />
                </div>
                <div>
                  <label for="hist-end" class="block text-xs font-semibold text-[#2D3748] mb-1">End Date</label>
                  <input
                    id="hist-end"
                    type="date"
                    [formControl]="filterEndCtrl"
                    min="2027-01-01"
                    max="2027-07-15"
                    class="px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
                    style="border-radius: 2px;"
                  />
                </div>
              </div>
            </div>

            <div class="overflow-x-auto border border-[#CBD5E6]">
              <table class="w-full text-left border-collapse text-sm">
                <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                  <tr>
                    <th class="px-4 py-3 font-semibold">Date</th>
                    <th class="px-4 py-3 font-semibold text-right">Eligible Steps</th>
                    <th class="px-4 py-3 font-semibold text-right">Recorded</th>
                    <th class="px-4 py-3 font-semibold">Status</th>
                    <th class="px-4 py-3 font-semibold">Source Summary</th>
                    <th class="px-4 py-3 font-semibold text-right">Details</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E6EBF6]">
                  @for (row of filteredHistory(); track row.id) {
                    <tr class="hover:bg-[#F6F8FC]">
                      <td class="px-4 py-3 font-medium whitespace-nowrap">{{ formatShort(row.activityDate) }}, 2027</td>
                      <td class="px-4 py-3 text-right font-semibold tabular-nums">
                        @if (row.eligibleCount !== null) {
                          {{ row.eligibleCount | number }}
                        } @else {
                          <span class="text-[#4A5568]">—</span>
                        }
                      </td>
                      <td class="px-4 py-3 text-right tabular-nums text-[#2D3748]">
                        @if (row.recordedCount !== null) {
                          {{ row.recordedCount | number }}
                        } @else {
                          <span class="text-[#4A5568]">—</span>
                        }
                      </td>
                      <td class="px-4 py-3">
                        <app-status-label
                          [label]="describeRecordStatus(row).label"
                          [icon]="describeRecordStatus(row).icon"
                          [tone]="describeRecordStatus(row).tone"
                        />
                      </td>
                      <td class="px-4 py-3 text-[#2D3748] max-w-xs truncate">
                        {{ row.sourceSummary || 'No synchronized activity' }}
                      </td>
                      <td class="px-4 py-3 text-right whitespace-nowrap">
                        <a [routerLink]="['/app/activity', row.activityDate]" class="text-[#0033A1] font-semibold hover:underline">
                          Inspect
                        </a>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>
      }

      <!-- TAB 3: PERSONAL GOALS -->
      @if (activeTab() === 'goals') {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-6 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Manage Personal Step Goal</h2>
            <p class="mt-1 text-sm text-black">
              Set a voluntary personal step target for your own motivation. Personal goals do not modify the official County {{ dailyThreshold() | number }}-step wellness incentive requirement.
            </p>

            <form [formGroup]="goalForm" (ngSubmit)="onSavePersonalGoal()" class="mt-5 space-y-4">
              <div>
                <label for="goal-period" class="block text-sm font-semibold text-black mb-1">Goal Period</label>
                <select
                  id="goal-period"
                  formControlName="periodType"
                  class="w-full px-3 py-2.5 border border-[#8099D0] bg-white text-sm text-black"
                  style="border-radius: 2px;"
                >
                  <option value="daily">Daily Step Goal</option>
                  <option value="weekly">Weekly Step Goal</option>
                </select>
              </div>

              <div>
                <label for="goal-target" class="block text-sm font-semibold text-black mb-1">Target Steps</label>
                <input
                  id="goal-target"
                  type="number"
                  formControlName="targetCount"
                  min="1000"
                  max="100000"
                  step="500"
                  class="w-full px-3 py-2.5 border border-[#8099D0] bg-white text-sm text-black tabular-nums"
                  style="border-radius: 2px;"
                />
                @if (goalForm.controls.targetCount.invalid && goalForm.controls.targetCount.touched) {
                  <p class="mt-1 text-xs font-medium text-black bg-[#FEF8E6] px-2 py-1 border border-[#FBDE80]">
                    Please enter a target between 1,000 and 100,000 steps.
                  </p>
                }
              </div>

              <div class="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  [disabled]="goalForm.invalid"
                  class="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50"
                  style="border-radius: 2px;"
                >
                  <mat-icon class="icon-sm" aria-hidden="true">save</mat-icon>
                  <span>Save Personal Goal</span>
                </button>
                @if (goalSavedBanner()) {
                  <span class="text-sm font-semibold text-[#007934]">Personal goal saved!</span>
                }
              </div>
            </form>
          </section>

          <section class="lg:col-span-6 bg-[#E6EBF6] border border-[#BFCCE8] p-6" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Active Personal Goals</h2>
            <div class="mt-4 space-y-3">
              @for (g of personalGoals(); track g.id) {
                <div class="bg-white border border-[#BFCCE8] p-4" style="border-radius: 4px;">
                  <div class="flex items-center justify-between gap-2">
                    <div class="font-semibold text-black capitalize">{{ g.periodType }} Step Target</div>
                    <app-status-label
                      [label]="g.status === 'active' ? 'Active' : 'Paused'"
                      [tone]="g.status === 'active' ? 'forest' : 'neutral'"
                    />
                  </div>
                  <div class="cov-heading text-3xl font-bold text-[#0033A1] tabular-nums mt-1">
                    {{ g.targetCount | number }} steps
                  </div>
                  <p class="text-xs text-[#2D3748] mt-1">
                    @if (g.periodType === 'daily') {
                      Today's progress: {{ (todaySteps() | number) }} / {{ g.targetCount | number }} steps ({{ ((todaySteps() / g.targetCount) * 100) | number: '1.0-1' }}%)
                    } @else {
                      7-day progress: {{ (weeklySummary().totalEligibleSteps | number) }} / {{ g.targetCount | number }} steps
                    }
                  </p>
                  <div class="mt-3">
                    <button
                      type="button"
                      (click)="store.togglePersonalGoalStatus(g.id)"
                      class="text-xs font-semibold text-[#0033A1] hover:underline cursor-pointer"
                    >
                      {{ g.status === 'active' ? 'Pause Goal' : 'Resume Goal' }}
                    </button>
                  </div>
                </div>
              } @empty {
                <p class="text-sm text-[#2D3748]">No personal goals configured yet. Create one to track personal milestones.</p>
              }
            </div>
          </section>
        </div>
      }

      <!-- TAB 4: OPTIONAL INSIGHTS (Feature-Gated) -->
      @if (activeTab() === 'insights' && insightsEnabled()) {
        <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Personal Activity Insights (Optional FP014)</h2>
          <div class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <app-metric-card
              label="2027 Program Total Steps"
              [value]="(ytdSummary().totalEligibleSteps | number) ?? '0'"
              subtext="Validated eligible steps since Jan 1, 2027"
              tone="ocean"
            />
            <app-metric-card
              label="2027 Daily Average"
              [value]="(ytdSummary().averageStepsPerKnownDay | number) ?? '0'"
              [subtext]="'Across ' + ytdSummary().knownDays + ' known activity days'"
              tone="forest"
            />
            <app-metric-card
              label="Qualifying Day Rate"
              [value]="((ytdSummary().qualifyingDays / Math.max(1, ytdSummary().knownDays)) * 100 | number: '1.1-1') + '%'"
              [subtext]="ytdSummary().qualifyingDays + ' qualifying days achieved'"
              tone="sun"
            />
          </div>
        </section>
      }
    </div>
  `,
})
export class EmployeeActivityPage {
  private readonly auth = inject(AuthService);
  readonly store = inject(WellnessDemoStore);
  private readonly activityRepo = inject(ActivityRepository);
  private readonly router = inject(Router);

  protected readonly Math = Math;

  readonly activeTab = signal<ActivityTab>('overview');
  readonly selectedDate = signal<string>('2027-07-15');
  readonly goalSavedBanner = signal(false);

  readonly filterStartCtrl = new FormControl('2027-06-15', {nonNullable: true});
  readonly filterEndCtrl = new FormControl('2027-07-15', {nonNullable: true});
  private readonly filterStart = toSignal(this.filterStartCtrl.valueChanges, {
    initialValue: this.filterStartCtrl.value,
  });
  private readonly filterEnd = toSignal(this.filterEndCtrl.valueChanges, {
    initialValue: this.filterEndCtrl.value,
  });

  readonly goalForm = new FormGroup({
    periodType: new FormControl<'daily' | 'weekly'>('daily', {nonNullable: true}),
    targetCount: new FormControl<number>(7500, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1000), Validators.max(100000)],
    }),
  });

  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly userId = computed(() => this.auth.currentUserAccount()?.id ?? 'USR-001');
  readonly dailyThreshold = computed(() => this.activityRepo.getActiveDailyThreshold());

  readonly insightsEnabled = computed(
    () => this.store.featureFlags().find((f) => f.key === 'activity_insights')?.enabled ?? false,
  );

  readonly allActivities = computed(() => this.store.getDailyActivities(this.employeeId()));

  readonly selectedRecord = computed(() =>
    this.activityRepo.getEmployeeActivityByDate(this.employeeId(), this.selectedDate()),
  );

  readonly todaySteps = computed(
    () =>
      this.activityRepo.getEmployeeActivityByDate(this.employeeId(), this.store.simulatedDate())
        ?.eligibleCount ?? 0,
  );

  readonly weeklySummary = computed(() =>
    this.activityRepo.computePeriodSummary(
      this.employeeId(),
      addDaysIso(this.store.simulatedDate(), -6),
      this.store.simulatedDate(),
    ),
  );

  readonly monthlySummary = computed(() =>
    this.activityRepo.computePeriodSummary(
      this.employeeId(),
      addDaysIso(this.store.simulatedDate(), -29),
      this.store.simulatedDate(),
    ),
  );

  readonly ytdSummary = computed(() =>
    this.activityRepo.computePeriodSummary(
      this.employeeId(),
      '2027-01-01',
      this.store.simulatedDate(),
    ),
  );

  readonly filteredHistory = computed(() => {
    const start = this.filterStart();
    const end = this.filterEnd();
    return this.allActivities()
      .filter((d) => d.activityDate >= start && d.activityDate <= end)
      .slice()
      .reverse();
  });

  readonly filteredSummary = computed(() =>
    this.activityRepo.computePeriodSummary(
      this.employeeId(),
      this.filterStart(),
      this.filterEnd(),
    ),
  );

  readonly personalGoals = computed(() => this.activityRepo.getPersonalGoals(this.userId()));

  readonly selectedStatusInfo = computed(() => {
    const rec = this.selectedRecord();
    if (!rec) return {label: 'No Record', icon: 'help_outline', tone: 'neutral' as const};
    return this.describeRecordStatus(rec);
  });

  describeRecordStatus(
    rec: DailyActivitySummary,
  ): {label: string; icon: string; tone: 'ocean' | 'forest' | 'sun' | 'neutral'} {
    const state = determineActivityCoverageState(
      rec,
      this.dailyThreshold(),
      this.store.simulatedDate(),
      rec.activityDate,
    );
    switch (state) {
      case 'missing':
        return {label: 'Missing Data', icon: 'help_outline', tone: 'neutral'};
      case 'pending_validation':
        return {label: 'Pending Validation', icon: 'schedule', tone: 'sun'};
      case 'rejected':
        return {label: 'Validation Rejected', icon: 'gpp_bad', tone: 'sun'};
      case 'confirmed_zero':
        return {label: 'Confirmed Zero', icon: 'remove_circle_outline', tone: 'neutral'};
      case 'qualifying':
        return {label: 'Qualifying Day', icon: 'check_circle', tone: 'forest'};
      default:
        return {label: 'Below Daily Goal', icon: 'directions_walk', tone: 'ocean'};
    }
  }

  onCalendarSelect(isoDate: string): void {
    this.selectedDate.set(isoDate);
    void this.router.navigate(['/app/activity', isoDate]);
  }

  onSavePersonalGoal(): void {
    if (this.goalForm.invalid) return;
    const {periodType, targetCount} = this.goalForm.getRawValue();
    this.activityRepo.savePersonalGoal(this.userId(), targetCount, periodType);
    this.goalSavedBanner.set(true);
    setTimeout(() => this.goalSavedBanner.set(false), 2500);
  }

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }

  formatShort(iso: string): string {
    return formatShortDate(iso);
  }
}

@Component({
  selector: 'app-activity-detail-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel, StepProgressRing],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Daily Activity Detail"
        [title]="formattedDate()"
        [breadcrumbs]="[
          {label: 'Activity', route: '/app/activity'},
          {label: formattedDate()}
        ]"
      >
        <a
          routerLink="/app/activity"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">arrow_back</mat-icon>
          <span>Back to Activity</span>
        </a>
      </app-page-header>

      @if (record(); as rec) {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Official Step Summary</h2>
              <app-status-label [label]="statusBadge().label" [icon]="statusBadge().icon" [tone]="statusBadge().tone" />
            </div>

            <div class="flex flex-col sm:flex-row items-center gap-6">
              <app-step-progress-ring [steps]="rec.eligibleCount" [goal]="dailyThreshold()" [size]="180" />

              <dl class="flex-1 w-full space-y-2.5 text-sm">
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Recorded Steps</dt>
                  <dd class="font-semibold tabular-nums">
                    {{ rec.recordedCount !== null ? (rec.recordedCount | number) : 'Not Available' }}
                  </dd>
                </div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Excluded Manual Steps</dt>
                  <dd class="font-semibold tabular-nums">{{ rec.excludedManualCount | number }}</dd>
                </div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Eligible Steps Counted</dt>
                  <dd class="font-bold text-[#0033A1] tabular-nums">
                    {{ rec.eligibleCount !== null ? (rec.eligibleCount | number) : 'Pending / Missing' }}
                  </dd>
                </div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]">
                  <dt class="text-[#4A5568]">Program Threshold</dt>
                  <dd class="font-semibold tabular-nums">{{ dailyThreshold() | number }} steps</dd>
                </div>
                <div class="flex justify-between py-1.5">
                  <dt class="text-[#4A5568]">Source Summary</dt>
                  <dd class="font-medium text-right">{{ rec.sourceSummary || 'No source reported' }}</dd>
                </div>
              </dl>
            </div>

            @if (rec.excludedManualCount > 0) {
              <div class="mt-5 p-4 bg-[#FEF8E6] border border-[#FBDE80] text-sm text-black" style="border-radius: 2px;">
                <strong>Validation Note:</strong> {{ rec.excludedManualCount | number }} manually entered steps reported in health source metadata were automatically excluded under Ventura County incentive rules.
              </div>
            }

            @if (rec.coverageStatus === 'missing') {
              <div class="mt-5 p-4 bg-[#E6EBF6] border border-[#8099D0] text-sm text-black" style="border-radius: 2px;">
                <strong>Missing Activity Data:</strong> No activity data is available for this date. Missing days are not counted as zero steps and do not count as qualifying days. Open your County mobile app to check for historical recovery up to 365 days.
              </div>
            }

            @if (rec.validationStatus === 'pending_validation') {
              <div class="mt-5 p-4 bg-[#FEF8E6] border border-[#FBDE80] text-sm text-black" style="border-radius: 2px;">
                <strong>Pending Validation:</strong> Multiple overlapping wearable sources were detected for this date. While reconciliation is pending, this date does not count toward your official qualifying-day total.
              </div>
            }
          </section>

          <aside class="lg:col-span-5 space-y-4">
            <div class="bg-[#E6EBF6] border border-[#BFCCE8] p-5" style="border-radius: 4px;">
              <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Data Integrity Policy</h3>
              <p class="mt-2 text-sm text-[#2D3748]">
                Official daily step counts are derived exclusively from synchronized Apple HealthKit and Android Health Connect records validated on the shared backend. Employees cannot manually add or alter step counts.
              </p>
              <div class="mt-4">
                <a routerLink="/app/health-connections" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline">
                  <span>Check Health Connections &amp; Sync Status</span>
                  <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
                </a>
              </div>
            </div>
          </aside>
        </div>
      } @else {
        <div class="bg-white border border-[#CBD5E6] p-8 text-center" style="border-radius: 4px;">
          <p class="text-base text-[#2D3748]">No activity summary found for {{ formattedDate() }}.</p>
        </div>
      }
    </div>
  `,
})
export class ActivityDetailPage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly activityRepo = inject(ActivityRepository);

  readonly date = input.required<string>();
  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly formattedDate = computed(() => formatLongDate(this.date()));
  readonly dailyThreshold = computed(() => this.activityRepo.getActiveDailyThreshold());

  readonly record = computed(() =>
    this.activityRepo.getEmployeeActivityByDate(this.employeeId(), this.date()),
  );

  readonly statusBadge = computed(() => {
    const state = determineActivityCoverageState(
      this.record(),
      this.dailyThreshold(),
      this.store.simulatedDate(),
      this.date(),
    );
    switch (state) {
      case 'missing':
        return {label: 'Missing Activity', icon: 'help_outline', tone: 'neutral' as const};
      case 'pending_validation':
        return {label: 'Pending Validation', icon: 'schedule', tone: 'sun' as const};
      case 'rejected':
        return {label: 'Validation Rejected', icon: 'gpp_bad', tone: 'sun' as const};
      case 'confirmed_zero':
        return {label: 'Confirmed Zero Steps', icon: 'remove_circle_outline', tone: 'neutral' as const};
      case 'qualifying':
        return {label: 'Qualifying Day Achieved', icon: 'check_circle', tone: 'forest' as const};
      default:
        return {label: 'Below Daily Threshold', icon: 'directions_walk', tone: 'ocean' as const};
    }
  });
}
