import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {HealthRepository} from '../../../data-access/repositories/wellness-repositories';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {formatLongDate} from '../../../shared/utilities/date.utils';

@Component({
  selector: 'app-health-connections-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="My Wellness · Health Integration"
        title="Health Connections & Sync Status"
        description="Inspect synchronized health platform details reported by the shared backend. Native HealthKit and Health Connect authorization occur in the Ventura County mobile apps."
      >
        <button
          type="button"
          (click)="onRefreshFromBackend()"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
          style="border-radius: 2px;"
          data-testid="health.refresh-activity-data"
        >
          <mat-icon class="icon-sm" aria-hidden="true">refresh</mat-icon>
          <span>Refresh Activity Data</span>
        </button>
      </app-page-header>

      @if (refreshNotice()) {
        <div class="mb-5 p-3.5 bg-[#E6F2EB] border border-[#80BC9A] text-sm text-black flex items-center gap-2" style="border-radius: 4px;" role="status">
          <mat-icon class="icon-sm text-[#007934]" aria-hidden="true">check_circle</mat-icon>
          <span>Refreshed activity summary from shared backend repository (simulated timestamp: July 15, 2027 2:32 PM PT). Note: Web refresh does not directly read Apple HealthKit or Android Health Connect.</span>
        </div>
      }

      <!-- Mobile-to-Web Architecture Flow Banner -->
      <section class="bg-[#E6EBF6] border border-[#BFCCE8] p-5 mb-6" style="border-radius: 4px;" aria-label="Health data architecture">
        <div class="text-xs font-semibold uppercase tracking-wider text-[#0033A1] mb-2.5">
          How Your Steps Reach the Web Portal
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-black">
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Activity Device / Wearable</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Apple HealthKit / Health Connect</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">County Native Mobile App</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Shared Backend</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-[#E6F2EB] border border-[#80BC9A] font-semibold">Angular Web Portal</span>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Reported Health Platform Card -->
        <section class="lg:col-span-7 bg-white border border-[#CBD5E6] p-6 space-y-5" style="border-radius: 4px;">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p class="cov-subheading uppercase text-xs text-[#007934]">Reported Mobile Health Platform</p>
              <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mt-0.5">
                {{ platformName() }}
              </h2>
            </div>
            <app-status-label
              [label]="syncStatusText()"
              [icon]="connection()?.syncStatus === 'recently_synced' ? 'check_circle' : 'sync_problem'"
              [tone]="connection()?.syncStatus === 'recently_synced' ? 'forest' : 'sun'"
            />
          </div>

          <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2 border-t border-[#E6EBF6]">
            <div>
              <dt class="text-xs text-[#4A5568]">Associated Mobile App</dt>
              <dd class="font-semibold text-black">{{ connection()?.mobileAppVersion || 'Not installed / linked' }}</dd>
            </div>
            <div>
              <dt class="text-xs text-[#4A5568]">Mobile OS Version</dt>
              <dd class="font-semibold text-black">{{ connection()?.osVersion || '—' }}</dd>
            </div>
            <div>
              <dt class="text-xs text-[#4A5568]">Last Successful Backend Sync</dt>
              <dd class="font-semibold text-black">{{ connection()?.lastSyncAt ? 'July 15, 2027 · 2:18 PM PT' : 'None' }}</dd>
            </div>
            <div>
              <dt class="text-xs text-[#4A5568]">Permission Observation</dt>
              <dd class="font-semibold text-black">{{ capabilityLabel() }}</dd>
            </div>
          </dl>

          @if (capability(); as cap) {
            <div class="p-4 bg-[#F6F8FC] border border-[#CBD5E6] text-xs text-[#2D3748]" style="border-radius: 2px;">
              <strong>Platform Note:</strong> {{ cap.evidenceNote }}
            </div>
          }

          <!-- Observed Activity Sources -->
          <div>
            <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mb-3">Reported Activity Sources</h3>
            @if (sources().length === 0) {
              <p class="text-sm text-[#4A5568]">No activity sources reported yet.</p>
            } @else {
              <ul class="divide-y divide-[#E6EBF6] border border-[#CBD5E6]">
                @for (src of sources(); track src.id) {
                  <li class="p-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div class="flex items-center gap-2.5">
                      <mat-icon class="text-[#0033A1]" aria-hidden="true">watch</mat-icon>
                      <div>
                        <div class="font-semibold text-black">{{ src.displayName }}</div>
                        <div class="text-xs text-[#4A5568]">Origin: {{ src.originatingAppId }}</div>
                      </div>
                    </div>
                    <app-status-label label="Eligible Source" icon="verified" tone="forest" />
                  </li>
                }
              </ul>
            }
          </div>
        </section>

        <!-- Historical 365-Day Coverage & Missing Periods -->
        <aside class="lg:col-span-5 space-y-6">
          <section class="bg-[#E6F2EB] border border-[#BFDECC] p-6" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">365-Day Historical Coverage</h2>
            <p class="mt-2 text-sm text-[#2D3748]">
              Native County mobile apps support historical step retrieval extending at least <strong>365 days</strong> where data and OS permissions are available—removing previous two-week sync limits.
            </p>
            @if (coverage(); as cov) {
              <dl class="mt-4 space-y-2 text-sm">
                <div class="flex justify-between">
                  <dt class="text-[#2D3748]">Historical Window Reported</dt>
                  <dd class="font-bold text-black tabular-nums">{{ cov.historicalDaysAvailable }} days</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#2D3748]">Missing Dates in 2027</dt>
                  <dd class="font-bold text-black tabular-nums">{{ cov.missingDaysCount }} days</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-[#2D3748]">Last Historical Recovery</dt>
                  <dd class="font-semibold text-black">{{ cov.lastRecoveryAt ? 'June 22, 2027' : 'None yet' }}</dd>
                </div>
              </dl>

              @if (cov.missingDates.length > 0) {
                <div class="mt-4 pt-3 border-t border-[#BFDECC]">
                  <div class="text-xs font-semibold text-black mb-1.5">Recent Missing Activity Dates:</div>
                  <div class="flex flex-wrap gap-1.5">
                    @for (md of cov.missingDates; track md) {
                      <a
                        [routerLink]="['/app/activity', md]"
                        class="px-2 py-1 text-xs font-mono bg-white border border-[#8099D0] text-[#0033A1] hover:bg-[#E6EBF6]"
                        style="border-radius: 2px;"
                      >
                        {{ formatDate(md) }}
                      </a>
                    }
                  </div>
                </div>
              }
            }
          </section>

          <section class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Troubleshooting Guidance</h3>
            <p class="mt-1.5 text-sm text-[#2D3748]">
              If recent steps are missing, open the County mobile app on your phone and ensure your wearable companion app (Fitbit, Garmin, Apple Watch) has synced to Apple Health or Health Connect.
            </p>
            <div class="mt-3">
              <a routerLink="/app/help" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline">
                <span>View Mobile Setup &amp; Sync Guides</span>
                <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
              </a>
            </div>
          </section>
        </aside>
      </div>

      <!-- Synchronization Run History -->
      <section class="mt-6 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
        <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mb-4">Synchronization History</h2>
        <div class="overflow-x-auto border border-[#CBD5E6]">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Run ID</th>
                <th class="px-4 py-3 font-semibold">Mode</th>
                <th class="px-4 py-3 font-semibold">Date Range</th>
                <th class="px-4 py-3 font-semibold text-right">Accepted</th>
                <th class="px-4 py-3 font-semibold text-right">Manual Excluded</th>
                <th class="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (run of syncRuns(); track run.id) {
                <tr>
                  <td class="px-4 py-3 cov-mono text-xs">{{ run.id }}</td>
                  <td class="px-4 py-3 capitalize">{{ run.mode.replace('_', ' ') }}</td>
                  <td class="px-4 py-3 tabular-nums">{{ run.requestedStart }} to {{ run.requestedEnd }}</td>
                  <td class="px-4 py-3 text-right tabular-nums font-semibold">{{ run.acceptedCount }}</td>
                  <td class="px-4 py-3 text-right tabular-nums">{{ run.rejectedManualCount }}</td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="run.status === 'succeeded' ? 'Succeeded' : run.status === 'failed' ? 'Failed' : run.status"
                      [icon]="run.status === 'succeeded' ? 'check_circle' : 'error'"
                      [tone]="run.status === 'succeeded' ? 'forest' : 'sun'"
                    />
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-4 py-6 text-center text-[#4A5568]">
                    No synchronization runs recorded yet. Link Apple Health or Health Connect through the mobile app.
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
export class EmployeeHealthConnectionsPage {
  private readonly auth = inject(AuthService);
  private readonly healthRepo = inject(HealthRepository);
  private readonly store = inject(WellnessDemoStore);

  readonly refreshNotice = signal(false);

  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly connection = computed(() => this.healthRepo.getConnectionForEmployee(this.employeeId()));
  readonly capability = computed(() => {
    const c = this.connection();
    return c ? this.healthRepo.getCapabilitySnapshot(c.id) : null;
  });
  readonly sources = computed(() => {
    const c = this.connection();
    return c ? this.healthRepo.getSourcesForConnection(c.id) : [];
  });
  readonly coverage = computed(() => {
    const c = this.connection();
    return c ? this.healthRepo.getCoverageForConnection(c.id) : null;
  });
  readonly syncRuns = computed(() => this.healthRepo.getSyncRunsForEmployee(this.employeeId()));

  readonly platformName = computed(() => {
    const p = this.connection()?.provider;
    if (p === 'apple_healthkit') return 'Apple HealthKit (iOS)';
    if (p === 'android_health_connect') return 'Android Health Connect';
    return 'No Health Platform Connected';
  });

  readonly syncStatusText = computed(() => {
    switch (this.connection()?.syncStatus) {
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

  readonly capabilityLabel = computed(() => {
    const s = this.capability()?.stepAccess;
    if (s === 'granted') return 'Observed Granted (Android)';
    if (s === 'indeterminate_healthkit') return 'Activity Received (HealthKit Privacy)';
    if (s === 'denied') return 'Permission Denied';
    return 'Not Configured';
  });

  onRefreshFromBackend(): void {
    this.store.refreshBackendReadView();
    this.refreshNotice.set(true);
    setTimeout(() => this.refreshNotice.set(false), 4000);
  }

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}
