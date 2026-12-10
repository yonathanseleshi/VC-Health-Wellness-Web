import {ChangeDetectionStrategy, Component, computed, inject, input, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {MetricCard} from '../../../design-system/components/metric-card/metric-card';
import {PaginationBar} from '../../../design-system/components/pagination-bar/pagination-bar';
import {formatLongDate} from '../../../shared/utilities/date.utils';

interface EmployeeRowView {
  id: string;
  eeid: string;
  username: string;
  fullName: string;
  email: string;
  agencyId: string;
  agencyName: string;
  departmentId: string;
  departmentName: string;
  employmentStatus: string;
  enrolled2027: boolean;
  todaySteps: number | null;
  qualifyingDays2027: number;
  syncStatus: string;
  platform: string;
}

@Component({
  selector: 'app-admin-employees-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel, PaginationBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Employee Directory · Synthetic Dataset (120 Employees)"
        title="Employees"
        description="Search, filter, and inspect employee wellness participation, daily step progress, incentive qualification status, and mobile health sync state."
      >
        <a
          routerLink="/admin/reports"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">download</mat-icon>
          <span>Export Step Report</span>
        </a>
      </app-page-header>

      <!-- Filters Bar -->
      <section class="bg-white border border-[#CBD5E6] p-4 mb-5" style="border-radius: 4px;">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div class="lg:col-span-2">
            <label for="emp-search" class="block text-xs font-semibold text-[#2D3748] mb-1">
              Search EEID, Name, or Username
            </label>
            <input
              id="emp-search"
              type="search"
              [value]="searchQuery()"
              (input)="onSearchChange($event)"
              placeholder="e.g. DEMO-001042, Maria Rivera, mrivera..."
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="employees.search"
            />
          </div>

          <div>
            <label for="emp-agency" class="block text-xs font-semibold text-[#2D3748] mb-1">Agency</label>
            <select
              id="emp-agency"
              [value]="selectedAgency()"
              (change)="onAgencyChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="employees.agency-filter"
            >
              <option value="all">All Agencies ({{ store.agencies().length }})</option>
              @for (ag of store.agencies(); track ag.id) {
                <option [value]="ag.id">{{ ag.name }}</option>
              }
            </select>
          </div>

          <div>
            <label for="emp-dept" class="block text-xs font-semibold text-[#2D3748] mb-1">Department</label>
            <select
              id="emp-dept"
              [value]="selectedDepartment()"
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
            <label for="emp-status" class="block text-xs font-semibold text-[#2D3748] mb-1">Program Participation</label>
            <select
              id="emp-status"
              [value]="participationFilter()"
              (change)="onParticipationChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            >
              <option value="all">All Participants</option>
              <option value="enrolled">Enrolled in 2027</option>
              <option value="not_enrolled">Not Enrolled</option>
              <option value="sync_attention">Sync Assistance Needed</option>
            </select>
          </div>

          <div>
            <label for="emp-account-status" class="block text-xs font-semibold text-[#2D3748] mb-1">Account Status</label>
            <select
              id="emp-account-status"
              [value]="employmentStatusFilter()"
              (change)="onEmploymentStatusChange($event)"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
              data-testid="employees.status-filter"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="separated">Separated</option>
            </select>
          </div>
        </div>

        <div class="mt-3 pt-3 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-2 text-xs text-[#2D3748]">
          <span>
            Showing <strong>{{ pagedRows().length }}</strong> of <strong>{{ filteredRows().length }}</strong> matching employees (Total: {{ allRows().length }})
          </span>
          <div class="flex items-center gap-2">
            <label for="emp-sort" class="font-semibold">Sort by:</label>
            <select
              id="emp-sort"
              [value]="sortBy()"
              (change)="onSortChange($event)"
              class="px-2 py-1 border border-[#CBD5E6] bg-white text-xs text-black"
              style="border-radius: 2px;"
            >
              <option value="eeid">EEID (Asc)</option>
              <option value="name">Name (A–Z)</option>
              <option value="qualifying_desc">Qualifying Days (High–Low)</option>
              <option value="today_desc">Today Steps (High–Low)</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Employee Table -->
      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">EEID</th>
                <th class="px-4 py-3 font-semibold">Employee</th>
                <th class="px-4 py-3 font-semibold">Agency / Department</th>
                <th class="px-4 py-3 font-semibold text-right">Today (Jul 15)</th>
                <th class="px-4 py-3 font-semibold text-right">2027 Qual. Days</th>
                <th class="px-4 py-3 font-semibold">Sync Status</th>
                <th class="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (row of pagedRows(); track row.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-3 font-mono text-xs font-semibold text-[#0033A1] whitespace-nowrap">
                    {{ row.eeid }}
                  </td>
                  <td class="px-4 py-3">
                    <div class="font-semibold text-black">{{ row.fullName }}</div>
                    <div class="text-xs text-[#4A5568]">{{ row.username }} · {{ row.email }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="font-medium text-black">{{ row.agencyName }}</div>
                    <div class="text-xs text-[#4A5568]">{{ row.departmentName }}</div>
                  </td>
                  <td class="px-4 py-3 text-right tabular-nums font-semibold">
                    @if (row.todaySteps !== null) {
                      <span [class.text-[#007934]]="row.todaySteps >= activeRule().dailyThreshold">
                        {{ row.todaySteps | number }}
                      </span>
                    } @else {
                      <span class="text-[#4A5568]">Missing</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-right tabular-nums font-semibold text-[#0033A1]">
                    {{ row.qualifyingDays2027 }} / {{ activeRule().requiredQualifyingDays }}
                  </td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="formatSyncLabel(row.syncStatus)"
                      [tone]="syncTone(row.syncStatus)"
                    />
                  </td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    <a
                      [routerLink]="['/admin/employees', row.id]"
                      class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline"
                    >
                      <span>View Detail</span>
                      <mat-icon class="icon-sm" aria-hidden="true">chevron_right</mat-icon>
                    </a>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="px-4 py-8 text-center text-[#4A5568]">
                    No employees match the current search or filter criteria.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <app-pagination-bar
          [currentPage]="currentPage()"
          [totalItems]="filteredRows().length"
          [pageSize]="pageSize"
          itemLabel="employees"
          (pageChange)="currentPage.set($event)"
        />
      </section>
    </div>
  `,
})
export class AdminEmployeesPage {
  readonly store = inject(WellnessDemoStore);
  readonly activeRule = this.store.activeProgramRule;

  readonly searchQuery = signal('');
  readonly selectedAgency = signal('all');
  readonly selectedDepartment = signal('all');
  readonly participationFilter = signal('all');
  readonly employmentStatusFilter = signal<'all' | 'active' | 'inactive' | 'separated'>('all');
  readonly sortBy = signal<'eeid' | 'name' | 'qualifying_desc' | 'today_desc'>('eeid');
  readonly currentPage = signal(1);
  readonly pageSize = 20;

  readonly availableDepartments = computed(() => {
    const ag = this.selectedAgency();
    const depts = this.store.departments();
    if (ag === 'all') return depts;
    return depts.filter((d) => d.parentId === ag);
  });

  readonly allRows = computed<EmployeeRowView[]>(() => {
    const simDate = this.store.simulatedDate();
    const enrolledSet = new Set(
      this.store
        .participations()
        .filter((p) => p.editionId === 'ED-2027-STEP' && p.enrollmentStatus === 'enrolled')
        .map((p) => p.employeeId),
    );
    const connMap = new Map(this.store.healthConnections().map((c) => [c.employeeId, c]));

    return this.store.employees().map((emp) => {
      const ag = this.store.getAgencyForEmployee(emp.id);
      const dept = this.store.getDepartmentForEmployee(emp.id);
      const todayRec = this.store.getDailyActivityByDate(emp.id, simDate);
      const progress = this.store.computeIncentiveProgress(emp.id, 'ED-2027-STEP');
      const conn = connMap.get(emp.id);

      return {
        id: emp.id,
        eeid: emp.employeeNumber,
        username: emp.username,
        fullName: `${emp.firstName} ${emp.lastName}`,
        email: emp.email,
        agencyId: ag?.id ?? '',
        agencyName: ag?.name ?? 'Unassigned',
        departmentId: dept?.id ?? '',
        departmentName: dept?.name ?? 'Unassigned',
        employmentStatus: emp.employmentStatus,
        enrolled2027: enrolledSet.has(emp.id),
        todaySteps:
          todayRec && todayRec.coverageStatus !== 'missing' && todayRec.validationStatus === 'validated'
            ? todayRec.eligibleCount
            : null,
        qualifyingDays2027: progress.qualifyingDays,
        syncStatus: conn?.syncStatus ?? 'setup_required',
        platform: conn?.provider ?? 'none',
      };
    });
  });

  readonly filteredRows = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const ag = this.selectedAgency();
    const dept = this.selectedDepartment();
    const part = this.participationFilter();
    const empStatus = this.employmentStatusFilter();
    const sort = this.sortBy();

    const filtered = this.allRows().filter((r) => {
      if (ag !== 'all' && r.agencyId !== ag) return false;
      if (dept !== 'all' && r.departmentId !== dept) return false;
      if (empStatus !== 'all' && r.employmentStatus !== empStatus) return false;
      if (part === 'enrolled' && !r.enrolled2027) return false;
      if (part === 'not_enrolled' && r.enrolled2027) return false;
      if (
        part === 'sync_attention' &&
        (r.syncStatus === 'recently_synced' || r.syncStatus === 'activity_received')
      ) {
        return false;
      }
      if (q) {
        const hay = `${r.eeid} ${r.fullName} ${r.username} ${r.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return filtered.slice().sort((a, b) => {
      if (sort === 'name') return a.fullName.localeCompare(b.fullName);
      if (sort === 'qualifying_desc') return b.qualifyingDays2027 - a.qualifyingDays2027;
      if (sort === 'today_desc') return (b.todaySteps ?? -1) - (a.todaySteps ?? -1);
      return a.eeid.localeCompare(b.eeid);
    });
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredRows().length / this.pageSize)));

  readonly pagedRows = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredRows().slice(start, start + this.pageSize);
  });

  onSearchChange(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  onAgencyChange(event: Event): void {
    this.selectedAgency.set((event.target as HTMLSelectElement).value);
    this.selectedDepartment.set('all');
    this.currentPage.set(1);
  }

  onDepartmentChange(event: Event): void {
    this.selectedDepartment.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(1);
  }

  onParticipationChange(event: Event): void {
    this.participationFilter.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(1);
  }

  onEmploymentStatusChange(event: Event): void {
    this.employmentStatusFilter.set(
      (event.target as HTMLSelectElement).value as 'all' | 'active' | 'inactive' | 'separated',
    );
    this.currentPage.set(1);
  }

  onSortChange(event: Event): void {
    this.sortBy.set(
      (event.target as HTMLSelectElement).value as 'eeid' | 'name' | 'qualifying_desc' | 'today_desc',
    );
  }

  formatSyncLabel(status: string): string {
    const map: Record<string, string> = {
      recently_synced: 'Recently Synced',
      activity_received: 'Activity Received',
      sync_delayed: 'Sync Delayed',
      sync_failed: 'Sync Failed',
      historical_access_limited: '30-Day Limit',
      setup_required: 'Setup Required',
    };
    return map[status] ?? status;
  }

  syncTone(status: string): 'forest' | 'ocean' | 'sun' | 'neutral' {
    if (status === 'recently_synced' || status === 'activity_received') return 'forest';
    if (status === 'sync_delayed' || status === 'sync_failed' || status === 'historical_access_limited') {
      return 'sun';
    }
    return 'neutral';
  }
}

@Component({
  selector: 'app-admin-employee-detail-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel, MetricCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      @if (employee(); as emp) {
        <app-page-header
          [kicker]="'Employee Record · ' + emp.employeeNumber"
          [title]="emp.firstName + ' ' + emp.lastName"
          [description]="(agency()?.name ?? 'Unassigned') + ' · ' + (department()?.name ?? 'Unassigned') + ' · ' + emp.email"
          [breadcrumbs]="[
            {label: 'Employees', route: '/admin/employees'},
            {label: emp.employeeNumber}
          ]"
        >
          <a
            routerLink="/admin/employees"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">arrow_back</mat-icon>
            <span>Back to Directory</span>
          </a>
        </app-page-header>

        <!-- Summary KPIs -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <app-metric-card
            label="2027 Qualifying Days"
            [value]="progress2027().qualifyingDays + ' / ' + progress2027().requiredDays"
            [subtext]="progress2027().progressPercent + '% of annual target'"
            icon="emoji_events"
            tone="forest"
          />
          <app-metric-card
            label="Today (Jul 15)"
            [value]="todayRecord()?.eligibleCount !== null && todayRecord()?.eligibleCount !== undefined ? ((todayRecord()?.eligibleCount | number) ?? '0') : 'Missing'"
            [subtext]="todayRecord()?.sourceSummary || 'No synchronized activity'"
            icon="directions_walk"
            tone="ocean"
          />
          <app-metric-card
            label="Missing Days (2027)"
            [value]="(progress2027().missingDays | number) ?? '0'"
            subtext="Distinct from confirmed zero days"
            icon="help_outline"
            tone="white"
          />
          <app-metric-card
            label="Mobile Health Source"
            [value]="platformLabel()"
            [subtext]="connection()?.syncStatus ?? 'setup_required'"
            icon="smartphone"
            tone="ocean"
          />
        </div>

        <!-- Tabs -->
        <div class="mb-5 flex flex-wrap gap-1 p-1 bg-[#E6EBF6] border border-[#BFCCE8] w-fit" style="border-radius: 2px;" role="tablist" aria-label="Employee record sections">
          @for (tab of tabs; track tab.key) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === tab.key"
              (click)="activeTab.set(tab.key)"
              class="px-4 py-2 text-sm font-semibold cursor-pointer"
              style="border-radius: 2px;"
              [class.bg-[#0033A1]]="activeTab() === tab.key"
              [class.text-white]="activeTab() === tab.key"
              [class.text-[#0033A1]]="activeTab() !== tab.key"
            >
              {{ tab.label }}
            </button>
          }
        </div>

        @if (activeTab() === 'overview') {
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
              <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mb-3">Identity &amp; Organization</h2>
              <dl class="space-y-2 text-sm">
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]"><dt class="text-[#4A5568]">EEID</dt><dd class="font-mono font-semibold">{{ emp.employeeNumber }}</dd></div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]"><dt class="text-[#4A5568]">Username</dt><dd class="font-mono">{{ emp.username }}</dd></div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]"><dt class="text-[#4A5568]">Work Email</dt><dd>{{ emp.email }}</dd></div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]"><dt class="text-[#4A5568]">Agency</dt><dd class="font-semibold">{{ agency()?.name }}</dd></div>
                <div class="flex justify-between py-1.5 border-b border-[#E6EBF6]"><dt class="text-[#4A5568]">Department</dt><dd>{{ department()?.name }}</dd></div>
                <div class="flex justify-between py-1.5"><dt class="text-[#4A5568]">Employment Status</dt><dd class="capitalize">{{ emp.employmentStatus }}</dd></div>
              </dl>
            </section>

            <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
              <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mb-3">Incentive Qualifications</h2>
              <div class="space-y-3">
                @for (q of qualifications(); track q.id) {
                  <div class="p-3 bg-[#F6F8FC] border border-[#CBD5E6]" style="border-radius: 2px;">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-semibold text-black">{{ q.editionId }}</span>
                      <app-status-label [label]="q.status" [tone]="q.status === 'final_approved' || q.status === 'verified_qualification' ? 'forest' : 'sun'" />
                    </div>
                    <p class="text-xs text-[#2D3748] mt-1">
                      {{ q.qualifyingDaysSnapshot }} / {{ requiredDaysForEdition(q.editionId) }} qualifying days · Rule v{{ q.ruleVersionNumber }}
                    </p>
                    <p class="text-xs text-[#4A5568] mt-0.5">{{ q.notes }}</p>
                  </div>
                } @empty {
                  <p class="text-sm text-[#4A5568]">No historical qualification snapshots recorded yet; 2027 edition is currently in progress.</p>
                }
              </div>
            </section>
          </div>
        }

        @if (activeTab() === 'activity') {
          <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Recent Daily Activity Summaries (Last 30 Days)</h2>
                <p class="text-xs text-[#4A5568]">Read-only official step records. Manual step editing is prohibited under Ventura County audit controls.</p>
              </div>
            </div>
            <div class="overflow-x-auto border border-[#E6EBF6]">
              <table class="w-full text-left border-collapse text-sm">
                <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                  <tr>
                    <th class="px-3 py-2.5 font-semibold">Date</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Eligible Steps</th>
                    <th class="px-3 py-2.5 font-semibold text-right">Excluded Manual</th>
                    <th class="px-3 py-2.5 font-semibold">Coverage</th>
                    <th class="px-3 py-2.5 font-semibold">Validation</th>
                    <th class="px-3 py-2.5 font-semibold">Source</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E6EBF6]">
                  @for (d of recentActivities(); track d.id) {
                    <tr>
                      <td class="px-3 py-2 font-medium whitespace-nowrap">{{ formatDate(d.activityDate) }}</td>
                      <td class="px-3 py-2 text-right font-semibold tabular-nums">
                        {{ d.eligibleCount !== null ? (d.eligibleCount | number) : '—' }}
                      </td>
                      <td class="px-3 py-2 text-right tabular-nums">{{ d.excludedManualCount | number }}</td>
                      <td class="px-3 py-2 capitalize text-xs">{{ d.coverageStatus.replaceAll('_', ' ') }}</td>
                      <td class="px-3 py-2">
                        <app-status-label
                          [label]="d.validationStatus.replaceAll('_', ' ')"
                          [tone]="d.validationStatus === 'validated' ? 'forest' : 'sun'"
                        />
                      </td>
                      <td class="px-3 py-2 text-xs text-[#4A5568]">{{ d.sourceSummary || 'None' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        @if (activeTab() === 'health') {
          <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mb-3">Mobile Health Connection</h2>
            @if (connection(); as conn) {
              <dl class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div class="p-3 bg-[#F6F8FC] border border-[#E6EBF6]"><dt class="text-xs text-[#4A5568]">Platform</dt><dd class="font-semibold mt-0.5">{{ platformLabel() }}</dd></div>
                <div class="p-3 bg-[#F6F8FC] border border-[#E6EBF6]"><dt class="text-xs text-[#4A5568]">Sync Status</dt><dd class="font-semibold mt-0.5">{{ conn.syncStatus }}</dd></div>
                <div class="p-3 bg-[#F6F8FC] border border-[#E6EBF6]"><dt class="text-xs text-[#4A5568]">OS / Mobile App</dt><dd class="font-semibold mt-0.5">{{ conn.osVersion || 'Not installed' }} · {{ conn.mobileAppVersion || 'N/A' }}</dd></div>
                <div class="p-3 bg-[#F6F8FC] border border-[#E6EBF6]"><dt class="text-xs text-[#4A5568]">Association State</dt><dd class="font-semibold mt-0.5 capitalize">{{ conn.associationStatus.replaceAll('_', ' ') }}</dd></div>
              </dl>
            } @else {
              <p class="text-sm text-[#4A5568]">No mobile health connection registered for this employee.</p>
            }
          </section>
        }
      } @else {
        <div class="bg-white border border-[#CBD5E6] p-8 text-center" style="border-radius: 4px;">
          <p class="text-base text-[#2D3748]">Employee record not found.</p>
          <a routerLink="/admin/employees" class="inline-block mt-3 text-sm font-semibold text-[#0033A1] hover:underline">
            Return to Employees Directory
          </a>
        </div>
      }
    </div>
  `,
})
export class AdminEmployeeDetailPage {
  readonly store = inject(WellnessDemoStore);
  readonly employeeId = input.required<string>();

  readonly activeTab = signal<'overview' | 'activity' | 'health'>('overview');
  readonly tabs: {key: 'overview' | 'activity' | 'health'; label: string}[] = [
    {key: 'overview', label: 'Overview & Qualifications'},
    {key: 'activity', label: 'Daily Activity Records'},
    {key: 'health', label: 'Mobile Health Sync'},
  ];

  readonly employee = computed(() =>
    this.store.employees().find((e) => e.id === this.employeeId()) ?? null,
  );
  readonly agency = computed(() => this.store.getAgencyForEmployee(this.employeeId()));
  readonly department = computed(() => this.store.getDepartmentForEmployee(this.employeeId()));
  readonly progress2027 = computed(() =>
    this.store.computeIncentiveProgress(this.employeeId(), 'ED-2027-STEP'),
  );
  readonly todayRecord = computed(() =>
    this.store.getDailyActivityByDate(this.employeeId(), this.store.simulatedDate()),
  );
  readonly recentActivities = computed(() =>
    this.store.getDailyActivities(this.employeeId()).slice(-30).reverse(),
  );
  readonly connection = computed(
    () => this.store.healthConnections().find((c) => c.employeeId === this.employeeId()) ?? null,
  );
  readonly qualifications = computed(() =>
    this.store.qualifications().filter((q) => q.employeeId === this.employeeId()),
  );

  readonly platformLabel = computed(() => {
    const p = this.connection()?.provider;
    if (p === 'apple_healthkit') return 'Apple HealthKit';
    if (p === 'android_health_connect') return 'Android Health Connect';
    return 'Not Connected';
  });

  requiredDaysForEdition(editionId: string): number {
    return (
      this.store.incentives().find((i) => i.editionId === editionId)?.ruleVersion
        .requiredQualifyingDays ?? this.store.activeProgramRule().requiredQualifyingDays
    );
  }

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-admin-agencies-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Organization Hierarchy"
        title="Agencies & Departments"
        description="County agency and department structure with live participation, sync coverage, and average qualifying-day metrics derived from employee records."
      />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        @for (ag of agencyCards(); track ag.agencyId) {
          <article class="bg-white border border-[#CBD5E6] p-5 flex flex-col justify-between" style="border-radius: 4px;">
            <div>
              <div class="flex items-start justify-between gap-2">
                <div>
                  <span class="text-xs font-mono font-semibold text-[#007934]">{{ ag.agencyCode }}</span>
                  <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">{{ ag.agencyName }}</h2>
                </div>
                <app-status-label
                  [label]="ag.totalEmployees + ' employees'"
                  tone="ocean"
                />
              </div>

              <div class="mt-4 grid grid-cols-3 gap-2 text-center bg-[#F6F8FC] border border-[#E6EBF6] p-3" style="border-radius: 2px;">
                <div>
                  <div class="cov-heading text-2xl font-bold text-[#0033A1] tabular-nums">{{ ag.activeParticipants }}</div>
                  <div class="text-xs text-[#4A5568]">Enrolled</div>
                </div>
                <div>
                  <div class="cov-heading text-2xl font-bold text-[#007934] tabular-nums">{{ ag.achievedTodayCount }}</div>
                  <div class="text-xs text-[#4A5568]">{{ activeRule().dailyThreshold | number }}+ Today</div>
                </div>
                <div>
                  <div class="cov-heading text-2xl font-bold text-black tabular-nums">{{ ag.averageQualifyingDays }}</div>
                  <div class="text-xs text-[#4A5568]">Avg Qual. Days</div>
                </div>
              </div>

              <div class="mt-4">
                <h3 class="text-xs font-semibold uppercase tracking-wide text-[#4A5568] mb-2">Departments</h3>
                <ul class="space-y-1.5 text-sm">
                  @for (dept of ag.departments; track dept.id) {
                    <li class="flex items-center justify-between py-1 border-b border-[#E6EBF6] last:border-b-0">
                      <span class="text-[#2D3748]">{{ dept.name }}</span>
                      <span class="text-xs font-mono text-[#4A5568]">{{ dept.code }}</span>
                    </li>
                  }
                </ul>
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-[#E6EBF6] flex justify-end">
              <a routerLink="/admin/reports" class="inline-flex items-center gap-1 text-xs font-semibold text-[#0033A1] hover:underline">
                <span>Report on Agency</span>
                <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
              </a>
            </div>
          </article>
        }
      </div>
    </div>
  `,
})
export class AdminAgenciesPage {
  readonly store = inject(WellnessDemoStore);
  readonly activeRule = this.store.activeProgramRule;

  readonly agencyCards = computed(() => {
    const depts = this.store.departments();
    return this.store.adminDashboardMetrics().agencySummaries.map((ag) => ({
      ...ag,
      departments: depts.filter((d) => d.parentId === ag.agencyId),
    }));
  });
}
