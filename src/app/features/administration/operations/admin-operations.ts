import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {SupportRequest} from '../../../domain/communications/communications.models';
import {FeatureFlag} from '../../../domain/reporting/reporting.models';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {MetricCard} from '../../../design-system/components/metric-card/metric-card';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';

@Component({
  selector: 'app-admin-health-integrations-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, MetricCard, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Mobile Health Operations"
        title="Health Integrations Monitor"
        description="Operational overview of Apple HealthKit and Android Health Connect synchronization states across all registered County employees. Browser web sessions are read-only observers of mobile sync data."
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <app-metric-card
          label="Apple HealthKit"
          [value]="(summary().healthkit | number) ?? '0'"
          subtext="iOS mobile companion"
          icon="phone_iphone"
          tone="ocean"
        />
        <app-metric-card
          label="Android Health Connect"
          [value]="(summary().healthConnect | number) ?? '0'"
          subtext="Android mobile companion"
          icon="android"
          tone="forest"
        />
        <app-metric-card
          label="Delayed / Failed Sync"
          [value]="(summary().issues | number) ?? '0'"
          subtext="Employees requiring follow-up"
          icon="sync_problem"
          tone="sun"
        />
        <app-metric-card
          label="Setup Required"
          [value]="(summary().setupRequired | number) ?? '0'"
          subtext="No mobile platform linked"
          icon="link_off"
          tone="white"
        />
      </div>

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="px-4 py-3 bg-[#F6F8FC] border-b border-[#CBD5E6] flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-2">
            @for (f of filters; track f.value) {
              <button
                type="button"
                (click)="statusFilter.set(f.value)"
                class="px-3 py-1 text-xs font-semibold border cursor-pointer"
                style="border-radius: 2px;"
                [class.bg-[#0033A1]]="statusFilter() === f.value"
                [class.text-white]="statusFilter() === f.value"
                [class.border-[#0033A1]]="statusFilter() === f.value"
                [class.bg-white]="statusFilter() !== f.value"
                [class.text-[#0033A1]]="statusFilter() !== f.value"
                [class.border-[#8099D0]]="statusFilter() !== f.value"
              >
                {{ f.label }}
              </button>
            }
          </div>
          <span class="text-xs text-[#4A5568]">Showing {{ filteredConnections().length }} employee connections</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Employee</th>
                <th class="px-4 py-3 font-semibold">Platform</th>
                <th class="px-4 py-3 font-semibold">OS / Mobile App</th>
                <th class="px-4 py-3 font-semibold">Sync Status</th>
                <th class="px-4 py-3 font-semibold text-right">Association</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (row of filteredConnections().slice(0, 30); track row.conn.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-2.5">
                    <a [routerLink]="['/admin/employees', row.conn.employeeId]" class="font-semibold text-[#0033A1] hover:underline">
                      {{ row.employeeName }}
                    </a>
                    <div class="text-xs font-mono text-[#4A5568]">{{ row.eeid }} · {{ row.agencyName }}</div>
                  </td>
                  <td class="px-4 py-2.5 text-xs font-medium">
                    {{ row.conn.provider === 'apple_healthkit' ? 'Apple HealthKit' : row.conn.provider === 'android_health_connect' ? 'Android Health Connect' : 'None' }}
                  </td>
                  <td class="px-4 py-2.5 text-xs text-[#2D3748]">{{ row.conn.osVersion || 'Not installed' }} · {{ row.conn.mobileAppVersion || '—' }}</td>
                  <td class="px-4 py-2.5">
                    <app-status-label
                      [label]="row.conn.syncStatus.replaceAll('_', ' ')"
                      [tone]="row.conn.syncStatus === 'recently_synced' || row.conn.syncStatus === 'activity_received' ? 'forest' : row.conn.syncStatus === 'setup_required' ? 'neutral' : 'sun'"
                    />
                  </td>
                  <td class="px-4 py-2.5 text-right text-xs capitalize">{{ row.conn.associationStatus.replaceAll('_', ' ') }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
})
export class AdminHealthIntegrationsPage {
  private readonly store = inject(WellnessDemoStore);
  readonly statusFilter = signal<'all' | 'issues' | 'setup_required' | 'healthy'>('all');

  readonly filters: {value: 'all' | 'issues' | 'setup_required' | 'healthy'; label: string}[] = [
    {value: 'all', label: 'All Connections'},
    {value: 'issues', label: 'Delayed / Failed / Limited'},
    {value: 'setup_required', label: 'Setup Required'},
    {value: 'healthy', label: 'Healthy / Synced'},
  ];

  readonly summary = computed(() => {
    const c = this.store.healthConnections();
    return {
      healthkit: c.filter((x) => x.provider === 'apple_healthkit').length,
      healthConnect: c.filter((x) => x.provider === 'android_health_connect').length,
      setupRequired: c.filter((x) => x.syncStatus === 'setup_required').length,
      issues: c.filter(
        (x) =>
          x.syncStatus === 'sync_delayed' ||
          x.syncStatus === 'sync_failed' ||
          x.syncStatus === 'historical_access_limited',
      ).length,
    };
  });

  readonly filteredConnections = computed(() => {
    const f = this.statusFilter();
    const empMap = new Map(this.store.employees().map((e) => [e.id, e]));
    return this.store
      .healthConnections()
      .filter((conn) => {
        if (f === 'issues') {
          return (
            conn.syncStatus === 'sync_delayed' ||
            conn.syncStatus === 'sync_failed' ||
            conn.syncStatus === 'historical_access_limited'
          );
        }
        if (f === 'setup_required') return conn.syncStatus === 'setup_required';
        if (f === 'healthy') {
          return conn.syncStatus === 'recently_synced' || conn.syncStatus === 'activity_received';
        }
        return true;
      })
      .map((conn) => {
        const emp = empMap.get(conn.employeeId);
        const ag = this.store.getAgencyForEmployee(conn.employeeId);
        return {
          conn,
          employeeName: emp ? `${emp.firstName} ${emp.lastName}` : conn.employeeId,
          eeid: emp?.employeeNumber ?? conn.employeeId,
          agencyName: ag?.name ?? 'Unassigned',
        };
      });
  });
}

@Component({
  selector: 'app-admin-support-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Employee Assistance & Escalation"
        title="Support Cases"
        description="Track employee inquiries regarding mobile health sync, missing activity recovery, and incentive qualification verification."
      />

      <div class="space-y-4">
        @for (req of store.supportRequests(); track req.id) {
          <article class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-xs font-semibold text-[#0033A1]">{{ req.id }}</span>
                  <app-status-label
                    [label]="req.status"
                    [tone]="req.status === 'resolved' ? 'forest' : req.status === 'escalated' ? 'sun' : 'ocean'"
                  />
                  <span class="text-xs text-[#4A5568] capitalize">{{ req.category.replaceAll('_', ' ') }}</span>
                </div>
                <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mt-1">{{ req.subject }}</h2>
                <p class="text-xs text-[#4A5568] mt-0.5">
                  Employee:
                  <a [routerLink]="['/admin/employees', req.employeeId]" class="font-semibold text-[#0033A1] hover:underline">
                    {{ req.employeeName }} ({{ req.employeeNumber }})
                  </a>
                  · {{ req.agencyName }} · Assigned to {{ req.assignedTo }}
                </p>
                <p class="text-sm text-[#2D3748] mt-2 max-w-3xl">{{ req.description }}</p>
                @if (req.resolutionNote) {
                  <p class="mt-2 p-2.5 bg-[#E6F2EB] border border-[#80BC9A] text-xs text-black" style="border-radius: 2px;">
                    <strong>Note:</strong> {{ req.resolutionNote }}
                  </p>
                }
              </div>

              <div class="flex flex-wrap gap-2 shrink-0">
                @if (req.status !== 'investigating' && req.status !== 'resolved') {
                  <button
                    type="button"
                    (click)="setStatus(req, 'investigating', 'Assigned to Wellness Support for mobile sync log review.')"
                    class="px-3 py-1.5 text-xs font-semibold border border-[#8099D0] text-[#0033A1] bg-white hover:bg-[#E6EBF6] cursor-pointer"
                    style="border-radius: 2px;"
                  >
                    Mark Investigating
                  </button>
                }
                @if (req.status !== 'escalated' && req.status !== 'resolved') {
                  <button
                    type="button"
                    (click)="setStatus(req, 'escalated', 'Escalated to IT Enterprise Mobile Engineering for Health Connect review.')"
                    class="px-3 py-1.5 text-xs font-semibold border border-[#FBDE80] bg-[#FEF8E6] text-black cursor-pointer"
                    style="border-radius: 2px;"
                  >
                    Escalate
                  </button>
                }
                @if (req.status !== 'resolved') {
                  <button
                    type="button"
                    (click)="setStatus(req, 'resolved', 'Resolved and confirmed with employee.')"
                    class="px-3 py-1.5 text-xs font-semibold bg-[#007934] text-white cursor-pointer"
                    style="border-radius: 2px;"
                  >
                    Mark Resolved
                  </button>
                }
              </div>
            </div>
          </article>
        }
      </div>
    </div>
  `,
})
export class AdminSupportPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);

  setStatus(req: SupportRequest, status: SupportRequest['status'], note: string): void {
    const actor = this.auth.currentEmployee();
    this.store.updateSupportRequest(
      req.id,
      status,
      note,
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Support',
      this.auth.currentRoleDisplay(),
    );
  }
}

@Component({
  selector: 'app-admin-roles-page',
  imports: [PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="System Administration · Governance"
        title="Roles &amp; Permissions"
        description="Role-Based Access Control (RBAC) permission matrix governing Employee Wellness Portal and Wellness Administration Portal capabilities."
      />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        @for (role of store.roles(); track role.code) {
          <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <div class="flex items-center justify-between gap-2">
              <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">{{ role.name }}</h2>
              <app-status-label [label]="role.code" tone="ocean" />
            </div>
            <p class="mt-1 text-sm text-[#2D3748]">{{ role.description }}</p>
            <div class="mt-4 pt-3 border-t border-[#E6EBF6]">
              <h3 class="text-xs font-semibold uppercase tracking-wide text-[#4A5568] mb-2">
                Granted Permissions ({{ role.permissions.length }})
              </h3>
              <div class="flex flex-wrap gap-1.5">
                @for (p of role.permissions; track p) {
                  <span class="px-2 py-0.5 bg-[#E6EBF6] border border-[#BFCCE8] text-xs font-mono text-[#0033A1]" style="border-radius: 2px;">
                    {{ p }}
                  </span>
                }
              </div>
            </div>
          </section>
        }
      </div>
    </div>
  `,
})
export class AdminRolesPage {
  readonly store = inject(WellnessDemoStore);
}

@Component({
  selector: 'app-admin-audit-logs-page',
  imports: [PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="System Administration · Compliance"
        title="Audit Logs"
        description="Synthetic audit log capturing administrative actions including program updates, CSV exports, announcement publications, qualification approvals, and system changes."
      />

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Event ID</th>
                <th class="px-4 py-3 font-semibold">Actor &amp; Role</th>
                <th class="px-4 py-3 font-semibold">Action</th>
                <th class="px-4 py-3 font-semibold">Summary</th>
                <th class="px-4 py-3 font-semibold">Outcome</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (ev of store.auditEvents(); track ev.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-2.5 font-mono text-xs text-[#0033A1] whitespace-nowrap">{{ ev.id }}</td>
                  <td class="px-4 py-2.5 whitespace-nowrap">
                    <div class="font-semibold text-black text-xs">{{ ev.actorName }}</div>
                    <div class="text-xs text-[#4A5568]">{{ ev.actorRole }}</div>
                  </td>
                  <td class="px-4 py-2.5 font-mono text-xs text-[#0033A1] whitespace-nowrap">{{ ev.action }}</td>
                  <td class="px-4 py-2.5 text-xs text-[#2D3748]">{{ ev.summary }}</td>
                  <td class="px-4 py-2.5">
                    <app-status-label [label]="ev.outcome" [tone]="ev.outcome === 'success' ? 'forest' : 'sun'" />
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
export class AdminAuditLogsPage {
  readonly store = inject(WellnessDemoStore);
}

@Component({
  selector: 'app-admin-system-settings-page',
  imports: [MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="System Administration · Configuration"
        title="System Settings &amp; Feature Flags"
        description="Manage optional/proposed feature flags (disabled by default per Ventura County governance), view simulated environment parameters, or reset synthetic demo data."
      />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Optional Feature Flags -->
        <section class="lg:col-span-8 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Optional &amp; Proposed Feature Flags</h2>
          <p class="mt-1 text-sm text-[#2D3748]">
            All optional engagement capabilities are disabled by default. Enabling <strong>Personal Activity Insights</strong> exposes the Insights tab in the Employee Portal.
          </p>

          <div class="mt-4 divide-y divide-[#E6EBF6] border-t border-[#E6EBF6]">
            @for (flag of store.featureFlags(); track flag.key) {
              <div class="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-black">{{ flag.name }}</span>
                    <app-status-label [label]="flag.classification" [tone]="flag.classification === 'Optional' ? 'ocean' : 'neutral'" />
                  </div>
                  <p class="text-xs text-[#4A5568] mt-0.5">{{ flag.description }}</p>
                </div>

                <button
                  type="button"
                  (click)="onToggleFlag(flag)"
                  class="px-3.5 py-1.5 text-xs font-semibold border cursor-pointer"
                  style="border-radius: 2px;"
                  [class.bg-[#007934]]="flag.enabled"
                  [class.text-white]="flag.enabled"
                  [class.border-[#007934]]="flag.enabled"
                  [class.bg-white]="!flag.enabled"
                  [class.text-[#0033A1]]="!flag.enabled"
                  [class.border-[#8099D0]]="!flag.enabled"
                >
                  {{ flag.enabled ? 'Enabled' : 'Disabled' }}
                </button>
              </div>
            }
          </div>
        </section>

        <!-- Environment & Demo Controls -->
        <aside class="lg:col-span-4 space-y-5">
          <section class="bg-[#E6EBF6] border border-[#BFCCE8] p-5" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Prototype Environment</h2>
            <dl class="mt-3 space-y-2 text-xs">
              <div class="flex justify-between py-1 border-b border-[#BFCCE8]"><dt class="text-[#4A5568]">Simulated Date</dt><dd class="font-mono font-semibold">{{ store.simulatedDate() }}</dd></div>
              <div class="flex justify-between py-1 border-b border-[#BFCCE8]"><dt class="text-[#4A5568]">Timezone</dt><dd class="font-mono">America/Los_Angeles</dd></div>
              <div class="flex justify-between py-1 border-b border-[#BFCCE8]"><dt class="text-[#4A5568]">Auth Adapter</dt><dd class="font-semibold">Mock Demo (Not VC Auth API)</dd></div>
              <div class="flex justify-between py-1"><dt class="text-[#4A5568]">Seeded Employees</dt><dd class="font-semibold tabular-nums">{{ store.employees().length }}</dd></div>
            </dl>
          </section>

          <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Reset Demo Data</h2>
            <p class="mt-1 text-xs text-[#2D3748]">
              Restore all 120 synthetic employee records, announcements, goals, notifications, export history, and feature flags back to the deterministic baseline snapshot.
            </p>
            <button
              type="button"
              (click)="onResetDemo()"
              class="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">restart_alt</mat-icon>
              <span>Reset Demo Data to Baseline</span>
            </button>
            @if (resetDone()) {
              <p class="mt-2 text-xs font-semibold text-[#007934]" role="status">
                Synthetic dataset restored to July 15, 2027 baseline.
              </p>
            }
          </section>
        </aside>
      </div>
    </div>
  `,
})
export class AdminSystemSettingsPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);
  readonly resetDone = signal(false);

  onToggleFlag(flag: FeatureFlag): void {
    const actor = this.auth.currentEmployee();
    this.store.toggleFeatureFlag(
      flag.key,
      actor ? `${actor.firstName} ${actor.lastName}` : 'System Administrator',
      this.auth.currentRoleDisplay(),
    );
  }

  onResetDemo(): void {
    this.store.resetDemoData();
    this.resetDone.set(true);
    setTimeout(() => this.resetDone.set(false), 3000);
  }
}
