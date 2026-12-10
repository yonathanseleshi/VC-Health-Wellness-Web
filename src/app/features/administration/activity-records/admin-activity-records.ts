import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {ActivityReviewCase} from '../../../domain/activity/activity.models';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {FeedbackBanner} from '../../../design-system/components/feedback-banner/feedback-banner';
import {PaginationBar} from '../../../design-system/components/pagination-bar/pagination-bar';
import {formatLongDate} from '../../../shared/utilities/date.utils';
import {
  isDailyRecordEligibleForEvaluation,
  satisfiesStepThreshold,
} from '../../../domain/rules/activity-incentive.rules';

interface AdminActivityRow {
  id: string;
  employeeId: string;
  eeid: string;
  employeeName: string;
  agencyId: string;
  agencyName: string;
  activityDate: string;
  recordedCount: number | null;
  eligibleCount: number | null;
  excludedManualCount: number;
  coverageStatus: string;
  validationStatus: string;
  sourceSummary: string;
}

@Component({
  selector: 'app-admin-activity-records-page',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    MatIconModule,
    PageHeader,
    StatusLabel,
    FeedbackBanner,
    PaginationBar,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Data Integrity & Audit Controls"
        title="Activity Records"
        description="Inspect synchronized daily step summaries across employees. Official step values are read-only; discrepancies must be escalated through a controlled, audited review case."
      />

      <!-- Policy Banner -->
      <div class="mb-5">
        <app-feedback-banner
          tone="info"
          icon="verified_user"
          title="No Arbitrary Step Editing"
          message="Administrators cannot directly edit employee step counts. Use Open Discrepancy Review to log an audited investigation without mutating source records."
        />
      </div>

      <!-- Filters -->
      <section class="bg-white border border-[#CBD5E6] p-4 mb-5" style="border-radius: 4px;">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label for="ar-search" class="block text-xs font-semibold text-[#2D3748] mb-1">Employee / EEID</label>
            <input
              id="ar-search"
              type="search"
              [value]="employeeSearch()"
              (input)="onSearch($event)"
              placeholder="e.g. Maria or DEMO-001042"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="ar-agency" class="block text-xs font-semibold text-[#2D3748] mb-1">Agency</label>
            <select
              id="ar-agency"
              [value]="agencyFilter()"
              (change)="onAgency($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="all">All Agencies</option>
              @for (ag of store.agencies(); track ag.id) {
                <option [value]="ag.id">{{ ag.name }}</option>
              }
            </select>
          </div>

          <div>
            <label for="ar-date" class="block text-xs font-semibold text-[#2D3748] mb-1">Activity Date</label>
            <input
              id="ar-date"
              type="date"
              [value]="selectedDate()"
              (input)="onDate($event)"
              min="2027-01-01"
              max="2027-07-15"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="ar-status" class="block text-xs font-semibold text-[#2D3748] mb-1">Record State</label>
            <select
              id="ar-status"
              [value]="statusFilter()"
              (change)="onStatus($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="all">All States</option>
              <option value="qualified">Qualifying ({{ activeThreshold() | number }}+)</option>
              <option value="below">Below Threshold (&lt; {{ activeThreshold() | number }})</option>
              <option value="missing">Missing Data</option>
              <option value="pending">Pending Validation</option>
              <option value="manual_excluded">Manual Steps Excluded</option>
            </select>
          </div>

          <div class="flex items-end">
            <div class="text-xs text-[#4A5568]">
              <strong>{{ filteredRecords().length }}</strong> matching records for {{ formatDate(selectedDate()) }}
            </div>
          </div>
        </div>
      </section>

      <!-- Records Table -->
      <section class="bg-white border border-[#CBD5E6] overflow-hidden mb-6" style="border-radius: 4px;">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Employee</th>
                <th class="px-4 py-3 font-semibold">Agency</th>
                <th class="px-4 py-3 font-semibold text-right">Eligible Steps</th>
                <th class="px-4 py-3 font-semibold text-right">Manual Excl.</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 font-semibold">Source</th>
                <th class="px-4 py-3 font-semibold text-right">Review</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (row of pagedRecords(); track row.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-2.5">
                    <a [routerLink]="['/admin/employees', row.employeeId]" class="font-semibold text-[#0033A1] hover:underline">
                      {{ row.employeeName }}
                    </a>
                    <div class="text-xs font-mono text-[#4A5568]">{{ row.eeid }}</div>
                  </td>
                  <td class="px-4 py-2.5 text-xs text-[#2D3748]">{{ row.agencyName }}</td>
                  <td class="px-4 py-2.5 text-right font-semibold tabular-nums">
                    {{ row.eligibleCount !== null ? (row.eligibleCount | number) : '—' }}
                  </td>
                  <td class="px-4 py-2.5 text-right tabular-nums">
                    @if (row.excludedManualCount > 0) {
                      <span class="px-1.5 py-0.5 bg-[#FEF8E6] border border-[#FBDE80] text-xs font-semibold">
                        {{ row.excludedManualCount | number }}
                      </span>
                    } @else {
                      0
                    }
                  </td>
                  <td class="px-4 py-2.5">
                    <app-status-label
                      [label]="recordStatusLabel(row)"
                      [tone]="recordStatusTone(row)"
                    />
                  </td>
                  <td class="px-4 py-2.5 text-xs text-[#4A5568]">{{ row.sourceSummary || 'None' }}</td>
                  <td class="px-4 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      (click)="openReviewModal(row)"
                      class="text-xs font-semibold text-[#0033A1] hover:underline cursor-pointer"
                    >
                      Open Discrepancy Review
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="px-4 py-8 text-center text-[#4A5568]">
                    No activity records match your current filter.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <app-pagination-bar
          [currentPage]="page()"
          [totalItems]="filteredRecords().length"
          [pageSize]="pageSize"
          itemLabel="records"
          (pageChange)="page.set($event)"
        />
      </section>

      <!-- Active Discrepancy Review Cases -->
      <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
        <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mb-3">
          Logged Discrepancy Review Cases ({{ store.activityReviewCases().length }})
        </h2>
        <div class="space-y-2.5">
          @for (c of store.activityReviewCases(); track c.id) {
            <div class="p-3 bg-[#F6F8FC] border border-[#CBD5E6] flex flex-wrap items-start justify-between gap-2 text-sm" style="border-radius: 2px;">
              <div>
                <span class="font-mono text-xs font-semibold text-[#0033A1]">{{ c.id }}</span>
                <span class="mx-2 text-[#4A5568]">·</span>
                <span class="font-semibold text-black">{{ c.employeeId }} on {{ c.activityDate }}</span>
                <p class="text-xs text-[#2D3748] mt-1">{{ c.notes }}</p>
              </div>
              <app-status-label [label]="c.issueType.replaceAll('_', ' ')" tone="sun" />
            </div>
          } @empty {
            <p class="text-sm text-[#4A5568]">No open discrepancy review cases logged yet.</p>
          }
        </div>
      </section>

      <!-- Controlled Discrepancy Review Modal -->
      @if (reviewTarget(); as target) {
        <div class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
          <div class="bg-white border border-[#8099D0] max-w-lg w-full p-6" style="border-radius: 4px;">
            <h3 id="review-modal-title" class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              Open Controlled Discrepancy Review
            </h3>
            <p class="mt-1 text-xs text-[#2D3748]">
              Employee: <strong>{{ target.employeeName }}</strong> ({{ target.eeid }}) · Date: <strong>{{ formatDate(target.activityDate) }}</strong>. Official step counts remain unchanged while reviewed.
            </p>

            <form [formGroup]="reviewForm" (ngSubmit)="submitReview()" class="mt-4 space-y-4">
              <div>
                <label for="rev-type" class="block text-sm font-semibold text-black mb-1">Discrepancy Type</label>
                <select id="rev-type" formControlName="issueType" class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black" style="border-radius: 2px;">
                  <option value="missing_sync_window">Missing / Delayed Mobile Sync</option>
                  <option value="device_overlap_review">Conflicting Wearable Sources</option>
                  <option value="manual_exclusion_inquiry">Manual Step Exclusion Inquiry</option>
                </select>
              </div>
              <div>
                <label for="rev-notes" class="block text-sm font-semibold text-black mb-1">Investigation Notes</label>
                <textarea id="rev-notes" rows="3" formControlName="notes" placeholder="Document employee inquiry or sync evidence..." class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black" style="border-radius: 2px;"></textarea>
              </div>
              <div class="flex justify-end gap-2 pt-2">
                <button type="button" (click)="reviewTarget.set(null)" class="px-4 py-2 bg-white border border-[#CBD5E6] text-sm font-semibold text-[#2D3748] cursor-pointer" style="border-radius: 2px;">
                  Cancel
                </button>
                <button type="submit" [disabled]="reviewForm.invalid" class="px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold cursor-pointer disabled:opacity-50" style="border-radius: 2px;">
                  Log Review Case
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminActivityRecordsPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);
  protected readonly Math = Math;

  readonly employeeSearch = signal('');
  readonly agencyFilter = signal('all');
  readonly selectedDate = signal('2027-07-15');
  readonly statusFilter = signal('all');
  readonly page = signal(1);
  readonly pageSize = 20;

  readonly activeThreshold = computed(() => this.store.activeProgramRule().dailyThreshold);

  readonly reviewTarget = signal<AdminActivityRow | null>(null);
  readonly reviewForm = new FormGroup({
    issueType: new FormControl<ActivityReviewCase['issueType']>('missing_sync_window', {
      nonNullable: true,
    }),
    notes: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
  });

  readonly filteredRecords = computed<AdminActivityRow[]>(() => {
    const date = this.selectedDate();
    const q = this.employeeSearch().trim().toLowerCase();
    const ag = this.agencyFilter();
    const st = this.statusFilter();
    const threshold = this.activeThreshold();
    const simDate = this.store.simulatedDate();

    const rows: AdminActivityRow[] = [];
    for (const emp of this.store.employees()) {
      const agency = this.store.getAgencyForEmployee(emp.id);
      if (ag !== 'all' && agency?.id !== ag) continue;
      if (q) {
        const hay = `${emp.employeeNumber} ${emp.firstName} ${emp.lastName} ${emp.username}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      const rec = this.store.getDailyActivityByDate(emp.id, date);
      if (!rec) continue;

      if (st === 'qualified' && !satisfiesStepThreshold(rec, threshold, simDate)) {
        continue;
      }
      if (
        st === 'below' &&
        !(
          isDailyRecordEligibleForEvaluation(rec, simDate) &&
          rec.eligibleCount !== null &&
          rec.eligibleCount < threshold
        )
      ) {
        continue;
      }
      if (st === 'missing' && rec.coverageStatus !== 'missing') continue;
      if (st === 'pending' && rec.validationStatus !== 'pending_validation') continue;
      if (st === 'manual_excluded' && rec.excludedManualCount <= 0) continue;

      rows.push({
        id: rec.id,
        employeeId: emp.id,
        eeid: emp.employeeNumber,
        employeeName: `${emp.firstName} ${emp.lastName}`,
        agencyId: agency?.id ?? '',
        agencyName: agency?.name ?? 'Unassigned',
        activityDate: rec.activityDate,
        recordedCount: rec.recordedCount,
        eligibleCount: rec.eligibleCount,
        excludedManualCount: rec.excludedManualCount,
        coverageStatus: rec.coverageStatus,
        validationStatus: rec.validationStatus,
        sourceSummary: rec.sourceSummary ?? '',
      });
    }
    return rows;
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredRecords().length / this.pageSize)));
  readonly pagedRecords = computed(() => {
    const p = Math.min(this.page(), this.totalPages());
    const start = (p - 1) * this.pageSize;
    return this.filteredRecords().slice(start, start + this.pageSize);
  });

  onSearch(e: Event): void {
    this.employeeSearch.set((e.target as HTMLInputElement).value);
    this.page.set(1);
  }
  onAgency(e: Event): void {
    this.agencyFilter.set((e.target as HTMLSelectElement).value);
    this.page.set(1);
  }
  onDate(e: Event): void {
    this.selectedDate.set((e.target as HTMLInputElement).value);
    this.page.set(1);
  }
  onStatus(e: Event): void {
    this.statusFilter.set((e.target as HTMLSelectElement).value);
    this.page.set(1);
  }

  openReviewModal(row: AdminActivityRow): void {
    this.reviewForm.reset({issueType: 'missing_sync_window', notes: ''});
    this.reviewTarget.set(row);
  }

  submitReview(): void {
    const target = this.reviewTarget();
    if (!target || this.reviewForm.invalid) return;
    const {issueType, notes} = this.reviewForm.getRawValue();
    const actor = this.auth.currentEmployee();
    this.store.createActivityReviewCase(
      target.employeeId,
      target.activityDate,
      issueType,
      notes,
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
    this.reviewTarget.set(null);
  }

  recordStatusLabel(row: AdminActivityRow): string {
    const threshold = this.activeThreshold();
    if (row.coverageStatus === 'missing') return 'Missing Data';
    if (row.validationStatus === 'pending_validation') return 'Pending Validation';
    if (row.validationStatus === 'rejected') return 'Validation Rejected';
    if (row.coverageStatus === 'confirmed_zero') return 'Confirmed Zero';
    if ((row.eligibleCount ?? 0) >= threshold) return `Qualifying (${threshold.toLocaleString()}+)`;
    return 'Below Threshold';
  }

  recordStatusTone(row: AdminActivityRow): 'forest' | 'ocean' | 'sun' | 'neutral' {
    if (row.coverageStatus === 'missing' || row.coverageStatus === 'confirmed_zero') return 'neutral';
    if (row.validationStatus === 'pending_validation' || row.validationStatus === 'rejected') return 'sun';
    if ((row.eligibleCount ?? 0) >= this.activeThreshold()) return 'forest';
    return 'ocean';
  }

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}
