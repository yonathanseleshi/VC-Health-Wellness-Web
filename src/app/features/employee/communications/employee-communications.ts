import {ChangeDetectionStrategy, Component, computed, inject, input, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {CommunicationRepository} from '../../../data-access/repositories/wellness-repositories';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {formatLongDate} from '../../../shared/utilities/date.utils';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-employee-notifications-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Employee Communications"
        title="Notifications"
        description="Review activity milestones, synchronization alerts, and official County wellness announcements."
      >
        <button
          type="button"
          (click)="onMarkAllRead()"
          [disabled]="unreadCount() === 0"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#BFCCE8] cursor-pointer disabled:opacity-50 whitespace-nowrap"
          style="border-radius: 2px;"
          data-testid="notifications.mark-all-read"
        >
          <mat-icon class="icon-sm" aria-hidden="true">done_all</mat-icon>
          <span>Mark All Read ({{ unreadCount() }})</span>
        </button>
        <a
          routerLink="/app/settings"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-black text-sm font-semibold hover:bg-[#F6F8FC] whitespace-nowrap"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">tune</mat-icon>
          <span>Preferences</span>
        </a>
      </app-page-header>

      <div class="mb-5 flex flex-wrap gap-1 p-1 bg-[#E6EBF6] border border-[#BFCCE8] w-fit" style="border-radius: 2px;">
        <button
          type="button"
          (click)="filterMode.set('all')"
          class="px-4 py-1.5 text-sm font-semibold cursor-pointer"
          style="border-radius: 2px;"
          [class.bg-[#0033A1]]="filterMode() === 'all'"
          [class.text-white]="filterMode() === 'all'"
          [class.text-[#0033A1]]="filterMode() !== 'all'"
        >
          All ({{ allNotifications().length }})
        </button>
        <button
          type="button"
          (click)="filterMode.set('unread')"
          class="px-4 py-1.5 text-sm font-semibold cursor-pointer"
          style="border-radius: 2px;"
          [class.bg-[#0033A1]]="filterMode() === 'unread'"
          [class.text-white]="filterMode() === 'unread'"
          [class.text-[#0033A1]]="filterMode() !== 'unread'"
        >
          Unread ({{ unreadCount() }})
        </button>
      </div>

      <div class="bg-white border border-[#CBD5E6] divide-y divide-[#E6EBF6]" style="border-radius: 4px;">
        @for (n of filteredNotifications(); track n.id) {
          <article
            class="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            [class.bg-[#E6EBF6]/40]="!n.readAt"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2 text-xs text-[#4A5568]">
                <span class="font-semibold uppercase text-[#007934]">{{ n.category.replace('_', ' ') }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ formatDate(n.createdAt.slice(0, 10)) }}</span>
                @if (!n.readAt) {
                  <span aria-hidden="true">·</span>
                  <span class="font-bold text-[#0033A1]">Unread</span>
                }
              </div>
              <h2 class="mt-1 text-base font-semibold text-black">{{ n.title }}</h2>
              <p class="mt-1 text-sm text-[#2D3748]">{{ n.body }}</p>
            </div>

            <div class="flex flex-wrap items-center gap-2 shrink-0">
              @if (n.routeLink) {
                <a
                  [routerLink]="n.routeLink"
                  (click)="store.markNotificationAsRead(n.id)"
                  class="px-3 py-1.5 text-xs font-semibold bg-[#0033A1] text-white hover:opacity-95 whitespace-nowrap"
                  style="border-radius: 2px;"
                >
                  Open
                </a>
              }
              @if (!n.readAt) {
                <button
                  type="button"
                  (click)="store.markNotificationAsRead(n.id)"
                  class="px-3 py-1.5 text-xs font-semibold border border-[#8099D0] bg-white text-[#0033A1] hover:bg-[#E6EBF6] cursor-pointer whitespace-nowrap"
                  style="border-radius: 2px;"
                >
                  Mark Read
                </button>
              }
            </div>
          </article>
        } @empty {
          <div class="p-8 text-center text-sm text-[#4A5568]">
            No notifications to display in this view.
          </div>
        }
      </div>
    </div>
  `,
})
export class EmployeeNotificationsPage {
  private readonly auth = inject(AuthService);
  readonly store = inject(WellnessDemoStore);
  private readonly commRepo = inject(CommunicationRepository);

  readonly filterMode = signal<'all' | 'unread'>('all');
  readonly userId = computed(() => this.auth.currentUserAccount()?.id ?? 'USR-001');

  readonly allNotifications = computed(() => this.commRepo.getNotificationsForUser(this.userId()));
  readonly unreadCount = computed(() => this.allNotifications().filter((n) => !n.readAt).length);

  readonly filteredNotifications = computed(() => {
    const list = this.allNotifications();
    return this.filterMode() === 'unread' ? list.filter((n) => !n.readAt) : list;
  });

  onMarkAllRead(): void {
    this.store.markAllNotificationsAsRead(this.userId());
  }

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-employee-announcements-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Information & Support"
        title="Wellness Announcements"
        description="Published communications from the Ventura County Wellness Team. New announcements published in the Administration Portal appear here immediately."
      />

      <div class="space-y-4">
        @for (ann of announcements(); track ann.id) {
          <article class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2 text-xs text-[#4A5568]">
                <span class="font-semibold text-[#007934]">{{ ann.authorName }}</span>
                <span aria-hidden="true">·</span>
                <span>Published {{ formatDate(ann.publishAt.slice(0, 10)) }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ ann.audienceLabel }}</span>
              </div>
              @if (ann.editionName) {
                <app-status-label [label]="ann.editionName" tone="ocean" />
              }
            </div>

            <h2 class="mt-2 cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              <a [routerLink]="['/app/announcements', ann.id]" class="hover:underline">
                {{ ann.title }}
              </a>
            </h2>
            <p class="mt-2 text-sm text-[#2D3748]">{{ ann.summary }}</p>

            <div class="mt-4">
              <a
                [routerLink]="['/app/announcements', ann.id]"
                class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline"
              >
                <span>Read Announcement</span>
                <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
              </a>
            </div>
          </article>
        } @empty {
          <div class="bg-white border border-[#CBD5E6] p-8 text-center text-sm text-[#4A5568]">
            No published announcements are currently available.
          </div>
        }
      </div>
    </div>
  `,
})
export class EmployeeAnnouncementsPage {
  private readonly auth = inject(AuthService);
  private readonly commRepo = inject(CommunicationRepository);

  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');
  readonly announcements = computed(() =>
    this.commRepo.getPublishedAnnouncementsForEmployee(this.employeeId()),
  );

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-employee-announcement-detail-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      @if (announcement(); as ann) {
        <app-page-header
          kicker="Wellness Team Announcement"
          [title]="ann.title"
          [breadcrumbs]="[
            {label: 'Announcements', route: '/app/announcements'},
            {label: 'Detail'}
          ]"
        >
          <a routerLink="/app/announcements" class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]" style="border-radius: 2px;">
            <mat-icon class="icon-sm" aria-hidden="true">arrow_back</mat-icon>
            <span>All Announcements</span>
          </a>
        </app-page-header>

        <article class="bg-white border border-[#CBD5E6] p-6 sm:p-8 max-w-4xl" style="border-radius: 4px;">
          <div class="pb-4 mb-5 border-b border-[#E6EBF6] flex flex-wrap items-center gap-3 text-sm text-[#4A5568]">
            <span class="font-semibold text-black">{{ ann.authorName }}</span>
            <span aria-hidden="true">·</span>
            <span>Published {{ formatDate(ann.publishAt.slice(0, 10)) }}</span>
            <span aria-hidden="true">·</span>
            <span>Audience: {{ ann.audienceLabel }}</span>
          </div>

          <div class="space-y-4 text-base text-black whitespace-pre-line leading-relaxed">
            {{ ann.body }}
          </div>
        </article>
      } @else {
        <div class="bg-white border border-[#CBD5E6] p-8 text-center">
          <p class="text-sm text-[#4A5568]">Announcement not found or no longer published.</p>
        </div>
      }
    </div>
  `,
})
export class EmployeeAnnouncementDetailPage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly commRepo = inject(CommunicationRepository);
  readonly announcementId = input.required<string>();
  readonly employeeId = computed(() => this.auth.currentEmployee()?.id ?? 'EMP-001');

  readonly announcement = computed(() => {
    const id = this.announcementId();
    if (!this.commRepo.isAnnouncementVisible(id, this.employeeId())) {
      return null;
    }
    return this.store.announcements().find((a) => a.id === id) ?? null;
  });

  formatDate(iso: string): string {
    return formatLongDate(iso);
  }
}

@Component({
  selector: 'app-employee-resources-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Information & Support"
        title="Wellness Resources"
        description="Direct access to the official Ventura County Wellness website and County employee well-being resources."
      />

      <!-- Primary County Wellness Website Banner -->
      <section class="bg-[#E6EBF6] border border-[#8099D0] p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4" style="border-radius: 4px;">
        <div>
          <p class="cov-subheading uppercase text-xs text-[#007934]">Official County Resource</p>
          <h2 class="cov-heading uppercase text-3xl font-bold text-[#0033A1] mt-0.5">
            Ventura County Wellness Website
          </h2>
          <p class="mt-1.5 text-sm text-[#2D3748] max-w-2xl">
            Access County wellness events, nutrition guides, EAP benefits, preventive care information, and Wellness Team contacts at wellness.venturacounty.gov.
          </p>
        </div>
        <a
          [href]="countyWellnessUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-2 px-5 py-3 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap shrink-0"
          style="border-radius: 2px;"
        >
          <span>Open wellness.venturacounty.gov</span>
          <mat-icon class="icon-sm" aria-hidden="true">open_in_new</mat-icon>
        </a>
      </section>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        @for (link of store.resourceLinks(); track link.id) {
          <article class="bg-white border border-[#CBD5E6] p-5 flex flex-col justify-between" style="border-radius: 4px;">
            <div>
              <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">{{ link.label }}</h3>
              <p class="mt-1.5 text-sm text-[#2D3748]">{{ link.description }}</p>
            </div>
            <div class="mt-4">
              @if (link.isExternal) {
                <a [href]="link.url" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline">
                  <span>Visit Resource</span>
                  <mat-icon class="icon-sm" aria-hidden="true">open_in_new</mat-icon>
                </a>
              } @else {
                <a [routerLink]="link.url" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline">
                  <span>Open Help &amp; Support</span>
                  <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
                </a>
              }
            </div>
          </article>
        }
      </div>
    </div>
  `,
})
export class EmployeeResourcesPage {
  readonly store = inject(WellnessDemoStore);
  readonly countyWellnessUrl = environment.countyWellnessUrl;
}
