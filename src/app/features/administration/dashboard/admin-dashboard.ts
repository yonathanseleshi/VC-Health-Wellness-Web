import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {MetricCard} from '../../../design-system/components/metric-card/metric-card';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';

@Component({
  selector: 'app-admin-dashboard-page',
  imports: [DecimalPipe, RouterLink, MatIconModule, PageHeader, MetricCard, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Wellness Administration · As of July 15, 2027"
        title="Administration Dashboard"
        description="County-wide participation, daily step goal achievement, incentive progress, and mobile health synchronization coverage across all Ventura County agencies."
      >
        <div class="flex flex-wrap items-center gap-2">
          <a
            routerLink="/admin/reports"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">download</mat-icon>
            <span>Generate CSV Report</span>
          </a>
          <a
            routerLink="/admin/announcements/create"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">campaign</mat-icon>
            <span>New Announcement</span>
          </a>
        </div>
      </app-page-header>

      <!-- Primary Operational KPI Grid -->
      <section aria-label="Key wellness metrics" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <app-metric-card
          label="Registered Employees"
          [value]="(metrics().registeredEmployees | number) ?? '0'"
          [subtext]="metrics().activeProgramParticipants + ' enrolled in 2027 Incentive'"
          icon="groups"
          tone="ocean"
          testId="admin.kpi.employees"
        />
        <app-metric-card
          [label]="'Achieving ' + (activeRule().dailyThreshold | number) + '+ Steps Today'"
          [value]="(metrics().achievingDailyGoalToday | number) ?? '0'"
          [subtext]="todayAchievementPercent() + '% of registered employees'"
          icon="directions_walk"
          tone="forest"
          testId="admin.kpi.today-goal"
        />
        <app-metric-card
          label="Recent Mobile Sync Coverage"
          [value]="metrics().recentSyncCoveragePercent + '%'"
          [subtext]="metrics().syncAssistanceRequiredCount + ' employees need sync assistance'"
          icon="sync"
          tone="ocean"
          testId="admin.kpi.sync-coverage"
        />
        <app-metric-card
          label="Pending Qualification Reviews"
          [value]="(metrics().pendingVerificationCount | number) ?? '0'"
          [subtext]="metrics().verifiedHistorical2026 + ' verified in 2026 · ' + metrics().openSupportCasesCount + ' open support cases'"
          icon="verified"
          tone="sun"
          testId="admin.kpi.pending-reviews"
        />
      </section>

      <!-- Main Analytics & Operational Rows -->
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <!-- Agency Participation Breakdown -->
        <section class="xl:col-span-8 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <p class="cov-subheading uppercase text-xs text-[#007934]">2027 Wellness Incentive · Day 196 of 273</p>
              <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Agency Participation &amp; Sync Coverage</h2>
            </div>
            <a routerLink="/admin/agencies" class="text-sm font-semibold text-[#0033A1] hover:underline">
              View All Agencies
            </a>
          </div>

          <div class="overflow-x-auto border border-[#E6EBF6]">
            <table class="w-full text-left border-collapse text-sm">
              <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                <tr>
                  <th class="px-3 py-2.5 font-semibold">Agency</th>
                  <th class="px-3 py-2.5 font-semibold text-right">Employees</th>
                  <th class="px-3 py-2.5 font-semibold text-right">Enrolled</th>
                  <th class="px-3 py-2.5 font-semibold text-right">{{ activeRule().dailyThreshold | number }}+ Today</th>
                  <th class="px-3 py-2.5 font-semibold">Recent Sync Rate</th>
                  <th class="px-3 py-2.5 font-semibold text-right">Avg Qual. Days</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E6EBF6]">
                @for (ag of metrics().agencySummaries; track ag.agencyId) {
                  <tr class="hover:bg-[#F6F8FC]">
                    <td class="px-3 py-2.5 font-semibold text-black">
                      <span>{{ ag.agencyName }}</span>
                      <span class="ml-1.5 text-xs font-mono text-[#4A5568]">{{ ag.agencyCode }}</span>
                    </td>
                    <td class="px-3 py-2.5 text-right tabular-nums">{{ ag.totalEmployees }}</td>
                    <td class="px-3 py-2.5 text-right tabular-nums">{{ ag.activeParticipants }}</td>
                    <td class="px-3 py-2.5 text-right tabular-nums font-semibold text-[#007934]">{{ ag.achievedTodayCount }}</td>
                    <td class="px-3 py-2.5 min-w-[150px]">
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-2 bg-[#E6EBF6] overflow-hidden" style="border-radius: 2px;">
                          <div
                            class="h-full bg-[#007934]"
                            [style.width.%]="percent(ag.recentlySyncedCount, ag.totalEmployees)"
                          ></div>
                        </div>
                        <span class="text-xs font-semibold tabular-nums w-10 text-right">
                          {{ percent(ag.recentlySyncedCount, ag.totalEmployees) }}%
                        </span>
                      </div>
                    </td>
                    <td class="px-3 py-2.5 text-right tabular-nums font-semibold text-[#0033A1]">
                      {{ ag.averageQualifyingDays }} / {{ activeRule().requiredQualifyingDays }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <!-- Right Operational Rail -->
        <aside class="xl:col-span-4 space-y-6">
          <!-- Sync Health Breakdown -->
          <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <div class="flex items-center justify-between gap-2 mb-3">
              <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Mobile Sync Health</h2>
              <a routerLink="/admin/health-integrations" class="text-xs font-semibold text-[#0033A1] hover:underline">
                Details
              </a>
            </div>
            <dl class="space-y-2.5 text-sm">
              <div class="flex items-center justify-between py-1.5 border-b border-[#E6EBF6]">
                <dt class="text-[#2D3748]">Apple HealthKit Connected</dt>
                <dd class="font-semibold tabular-nums text-[#0033A1]">{{ syncBreakdown().healthkit }}</dd>
              </div>
              <div class="flex items-center justify-between py-1.5 border-b border-[#E6EBF6]">
                <dt class="text-[#2D3748]">Android Health Connect</dt>
                <dd class="font-semibold tabular-nums text-[#007934]">{{ syncBreakdown().healthConnect }}</dd>
              </div>
              <div class="flex items-center justify-between py-1.5 border-b border-[#E6EBF6]">
                <dt class="text-[#2D3748]">Setup Required / Not Linked</dt>
                <dd class="font-semibold tabular-nums text-black">{{ syncBreakdown().setupRequired }}</dd>
              </div>
              <div class="flex items-center justify-between py-1.5">
                <dt class="text-[#2D3748]">Delayed or Failed Sync</dt>
                <dd>
                  <app-status-label
                    [label]="syncBreakdown().attention + ' need attention'"
                    icon="warning"
                    tone="sun"
                  />
                </dd>
              </div>
            </dl>
          </section>

          <!-- Active Programs & Recent Exports -->
          <section class="bg-[#E6EBF6] border border-[#BFCCE8] p-5" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mb-3">Active &amp; Recent Programs</h2>
            <div class="space-y-2.5">
              @for (prog of store.programs(); track prog.id) {
                <div class="bg-white border border-[#BFCCE8] p-3 flex items-center justify-between gap-2" style="border-radius: 2px;">
                  <div class="min-w-0">
                    <p class="text-sm font-semibold text-black truncate">{{ prog.name }}</p>
                    <p class="text-xs text-[#4A5568]">{{ prog.ownerUnit }}</p>
                  </div>
                  <app-status-label
                    [label]="prog.status"
                    [tone]="prog.status === 'active' ? 'forest' : prog.status === 'draft' ? 'sun' : 'neutral'"
                  />
                </div>
              }
            </div>
            <div class="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
              <a routerLink="/admin/programs" class="text-[#0033A1] hover:underline">Manage Programs</a>
              <a routerLink="/admin/incentives" class="text-[#0033A1] hover:underline">Incentives Queue</a>
              <a routerLink="/admin/reports/history" class="text-[#0033A1] hover:underline">Export History ({{ store.exportHistory().length }})</a>
            </div>
          </section>
        </aside>
      </div>
    </div>
  `,
})
export class AdminDashboardPage {
  readonly store = inject(WellnessDemoStore);
  readonly metrics = this.store.adminDashboardMetrics;
  readonly activeRule = this.store.activeProgramRule;

  readonly todayAchievementPercent = computed(() => {
    const m = this.metrics();
    if (m.registeredEmployees === 0) return '0.0';
    return ((m.achievingDailyGoalToday / m.registeredEmployees) * 100).toFixed(1);
  });

  readonly syncBreakdown = computed(() => {
    const conns = this.store.healthConnections();
    return {
      healthkit: conns.filter((c) => c.provider === 'apple_healthkit').length,
      healthConnect: conns.filter((c) => c.provider === 'android_health_connect').length,
      setupRequired: conns.filter((c) => c.provider === 'none' || c.syncStatus === 'setup_required').length,
      attention: conns.filter(
        (c) =>
          c.syncStatus === 'sync_delayed' ||
          c.syncStatus === 'sync_failed' ||
          c.syncStatus === 'historical_access_limited',
      ).length,
    };
  });

  percent(part: number, total: number): number {
    if (total <= 0) return 0;
    return Math.round((part / total) * 100);
  }
}
