import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {
  DateRangePreset,
  ExportDailyCellState,
  QualificationCohortFilter,
  ReportExportJob,
  ReportFilterConfig,
  ReportType,
} from '../../../domain/reporting/reporting.models';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {FeedbackBanner} from '../../../design-system/components/feedback-banner/feedback-banner';
import {PaginationBar} from '../../../design-system/components/pagination-bar/pagination-bar';
import {triggerCsvDownload} from '../../../shared/utilities/csv.utils';
import {addDaysIso, formatStakeholderCsvDate} from '../../../shared/utilities/date.utils';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-admin-reports-page',
  imports: [
    DecimalPipe,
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
        kicker="Stakeholder Reporting · UTF-8 BOM CSV Contract"
        title="Reports &amp; CSV Exports"
        description="Configure report projections, validate date ranges, inspect paginated previews, and download UTF-8 BOM CSV exports matching the selected report type."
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
      <section class="bg-white border border-[#CBD5E6] p-5 mb-5" style="border-radius: 4px;">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label for="rep-type" class="block text-sm font-semibold text-black mb-1">Report Type</label>
            <select
              id="rep-type"
              [value]="draftFilters().reportType"
              (change)="onReportTypeChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.type"
            >
              <option value="employee_daily_steps">Employee Daily Step Records (Stakeholder CSV)</option>
              <option value="incentive_qualification">Incentive Qualification Summary</option>
              <option value="agency_participation">Agency Participation Summary</option>
              <option value="missing_activity">Missing &amp; Pending Activity Report</option>
              <option value="sync_status">Mobile Sync Status Report</option>
            </select>
          </div>

          <div>
            <label for="rep-preset" class="block text-sm font-semibold text-black mb-1">Date Range Preset</label>
            <select
              id="rep-preset"
              [value]="draftFilters().preset"
              (change)="onPresetChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.preset"
            >
              <option value="sample_17_days">Sample 17-Day Window (1/2/2027 – 1/18/2027)</option>
              <option value="last_30_days">Last 30 Days (Relative to Simulated Clock)</option>
              <option value="program_to_date">Program to Date (Jan 1 – Jul 15, 2027)</option>
              <option value="full_program_period">Full Program Period (Jan 1 – Sep 30, 2027)</option>
              <option value="all_available_dates">All Available Activity Dates</option>
              <option value="totals_only">Totals Only (No Daily Columns)</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>

          <div>
            <label for="rep-start" class="block text-sm font-semibold text-black mb-1">Start Date</label>
            <input
              id="rep-start"
              type="date"
              [value]="draftFilters().startDate"
              (input)="onCustomDate('startDate', $event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.start-date"
            />
          </div>

          <div>
            <label for="rep-end" class="block text-sm font-semibold text-black mb-1">End Date</label>
            <input
              id="rep-end"
              type="date"
              [value]="draftFilters().endDate"
              (input)="onCustomDate('endDate', $event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.end-date"
            />
          </div>

          <div>
            <label for="rep-agency" class="block text-sm font-semibold text-black mb-1">Agency</label>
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
            <label for="rep-dept" class="block text-sm font-semibold text-black mb-1">Department</label>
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
            <label for="rep-qual" class="block text-sm font-semibold text-black mb-1">Qualification Cohort</label>
            <select
              id="rep-qual"
              [value]="draftFilters().qualificationFilter"
              (change)="onQualificationChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.cohort"
            >
              <option value="all">All Employees</option>
              <option value="activity_achieved">Activity Requirement Achieved</option>
              <option value="pending_verification">Pending Verification</option>
              <option value="verified_qualification">Verified / Approved Qualification</option>
              <option value="in_progress">In Progress (1+ Qualifying Days)</option>
              <option value="no_qualifying_days">No Recorded Qualifying Days</option>
              <option value="has_missing_activity">Has Missing Activity in Range</option>
              <option value="has_confirmed_zero">Has Confirmed Zero Activity in Range</option>
              <option value="illustrative_behind_pace">Behind Illustrative Pace (Planning Only)</option>
            </select>
          </div>

          <div>
            <label for="rep-search" class="block text-sm font-semibold text-black mb-1">Employee Filter</label>
            <input
              id="rep-search"
              type="search"
              [value]="draftFilters().employeeSearch"
              (input)="onSearchInput($event)"
              placeholder="EEID, name, or username"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="reports.employee-search"
            />
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
          @if (draftFilters().reportType === 'employee_daily_steps') {
            <label class="inline-flex items-center gap-2 text-sm text-black cursor-pointer">
              <input
                type="checkbox"
                [checked]="draftFilters().includeDailyColumns"
                (change)="toggleDailyColumns($event)"
                class="w-4 h-4 accent-[#0033A1]"
              />
              <span>Include dynamic daily step columns (<code>M/D/YYYY</code>) in preview and CSV export</span>
            </label>
          } @else {
            <span class="text-sm text-black">
              Report projection outputs columns tailored specifically to <strong>{{ reportTypeLabel(draftFilters().reportType) }}</strong>.
            </span>
          }

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              (click)="generatePreview()"
              class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#BFCCE8] cursor-pointer"
              style="border-radius: 2px;"
              data-testid="reports.generate-preview"
            >
              <mat-icon class="icon-sm" aria-hidden="true">refresh</mat-icon>
              <span>{{ isPreviewStale() ? 'Apply Filters &amp; Update Preview' : 'Generate Preview' }}</span>
            </button>
            <button
              type="button"
              (click)="exportCsv()"
              [disabled]="!reportResult().valid || isPreviewStale() || effectiveExportRowCount() === 0"
              class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#007934] text-white text-sm font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50"
              style="border-radius: 2px;"
              data-testid="reports.export-csv"
            >
              <mat-icon class="icon-sm" aria-hidden="true">download</mat-icon>
              <span>Export CSV ({{ effectiveExportRowCount() }} rows)</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Stale Preview Notice -->
      @if (isPreviewStale()) {
        <div class="mb-4">
          <app-feedback-banner tone="warning" title="Preview Out of Date" data-testid="reports.stale-notice">
            Filter settings have been modified since the last preview was generated. Click <strong>Apply Filters &amp; Update Preview</strong> to synchronize the preview before exporting CSV.
          </app-feedback-banner>
        </div>
      }

      <!-- Validation Errors -->
      @if (!reportResult().valid) {
        <div class="mb-4">
          <app-feedback-banner tone="error" title="Invalid Report Date Configuration" data-testid="reports.validation-error">
            <ul class="list-disc pl-5 mt-1 space-y-0.5">
              @for (err of reportResult().validationErrors; track err) {
                <li>{{ err }}</li>
              }
            </ul>
          </app-feedback-banner>
        </div>
      }

      <!-- Export Confirmation Banner -->
      @if (lastExportBanner(); as exported) {
        <div class="mb-4">
          <app-feedback-banner tone="success" title="CSV Export Generated">
            Exported <strong>{{ exported.filename }}</strong> ({{ exported.recordCount }} rows, {{ exported.columnCount }} columns).
            <a routerLink="/admin/reports/history" class="ml-2 font-semibold text-[#0033A1] hover:underline">
              View Export History
            </a>
          </app-feedback-banner>
        </div>
      }

      <!-- Future Dates & Provisional Conventions Notice -->
      <div class="mb-4">
        <app-feedback-banner tone="info" title="Reporting Conventions (Provisional Prototype Rules)">
          <span>
            UTF-8 BOM encoded · Stakeholder step column <code>"# days 5,000+"</code> is a fixed 5,000-step reporting metric independent of future program rule changes · Missing, pending-validation, rejected, and future dates export as <strong>blank</strong>; confirmed zero days export as <strong>0</strong> · EEID is preserved as a text string.
          </span>
          @if (reportResult().includesFutureDates) {
            <p class="mt-1 font-semibold">
              Note: Selected range extends past simulated date ({{ store.simulatedDate() }}). Future dates are labeled "Future" in preview and export blank without fabricated values.
            </p>
          }
        </app-feedback-banner>
      </div>

      <!-- Report Preview Section -->
      @if (reportResult().valid) {
        <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
          <!-- Transparency Header -->
          <div class="px-4 py-3 bg-[#F6F8FC] border-b border-[#CBD5E6] flex flex-wrap items-center justify-between gap-3 text-sm text-black">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span><strong>Report:</strong> {{ reportTypeLabel(activeFilters().reportType) }}</span>
              <span><strong>Effective Range:</strong> {{ reportResult().dateRangeLabel }}</span>
              <span><strong>Full Export Rows:</strong> {{ effectiveExportRowCount() }}</span>
              @if (activeFilters().reportType === 'employee_daily_steps' && activeFilters().includeDailyColumns) {
                <span>
                  <strong>Date Columns:</strong> Showing {{ dateSliceStart() + 1 }}–{{ dateSliceEnd() }} of {{ reportResult().orderedIsoDates.length }} (CSV exports all {{ reportResult().orderedIsoDates.length }})
                </span>
              }
            </div>

            <div class="flex items-center gap-2">
              @if (activeFilters().reportType === 'employee_daily_steps' && activeFilters().includeDailyColumns && totalDatePages() > 1) {
                <button
                  type="button"
                  (click)="datePage.set(datePage() - 1)"
                  [disabled]="datePage() <= 1"
                  class="px-2.5 py-1 text-xs font-semibold bg-white border border-[#8099D0] text-[#0033A1] cursor-pointer disabled:opacity-40"
                  style="border-radius: 2px;"
                >
                  Prev Dates
                </button>
                <span class="text-xs font-semibold tabular-nums">{{ datePage() }} / {{ totalDatePages() }}</span>
                <button
                  type="button"
                  (click)="datePage.set(datePage() + 1)"
                  [disabled]="datePage() >= totalDatePages()"
                  class="px-2.5 py-1 text-xs font-semibold bg-white border border-[#8099D0] text-[#0033A1] cursor-pointer disabled:opacity-40"
                  style="border-radius: 2px;"
                >
                  Next Dates
                </button>
              }
              <app-status-label [label]="csvColumnCount() + ' CSV columns'" tone="ocean" />
            </div>
          </div>

          <!-- REPORT TYPE 1: EMPLOYEE DAILY STEPS (STAKEHOLDER CSV) -->
          @if (activeFilters().reportType === 'employee_daily_steps') {
            <div class="overflow-x-auto max-h-[540px]">
              <table class="w-full text-left border-collapse text-sm">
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
                  @for (row of pagedEmployeeRows(); track row.employeeId) {
                    <tr class="hover:bg-[#F6F8FC]">
                      <td class="px-3 py-2 cov-mono font-semibold text-[#0033A1] whitespace-nowrap sticky left-0 z-10 bg-white border-r border-[#E6EBF6]">
                        {{ row.eeid }}
                      </td>
                      <td class="px-3 py-2 cov-mono text-black whitespace-nowrap">{{ row.username }}</td>
                      <td class="px-3 py-2 font-medium text-black whitespace-nowrap">{{ row.firstName }}</td>
                      <td class="px-3 py-2 font-medium text-black whitespace-nowrap">{{ row.lastName }}</td>
                      <td class="px-3 py-2 text-black whitespace-nowrap">{{ row.dateRangeLabel }}</td>
                      <td class="px-3 py-2 text-right font-bold text-[#007934] tabular-nums border-r border-[#E6EBF6]">
                        {{ row.qualifyingDaysInRange }}
                      </td>
                      @if (activeFilters().includeDailyColumns) {
                        @for (iso of previewDates(); track iso) {
                          <td
                            class="px-2.5 py-2 text-right tabular-nums whitespace-nowrap"
                            [class.bg-[#E6F2EB]]="isQualifyingCsvCell(row.dailyStepsByDate[iso])"
                            [class.text-[#007934]]="isQualifyingCsvCell(row.dailyStepsByDate[iso])"
                            [class.font-semibold]="isQualifyingCsvCell(row.dailyStepsByDate[iso])"
                            [class.cov-pattern-missing]="cellState(row.dailyStatesByDate, iso) === 'missing'"
                            [class.cov-pattern-pending]="cellState(row.dailyStatesByDate, iso) === 'pending_validation'"
                          >
                            @if (cellState(row.dailyStatesByDate, iso) === 'future') {
                              <span class="text-xs text-[#2D3748]">Future</span>
                            } @else if (cellState(row.dailyStatesByDate, iso) === 'missing') {
                              <span class="text-xs text-black" title="Missing activity — exports blank">Missing</span>
                            } @else if (cellState(row.dailyStatesByDate, iso) === 'pending_validation') {
                              <span class="text-xs text-black" title="Pending validation — exports blank">Pending</span>
                            } @else if (cellState(row.dailyStatesByDate, iso) === 'rejected') {
                              <span class="text-xs text-black" title="Rejected record — exports blank">Rejected</span>
                            } @else if (cellState(row.dailyStatesByDate, iso) === 'confirmed_zero') {
                              <span class="font-semibold text-black" title="Confirmed zero steps — exports 0">0</span>
                            } @else {
                              {{ row.dailyStepsByDate[iso] | number }}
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
                      <td colspan="10" class="px-4 py-8 text-center text-black">
                        No employees matched the selected filters.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <app-pagination-bar
              [currentPage]="rowPage()"
              [totalItems]="reportResult().rows.length"
              [pageSize]="rowPageSize"
              itemLabel="employees"
              ariaLabel="Report preview pagination"
              (pageChange)="rowPage.set($event)"
            />
          }

          <!-- REPORT TYPE 2: INCENTIVE QUALIFICATION SUMMARY -->
          @if (activeFilters().reportType === 'incentive_qualification') {
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                  <tr>
                    <th class="px-3 py-2.5 font-semibold">EEID</th>
                    <th class="px-3 py-2.5 font-semibold">Employee</th>
                    <th class="px-3 py-2.5 font-semibold">Agency / Department</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Qualifying Days</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Remaining</th>
                    <th class="px-3 py-2.5 font-semibold">Qualification Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E6EBF6]">
                  @for (row of pagedEmployeeRows(); track row.employeeId) {
                    <tr>
                      <td class="px-3 py-2 cov-mono font-semibold text-[#0033A1]">{{ row.eeid }}</td>
                      <td class="px-3 py-2 font-medium text-black">{{ row.firstName }} {{ row.lastName }}</td>
                      <td class="px-3 py-2 text-black">{{ row.agencyName }} · {{ row.departmentName }}</td>
                      <td class="px-3 py-2 text-right font-semibold tabular-nums">{{ row.programQualifyingDays }} / {{ row.programRequiredDays }}</td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ Math.max(0, row.programRequiredDays - row.programQualifyingDays) }}</td>
                      <td class="px-3 py-2">
                        <app-status-label [label]="row.programQualificationStatus.replaceAll('_', ' ')" tone="ocean" />
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <app-pagination-bar
              [currentPage]="rowPage()"
              [totalItems]="reportResult().rows.length"
              [pageSize]="rowPageSize"
              itemLabel="employees"
              (pageChange)="rowPage.set($event)"
            />
          }

          <!-- REPORT TYPE 3: AGENCY PARTICIPATION SUMMARY -->
          @if (activeFilters().reportType === 'agency_participation') {
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                  <tr>
                    <th class="px-3 py-2.5 font-semibold">Code</th>
                    <th class="px-3 py-2.5 font-semibold">Agency</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Employees</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Enrolled</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Goal Today</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Recent Sync</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Avg Qual. Days</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E6EBF6]">
                  @for (ag of reportResult().agencySummaries; track ag.agencyId) {
                    <tr>
                      <td class="px-3 py-2 cov-mono font-semibold text-[#0033A1]">{{ ag.agencyCode }}</td>
                      <td class="px-3 py-2 font-semibold text-black">{{ ag.agencyName }}</td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ ag.totalEmployees }}</td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ ag.activeParticipants }}</td>
                      <td class="px-3 py-2 text-right tabular-nums font-semibold text-[#007934]">{{ ag.achievedTodayCount }}</td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ ag.recentlySyncedCount }}</td>
                      <td class="px-3 py-2 text-right tabular-nums font-semibold text-[#0033A1]">{{ ag.averageQualifyingDays }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }

          <!-- REPORT TYPE 4: MISSING & PENDING ACTIVITY -->
          @if (activeFilters().reportType === 'missing_activity') {
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                  <tr>
                    <th class="px-3 py-2.5 font-semibold">EEID</th>
                    <th class="px-3 py-2.5 font-semibold">Employee</th>
                    <th class="px-3 py-2.5 font-semibold">Agency</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Missing Days</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Pending Validation</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Confirmed Zero</th>
                    <th class="px-3 py-2.5 font-semibold">Sync Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E6EBF6]">
                  @for (row of pagedMissingRows(); track row.employeeId) {
                    <tr>
                      <td class="px-3 py-2 cov-mono font-semibold text-[#0033A1]">{{ row.eeid }}</td>
                      <td class="px-3 py-2 font-medium text-black">{{ row.firstName }} {{ row.lastName }}</td>
                      <td class="px-3 py-2 text-black">{{ row.agencyName }}</td>
                      <td class="px-3 py-2 text-right font-semibold tabular-nums">{{ row.missingDaysInRange }}</td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ row.pendingDaysInRange }}</td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ row.confirmedZeroDaysInRange }}</td>
                      <td class="px-3 py-2"><app-status-label [label]="row.syncStatus.replaceAll('_', ' ')" tone="sun" /></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <app-pagination-bar
              [currentPage]="rowPage()"
              [totalItems]="missingActivityRows().length"
              [pageSize]="rowPageSize"
              itemLabel="employees with missing/pending activity"
              (pageChange)="rowPage.set($event)"
            />
          }

          <!-- REPORT TYPE 5: MOBILE SYNC STATUS -->
          @if (activeFilters().reportType === 'sync_status') {
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-sm">
                <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                  <tr>
                    <th class="px-3 py-2.5 font-semibold">EEID</th>
                    <th class="px-3 py-2.5 font-semibold">Employee</th>
                    <th class="px-3 py-2.5 font-semibold">Agency</th>
                    <th class="px-3 py-2.5 font-semibold">Health Platform</th>
                    <th class="px-3 py-2.5 font-semibold">Sync Status</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Missing Days in Range</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E6EBF6]">
                  @for (row of pagedEmployeeRows(); track row.employeeId) {
                    <tr>
                      <td class="px-3 py-2 cov-mono font-semibold text-[#0033A1]">{{ row.eeid }}</td>
                      <td class="px-3 py-2 font-medium text-black">{{ row.firstName }} {{ row.lastName }}</td>
                      <td class="px-3 py-2 text-black">{{ row.agencyName }}</td>
                      <td class="px-3 py-2 text-black">{{ row.syncProvider }}</td>
                      <td class="px-3 py-2">
                        <app-status-label
                          [label]="row.syncStatus.replaceAll('_', ' ')"
                          [tone]="row.syncStatus === 'recently_synced' || row.syncStatus === 'activity_received' ? 'forest' : 'sun'"
                        />
                      </td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ row.missingDaysInRange }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            <app-pagination-bar
              [currentPage]="rowPage()"
              [totalItems]="reportResult().rows.length"
              [pageSize]="rowPageSize"
              itemLabel="employees"
              (pageChange)="rowPage.set($event)"
            />
          }
        </section>
      }
    </div>
  `,
})
export class AdminReportsPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);
  protected readonly Math = Math;

  readonly rowPageSize = 20;
  readonly datePageSize = 18;
  readonly rowPage = signal(1);
  readonly datePage = signal(1);

  private readonly initialFilters: ReportFilterConfig = {
    reportType: 'employee_daily_steps',
    preset: 'sample_17_days',
    startDate: '2027-01-02',
    endDate: '2027-01-18',
    includeDailyColumns: true,
    agencyId: 'all',
    departmentId: 'all',
    programEditionId: environment.initialProgramConfig.editionId,
    employeeSearch: '',
    qualificationFilter: 'all',
  };

  readonly draftFilters = signal<ReportFilterConfig>({...this.initialFilters});
  readonly activeFilters = signal<ReportFilterConfig>({...this.initialFilters});
  readonly lastExportBanner = signal<ReportExportJob | null>(null);

  readonly isPreviewStale = computed(
    () => JSON.stringify(this.draftFilters()) !== JSON.stringify(this.activeFilters()),
  );

  readonly availableDepartments = computed(() => {
    const ag = this.draftFilters().agencyId;
    const all = this.store.departments();
    return ag === 'all' ? all : all.filter((d) => d.parentId === ag);
  });

  readonly reportResult = computed(() => this.store.buildEmployeeStepReport(this.activeFilters()));

  readonly missingActivityRows = computed(() =>
    this.reportResult().rows.filter((r) => r.missingDaysInRange > 0 || r.pendingDaysInRange > 0),
  );

  readonly effectiveExportRowCount = computed(() => {
    const type = this.activeFilters().reportType;
    if (type === 'agency_participation') return this.reportResult().agencySummaries.length;
    if (type === 'missing_activity') return this.missingActivityRows().length;
    return this.reportResult().rows.length;
  });

  readonly csvColumnCount = computed(() => {
    const f = this.activeFilters();
    if (f.reportType === 'employee_daily_steps') {
      return 6 + (f.includeDailyColumns ? this.reportResult().orderedIsoDates.length : 1);
    }
    if (f.reportType === 'incentive_qualification') return 10;
    if (f.reportType === 'agency_participation') return 8;
    if (f.reportType === 'missing_activity') return 10;
    return 8;
  });

  readonly pagedEmployeeRows = computed(() => {
    const rows = this.reportResult().rows;
    const start = (this.rowPage() - 1) * this.rowPageSize;
    return rows.slice(start, start + this.rowPageSize);
  });

  readonly pagedMissingRows = computed(() => {
    const rows = this.missingActivityRows();
    const start = (this.rowPage() - 1) * this.rowPageSize;
    return rows.slice(start, start + this.rowPageSize);
  });

  readonly totalDatePages = computed(() =>
    Math.max(1, Math.ceil(this.reportResult().orderedIsoDates.length / this.datePageSize)),
  );
  readonly dateSliceStart = computed(() => (this.datePage() - 1) * this.datePageSize);
  readonly dateSliceEnd = computed(() =>
    Math.min(this.reportResult().orderedIsoDates.length, this.datePage() * this.datePageSize),
  );
  readonly previewDates = computed(() =>
    this.reportResult().orderedIsoDates.slice(this.dateSliceStart(), this.dateSliceEnd()),
  );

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
      (event.target as HTMLSelectElement).value as QualificationCohortFilter,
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
    const simDate = this.store.simulatedDate();
    const rule = this.store.activeProgramRule();
    const bounds = this.store.availableActivityDateBounds();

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
        startDate: addDaysIso(simDate, -29),
        endDate: simDate,
        includeDailyColumns: true,
      }));
    } else if (preset === 'program_to_date') {
      const ptdEnd = rule.endDate < simDate ? rule.endDate : simDate;
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: rule.startDate,
        endDate: ptdEnd,
        includeDailyColumns: true,
      }));
    } else if (preset === 'full_program_period') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: rule.startDate,
        endDate: rule.endDate,
        includeDailyColumns: true,
      }));
    } else if (preset === 'all_available_dates') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: bounds.earliestDate,
        endDate: bounds.latestDate,
        includeDailyColumns: true,
      }));
    } else if (preset === 'totals_only') {
      this.draftFilters.update((f) => ({
        ...f,
        preset,
        startDate: bounds.earliestDate,
        endDate: bounds.latestDate,
        includeDailyColumns: false,
      }));
    } else {
      this.draftFilters.update((f) => ({...f, preset: 'custom'}));
    }
  }

  generatePreview(): void {
    this.activeFilters.set({...this.draftFilters()});
    this.rowPage.set(1);
    this.datePage.set(1);
    this.lastExportBanner.set(null);
  }

  exportCsv(): void {
    if (this.isPreviewStale()) return;
    const res = this.reportResult();
    if (!res.valid) return;
    const actor = this.auth.currentEmployee();
    const job = this.store.recordCsvExportJob(
      this.activeFilters(),
      res,
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
    triggerCsvDownload(job.csvPayload, job.filename);
    this.lastExportBanner.set(job);
  }

  isQualifyingCsvCell(steps: number | null | undefined): boolean {
    return typeof steps === 'number' && steps >= environment.stakeholderCsvFixedStepThreshold;
  }

  cellState(
    map: Record<string, ExportDailyCellState> | undefined,
    iso: string,
  ): ExportDailyCellState {
    return map?.[iso] ?? 'missing';
  }

  reportTypeLabel(type: ReportType): string {
    const map: Record<ReportType, string> = {
      employee_daily_steps: 'Employee Daily Step Records',
      incentive_qualification: 'Incentive Qualification Summary',
      agency_participation: 'Agency Participation Summary',
      missing_activity: 'Missing & Pending Activity Report',
      sync_status: 'Mobile Sync Status Report',
    };
    return map[type];
  }

  formatCsvHeader(iso: string): string {
    return formatStakeholderCsvDate(iso);
  }
}

@Component({
  selector: 'app-admin-export-history-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel, FeedbackBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Reporting Governance"
        title="Export History"
        description="Session log of generated wellness CSV reports with re-download support for generated prototype payloads."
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

      <div class="mb-5">
        <app-feedback-banner tone="info" title="Prototype In-Memory Storage Notice">
          Export history is stored in browser memory for demonstration purposes only and does not represent secure County archive storage. Production exports will use backend-generated, short-lived authorized downloads.
        </app-feedback-banner>
      </div>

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
                  <td class="px-4 py-3 cov-mono text-xs font-semibold text-[#0033A1]">{{ job.id }}</td>
                  <td class="px-4 py-3 font-semibold text-black">{{ job.reportTypeLabel }}</td>
                  <td class="px-4 py-3">
                    <div class="text-sm font-medium text-black">{{ job.dateRangeLabel }}</div>
                    <div class="text-xs text-[#2D3748]">{{ job.filterSummary }}</div>
                  </td>
                  <td class="px-4 py-3 text-right tabular-nums text-xs">
                    {{ job.recordCount }} rows · {{ job.columnCount }} cols
                  </td>
                  <td class="px-4 py-3 text-sm text-black">{{ job.requestedBy }}</td>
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
                        class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline cursor-pointer"
                      >
                        <mat-icon class="icon-sm" aria-hidden="true">download</mat-icon>
                        <span>Download CSV</span>
                      </button>
                    } @else {
                      <span class="text-xs text-[#2D3748]">Seeded metadata only</span>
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
