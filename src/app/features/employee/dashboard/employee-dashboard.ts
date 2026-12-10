import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {
  ActivityRepository,
  CommunicationRepository,
  HealthRepository,
  ProgramRepository,
} from '../../../data-access/repositories/wellness-repositories';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {StepProgressRing} from '../../../design-system/charts/step-progress-ring/step-progress-ring';
import {WeeklyActivityChart} from '../../../design-system/charts/weekly-activity-chart/weekly-activity-chart';
import {IncentiveProgressCard} from '../../../design-system/components/incentive-progress-card/incentive-progress-card';
import {formatLongDate} from '../../../shared/utilities/date.utils';
import {
  determineActivityCoverageState,
  satisfiesStepThreshold,
} from '../../../domain/rules/activity-incentive.rules';

@Component({
  selector: 'app-employee-dashboard',
  imports: [
    DecimalPipe,
    RouterLink,
    MatIconModule,
    PageHeader,
    StatusLabel,
    StepProgressRing,
    WeeklyActivityChart,
    IncentiveProgressCard,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        [kicker]="formattedDate()"
        [title]="'Welcome back, ' + firstName()"
        description="Here's your wellness progress for today. All figures reflect synchronized eligible activity from the shared backend."
      >
        <a
          routerLink="/app/activity"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#BFCCE8] whitespace-nowrap"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">calendar_month</mat-icon>
          <span>Activity History</span>
        </a>
        <a
          routerLink="/app/rewards"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">emoji_events</mat-icon>
          <span>2027 Incentive</span>
        </a>
      </app-page-header>

      <!-- Primary Row: Today's Steps + 2027 Incentive Progress -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <!-- Daily Activity Card -->
        <section
          class="lg:col-span-6 bg-white border border-[#CBD5E6] p-6 flex flex-col justify-between"
          style="border-radius: 4px;"
          aria-labelledby="daily-activity-heading"
        >
          <div>
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p class="cov-subheading uppercase text-xs tracking-wider text-[#007934]">
                  Today's Eligible Activity
                </p>
                <h2 id="daily-activity-heading" class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mt-0.5">
                  Daily Step Progress
                </h2>
              </div>
              <app-status-label
                [label]="todayGoalAchieved() ? 'Daily Goal Achieved' : 'In Progress'"
                [icon]="todayGoalAchieved() ? 'check_circle' : 'directions_walk'"
                [tone]="todayGoalAchieved() ? 'forest' : 'ocean'"
              />
            </div>

            <div class="mt-5 flex flex-col sm:flex-row items-center gap-6">
              <app-step-progress-ring
                [steps]="todayActivity()?.eligibleCount ?? null"
                [goal]="dailyThreshold()"
                [size]="188"
              />

              <div class="flex-1 w-full space-y-3">
                <div class="p-3 bg-[#E6F2EB] border border-[#BFDECC]" style="border-radius: 2px;">
                  <div class="text-xs font-semibold uppercase tracking-wide text-[#007934]">
                    Goal Status
                  </div>
                  <div class="text-sm font-medium text-black mt-0.5">
                    @if (todayGoalAchieved()) {
                      You've reached today's {{ dailyThreshold() | number }}-step requirement ({{ todayPercent() | number: '1.1-1' }}%).
                    } @else if (todayActivity()?.eligibleCount !== null && todayActivity()?.eligibleCount !== undefined) {
                      {{ (dailyThreshold() - (todayActivity()?.eligibleCount ?? 0)) | number }} steps remaining toward today's goal.
                    } @else {
                      No synchronized activity received yet for today.
                    }
                  </div>
                </div>

                <dl class="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt class="text-xs text-[#4A5568]">Daily Requirement</dt>
                    <dd class="font-semibold text-black tabular-nums">{{ dailyThreshold() | number }} eligible steps</dd>
                  </div>
                  <div>
                    <dt class="text-xs text-[#4A5568]">Activity Status</dt>
                    <dd class="font-semibold text-black">{{ todayValidationLabel() }}</dd>
                  </div>
                  <div class="col-span-2">
                    <dt class="text-xs text-[#4A5568]">Last Synchronized</dt>
                    <dd class="font-medium text-[#2D3748]">
                      {{ lastSyncDisplay() }}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          <div class="mt-5 pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
            <span class="text-xs text-[#4A5568]">
              Source: {{ todayActivity()?.sourceSummary || 'Awaiting mobile health sync' }}
            </span>
            <a
              routerLink="/app/activity"
              class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline whitespace-nowrap"
            >
              <span>View Activity</span>
              <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
            </a>
          </div>
        </section>

        <!-- Wellness Incentive Progress Card (Light Tinted) -->
        <div class="lg:col-span-6">
          <app-incentive-progress-card
            [progress]="incentiveProgress()"
            programName="2027 Wellness Incentive"
            [statusLabel]="incentiveStatusLabel()"
          />
        </div>
      </div>

      <!-- Recent 7-Day Activity Chart -->
      <section class="mt-6 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;" aria-labelledby="recent-activity-heading">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p class="cov-subheading uppercase text-xs tracking-wider text-[#007934]">
              7-Day Summary (July 9 – July 15, 2027)
            </p>
            <h2 id="recent-activity-heading" class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              Recent Daily Activity
            </h2>
          </div>
          <a
            routerLink="/app/activity"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#BFCCE8] whitespace-nowrap"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">history</mat-icon>
            <span>Full Activity History</span>
          </a>
        </div>

        <app-weekly-activity-chart
          [days]="recentSevenDays()"
          [goal]="dailyThreshold()"
          (selectDate)="onOpenActivityDate($event)"
        />
      </section>

      <!-- Bottom Row: Health Connection Summary + Recent Announcements -->
      <div class="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Health Connection Summary -->
        <section class="lg:col-span-5 bg-white border border-[#CBD5E6] p-6 flex flex-col justify-between" style="border-radius: 4px;" aria-labelledby="health-conn-heading">
          <div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="cov-subheading uppercase text-xs tracking-wider text-[#007934]">
                  Mobile Integration Status
                </p>
                <h2 id="health-conn-heading" class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mt-0.5">
                  Health Connections
                </h2>
              </div>
              <app-status-label
                [label]="syncStatusLabel()"
                [icon]="healthConn()?.syncStatus === 'recently_synced' ? 'sync' : 'sync_problem'"
                [tone]="healthConn()?.syncStatus === 'recently_synced' ? 'forest' : 'sun'"
              />
            </div>

            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex justify-between gap-2 pb-2 border-b border-[#E6EBF6]">
                <dt class="text-[#4A5568]">Reported Platform</dt>
                <dd class="font-semibold text-black">{{ platformDisplayName() }}</dd>
              </div>
              <div class="flex justify-between gap-2 pb-2 border-b border-[#E6EBF6]">
                <dt class="text-[#4A5568]">Last Successful Sync</dt>
                <dd class="font-medium text-black">{{ lastSyncDisplay() }}</dd>
              </div>
              <div class="flex justify-between gap-2">
                <dt class="text-[#4A5568]">Historical Coverage</dt>
                <dd class="font-medium text-black">Up to {{ coverage()?.historicalDaysAvailable ?? 0 }} days reported</dd>
              </div>
            </dl>

            <p class="mt-4 p-3 bg-[#F6F8FC] border border-[#E6EBF6] text-xs text-[#2D3748]">
              This Web Portal displays synchronized activity stored on the shared backend. To sync new steps from Apple Health or Android Health Connect, open the Ventura County Health &amp; Wellness mobile app.
            </p>
          </div>

          <div class="mt-4 pt-3 border-t border-[#E6EBF6] flex justify-end">
            <a
              routerLink="/app/health-connections"
              class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline"
            >
              <span>Manage Health Connections</span>
              <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
            </a>
          </div>
        </section>

        <!-- Recent Announcements -->
        <section class="lg:col-span-7 bg-white border border-[#CBD5E6] p-6 flex flex-col justify-between" style="border-radius: 4px;" aria-labelledby="announcements-heading">
          <div>
            <div class="flex items-center justify-between gap-2 mb-4">
              <div>
                <p class="cov-subheading uppercase text-xs tracking-wider text-[#007934]">
                  Ventura County Wellness Team
                </p>
                <h2 id="announcements-heading" class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mt-0.5">
                  Recent Announcements
                </h2>
              </div>
              <a
                routerLink="/app/announcements"
                class="text-sm font-semibold text-[#0033A1] hover:underline whitespace-nowrap"
              >
                View All
              </a>
            </div>

            @if (recentAnnouncements().length === 0) {
              <p class="text-sm text-[#4A5568]">No published announcements at this time.</p>
            } @else {
              <ul class="divide-y divide-[#E6EBF6]">
                @for (ann of recentAnnouncements(); track ann.id) {
                  <li class="py-3 first:pt-0 last:pb-0">
                    <a
                      [routerLink]="['/app/announcements', ann.id]"
                      class="block group focus-visible:outline-2 focus-visible:outline-[#0033A1]"
                    >
                      <div class="flex items-center gap-2 text-xs text-[#4A5568]">
                        <span>{{ formatDate(ann.publishAt.slice(0, 10)) }}</span>
                        <span aria-hidden="true">·</span>
                        <span>{{ ann.editionName || ann.audienceLabel }}</span>
                      </div>
                      <h3 class="mt-0.5 text-base font-semibold text-[#0033A1] group-hover:underline">
                        {{ ann.title }}
                      </h3>
                      <p class="mt-0.5 text-sm text-[#2D3748] line-clamp-2">
                        {{ ann.summary }}
                      </p>
                    </a>
                  </li>
                }
              </ul>
            }
          </div>
        </section>
      </div>
    </div>
  `,
})
export class EmployeeDashboardPage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly activityRepo = inject(ActivityRepository);
  private readonly programRepo = inject(ProgramRepository);
  private readonly healthRepo = inject(HealthRepository);
  private readonly commRepo = inject(CommunicationRepository);
  private readonly router = inject(Router);

  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly firstName = computed(() => this.auth.currentEmployee()?.firstName ?? 'Employee');
  readonly formattedDate = computed(() => `Thursday, ${formatLongDate(this.store.simulatedDate())}`);

  readonly todayActivity = computed(() =>
    this.activityRepo.getEmployeeActivityByDate(this.employeeId(), this.store.simulatedDate()),
  );

  readonly incentiveProgress = computed(() =>
    this.programRepo.getIncentiveProgress(this.employeeId(), 'ED-2027-STEP'),
  );

  readonly dailyThreshold = computed(() => this.incentiveProgress().dailyThreshold);

  readonly todayPercent = computed(() => {
    const steps = this.todayActivity()?.eligibleCount ?? 0;
    const threshold = Math.max(1, this.dailyThreshold());
    return (steps / threshold) * 100;
  });

  readonly todayGoalAchieved = computed(() =>
    satisfiesStepThreshold(this.todayActivity(), this.dailyThreshold(), this.store.simulatedDate()),
  );

  readonly todayValidationLabel = computed(() => {
    const state = determineActivityCoverageState(
      this.todayActivity(),
      this.dailyThreshold(),
      this.store.simulatedDate(),
      this.store.simulatedDate(),
    );
    switch (state) {
      case 'missing':
        return 'Missing Data';
      case 'pending_validation':
        return 'Pending Validation';
      case 'rejected':
        return 'Validation Rejected';
      case 'confirmed_zero':
        return 'Confirmed Zero';
      default:
        return 'Validated Eligible';
    }
  });

  readonly incentiveStatusLabel = computed(() => {
    const p = this.incentiveProgress();
    if (p.qualifyingDays >= p.requiredDays) return 'Activity Requirement Achieved';
    if (p.qualifyingDays === 0) return 'Not Started';
    return 'In Progress';
  });

  readonly recentSevenDays = computed(() => this.activityRepo.getRecentSevenDays(this.employeeId()));

  readonly healthConn = computed(() => this.healthRepo.getConnectionForEmployee(this.employeeId()));
  readonly coverage = computed(() => {
    const conn = this.healthConn();
    return conn ? this.healthRepo.getCoverageForConnection(conn.id) : null;
  });

  readonly platformDisplayName = computed(() => {
    const p = this.healthConn()?.provider;
    if (p === 'apple_healthkit') return 'Apple HealthKit (iOS)';
    if (p === 'android_health_connect') return 'Android Health Connect';
    return 'Not Connected';
  });

  readonly syncStatusLabel = computed(() => {
    const s = this.healthConn()?.syncStatus;
    switch (s) {
      case 'recently_synced':
        return 'Recently Synchronized';
      case 'sync_delayed':
        return 'Synchronization Delayed';
      case 'sync_failed':
        return 'Synchronization Failed';
      case 'historical_access_limited':
        return 'Historical Access Limited';
      case 'setup_required':
        return 'Setup Required';
      default:
        return 'Status Unavailable';
    }
  });

  readonly lastSyncDisplay = computed(() => {
    const ts = this.healthConn()?.lastSyncAt;
    if (!ts) return 'No synchronization recorded';
    return 'July 15, 2027 at 2:18 PM PT';
  });

  readonly recentAnnouncements = computed(() =>
    this.commRepo.getPublishedAnnouncementsForEmployee(this.employeeId()).slice(0, 3),
  );

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }

  onOpenActivityDate(isoDate: string): void {
    void this.router.navigate(['/app/activity', isoDate]);
  }
}
