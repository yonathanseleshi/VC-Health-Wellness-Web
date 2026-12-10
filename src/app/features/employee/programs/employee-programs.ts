import {ChangeDetectionStrategy, Component, computed, inject, input, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {ProgramRepository} from '../../../data-access/repositories/wellness-repositories';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {IncentiveProgressCard} from '../../../design-system/components/incentive-progress-card/incentive-progress-card';
import {formatLongDate} from '../../../shared/utilities/date.utils';

@Component({
  selector: 'app-employee-programs-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="My Wellness · Programs"
        title="Wellness Programs"
        description="Explore active, upcoming, and historical Ventura County employee wellness programs."
      />

      <!-- Filter Tabs -->
      <div class="mb-6 flex flex-wrap gap-1 p-1 bg-[#E6EBF6] border border-[#BFCCE8] w-fit" style="border-radius: 2px;">
        @for (tab of tabs; track tab.key) {
          <button
            type="button"
            (click)="filterStatus.set(tab.key)"
            class="px-4 py-2 text-sm font-semibold cursor-pointer whitespace-nowrap"
            style="border-radius: 2px;"
            [class.bg-[#0033A1]]="filterStatus() === tab.key"
            [class.text-white]="filterStatus() === tab.key"
            [class.text-[#0033A1]]="filterStatus() !== tab.key"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @for (item of visiblePrograms(); track item.program.id) {
          <article class="bg-white border border-[#CBD5E6] p-6 flex flex-col justify-between" style="border-radius: 4px;">
            <div>
              <div class="flex flex-wrap items-start justify-between gap-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-[#007934]">
                  {{ item.program.ownerUnit }}
                </span>
                <app-status-label
                  [label]="statusLabel(item.program.status)"
                  [icon]="item.program.status === 'active' ? 'check_circle' : item.program.status === 'upcoming' ? 'event' : 'inventory_2'"
                  [tone]="item.program.status === 'active' ? 'forest' : item.program.status === 'upcoming' ? 'ocean' : 'neutral'"
                />
              </div>

              <h2 class="mt-2 cov-heading uppercase text-2xl font-bold text-[#0033A1]">
                {{ item.program.name }}
              </h2>
              <p class="mt-2 text-sm text-[#2D3748]">{{ item.program.description }}</p>

              <dl class="mt-4 pt-4 border-t border-[#E6EBF6] grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt class="text-xs text-[#4A5568]">Program Dates</dt>
                  <dd class="font-semibold text-black">
                    {{ formatDate(item.edition.startDate) }} – {{ formatDate(item.edition.endDate) }}
                  </dd>
                </div>
                <div>
                  <dt class="text-xs text-[#4A5568]">Participation Status (Demo)</dt>
                  <dd class="font-semibold text-[#007934]">
                    {{ item.edition.enrollmentMode === 'automatic_all_eligible' ? 'Enrolled (All County Eligible)' : 'Demonstration Opt-In' }}
                  </dd>
                </div>
                @if (item.incentive) {
                  <div class="col-span-2">
                    <dt class="text-xs text-[#4A5568]">Activity Requirement</dt>
                    <dd class="font-medium text-black">
                      {{ item.incentive.ruleVersion.dailyThreshold.toLocaleString() }} eligible steps/day · {{ item.incentive.ruleVersion.requiredQualifyingDays }} qualifying days
                    </dd>
                  </div>
                }
              </dl>
            </div>

            <div class="mt-5 pt-4 border-t border-[#E6EBF6] flex items-center justify-between gap-3">
              <span class="text-xs text-[#4A5568]">{{ item.edition.totalProgramDays }} inclusive days</span>
              <a
                [routerLink]="['/app/programs', item.program.id]"
                class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap"
                style="border-radius: 2px;"
              >
                <span>Program Details</span>
                <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
              </a>
            </div>
          </article>
        } @empty {
          <div class="md:col-span-2 bg-white border border-[#CBD5E6] p-8 text-center text-sm text-[#4A5568]">
            No wellness programs match this filter.
          </div>
        }
      </div>
    </div>
  `,
})
export class EmployeeProgramsPage {
  private readonly programRepo = inject(ProgramRepository);

  readonly filterStatus = signal<'all' | 'active' | 'upcoming' | 'closed'>('all');
  readonly tabs: {key: 'all' | 'active' | 'upcoming' | 'closed'; label: string}[] = [
    {key: 'all', label: 'All Visible Programs'},
    {key: 'active', label: 'Active'},
    {key: 'upcoming', label: 'Upcoming'},
    {key: 'closed', label: 'Historical'},
  ];

  readonly visiblePrograms = computed(() => {
    const f = this.filterStatus();
    return this.programRepo
      .getProgramsWithEditions()
      .filter((p) => p.program.status !== 'draft' && p.program.status !== 'archived')
      .filter((p) => (f === 'all' ? true : p.program.status === f));
  });

  statusLabel(status: string): string {
    if (status === 'active') return 'Active';
    if (status === 'upcoming') return 'Upcoming';
    if (status === 'closed') return 'Historical';
    return status;
  }

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-employee-program-detail-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel, IncentiveProgressCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      @if (item(); as data) {
        <app-page-header
          kicker="Wellness Program Detail"
          [title]="data.program.name"
          [description]="data.program.description"
          [breadcrumbs]="[
            {label: 'Wellness Programs', route: '/app/programs'},
            {label: data.program.name}
          ]"
        >
          <a routerLink="/app/programs" class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]" style="border-radius: 2px;">
            <mat-icon class="icon-sm" aria-hidden="true">arrow_back</mat-icon>
            <span>All Programs</span>
          </a>
        </app-page-header>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 space-y-6">
            @if (data.incentive) {
              <app-incentive-progress-card
                [progress]="progress()"
                [programName]="data.program.name"
                [periodLabel]="formatDate(data.edition.startDate) + ' – ' + formatDate(data.edition.endDate)"
                [statusLabel]="data.program.status === 'closed' ? 'Historical Completed' : 'In Progress'"
                [actionRoute]="'/app/rewards/' + data.incentive.id"
              />
            }

            <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
              <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Program Requirements</h2>
              <ul class="mt-4 space-y-2.5 text-sm text-[#2D3748]">
                <li class="flex items-start gap-2">
                  <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                  <span><strong>Program Period:</strong> {{ formatDate(data.edition.startDate) }} through {{ formatDate(data.edition.endDate) }} ({{ data.edition.totalProgramDays }} inclusive days).</span>
                </li>
                <li class="flex items-start gap-2">
                  <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                  <span><strong>Eligibility:</strong> {{ data.edition.eligibilitySummary }}.</span>
                </li>
                @if (data.incentive) {
                  <li class="flex items-start gap-2">
                    <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                    <span><strong>Daily Threshold:</strong> {{ data.incentive.ruleVersion.dailyThreshold.toLocaleString() }} eligible steps per calendar day (each date counts at most once).</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                    <span><strong>Qualifying Days Needed:</strong> {{ data.incentive.ruleVersion.requiredQualifyingDays }} qualifying days (Rule Version v{{ data.incentive.ruleVersion.version }}).</span>
                  </li>
                }
              </ul>
            </section>
          </div>

          <aside class="lg:col-span-5 space-y-4">
            <div class="bg-[#E6F2EB] border border-[#BFDECC] p-5" style="border-radius: 4px;">
              <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Participation Status</h3>
              <div class="mt-2">
                <app-status-label
                  [label]="data.program.status === 'upcoming' ? 'Upcoming · Demonstration Preview' : 'Participating (Demo)'"
                  icon="how_to_reg"
                  tone="forest"
                />
              </div>
              <p class="mt-3 text-sm text-[#2D3748]">
                Note: Formal enrollment confirmation procedures (automatic vs explicit opt-in) remain subject to stakeholder confirmation prior to production release.
              </p>
            </div>
          </aside>
        </div>
      } @else {
        <p class="text-sm text-[#4A5568]">Program not found.</p>
      }
    </div>
  `,
})
export class EmployeeProgramDetailPage {
  private readonly auth = inject(AuthService);
  private readonly programRepo = inject(ProgramRepository);

  readonly programId = input.required<string>();
  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly item = computed(() => this.programRepo.getProgramById(this.programId()));
  readonly progress = computed(() =>
    this.programRepo.getIncentiveProgress(
      this.employeeId(),
      this.item()?.edition.id ?? 'ED-2027-STEP',
    ),
  );

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-employee-rewards-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel, IncentiveProgressCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="My Wellness · Incentives"
        title="Rewards & Wellness Incentives"
        description="Track your official qualifying days toward the 2027 Ventura County Wellness Incentive and inspect historical verified qualifications."
      />

      <!-- Active 2027 Incentive -->
      <div class="mb-6">
        <app-incentive-progress-card
          [progress]="progress2027()"
          programName="2027 Wellness Incentive"
          statusLabel="In Progress"
          [showAction]="false"
        />
      </div>

      <!-- Qualification Lifecycle Stages -->
      <section class="bg-white border border-[#CBD5E6] p-6 mb-6" style="border-radius: 4px;">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              Qualification Lifecycle Status
            </h2>
            <p class="text-sm text-black">
              Completing {{ progress2027().requiredDays }} qualifying days satisfies the activity requirement; official verification and final incentive approval are handled as distinct stages.
            </p>
          </div>
          <a
            routerLink="/app/rewards/INC-2027-STEP"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap"
            style="border-radius: 2px;"
          >
            <span>2027 Incentive Details</span>
            <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
          </a>
        </div>

        <ol class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          @for (stage of lifecycleStages; track stage.key; let i = $index) {
            <li
              class="p-3 border"
              style="border-radius: 2px;"
              [class.bg-[#E6F2EB]]="i === 0"
              [class.border-[#80BC9A]]="i === 0"
              [class.bg-[#E6EBF6]]="i === 1"
              [class.border-[#0033A1]]="i === 1"
              [class.bg-[#F6F8FC]]="i > 1"
              [class.border-[#CBD5E6]]="i > 1"
            >
              <div class="font-bold text-[#0033A1]">{{ i + 1 }}. {{ stage.label }}</div>
              <div class="mt-1 text-black">
                @if (i === 0) { Completed } @else if (i === 1) { Current Stage ({{ progress2027().qualifyingDays }}/{{ progress2027().requiredDays }}) } @else { Pending }
              </div>
            </li>
          }
        </ol>
      </section>

      <!-- Historical Completed Incentive (2026 Fixture demonstrating Verified Qualification) -->
      <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="cov-subheading uppercase text-xs text-[#007934]">Historical Program Record</p>
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              2026 Step Incentive Qualification
            </h2>
            <p class="text-sm text-black mt-1">
              January 1, 2026 – September 30, 2026 · Completed <strong class="tabular-nums" data-testid="rewards.qualifying-days">{{ progress2026().qualifyingDays }}</strong> of {{ progress2026().requiredDays }} qualifying days ({{ progress2026().progressPercent | number: '1.1-1' }}%).
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <app-status-label
              [label]="qual2026Label()"
              icon="verified"
              tone="forest"
            />
            <a
              routerLink="/app/rewards/INC-2026-STEP"
              class="text-sm font-semibold text-[#0033A1] hover:underline whitespace-nowrap"
            >
              View Record
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class EmployeeRewardsPage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly programRepo = inject(ProgramRepository);

  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly progress2027 = computed(() =>
    this.programRepo.getIncentiveProgress(this.employeeId(), 'ED-2027-STEP'),
  );
  readonly progress2026 = computed(() =>
    this.programRepo.getIncentiveProgress(this.employeeId(), 'ED-2026-STEP'),
  );

  readonly qual2026Label = computed(() => {
    const q = this.store
      .qualifications()
      .find((x) => x.employeeId === this.employeeId() && x.editionId === 'ED-2026-STEP');
    if (!q) return 'No 2026 Record';
    if (q.status === 'final_approved') return 'Final Incentive Approved';
    if (q.status === 'verified_qualification') return 'Verified Qualification';
    if (q.status === 'pending_verification') return 'Pending Verification';
    return 'Closed Below Threshold';
  });

  readonly lifecycleStages = [
    {key: 'not_started', label: 'Enrolled'},
    {key: 'in_progress', label: 'In Progress'},
    {key: 'achieved', label: 'Activity Achieved'},
    {key: 'pending_verification', label: 'Pending Verification'},
    {key: 'verified', label: 'Verified Qualification'},
    {key: 'approved', label: 'Final Approval'},
  ];
}

@Component({
  selector: 'app-employee-reward-detail-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Incentive Detail"
        [title]="incentive().name"
        [breadcrumbs]="[
          {label: 'Rewards', route: '/app/rewards'},
          {label: incentive().name}
        ]"
      >
        <a routerLink="/app/rewards" class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]" style="border-radius: 2px;">
          <mat-icon class="icon-sm" aria-hidden="true">arrow_back</mat-icon>
          <span>Back to Rewards</span>
        </a>
      </app-page-header>

      @if (incentive(); as inc) {
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-8 bg-white border border-[#CBD5E6] p-6 space-y-5" style="border-radius: 4px;">
            <div>
              <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Qualification Criteria</h2>
              <p class="mt-1 text-sm text-[#2D3748]">{{ inc.description }}</p>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-[#E6EBF6] border border-[#BFCCE8]" style="border-radius: 4px;">
              <div>
                <div class="text-xs text-[#2D3748]">Completed Days</div>
                <div class="cov-heading text-3xl font-bold text-[#0033A1] tabular-nums">{{ progress().qualifyingDays }}</div>
              </div>
              <div>
                <div class="text-xs text-[#2D3748]">Required Days</div>
                <div class="cov-heading text-3xl font-bold text-black tabular-nums">{{ progress().requiredDays }}</div>
              </div>
              <div>
                <div class="text-xs text-[#2D3748]">Remaining Needed</div>
                <div class="cov-heading text-3xl font-bold text-black tabular-nums">{{ progress().remainingDays }}</div>
              </div>
              <div>
                <div class="text-xs text-[#2D3748]">Program Days Left</div>
                <div class="cov-heading text-3xl font-bold text-[#007934] tabular-nums">{{ progress().programDaysRemaining }}</div>
              </div>
            </div>

            <div>
              <h3 class="font-semibold text-base text-black">Verification &amp; Distribution Notice</h3>
              <p class="mt-1 text-sm text-[#2D3748]">
                {{ inc.rewardSummary }}
              </p>
              <p class="mt-2 text-xs text-[#4A5568]">
                Each applicable program calendar date counts at most once when validated eligible steps reach {{ inc.ruleVersion.dailyThreshold | number }} or more. Missing or pending-validation dates do not count as qualifying days.
              </p>
            </div>
          </section>

          <aside class="lg:col-span-4 space-y-4">
            <div class="bg-[#FEF8E6] border border-[#FBDE80] p-5" style="border-radius: 4px;">
              <h3 class="cov-heading uppercase text-xl font-bold text-black">Verification Status</h3>
              <div class="mt-2">
                <app-status-label
                  [label]="qualificationStatusLabel()"
                  [icon]="qualification()?.status === 'verified_qualification' || qualification()?.status === 'final_approved' ? 'verified' : 'pending_actions'"
                  [tone]="qualification()?.status === 'verified_qualification' || qualification()?.status === 'final_approved' ? 'forest' : 'sun'"
                />
              </div>
              @if (qualification()?.verifiedBy) {
                <p class="mt-3 text-xs text-black">
                  Verified by {{ qualification()?.verifiedBy }}
                </p>
              }
              <p class="mt-2 text-xs text-[#2D3748]">
                Rule Version v{{ inc.ruleVersion.version }} · Immutable once published.
              </p>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
})
export class EmployeeRewardDetailPage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly programRepo = inject(ProgramRepository);

  readonly rewardId = input.required<string>();
  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');

  readonly incentive = computed(
    () => this.store.incentives().find((i) => i.id === this.rewardId()) ?? this.store.incentives()[0],
  );

  readonly progress = computed(() =>
    this.programRepo.getIncentiveProgress(
      this.employeeId(),
      this.incentive()?.editionId ?? 'ED-2027-STEP',
    ),
  );

  readonly qualification = computed(() =>
    this.store
      .qualifications()
      .find(
        (q) => q.employeeId === this.employeeId() && q.incentiveId === (this.incentive()?.id ?? ''),
      ),
  );

  readonly qualificationStatusLabel = computed(() => {
    const s = this.qualification()?.status;
    switch (s) {
      case 'final_approved':
        return 'Final Approved';
      case 'verified_qualification':
        return 'Verified Qualification';
      case 'pending_verification':
        return 'Pending Verification';
      case 'activity_requirement_achieved':
        return 'Activity Requirement Achieved';
      case 'in_progress':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  });
}
