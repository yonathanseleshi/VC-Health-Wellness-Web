import {ChangeDetectionStrategy, Component, computed, effect, inject, input, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {
  IncentiveQualificationStatus,
  ProgramLifecycleStatus,
  WellnessProgram,
} from '../../../domain/programs/programs.models';
import {validateProgramConfiguration} from '../../../domain/rules/activity-incentive.rules';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {FeedbackBanner} from '../../../design-system/components/feedback-banner/feedback-banner';
import {formatLongDate} from '../../../shared/utilities/date.utils';

@Component({
  selector: 'app-admin-programs-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Program Lifecycle & Rules"
        title="Wellness Programs"
        description="Configure multi-edition wellness programs, eligibility windows, daily step thresholds, and required qualifying-day targets. Published and historical program rules are protected from in-place modification."
      >
        <a
          routerLink="/admin/programs/create"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95"
          style="border-radius: 2px;"
          data-testid="programs.create"
        >
          <mat-icon class="icon-sm" aria-hidden="true">add</mat-icon>
          <span>Create Draft Program</span>
        </a>
      </app-page-header>

      <!-- Filter Tabs -->
      <div class="mb-5 flex flex-wrap gap-2">
        @for (st of statusFilters; track st.value) {
          <button
            type="button"
            (click)="selectedStatus.set(st.value)"
            class="px-3.5 py-1.5 text-sm font-semibold border cursor-pointer"
            style="border-radius: 2px;"
            [class.bg-[#0033A1]]="selectedStatus() === st.value"
            [class.text-white]="selectedStatus() === st.value"
            [class.border-[#0033A1]]="selectedStatus() === st.value"
            [class.bg-white]="selectedStatus() !== st.value"
            [class.text-[#0033A1]]="selectedStatus() !== st.value"
            [class.border-[#8099D0]]="selectedStatus() !== st.value"
          >
            {{ st.label }}
          </button>
        }
      </div>

      <div class="space-y-4">
        @for (item of programCards(); track item.program.id) {
          <article class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <app-status-label
                    [label]="item.program.status"
                    [tone]="item.program.status === 'active' ? 'forest' : item.program.status === 'draft' ? 'sun' : 'neutral'"
                  />
                  @if (store.isProgramRuleLocked(item.program.status)) {
                    <app-status-label label="Rules Protected" icon="lock" tone="ocean" />
                  }
                  <span class="text-xs cov-mono text-black">{{ item.program.id }} · Rule v{{ item.incentive?.ruleVersion?.version ?? 1 }}</span>
                </div>
                <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">{{ item.program.name }}</h2>
                <p class="text-sm text-black max-w-3xl">{{ item.program.description }}</p>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <a
                  [routerLink]="['/admin/programs', item.program.id, 'edit']"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]"
                  style="border-radius: 2px;"
                >
                  <mat-icon class="icon-sm" aria-hidden="true">
                    {{ store.isProgramRuleLocked(item.program.status) ? 'visibility' : 'edit' }}
                  </mat-icon>
                  <span>{{ store.isProgramRuleLocked(item.program.status) ? 'Inspect Rules' : 'Edit Draft' }}</span>
                </a>
              </div>
            </div>

            <div class="mt-4 pt-4 border-t border-[#E6EBF6] grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <div class="text-xs font-semibold text-black">Program Period</div>
                <div class="font-medium text-black">
                  @if (item.edition) {
                    {{ formatDate(item.edition.startDate) }} – {{ formatDate(item.edition.endDate) }}
                  } @else {
                    TBD
                  }
                </div>
              </div>
              <div>
                <div class="text-xs font-semibold text-black">Daily Step Threshold</div>
                <div class="font-semibold text-[#0033A1] tabular-nums">
                  {{ (item.incentive?.ruleVersion?.dailyThreshold ?? 0) | number }} steps/day
                </div>
              </div>
              <div>
                <div class="text-xs font-semibold text-black">Required Qualifying Days</div>
                <div class="font-semibold text-[#007934] tabular-nums">
                  {{ item.incentive?.ruleVersion?.requiredQualifyingDays ?? 0 }} of {{ item.edition?.totalProgramDays ?? 0 }} days
                </div>
              </div>
              <div>
                <div class="text-xs font-semibold text-black">Eligibility</div>
                <div class="font-medium text-black">{{ item.edition?.eligibilitySummary ?? 'All active employees' }}</div>
              </div>
            </div>
          </article>
        }
      </div>
    </div>
  `,
})
export class AdminProgramsPage {
  readonly store = inject(WellnessDemoStore);
  readonly selectedStatus = signal<'all' | ProgramLifecycleStatus>('all');

  readonly statusFilters: {value: 'all' | ProgramLifecycleStatus; label: string}[] = [
    {value: 'all', label: 'All Programs'},
    {value: 'active', label: 'Active'},
    {value: 'draft', label: 'Draft'},
    {value: 'closed', label: 'Closed / Historical'},
  ];

  readonly programCards = computed(() => {
    const filter = this.selectedStatus();
    const editions = this.store.editions();
    const incentives = this.store.incentives();
    return this.store
      .programs()
      .filter((p) => filter === 'all' || p.status === filter)
      .map((program) => ({
        program,
        edition: editions.find((e) => e.programId === program.id) ?? null,
        incentive: incentives.find((i) => i.programId === program.id) ?? null,
      }));
  });

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-admin-program-editor-page',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, PageHeader, FeedbackBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Program Configuration"
        [title]="pageTitle()"
        [description]="pageDescription()"
        [breadcrumbs]="[
          {label: 'Programs', route: '/admin/programs'},
          {label: isLockedProgram() ? 'Protected Rules' : isEditMode() ? 'Edit Draft' : 'Create Draft'}
        ]"
      />

      @if (isLockedProgram()) {
        <div class="mb-5">
          <app-feedback-banner
            tone="warning"
            icon="lock"
            title="Published Program Rules Are Protected"
            data-testid="programs.rule-lock-banner"
          >
            <p class="mt-0.5">
              This program is <strong>{{ existingProgram()?.status }}</strong>. Dates, daily step thresholds, and required qualifying days cannot be overwritten in place so active employee calculations and historical audits remain accurate.
            </p>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              @if (existingProgram()?.status === 'active') {
                <button
                  type="button"
                  (click)="onCreateDraftRevision()"
                  data-testid="programs.create-draft-revision"
                  class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
                  style="border-radius: 2px;"
                >
                  <mat-icon class="icon-sm" aria-hidden="true">content_copy</mat-icon>
                  <span>Create Draft Revision for Next Edition</span>
                </button>
              }
              <a routerLink="/admin/programs" class="text-sm font-semibold text-[#0033A1] hover:underline">
                Return to Wellness Programs
              </a>
            </div>
          </app-feedback-banner>
        </div>
      }

      <form
        [formGroup]="form"
        (ngSubmit)="onSave('active')"
        class="bg-white border border-[#CBD5E6] p-6 space-y-6 max-w-4xl"
        style="border-radius: 4px;"
      >
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label for="prog-name" class="block text-sm font-semibold text-black mb-1">Program Name</label>
            <input
              id="prog-name"
              type="text"
              formControlName="name"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>

          <div class="md:col-span-2">
            <label for="prog-desc" class="block text-sm font-semibold text-black mb-1">Description</label>
            <textarea
              id="prog-desc"
              rows="3"
              formControlName="description"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            ></textarea>
          </div>

          <div>
            <label for="prog-type" class="block text-sm font-semibold text-black mb-1">Program Type</label>
            <select
              id="prog-type"
              formControlName="programType"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            >
              <option value="step_incentive">Annual Step Incentive</option>
              <option value="seasonal_campaign">Seasonal Campaign</option>
              <option value="wellness_initiative">Wellness Initiative</option>
            </select>
          </div>

          <div>
            <label for="prog-enroll" class="block text-sm font-semibold text-black mb-1">Enrollment Mode</label>
            <select
              id="prog-enroll"
              formControlName="enrollmentMode"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            >
              <option value="automatic_all_eligible">Automatic (All Eligible Employees)</option>
              <option value="employee_opt_in_demo">Employee Opt-In</option>
            </select>
          </div>

          <div>
            <label for="prog-start" class="block text-sm font-semibold text-black mb-1">Start Date</label>
            <input
              id="prog-start"
              type="date"
              formControlName="startDate"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="prog-end" class="block text-sm font-semibold text-black mb-1">End Date</label>
            <input
              id="prog-end"
              type="date"
              formControlName="endDate"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="prog-threshold" class="block text-sm font-semibold text-black mb-1">Daily Eligible Step Threshold</label>
            <input
              id="prog-threshold"
              type="number"
              formControlName="dailyThreshold"
              min="1"
              max="50000"
              step="1"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black tabular-nums disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="prog-days" class="block text-sm font-semibold text-black mb-1">Required Qualifying Days</label>
            <input
              id="prog-days"
              type="number"
              formControlName="requiredQualifyingDays"
              min="1"
              max="366"
              step="1"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black tabular-nums disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>

          <div class="md:col-span-2">
            <label for="prog-elig" class="block text-sm font-semibold text-black mb-1">Eligibility Summary</label>
            <input
              id="prog-elig"
              type="text"
              formControlName="eligibilitySummary"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>

          <div class="md:col-span-2">
            <label for="prog-reward" class="block text-sm font-semibold text-black mb-1">Incentive Reward Description</label>
            <input
              id="prog-reward"
              type="text"
              formControlName="rewardSummary"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black disabled:bg-[#F6F8FC]"
              style="border-radius: 2px;"
            />
          </div>
        </div>

        @if (validationErrors().length > 0) {
          <app-feedback-banner tone="error" title="Program Configuration Validation Issues">
            <ul class="list-disc pl-5 mt-1 space-y-0.5">
              @for (err of validationErrors(); track err) {
                <li>{{ err }}</li>
              }
            </ul>
          </app-feedback-banner>
        }

        <div class="pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
          <a routerLink="/admin/programs" class="text-sm font-semibold text-[#0033A1] hover:underline">
            Back to Programs
          </a>
          @if (!isLockedProgram()) {
            <div class="flex flex-wrap items-center gap-3">
              <button
                type="button"
                (click)="onSave('draft')"
                data-testid="programs.save-draft"
                class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] cursor-pointer"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">save</mat-icon>
                <span>Save Draft</span>
              </button>
              <button
                type="submit"
                data-testid="programs.publish"
                class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">publish</mat-icon>
                <span>Validate &amp; Publish</span>
              </button>
            </div>
          }
        </div>
      </form>
    </div>
  `,
})
export class AdminProgramEditorPage {
  private readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly programId = input<string | undefined>(undefined);
  readonly isEditMode = computed(() => Boolean(this.programId()));
  readonly existingProgram = computed(() => {
    const id = this.programId();
    if (!id) return null;
    return this.store.programs().find((p) => p.id === id) ?? null;
  });
  readonly isLockedProgram = computed(() => {
    const prog = this.existingProgram();
    return prog ? this.store.isProgramRuleLocked(prog.status) : false;
  });

  readonly pageTitle = computed(() => {
    if (this.isLockedProgram()) return 'Inspect Protected Program Rules';
    return this.isEditMode() ? 'Edit Draft Wellness Program' : 'Create Draft Wellness Program';
  });

  readonly pageDescription = computed(() => {
    if (this.isLockedProgram()) {
      return 'Read-only view of published or historical program rules. Full rule versioning is deferred to production GRD waves; create a draft edition to prepare future changes.';
    }
    return 'Define program dates, eligibility, positive integer daily step threshold, and required qualifying days. All rules are validated prior to saving or publishing.';
  });

  readonly validationErrors = signal<string[]>([]);

  readonly form = new FormGroup({
    name: new FormControl('2028 Ventura County Wellness Incentive', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    description: new FormControl(
      'Annual County employee step wellness program promoting consistent daily movement.',
      {nonNullable: true, validators: [Validators.required]},
    ),
    programType: new FormControl<WellnessProgram['programType']>('step_incentive', {
      nonNullable: true,
    }),
    enrollmentMode: new FormControl<'automatic_all_eligible' | 'employee_opt_in_demo'>(
      'automatic_all_eligible',
      {nonNullable: true},
    ),
    startDate: new FormControl('2028-01-01', {nonNullable: true, validators: [Validators.required]}),
    endDate: new FormControl('2028-09-30', {nonNullable: true, validators: [Validators.required]}),
    dailyThreshold: new FormControl(5000, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    requiredQualifyingDays: new FormControl(220, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    eligibilitySummary: new FormControl('All active Ventura County employees across all agencies', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    rewardSummary: new FormControl(
      'Annual County Wellness Incentive Qualification (administered via HR/Payroll)',
      {nonNullable: true, validators: [Validators.required]},
    ),
  });

  constructor() {
    effect(() => {
      const id = this.programId();
      if (!id) {
        this.form.enable({emitEvent: false});
        return;
      }
      const prog = this.store.programs().find((p) => p.id === id);
      const ed = this.store.editions().find((e) => e.programId === id);
      const inc = this.store.incentives().find((i) => i.programId === id);
      if (prog) {
        this.form.patchValue({
          name: prog.name,
          description: prog.description,
          programType: prog.programType,
          enrollmentMode: ed?.enrollmentMode ?? 'automatic_all_eligible',
          startDate: ed?.startDate ?? '2027-01-01',
          endDate: ed?.endDate ?? '2027-09-30',
          dailyThreshold: inc?.ruleVersion.dailyThreshold ?? 5000,
          requiredQualifyingDays: inc?.ruleVersion.requiredQualifyingDays ?? 220,
          eligibilitySummary: ed?.eligibilitySummary ?? 'All active Ventura County employees',
          rewardSummary: inc?.rewardSummary ?? 'Annual County Wellness Incentive',
        });

        if (this.store.isProgramRuleLocked(prog.status)) {
          this.form.disable({emitEvent: false});
        } else {
          this.form.enable({emitEvent: false});
        }
      }
    });
  }

  onCreateDraftRevision(): void {
    const id = this.programId();
    if (!id) return;
    const actor = this.auth.currentEmployee();
    const res = this.store.createDraftRevisionFromProgram(
      id,
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
    if (res.ok && res.program) {
      void this.router.navigate(['/admin/programs', res.program.id, 'edit']);
    } else {
      this.validationErrors.set(res.errors);
    }
  }

  onSave(targetStatus: ProgramLifecycleStatus): void {
    this.validationErrors.set([]);
    if (this.isLockedProgram()) {
      this.validationErrors.set([
        'Published, active, closed, and archived program rules cannot be modified in place.',
      ]);
      return;
    }

    const v = this.form.getRawValue();
    const check = validateProgramConfiguration({
      name: v.name,
      startDate: v.startDate,
      endDate: v.endDate,
      dailyThreshold: Number(v.dailyThreshold),
      requiredQualifyingDays: Number(v.requiredQualifyingDays),
    });

    if (!check.valid) {
      this.form.markAllAsTouched();
      this.validationErrors.set(check.errors);
      return;
    }

    const actor = this.auth.currentEmployee();
    const result = this.store.saveProgramConfiguration(
      {
        id: this.programId(),
        ...v,
        dailyThreshold: Number(v.dailyThreshold),
        requiredQualifyingDays: Number(v.requiredQualifyingDays),
        status: targetStatus,
      },
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );

    if (!result.ok) {
      this.validationErrors.set(result.errors);
      return;
    }

    void this.router.navigate(['/admin/programs']);
  }
}

@Component({
  selector: 'app-admin-incentives-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel, FeedbackBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Incentive Governance & Verification"
        title="Incentives &amp; Qualification Queue"
        description="Review employee incentive achievement, verification, and final approval statuses. Activity achievement, verification, and external HR/Payroll disbursement remain strictly distinct."
      />

      <div class="mb-6">
        <app-feedback-banner tone="info" title="2027 Program Status (In Progress)">
          As of July 15, 2027 (Day 196 of {{ store.activeProgramRule().totalProgramDays }}), no employee can have reached {{ store.activeProgramRule().requiredQualifyingDays }} qualifying days yet. The verification queue below manages finalized 2026 program records and governance workflows. No monetary payment processing occurs in this platform.
        </app-feedback-banner>
      </div>

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="px-5 py-4 border-b border-[#CBD5E6] flex flex-wrap items-center justify-between gap-2">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
            Qualification Verification Queue ({{ queueRows().length }})
          </h2>
          <div class="flex items-center gap-2">
            <label for="qual-filter" class="text-sm font-semibold text-black">Filter Status:</label>
            <select
              id="qual-filter"
              [value]="statusFilter()"
              (change)="onFilterChange($event)"
              class="px-2.5 py-1.5 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="all">All Statuses</option>
              <option value="pending_verification">Pending Verification</option>
              <option value="verified_qualification">Verified Qualification</option>
              <option value="final_approved">Final Approved</option>
            </select>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Employee</th>
                <th class="px-4 py-3 font-semibold">Edition</th>
                <th class="px-4 py-3 font-semibold text-right">Qualifying Days</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 font-semibold">Verified By</th>
                <th class="px-4 py-3 font-semibold text-right">Governance Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (row of queueRows(); track row.qual.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-3">
                    <a [routerLink]="['/admin/employees', row.qual.employeeId]" class="font-semibold text-[#0033A1] hover:underline">
                      {{ row.employeeName }}
                    </a>
                    <div class="text-xs cov-mono text-black">{{ row.eeid }}</div>
                  </td>
                  <td class="px-4 py-3 text-xs cov-mono">{{ row.qual.editionId }}</td>
                  <td class="px-4 py-3 text-right font-semibold tabular-nums">
                    {{ row.qual.qualifyingDaysSnapshot }} / {{ row.requiredDays }}
                  </td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="formatStatus(row.qual.status)"
                      [tone]="statusTone(row.qual.status)"
                    />
                  </td>
                  <td class="px-4 py-3 text-sm text-black">
                    {{ row.qual.verifiedBy || 'Awaiting review' }}
                  </td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-2">
                      @if (row.qual.status === 'pending_verification') {
                        <button
                          type="button"
                          (click)="updateStatus(row.qual.id, 'verified_qualification')"
                          class="px-3 py-1 bg-[#007934] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                          style="border-radius: 2px;"
                        >
                          Verify
                        </button>
                      }
                      @if (row.qual.status === 'verified_qualification') {
                        <button
                          type="button"
                          (click)="updateStatus(row.qual.id, 'final_approved')"
                          class="px-3 py-1 bg-[#0033A1] text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                          style="border-radius: 2px;"
                        >
                          Final Approve
                        </button>
                      }
                      @if (row.qual.status === 'final_approved') {
                        <span class="inline-flex items-center gap-1 text-xs font-semibold text-[#007934]">
                          <mat-icon class="icon-sm" aria-hidden="true">check_circle</mat-icon>
                          <span>Complete</span>
                        </span>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-4 py-8 text-center text-black">
                    No qualification records match the selected status filter.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
})
export class AdminIncentivesPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);

  readonly statusFilter = signal<string>('all');

  readonly queueRows = computed(() => {
    const f = this.statusFilter();
    const empMap = new Map(this.store.employees().map((e) => [e.id, e]));
    const incByEdition = new Map(this.store.incentives().map((i) => [i.editionId, i]));
    return this.store
      .qualifications()
      .filter((q) => f === 'all' || q.status === f)
      .map((qual) => {
        const emp = empMap.get(qual.employeeId);
        const inc = incByEdition.get(qual.editionId);
        return {
          qual,
          employeeName: emp ? `${emp.firstName} ${emp.lastName}` : qual.employeeId,
          eeid: emp?.employeeNumber ?? qual.employeeId,
          requiredDays: inc?.ruleVersion.requiredQualifyingDays ?? 220,
        };
      });
  });

  onFilterChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  updateStatus(qualificationId: string, nextStatus: IncentiveQualificationStatus): void {
    const actor = this.auth.currentEmployee();
    const note =
      nextStatus === 'verified_qualification'
        ? 'Verified against official synchronized daily activity totals.'
        : 'Final administrative approval recorded for HR incentive coordination.';
    this.store.updateQualificationStatus(
      qualificationId,
      nextStatus,
      note,
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
  }

  formatStatus(status: IncentiveQualificationStatus): string {
    const labels: Record<IncentiveQualificationStatus, string> = {
      not_started: 'Not Started',
      in_progress: 'In Progress',
      activity_requirement_achieved: 'Activity Achieved',
      pending_verification: 'Pending Verification',
      verified_qualification: 'Verified Qualification',
      final_approved: 'Final Approved',
    };
    return labels[status] ?? status;
  }

  statusTone(status: IncentiveQualificationStatus): 'forest' | 'ocean' | 'sun' | 'neutral' {
    if (status === 'final_approved' || status === 'verified_qualification') return 'forest';
    if (status === 'pending_verification') return 'sun';
    if (status === 'activity_requirement_achieved' || status === 'in_progress') return 'ocean';
    return 'neutral';
  }
}
