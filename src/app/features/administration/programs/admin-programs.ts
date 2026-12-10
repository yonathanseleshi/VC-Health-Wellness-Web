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
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {daysBetweenInclusive, formatLongDate} from '../../../shared/utilities/date.utils';

@Component({
  selector: 'app-admin-programs-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Program Lifecycle & Rules"
        title="Wellness Programs"
        description="Configure multi-edition wellness programs, eligibility windows, daily step thresholds, and required qualifying-day targets."
      >
        <a
          routerLink="/admin/programs/create"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">add</mat-icon>
          <span>Create Program</span>
        </a>
      </app-page-header>

      <!-- Filter Tabs -->
      <div class="mb-5 flex flex-wrap gap-2">
        @for (st of statusFilters; track st.value) {
          <button
            type="button"
            (click)="selectedStatus.set(st.value)"
            class="px-3.5 py-1.5 text-xs font-semibold border cursor-pointer"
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
                  <span class="text-xs font-mono text-[#4A5568]">{{ item.program.id }} · Rule v{{ item.incentive?.ruleVersion?.version ?? 1 }}</span>
                </div>
                <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">{{ item.program.name }}</h2>
                <p class="text-sm text-[#2D3748] max-w-3xl">{{ item.program.description }}</p>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <a
                  [routerLink]="['/admin/programs', item.program.id, 'edit']"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]"
                  style="border-radius: 2px;"
                >
                  <mat-icon class="icon-sm" aria-hidden="true">edit</mat-icon>
                  <span>Configure</span>
                </a>
              </div>
            </div>

            <div class="mt-4 pt-4 border-t border-[#E6EBF6] grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <div class="text-xs text-[#4A5568]">Program Period</div>
                <div class="font-semibold text-black">
                  @if (item.edition) {
                    {{ formatDate(item.edition.startDate) }} – {{ formatDate(item.edition.endDate) }}
                  } @else {
                    TBD
                  }
                </div>
              </div>
              <div>
                <div class="text-xs text-[#4A5568]">Daily Step Threshold</div>
                <div class="font-semibold text-[#0033A1] tabular-nums">
                  {{ (item.incentive?.ruleVersion?.dailyThreshold ?? 5000) | number }} steps/day
                </div>
              </div>
              <div>
                <div class="text-xs text-[#4A5568]">Required Qualifying Days</div>
                <div class="font-semibold text-[#007934] tabular-nums">
                  {{ item.incentive?.ruleVersion?.requiredQualifyingDays ?? 220 }} of {{ item.edition?.totalProgramDays ?? 273 }} days
                </div>
              </div>
              <div>
                <div class="text-xs text-[#4A5568]">Eligibility</div>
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
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Program Configuration"
        [title]="isEditMode() ? 'Configure Wellness Program' : 'Create Wellness Program'"
        description="Define program dates, eligibility, daily step threshold, and qualifying-day target. Modifying a published program creates an audited new rule version."
        [breadcrumbs]="[
          {label: 'Programs', route: '/admin/programs'},
          {label: isEditMode() ? 'Configure' : 'Create'}
        ]"
      />

      @if (isEditMode()) {
        <div class="mb-5 p-4 bg-[#FEF8E6] border border-[#FBDE80] text-sm text-black flex items-start gap-2.5" style="border-radius: 4px;">
          <mat-icon class="icon-md text-[#0033A1] shrink-0" aria-hidden="true">info</mat-icon>
          <div>
            <strong>Rule Versioning Governance:</strong> Historical qualification calculations remain tied to their effective rule version. Saving changes increments the program rule version in the audit trail.
          </div>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSave('active')" class="bg-white border border-[#CBD5E6] p-6 space-y-6 max-w-4xl" style="border-radius: 4px;">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label for="prog-name" class="block text-sm font-semibold text-black mb-1">Program Name</label>
            <input
              id="prog-name"
              type="text"
              formControlName="name"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div class="md:col-span-2">
            <label for="prog-desc" class="block text-sm font-semibold text-black mb-1">Description</label>
            <textarea
              id="prog-desc"
              rows="3"
              formControlName="description"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            ></textarea>
          </div>

          <div>
            <label for="prog-type" class="block text-sm font-semibold text-black mb-1">Program Type</label>
            <select
              id="prog-type"
              formControlName="programType"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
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
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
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
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="prog-end" class="block text-sm font-semibold text-black mb-1">End Date</label>
            <input
              id="prog-end"
              type="date"
              formControlName="endDate"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="prog-threshold" class="block text-sm font-semibold text-black mb-1">Daily Eligible Step Threshold</label>
            <input
              id="prog-threshold"
              type="number"
              formControlName="dailyThreshold"
              min="500"
              max="50000"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black tabular-nums"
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
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black tabular-nums"
              style="border-radius: 2px;"
            />
          </div>

          <div class="md:col-span-2">
            <label for="prog-elig" class="block text-sm font-semibold text-black mb-1">Eligibility Summary</label>
            <input
              id="prog-elig"
              type="text"
              formControlName="eligibilitySummary"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div class="md:col-span-2">
            <label for="prog-reward" class="block text-sm font-semibold text-black mb-1">Incentive Reward Description</label>
            <input
              id="prog-reward"
              type="text"
              formControlName="rewardSummary"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>
        </div>

        @if (validationError()) {
          <div class="p-3 bg-[#FEF8E6] border border-[#FBDE80] text-sm font-medium text-black" role="alert">
            {{ validationError() }}
          </div>
        }

        <div class="pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
          <a routerLink="/admin/programs" class="text-sm font-semibold text-[#0033A1] hover:underline">
            Cancel
          </a>
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              (click)="onSave('draft')"
              class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] cursor-pointer"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">save</mat-icon>
              <span>Save as Draft</span>
            </button>
            <button
              type="submit"
              class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">publish</mat-icon>
              <span>Save &amp; Publish</span>
            </button>
          </div>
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
  readonly validationError = signal<string | null>(null);

  readonly form = new FormGroup({
    name: new FormControl('2028 Ventura County Wellness Incentive', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(4)],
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
      validators: [Validators.required, Validators.min(500)],
    }),
    requiredQualifyingDays: new FormControl(220, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
    eligibilitySummary: new FormControl('All active Ventura County employees across all agencies', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    rewardSummary: new FormControl('Annual County Wellness Incentive Qualification (administered via HR/Payroll)', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor() {
    effect(() => {
      const id = this.programId();
      if (!id) return;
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
      }
    });
  }

  onSave(targetStatus: ProgramLifecycleStatus): void {
    this.validationError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.validationError.set('Please complete all required program configuration fields.');
      return;
    }

    const v = this.form.getRawValue();
    if (v.endDate < v.startDate) {
      this.validationError.set('End Date must be on or after Start Date.');
      return;
    }
    const totalDays = daysBetweenInclusive(v.startDate, v.endDate);
    if (v.requiredQualifyingDays > totalDays) {
      this.validationError.set(
        `Required qualifying days (${v.requiredQualifyingDays}) cannot exceed total program days (${totalDays}).`,
      );
      return;
    }

    const actor = this.auth.currentEmployee();
    this.store.saveProgramConfiguration(
      {
        id: this.programId(),
        ...v,
        status: targetStatus,
      },
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );

    void this.router.navigate(['/admin/programs']);
  }
}

@Component({
  selector: 'app-admin-incentives-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Incentive Governance & Verification"
        title="Incentives & Qualification Queue"
        description="Review employee incentive achievement, verification, and final approval statuses. Activity achievement, verification, and external HR/Payroll disbursement remain strictly distinct."
      />

      <div class="mb-6 p-4 bg-[#E6EBF6] border border-[#8099D0] text-sm text-black" style="border-radius: 4px;">
        <strong>2027 Program Status (In Progress):</strong> As of July 15, 2027 (Day 196 of 273), no employee can have reached 220 qualifying days yet. The verification queue below manages finalized 2026 program records and governance workflows. No monetary payment processing occurs in this platform.
      </div>

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="px-5 py-4 border-b border-[#CBD5E6] flex flex-wrap items-center justify-between gap-2">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
            Qualification Verification Queue ({{ queueRows().length }})
          </h2>
          <div class="flex items-center gap-2">
            <label for="qual-filter" class="text-xs font-semibold text-[#2D3748]">Filter Status:</label>
            <select
              id="qual-filter"
              [value]="statusFilter()"
              (change)="onFilterChange($event)"
              class="px-2.5 py-1.5 text-xs border border-[#8099D0] bg-white text-black"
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
                    <div class="text-xs font-mono text-[#4A5568]">{{ row.eeid }}</div>
                  </td>
                  <td class="px-4 py-3 text-xs font-mono">{{ row.qual.editionId }}</td>
                  <td class="px-4 py-3 text-right font-semibold tabular-nums">
                    {{ row.qual.qualifyingDaysSnapshot }} / 220
                  </td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="formatStatus(row.qual.status)"
                      [tone]="statusTone(row.qual.status)"
                    />
                  </td>
                  <td class="px-4 py-3 text-xs text-[#2D3748]">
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
                  <td colspan="6" class="px-4 py-8 text-center text-[#4A5568]">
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
  private readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);

  readonly statusFilter = signal<string>('all');

  readonly queueRows = computed(() => {
    const f = this.statusFilter();
    const empMap = new Map(this.store.employees().map((e) => [e.id, e]));
    return this.store
      .qualifications()
      .filter((q) => f === 'all' || q.status === f)
      .map((qual) => {
        const emp = empMap.get(qual.employeeId);
        return {
          qual,
          employeeName: emp ? `${emp.firstName} ${emp.lastName}` : qual.employeeId,
          eeid: emp?.employeeNumber ?? qual.employeeId,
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
