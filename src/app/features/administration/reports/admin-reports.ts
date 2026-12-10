import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {
  DateRangePreset,
  ReportExportJob,
  ReportFilterConfig,
  ReportType,
} from '../../../domain/reporting/reporting.models';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {triggerCsvDownload} from '../../../shared/utilities/csv.utils';
import {formatStakeholderCsvDate} from '../../../shared/utilities/date.utils';

@Component({
  selector: 'app-admin-reports-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Stakeholder Reporting · UTF-8 BOM CSV Contract"
        title="Reports &amp; CSV Exports"
        description="Configure employee-per-row step and qualification reports, preview dynamic daily columns, and export compliant CSV files for County wellness administration."
      >
        <a
          routerLink="/admin/reports/history"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">history</mat-icon>
          <span>Export History ({{ store.exportHistory().length }})</span>
        </a>
      </app-page-header>

      <!-- Configuration Panel -->
      <section class="bg-white border border-[#CBD5E6] p-5 mb-6" style="border-radius: 4px;">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label for="rep-type" class="block text-xs font-semibold text-[#2D3748] mb-1">Report Type</label>
            <select
              id="rep-type"
              [value]="draftFilters().reportType"
              (change)="onReportTypeChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="employee_daily_steps">Employee Daily Step Records (CSV)</option>
              <option value="incentive_qualification">Incentive Qualification Summary</option>
              <option value="agency_participation">Agency Participation Summary</option>
              <option value="missing_activity">Missing Activity Report</option>
              <option value="sync_status">Mobile Sync Status Report</option>
            </select>
          </div>

          <div>
            <label for="rep-preset" class="block text-xs font-semibold text-[#2D3748] mb-1">Date Range Preset</label>
            <select
              id="rep-preset"
              [value]="draftFilters().preset"
              (change)="onPresetChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="sample_17_days">Sample 17-Day Window (1/2/2027 – 1/18/2027)</option>
              <option value="last_30_days">Last 30 Days (6/16/2027 – 7/15/2027)</option>
              <option value="full_2027_program">Full 2027 Program YTD (1/1/2027 – 7/15/2027)</option>
              <option value="custom">Custom Date Range</option>
              <option value="all_available_totals">Totals Only (No Daily Columns)</option>
            </select>
          </div>

          <div>
            <label for="rep-start" class="block text-xs font-semibold text-[#2D3748] mb-1">Start Date</label>
            <input
              id="rep-start"
              type="date"
              [value]="draftFilters().startDate"
              (input)="onCustomDate('startDate', $event)"
              min="2027-01-01"
              max="2027-07-15"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.start-date"
            />
          </div>

          <div>
            <label for="rep-end" class="block text-xs font-semibold text-[#2D3748] mb-1">End Date</label>
            <input
              id="rep-end"
              type="date"
              [value]="draftFilters().endDate"
              (input)="onCustomDate('endDate', $event)"
              min="2027-01-01"
              max="2027-07-15"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.end-date"
            />
          </div>

          <div>
            <label for="rep-agency" class="block text-xs font-semibold text-[#2D3748] mb-1">Agency</label>
            <select
              id="rep-agency"
              [value]="draftFilters().agencyId"
              (change)="onAgencyChange($event)"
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
            <label for="rep-dept" class="block text-xs font-semibold text-[#2D3748] mb-1">Department</label>
            <select
              id="rep-dept"
              [value]="draftFilters().departmentId"
              (change)="onDepartmentChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="all">All Departments</option>
              @for (dept of availableDepartments(); track dept.id) {
                <option [value]="dept.id">{{ dept.name }}</option>
              }
            </select>
          </div>

          <div>
            <label for="rep-qual" class="block text-xs font-semibold text-[#2D3748] mb-1">Qualification Cohort</label>
            <select
              id="rep-qual"
              [value]="draftFilters().qualificationFilter"
              (change)="onQualificationChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="all">All Employees</option>
              <option value="on_track">On Track (140+ Qual. Days)</option>
              <option value="needs_attention">Needs Attention (&lt; 140 Qual. Days)</option>
              <option value="no_activity">No Activity in Range</option>
            </select>
          </div>

          <div>
            <label for="rep-search" class="block text-xs font-semibold text-[#2D3748] mb-1">Employee Filter</label>
            <input
              id="rep-search"
              type="search"
              [value]="draftFilters().employeeSearch"
              (input)="onSearchInput($event)"
              placeholder="EEID, name, or username"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
          <label class="inline-flex items-center gap-2 text-sm text-black cursor-pointer">
            <input
              type="checkbox"
              [checked]="draftFilters().includeDailyColumns"
              (change)="toggleDailyColumns($event)"
              class="w-4 h-4 accent-[#0033A1]"
            />
            <span>Include dynamic daily step columns (<code>M/D/YYYY</code>) in preview and CSV export</span>
          </label>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              (click)="generatePreview()"
              class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#BFCCE8] cursor-pointer"
              style="border-radius: 2px;"
              data-testid="reports.generate-preview"
            >
              <mat-icon class="icon-sm" aria-hidden="true">refresh</mat-icon>
              <span>Generate Preview</span>
            </button>
            <button
              type="button"
              (click)="exportCsv()"
              [disabled]="reportResult().rows.length === 0"
              class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#007934] text-white text-sm font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50"
              style="border-radius: 2px;"
              data-testid="reports.export-csv"
            >
              <mat-icon class="icon-sm" aria-hidden="true">download</mat-icon>
              <span>Export CSV ({{ reportResult().rows.length }} rows)</span>
            </button>
          </div>
        </div>
      </section>

      @if (lastExportBanner(); as exported) {
        <div class="mb-5 p-4 bg-[#E6F2EB] border border-[#80BC9A] text-sm text-black flex flex-wrap items-center justify-between gap-3" style="border-radius: 4px;" role="status">
          <div class="flex items-center gap-2">
            <mat-icon class="icon-md text-[#007934]" aria-hidden="true">check_circle</mat-icon>
            <span>
              Exported <strong>{{ exported.filename }}</strong> ({{ exported.recordCount }} employees, {{ exported.columnCount }} columns). Logged to Export History and Audit Trail.
            </span>
          </div>
          <a routerLink="/admin/reports/history" class="text-xs font-semibold text-[#0033A1] hover:underline">
            View Export History
          </a>
        </div>
      }

      <!-- Contract Notes -->
      <div class="mb-4 p-3.5 bg-[#FEF8E6] border border-[#FBDE80] text-xs text-black flex flex-wrap items-center justify-between gap-2" style="border-radius: 4px;">
        <span>
          <strong>Stakeholder CSV Conventions (Prototype):</strong> UTF-8 BOM encoded · Fixed headers <code>EEID, Username, First Name, Last Name, Date Range, "# days 5,000+"</code> · Missing or pending-validation days export as <strong>blank</strong>; confirmed zero days export as <strong>0</strong> · Text cells sanitized against spreadsheet formula injection.
        </span>
      </div>

      <!-- Sticky-Column Horizontally Scrollable Preview Table -->
      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="px-4 py-3 bg-[#F6F8FC] border-b border-[#CBD5E6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#2D3748]">
          <span>
            Previewing <strong>{{ previewRows().length }}</strong> of <strong>{{ reportResult().rows.length }}</strong> matching employees ·
            Date Range: <strong>{{ reportResult().dateRangeLabel }}</strong> ·
            @if (activeFilters().includeDailyColumns) {
              <span>{{ previewDates().length }} of {{ reportResult().orderedIsoDates.length }} daily columns shown in preview (all {{ reportResult().orderedIsoDates.length }} included in CSV download)</span>
            } @else {
              <span>Totals Only mode</span>
            }
          </span>
          <app-status-label
            [label]="(6 + (activeFilters().includeDailyColumns ? reportResult().orderedIsoDates.length : 1)) + ' CSV columns'"
            tone="ocean"
          />
        </div>

        <div class="overflow-x-auto max-h-[540px]">
          <table class="w-full text-left border-collapse text-xs">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8] sticky top-0 z-20">
              <tr>
                <th class="px-3 py-2.5 font-semibold whitespace-nowrap sticky left-0 z-30 bg-[#E6EBF6] border-r border-[#BFCCE8]">EEID</th>
                <th class="px-3 py-2.5 font-semibold whitespace-nowrap">Username</th>
                <th class="px-3 py-2.5 font-semibold whitespace-nowrap">First Name</th>
                <th class="px-3 py-2.5 font-semibold whitespace-nowrap">Last Name</th>
                <th class="px-3 py-2.5 font-semibold whitespace-nowrap">Date Range</th>
                <th class="px-3 py-2.5 font-semibold text-right whitespace-nowrap border-r border-[#BFCCE8]"># days 5,000+</th>
                @if (activeFilters().includeDailyColumns) {
                  @for (iso of previewDates(); track iso) {
                    <th class="px-2.5 py-2.5 font-semibold text-right whitespace-nowrap tabular-nums">
                      {{ formatCsvHeader(iso) }}
                    </th>
                  }
                } @else {
                  <th class="px-3 py-2.5 font-semibold text-right whitespace-nowrap">Total Eligible Steps</th>
                }
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (row of previewRows(); track row.employeeId) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-3 py-2 font-mono font-semibold text-[#0033A1] whitespace-nowrap sticky left-0 z-10 bg-white border-r border-[#E6EBF6]">
                    {{ row.eeid }}
                  </td>
                  <td class="px-3 py-2 font-mono text-[#2D3748] whitespace-nowrap">{{ row.username }}</td>
                  <td class="px-3 py-2 font-medium text-black whitespace-nowrap">{{ row.firstName }}</td>
                  <td class="px-3 py-2 font-medium text-black whitespace-nowrap">{{ row.lastName }}</td>
                  <td class="px-3 py-2 text-[#4A5568] whitespace-nowrap">{{ row.dateRangeLabel }}</td>
                  <td class="px-3 py-2 text-right font-bold text-[#007934] tabular-nums border-r border-[#E6EBF6]">
                    {{ row.qualifyingDaysInRange }}
                  </td>
                  @if (activeFilters().includeDailyColumns) {
                    @for (iso of previewDates(); track iso) {
                      <td
                        class="px-2.5 py-2 text-right tabular-nums whitespace-nowrap"
                        [class.bg-[#E6F2EB]]="(row.dailyStepsByDate[iso] ?? -1) >= 5000"
                        [class.text-[#007934]]="(row.dailyStepsByDate[iso] ?? -1) >= 5000"
                        [class.font-semibold]="(row.dailyStepsByDate[iso] ?? -1) >= 5000"
                      >
                        @if (row.dailyStepsByDate[iso] !== null && row.dailyStepsByDate[iso] !== undefined) {
                          {{ row.dailyStepsByDate[iso] | number }}
                        } @else {
                          <span class="text-[#8099D0]" title="Missing or pending validation — exports blank"></span>
                        }
                      </td>
                    }
                  } @else {
                    <td class="px-3 py-2 text-right font-semibold tabular-nums">
                      {{ row.totalEligibleStepsInRange | number }}
                    </td>
                  }
                </tr>
              } @empty {
                <tr>
                  <td colspan="10" class="px-4 py-8 text-center text-[#4A5568]">
                    No employees matched the selected filters.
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
export class AdminReportsPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);

  private readonly initialFilters: ReportFilterConfig = {
    reportType: 'employee_daily_steps',
    preset: 'sample_17_days',
    startDate: '2027-01-02',
    endDate: '2027-01-18',
    includeDailyColumns: true,
    agencyId: 'all',
    departmentId: 'all',
    programEditionId: 'ED-2027-STEP',
    employeeSearch: '',
    qualificationFilter: 'all',
  };

  readonly draftFilters = signal<ReportFilterConfig>({...this.initialFilters});
  readonly activeFilters = signal<ReportFilterConfig>({...this.initialFilters});
  readonly lastExportBanner = signal<ReportExportJob | null>(null);

  readonly availableDepartments = computed(() => {
    const ag = this.draftFilters().agencyId;
    const all = this.store.departments();
    return ag === 'all' ? all : all.filter((d) => d.parentId === ag);
  });

  readonly reportResult = computed(() => this.store.buildEmployeeStepReport(this.activeFilters()));

  // Cap rendered preview rows/columns for snappy UI while full CSV always exports all rows & dates
  readonly previewRows = computed(() => this.reportResult().rows.slice(0, 30));
  readonly previewDates = computed(() => this.reportResult().orderedIsoDates.slice(0, 31));

  updateFilter<K extends keyof ReportFilterConfig>(key: K, value: ReportFilterConfig[K]): void {
    this.draftFilters.update((f) => ({...f, [key]: value}));
  }

  onReportTypeChange(event: Event): void {
    this.updateFilter('reportType', (event.target as HTMLSelectElement).value as ReportType);
  }

  onPresetChange(event: Event): void {
    this.applyPreset((event.target as HTMLSelectElement).value as DateRangePreset);
  }

  onDepartmentChange(event: Event): void {
    this.updateFilter('departmentId', (event.target as HTMLSelectElement).value);
  }

  onQualificationChange(event: Event): void {
    this.updateFilter(
      'qualificationFilter',
      (event.target as HTMLSelectElement).value as ReportFilterConfig['qualificationFilter'],
    );
  }

  onSearchInput(event: Event): void {
    this.updateFilter('employeeSearch', (event.target as HTMLInputElement).value);
  }

  onAgencyChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.draftFilters.update((f) => ({...f, agencyId: val, departmentId: 'all'}));
  }

  onCustomDate(field: 'startDate' | 'endDate', event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.draftFilters.update((f) => ({...f, preset: 'custom', [field]: val}));
  }

  toggleDailyColumns(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.draftFilters.update((f) => ({...f, includeDailyColumns: checked}));
  }

  applyPreset(preset: DateRangePreset): void {
    if (preset === 'sample_17_days') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: '2027-01-02',
        endDate: '2027-01-18',
        includeDailyColumns: true,
      }));
    } else if (preset === 'last_30_days') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: '2027-06-16',
        endDate: '2027-07-15',
        includeDailyColumns: true,
      }));
    } else if (preset === 'full_2027_program') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: '2027-01-01',
        endDate: '2027-07-15',
        includeDailyColumns: true,
      }));
    } else if (preset === 'all_available_totals') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: '2027-01-01',
        endDate: '2027-07-15',
        includeDailyColumns: false,
      }));
    } else {
      this.draftFilters.update((f) => ({...f, preset: 'custom'}));
    }
  }

  generatePreview(): void {
    this.activeFilters.set({...this.draftFilters()});
    this.lastExportBanner.set(null);
  }

  exportCsv(): void {
    // Ensure active filters match latest draft before exporting
    this.activeFilters.set({...this.draftFilters()});
    const res = this.store.buildEmployeeStepReport(this.activeFilters());
    const actor = this.auth.currentEmployee();
    const job = this.store.recordCsvExportJob(
      this.activeFilters(),
      res.rows,
      res.orderedIsoDates,
      res.dateRangeLabel,
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
    triggerCsvDownload(job.csvPayload, job.filename);
    this.lastExportBanner.set(job);
  }

  formatCsvHeader(iso: string): string {
    return formatStakeholderCsvDate(iso);
  }
}

@Component({
  selector: 'app-admin-export-history-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Reporting Governance"
        title="Export History"
        description="Session log of generated wellness CSV reports. Prototype exports are generated client-side in memory; production exports will use short-lived server-authorized downloads."
        [breadcrumbs]="[
          {label: 'Reports & Exports', route: '/admin/reports'},
          {label: 'Export History'}
        ]"
      >
        <a
          routerLink="/admin/reports"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">add</mat-icon>
          <span>New Report Export</span>
        </a>
      </app-page-header>

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Export ID</th>
                <th class="px-4 py-3 font-semibold">Report Type</th>
                <th class="px-4 py-3 font-semibold">Date Range &amp; Filters</th>
                <th class="px-4 py-3 font-semibold text-right">Rows / Cols</th>
                <th class="px-4 py-3 font-semibold">Requested By</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (job of store.exportHistory(); track job.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-3 font-mono text-xs font-semibold text-[#0033A1]">{{ job.id }}</td>
                  <td class="px-4 py-3 font-semibold text-black">{{ job.reportTypeLabel }}</td>
                  <td class="px-4 py-3">
                    <div class="text-xs font-medium text-black">{{ job.dateRangeLabel }}</div>
                    <div class="text-xs text-[#4A5568]">{{ job.filterSummary }}</div>
                  </td>
                  <td class="px-4 py-3 text-right tabular-nums text-xs">
                    {{ job.recordCount }} rows · {{ job.columnCount }} cols
                  </td>
                  <td class="px-4 py-3 text-xs text-[#2D3748]">{{ job.requestedBy }}</td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="job.status"
                      [tone]="job.status === 'completed' ? 'forest' : 'sun'"
                    />
                  </td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    @if (job.csvPayload) {
                      <button
                        type="button"
                        (click)="redownload(job)"
                        class="inline-flex items-center gap-1 text-xs font-semibold text-[#0033A1] hover:underline cursor-pointer"
                      >
                        <mat-icon class="icon-sm" aria-hidden="true">download</mat-icon>
                        <span>Download CSV</span>
                      </button>
                    } @else {
                      <span class="text-xs text-[#4A5568]">Seeded metadata only</span>
                    }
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
export class AdminExportHistoryPage {
  readonly store = inject(WellnessDemoStore);

  redownload(job: ReportExportJob): void {
    if (!job.csvPayload) return;
    triggerCsvDownload(job.csvPayload, job.filename);
  }
}
