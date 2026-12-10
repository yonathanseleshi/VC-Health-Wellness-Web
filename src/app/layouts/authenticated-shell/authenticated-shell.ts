import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../core/auth/auth.service';
import {PortalContext} from '../../core/auth/auth.contract';
import {WellnessDemoStore} from '../../data-access/mocks/wellness-store';
import {BrandLockup} from '../../design-system/components/brand-lockup/brand-lockup';
import {PrototypeBanner} from '../../design-system/components/prototype-banner/prototype-banner';
import {PermissionCode} from '../../domain/identity/identity.models';
import {FeatureFlag} from '../../domain/reporting/reporting.models';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  testId?: string;
  permission?: PermissionCode;
  featureFlag?: FeatureFlag['key'];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const EMPLOYEE_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      {label: 'Dashboard', route: '/app/dashboard', icon: 'dashboard', testId: 'navigation.dashboard'},
    ],
  },
  {
    title: 'My Wellness',
    items: [
      {label: 'Activity', route: '/app/activity', icon: 'directions_walk', testId: 'navigation.activity'},
      {label: 'Wellness Programs', route: '/app/programs', icon: 'event_available', testId: 'navigation.programs'},
      {label: 'Rewards', route: '/app/rewards', icon: 'emoji_events', testId: 'navigation.rewards'},
      {label: 'Health Connections', route: '/app/health-connections', icon: 'watch', testId: 'navigation.health-connections'},
    ],
  },
  {
    title: 'Optional Engagement',
    items: [
      {label: 'Challenges', route: '/app/programs', icon: 'flag', featureFlag: 'challenges'},
      {label: 'Leaderboards', route: '/app/rewards', icon: 'leaderboard', featureFlag: 'leaderboards'},
      {label: 'Groups', route: '/app/programs', icon: 'groups', featureFlag: 'groups'},
    ],
  },
  {
    title: 'Information & Support',
    items: [
      {label: 'Announcements', route: '/app/announcements', icon: 'campaign', testId: 'navigation.announcements'},
      {label: 'Wellness Resources', route: '/app/resources', icon: 'menu_book', testId: 'navigation.resources'},
      {label: 'Help & Support', route: '/app/help', icon: 'help', testId: 'navigation.help'},
    ],
  },
  {
    title: 'Account',
    items: [
      {label: 'My Profile', route: '/app/profile', icon: 'person', testId: 'navigation.profile'},
      {label: 'Settings', route: '/app/settings', icon: 'settings', testId: 'navigation.settings'},
      {label: 'Onboarding Guide', route: '/app/onboarding', icon: 'checklist', testId: 'navigation.onboarding'},
    ],
  },
];

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      {label: 'Dashboard', route: '/admin/dashboard', icon: 'analytics', testId: 'navigation.admin-dashboard'},
    ],
  },
  {
    title: 'People & Organization',
    items: [
      {label: 'Employees', route: '/admin/employees', icon: 'badge', permission: 'admin.employees.read', testId: 'navigation.admin-employees'},
      {label: 'Agencies', route: '/admin/agencies', icon: 'apartment', permission: 'admin.employees.read', testId: 'navigation.admin-agencies'},
    ],
  },
  {
    title: 'Wellness Management',
    items: [
      {label: 'Wellness Programs', route: '/admin/programs', icon: 'event_note', permission: 'admin.programs.manage', testId: 'navigation.admin-programs'},
      {label: 'Incentive Programs', route: '/admin/incentives', icon: 'workspace_premium', permission: 'admin.incentives.verify', testId: 'navigation.admin-incentives'},
    ],
  },
  {
    title: 'Activity & Reporting',
    items: [
      {label: 'Activity Records', route: '/admin/activity-records', icon: 'fact_check', permission: 'admin.activity.read', testId: 'navigation.admin-activity'},
      {label: 'Reports & Exports', route: '/admin/reports', icon: 'download', permission: 'admin.reports.export', testId: 'navigation.admin-reports'},
    ],
  },
  {
    title: 'Communications',
    items: [
      {label: 'Announcements', route: '/admin/announcements', icon: 'campaign', permission: 'admin.announcements.publish', testId: 'navigation.admin-announcements'},
      {label: 'Notifications', route: '/admin/notifications', icon: 'notifications_active', permission: 'admin.notifications.configure', testId: 'navigation.admin-notifications'},
    ],
  },
  {
    title: 'Operations',
    items: [
      {label: 'Health Integrations', route: '/admin/health-integrations', icon: 'sync', permission: 'admin.health.monitor', testId: 'navigation.admin-health'},
      {label: 'Employee Support', route: '/admin/support', icon: 'support_agent', permission: 'admin.support.manage', testId: 'navigation.admin-support'},
    ],
  },
  {
    title: 'System',
    items: [
      {label: 'Roles & Permissions', route: '/admin/system/roles', icon: 'admin_panel_settings', permission: 'admin.system.roles'},
      {label: 'Audit Logs', route: '/admin/system/audit-logs', icon: 'history', permission: 'admin.system.audit'},
      {label: 'System Settings', route: '/admin/system/settings', icon: 'tune', permission: 'admin.system.settings'},
    ],
  },
];

@Component({
  selector: 'app-authenticated-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, BrandLockup, PrototypeBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeTransientMenus()',
  },
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F8FC] text-black">
      <app-prototype-banner />

      <div class="flex flex-1 min-h-0 relative">
        <!-- Desktop Left Side Menu (Expanded 256px / Collapsed 72px) -->
        <aside
          class="hidden lg:flex flex-col shrink-0 bg-white border-r border-[#CBD5E6] transition-all duration-200 select-none"
          [class.w-[256px]]="!sidebarCollapsed()"
          [class.w-[72px]]="sidebarCollapsed()"
          aria-label="Primary application navigation"
        >
          <div
            class="h-16 px-4 border-b border-[#CBD5E6] flex items-center justify-between"
            [class.bg-[#E6EBF6]]="portal() === 'admin'"
          >
            <a
              [routerLink]="portal() === 'admin' ? '/admin/dashboard' : '/app/dashboard'"
              class="min-w-0 focus-visible:outline-2 focus-visible:outline-[#0033A1]"
            >
              <app-brand-lockup
                [compact]="true"
                [iconOnly]="sidebarCollapsed()"
                [subtitle]="portal() === 'admin' ? 'Wellness Admin' : 'Health & Wellness'"
              />
            </a>
          </div>

          <nav class="flex-1 overflow-y-auto py-4 px-2 space-y-5">
            @for (group of visibleNavGroups(); track group.title) {
              <div>
                @if (!sidebarCollapsed()) {
                  <div class="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#4A5568]">
                    {{ group.title }}
                  </div>
                }
                <ul class="space-y-0.5">
                  @for (item of group.items; track item.label) {
                    <li>
                      <a
                        [routerLink]="item.route"
                        routerLinkActive="bg-[#E6EBF6] text-[#0033A1] font-semibold border-r-2 border-[#0033A1]"
                        [routerLinkActiveOptions]="{exact: item.route.endsWith('/dashboard')}"
                        [attr.title]="sidebarCollapsed() ? item.label : null"
                        [attr.aria-label]="item.label"
                        [attr.data-testid]="item.testId || null"
                        class="flex items-center gap-3 px-3 py-2.5 text-sm text-black hover:bg-[#F0F4FA] transition-colors whitespace-nowrap"
                        [class.justify-center]="sidebarCollapsed()"
                        style="border-radius: 2px;"
                      >
                        <mat-icon class="shrink-0 text-[#0033A1]" aria-hidden="true">{{ item.icon }}</mat-icon>
                        @if (!sidebarCollapsed()) {
                          <span class="truncate">{{ item.label }}</span>
                        }
                      </a>
                    </li>
                  }
                </ul>
              </div>
            }
          </nav>

          <div class="p-3 border-t border-[#CBD5E6] bg-[#F6F8FC]">
            <button
              type="button"
              (click)="toggleSidebarCollapsed()"
              data-testid="shell.side-menu-toggle"
              class="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#0033A1] bg-white border border-[#CBD5E6] hover:bg-[#E6EBF6] cursor-pointer whitespace-nowrap"
              style="border-radius: 2px;"
              [attr.aria-label]="sidebarCollapsed() ? 'Expand side navigation' : 'Collapse side navigation'"
            >
              <mat-icon class="icon-sm" aria-hidden="true">
                {{ sidebarCollapsed() ? 'chevron_right' : 'chevron_left' }}
              </mat-icon>
              @if (!sidebarCollapsed()) {
                <span>Collapse Menu</span>
              }
            </button>
          </div>
        </aside>

        <!-- Responsive Mobile Web Overlay Side Menu Drawer -->
        @if (mobileDrawerOpen()) {
          <div class="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <button
              type="button"
              class="fixed inset-0 bg-black/40 cursor-default"
              (click)="mobileDrawerOpen.set(false)"
              aria-label="Close navigation drawer"
            ></button>

            <div class="relative z-10 w-[280px] max-w-[85vw] bg-white h-full border-r border-[#CBD5E6] flex flex-col">
              <div
                class="h-16 px-4 border-b border-[#CBD5E6] flex items-center justify-between"
                [class.bg-[#E6EBF6]]="portal() === 'admin'"
              >
                <app-brand-lockup
                  [compact]="true"
                  [subtitle]="portal() === 'admin' ? 'Wellness Admin' : 'Health & Wellness'"
                />
                <button
                  type="button"
                  (click)="mobileDrawerOpen.set(false)"
                  class="w-10 h-10 inline-flex items-center justify-center text-[#0033A1] hover:bg-[#E6EBF6] cursor-pointer"
                  aria-label="Close menu"
                >
                  <mat-icon>close</mat-icon>
                </button>
              </div>

              <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-5">
                @for (group of visibleNavGroups(); track group.title) {
                  <div>
                    <div class="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#4A5568]">
                      {{ group.title }}
                    </div>
                    <ul class="space-y-1">
                      @for (item of group.items; track item.label) {
                        <li>
                          <a
                            [routerLink]="item.route"
                            routerLinkActive="bg-[#E6EBF6] text-[#0033A1] font-semibold"
                            (click)="mobileDrawerOpen.set(false)"
                            class="flex items-center gap-3 px-3 py-2.5 text-base text-black hover:bg-[#F0F4FA]"
                            style="border-radius: 2px;"
                          >
                            <mat-icon class="text-[#0033A1]" aria-hidden="true">{{ item.icon }}</mat-icon>
                            <span>{{ item.label }}</span>
                          </a>
                        </li>
                      }
                    </ul>
                  </div>
                }
              </nav>
            </div>
          </div>
        }

        <!-- Main Column: Compact Application Header + Content Area -->
        <div class="flex-1 flex flex-col min-w-0">
          <header
            class="h-16 bg-white border-b border-[#CBD5E6] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30"
          >
            <div class="flex items-center gap-3 min-w-0">
              <button
                type="button"
                (click)="mobileDrawerOpen.set(true)"
                class="lg:hidden w-10 h-10 inline-flex items-center justify-center border border-[#CBD5E6] text-[#0033A1] hover:bg-[#E6EBF6] cursor-pointer shrink-0"
                style="border-radius: 2px;"
                aria-label="Open navigation menu"
              >
                <mat-icon>menu</mat-icon>
              </button>

              <div class="flex items-center gap-2 min-w-0">
                <span class="cov-subheading uppercase text-sm font-medium tracking-wider text-[#0033A1] truncate">
                  {{ portal() === 'admin' ? 'Wellness Administration Portal' : 'Employee Wellness Portal' }}
                </span>
                @if (portal() === 'admin') {
                  <span class="hidden sm:inline text-xs text-[#4A5568]">·</span>
                  <span class="hidden sm:inline text-xs font-medium text-[#007934] whitespace-nowrap">
                    Authorized Operations
                  </span>
                }
              </div>
            </div>

            <div class="flex items-center gap-2 sm:gap-3 shrink-0">
              <!-- Portal Switcher (visible ONLY to authorized Wellness / System Administrators) -->
              @if (auth.canAccessAdminPortal()) {
                <button
                  type="button"
                  (click)="onSwitchPortal()"
                  data-testid="shell.portal-switcher"
                  class="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold border border-[#8099D0] bg-[#E6EBF6] text-[#0033A1] hover:bg-[#BFCCE8] cursor-pointer whitespace-nowrap"
                  style="border-radius: 2px;"
                >
                  <mat-icon class="icon-sm" aria-hidden="true">swap_horiz</mat-icon>
                  <span class="hidden sm:inline">
                    {{ portal() === 'admin' ? 'Employee Portal' : 'Admin Portal' }}
                  </span>
                </button>
              }

              <!-- Notification Bell Indicator -->
              <a
                routerLink="/app/notifications"
                class="relative w-10 h-10 inline-flex items-center justify-center border border-[#CBD5E6] bg-white hover:bg-[#E6EBF6] text-[#0033A1]"
                style="border-radius: 2px;"
                [attr.aria-label]="'Notifications (' + auth.unreadNotificationCount() + ' unread)'"
                data-testid="shell.notifications"
              >
                <mat-icon aria-hidden="true">notifications</mat-icon>
                @if (auth.unreadNotificationCount() > 0) {
                  <span
                    class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#007934] text-white text-[11px] font-bold flex items-center justify-center tabular-nums"
                    style="border-radius: 2px;"
                  >
                    {{ auth.unreadNotificationCount() }}
                  </span>
                }
              </a>

              <!-- User Account Menu -->
              <div class="relative">
                <button
                  type="button"
                  (click)="userMenuOpen.set(!userMenuOpen())"
                  class="inline-flex items-center gap-2 px-3 py-1.5 border border-[#CBD5E6] bg-white hover:bg-[#E6EBF6] cursor-pointer whitespace-nowrap"
                  style="border-radius: 2px;"
                  [attr.aria-expanded]="userMenuOpen()"
                  aria-haspopup="menu"
                  data-testid="shell.user-menu"
                >
                  <span class="w-7 h-7 bg-[#0033A1] text-white text-xs font-bold inline-flex items-center justify-center shrink-0" style="border-radius: 2px;">
                    {{ userInitials() }}
                  </span>
                  <span class="hidden md:inline text-sm font-medium text-black">
                    {{ auth.currentUserProfile()?.displayName || 'Employee' }}
                  </span>
                  <mat-icon class="icon-sm text-[#4A5568]" aria-hidden="true">expand_more</mat-icon>
                </button>

                @if (userMenuOpen()) {
                  <div
                    role="menu"
                    class="absolute right-0 mt-1.5 w-64 bg-white border border-[#8099D0] shadow-md z-40 py-2"
                    style="border-radius: 4px;"
                  >
                    <div class="px-4 py-2 border-b border-[#E6EBF6]">
                      <div class="text-sm font-semibold text-black">
                        {{ auth.currentUserProfile()?.displayName }}
                      </div>
                      <div class="text-xs text-[#4A5568]">
                        {{ auth.currentRoleDisplay() }}
                      </div>
                    </div>

                    <div class="py-1">
                      <a
                        routerLink="/app/profile"
                        (click)="userMenuOpen.set(false)"
                        role="menuitem"
                        class="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#E6EBF6]"
                      >
                        <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">person</mat-icon>
                        <span>My Profile</span>
                      </a>
                      <a
                        routerLink="/app/settings"
                        (click)="userMenuOpen.set(false)"
                        role="menuitem"
                        class="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#E6EBF6]"
                      >
                        <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">settings</mat-icon>
                        <span>Settings</span>
                      </a>
                      <a
                        routerLink="/app/help"
                        (click)="userMenuOpen.set(false)"
                        role="menuitem"
                        class="flex items-center gap-2.5 px-4 py-2 text-sm text-black hover:bg-[#E6EBF6]"
                      >
                        <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">help</mat-icon>
                        <span>Help &amp; Support</span>
                      </a>
                      @if (auth.canAccessAdminPortal()) {
                        <button
                          type="button"
                          (click)="userMenuOpen.set(false); onSwitchPortal()"
                          role="menuitem"
                          class="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#0033A1] font-medium hover:bg-[#E6EBF6] cursor-pointer text-left"
                        >
                          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">swap_horiz</mat-icon>
                          <span>
                            {{ portal() === 'admin' ? 'Switch to Employee Portal' : 'Switch to Administration Portal' }}
                          </span>
                        </button>
                      }
                    </div>

                    <div class="pt-1 border-t border-[#E6EBF6]">
                      <button
                        type="button"
                        (click)="userMenuOpen.set(false); auth.signOut()"
                        role="menuitem"
                        data-testid="shell.sign-out"
                        class="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-black hover:bg-[#FEF8E6] cursor-pointer text-left"
                      >
                        <mat-icon class="icon-sm text-black" aria-hidden="true">logout</mat-icon>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
          </header>

          <!-- Main Content Viewport -->
          <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-clip">
            <div
              class="mx-auto w-full"
              [class.max-w-[1280px]]="portal() === 'employee'"
              [class.max-w-[1520px]]="portal() === 'admin'"
            >
              <router-outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  `,
})
export class AuthenticatedShell {
  readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);

  readonly portal = input<PortalContext>('employee');

  readonly sidebarCollapsed = signal(false);
  readonly mobileDrawerOpen = signal(false);
  readonly userMenuOpen = signal(false);

  readonly userInitials = computed(() => {
    const emp = this.auth.currentEmployee();
    if (!emp) return 'VC';
    return `${emp.firstName[0] ?? ''}${emp.lastName[0] ?? ''}`.toUpperCase();
  });

  readonly visibleNavGroups = computed<NavGroup[]>(() => {
    const raw = this.portal() === 'admin' ? ADMIN_NAV_GROUPS : EMPLOYEE_NAV_GROUPS;
    const flags = this.store.featureFlags();
    const perms = new Set(this.auth.permissions());

    return raw
      .map((group) => ({
        title: group.title,
        items: group.items.filter((item) => {
          if (item.permission && !perms.has(item.permission)) {
            return false;
          }
          if (item.featureFlag) {
            const flag = flags.find((f) => f.key === item.featureFlag);
            if (!flag?.enabled) return false;
          }
          return true;
        }),
      }))
      .filter((group) => group.items.length > 0);
  });

  toggleSidebarCollapsed(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  onSwitchPortal(): void {
    const target: PortalContext = this.portal() === 'admin' ? 'employee' : 'admin';
    this.auth.switchPortal(target);
  }

  closeTransientMenus(): void {
    this.mobileDrawerOpen.set(false);
    this.userMenuOpen.set(false);
  }
}

@Component({
  selector: 'app-employee-shell',
  imports: [AuthenticatedShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-authenticated-shell portal="employee" />`,
})
export class EmployeeShell {}

@Component({
  selector: 'app-admin-shell',
  imports: [AuthenticatedShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-authenticated-shell portal="admin" />`,
})
export class AdminShell {}
