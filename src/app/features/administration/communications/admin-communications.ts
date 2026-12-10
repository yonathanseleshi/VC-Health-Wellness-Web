import {ChangeDetectionStrategy, Component, computed, effect, inject, input, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {
  Announcement,
  AnnouncementStatus,
  NotificationPolicy,
} from '../../../domain/communications/communications.models';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-admin-announcements-page',
  imports: [RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Employee Communications"
        title="Announcements"
        description="Draft, publish, and manage County wellness announcements. Published announcements appear immediately in the Employee Wellness Portal and trigger an in-app notification."
      >
        <a
          routerLink="/admin/announcements/create"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">add</mat-icon>
          <span>Create Announcement</span>
        </a>
      </app-page-header>

      <div class="mb-5 flex flex-wrap gap-2">
        @for (st of statuses; track st.value) {
          <button
            type="button"
            (click)="statusFilter.set(st.value)"
            class="px-3.5 py-1.5 text-xs font-semibold border cursor-pointer"
            style="border-radius: 2px;"
            [class.bg-[#0033A1]]="statusFilter() === st.value"
            [class.text-white]="statusFilter() === st.value"
            [class.border-[#0033A1]]="statusFilter() === st.value"
            [class.bg-white]="statusFilter() !== st.value"
            [class.text-[#0033A1]]="statusFilter() !== st.value"
            [class.border-[#8099D0]]="statusFilter() !== st.value"
          >
            {{ st.label }}
          </button>
        }
      </div>

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Title &amp; Summary</th>
                <th class="px-4 py-3 font-semibold">Audience</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 font-semibold">Author</th>
                <th class="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (ann of filteredAnnouncements(); track ann.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-3 max-w-md">
                    <div class="font-semibold text-black">{{ ann.title }}</div>
                    <div class="text-xs text-[#4A5568] truncate">{{ ann.summary }}</div>
                  </td>
                  <td class="px-4 py-3 text-xs text-[#2D3748]">{{ ann.audienceLabel }}</td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="ann.status"
                      [tone]="ann.status === 'published' ? 'forest' : ann.status === 'draft' ? 'sun' : 'neutral'"
                    />
                  </td>
                  <td class="px-4 py-3 text-xs text-[#2D3748]">{{ ann.authorName }}</td>
                  <td class="px-4 py-3 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-3">
                      @if (ann.status === 'draft') {
                        <button
                          type="button"
                          (click)="quickPublish(ann)"
                          class="text-xs font-semibold text-[#007934] hover:underline cursor-pointer"
                        >
                          Publish Now
                        </button>
                      }
                      <a
                        [routerLink]="['/admin/announcements', ann.id, 'edit']"
                        class="text-xs font-semibold text-[#0033A1] hover:underline"
                      >
                        Edit
                      </a>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="px-4 py-8 text-center text-[#4A5568]">
                    No announcements match the selected filter.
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
export class AdminAnnouncementsPage {
  private readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);

  readonly statusFilter = signal<'all' | AnnouncementStatus>('all');
  readonly statuses: {value: 'all' | AnnouncementStatus; label: string}[] = [
    {value: 'all', label: 'All'},
    {value: 'published', label: 'Published'},
    {value: 'draft', label: 'Drafts'},
    {value: 'archived', label: 'Archived'},
  ];

  readonly filteredAnnouncements = computed(() => {
    const f = this.statusFilter();
    return this.store.announcements().filter((a) => f === 'all' || a.status === f);
  });

  quickPublish(ann: Announcement): void {
    const actor = this.auth.currentEmployee();
    this.store.saveAnnouncement(
      {...ann, status: 'published', publishAt: environment.simulatedNowIso},
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
  }
}

@Component({
  selector: 'app-admin-announcement-editor-page',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Employee Communications"
        [title]="isEdit() ? 'Edit Announcement' : 'Create Announcement'"
        description="Compose official wellness updates with targeted audience scope. Publishing updates the Employee Wellness Portal immediately."
        [breadcrumbs]="[
          {label: 'Announcements', route: '/admin/announcements'},
          {label: isEdit() ? 'Edit' : 'Create'}
        ]"
      />

      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form [formGroup]="form" (ngSubmit)="onSave('published')" class="xl:col-span-7 bg-white border border-[#CBD5E6] p-6 space-y-4" style="border-radius: 4px;">
          <div>
            <label for="ann-title" class="block text-sm font-semibold text-black mb-1">Announcement Title</label>
            <input
              id="ann-title"
              type="text"
              formControlName="title"
              placeholder="e.g. August Sync Reminder for 2027 Wellness Incentive"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div>
            <label for="ann-summary" class="block text-sm font-semibold text-black mb-1">Short Summary (Notification &amp; Card Preview)</label>
            <input
              id="ann-summary"
              type="text"
              formControlName="summary"
              placeholder="Concise one-sentence summary shown in employee notification inbox"
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="ann-audience" class="block text-sm font-semibold text-black mb-1">Target Audience</label>
              <select
                id="ann-audience"
                formControlName="audienceType"
                class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
                style="border-radius: 2px;"
              >
                <option value="all_employees">All County Employees</option>
                <option value="program_participants">2027 Incentive Participants</option>
                <option value="specific_agency">Specific County Agency</option>
              </select>
            </div>

            @if (form.controls.audienceType.value === 'specific_agency') {
              <div>
                <label for="ann-agency" class="block text-sm font-semibold text-black mb-1">Select Agency</label>
                <select
                  id="ann-agency"
                  formControlName="audienceAgencyId"
                  class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
                  style="border-radius: 2px;"
                >
                  @for (ag of store.agencies(); track ag.id) {
                    <option [value]="ag.id">{{ ag.name }}</option>
                  }
                </select>
              </div>
            }
          </div>

          <div>
            <label for="ann-body" class="block text-sm font-semibold text-black mb-1">Full Message Body</label>
            <textarea
              id="ann-body"
              rows="6"
              formControlName="body"
              placeholder="Write the complete County wellness announcement..."
              class="w-full px-3 py-2 text-sm border border-[#8099D0] bg-white text-black"
              style="border-radius: 2px;"
            ></textarea>
          </div>

          <div class="pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
            <a routerLink="/admin/announcements" class="text-sm font-semibold text-[#0033A1] hover:underline">
              Cancel
            </a>
            <div class="flex flex-wrap gap-2.5">
              <button
                type="button"
                (click)="onSave('draft')"
                [disabled]="form.invalid"
                class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] cursor-pointer disabled:opacity-50"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">save</mat-icon>
                <span>Save Draft</span>
              </button>
              <button
                type="submit"
                [disabled]="form.invalid"
                class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#007934] text-white text-sm font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50"
                style="border-radius: 2px;"
                data-testid="announcements.publish"
              >
                <mat-icon class="icon-sm" aria-hidden="true">campaign</mat-icon>
                <span>Publish Announcement</span>
              </button>
            </div>
          </div>
        </form>

        <!-- Live Employee Preview -->
        <aside class="xl:col-span-5 bg-[#E6EBF6] border border-[#BFCCE8] p-6" style="border-radius: 4px;">
          <p class="cov-subheading uppercase text-xs text-[#007934]">Live Employee Portal Preview</p>
          <div class="mt-3 bg-white border border-[#BFCCE8] p-5" style="border-radius: 4px;">
            <div class="flex items-center justify-between gap-2 mb-2">
              <app-status-label [label]="previewAudienceLabel()" tone="ocean" />
              <span class="text-xs text-[#4A5568]">July 15, 2027</span>
            </div>
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              {{ form.controls.title.value || 'Untitled Announcement' }}
            </h2>
            <p class="mt-2 text-sm font-medium text-[#2D3748]">
              {{ form.controls.summary.value || 'Summary preview will appear here.' }}
            </p>
            <hr class="my-3 border-[#E6EBF6]" />
            <p class="text-sm text-[#2D3748] whitespace-pre-line">
              {{ form.controls.body.value || 'Enter the full announcement message to preview how employees will read it.' }}
            </p>
          </div>
        </aside>
      </div>
    </div>
  `,
})
export class AdminAnnouncementEditorPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly announcementId = input<string | undefined>(undefined);
  readonly isEdit = computed(() => Boolean(this.announcementId()));

  readonly form = new FormGroup({
    title: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(4)]}),
    summary: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(6)]}),
    body: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(10)]}),
    audienceType: new FormControl<'all_employees' | 'program_participants' | 'specific_agency'>(
      'all_employees',
      {nonNullable: true},
    ),
    audienceAgencyId: new FormControl<string>('AG-HCA', {nonNullable: true}),
  });

  constructor() {
    effect(() => {
      const id = this.announcementId();
      if (!id) return;
      const existing = this.store.announcements().find((a) => a.id === id);
      if (existing) {
        this.form.patchValue({
          title: existing.title,
          summary: existing.summary,
          body: existing.body,
          audienceType: existing.audienceType,
          audienceAgencyId: existing.audienceAgencyId ?? 'AG-HCA',
        });
      }
    });
  }

  previewAudienceLabel(): string {
    const type = this.form.controls.audienceType.value;
    if (type === 'all_employees') return 'All County Employees';
    if (type === 'program_participants') return '2027 Incentive Participants';
    const ag = this.store.agencies().find((a) => a.id === this.form.controls.audienceAgencyId.value);
    return ag ? ag.name : 'Specific Agency';
  }

  onSave(status: AnnouncementStatus): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const emp = this.auth.currentEmployee();
    const authorName = emp ? `${emp.firstName} ${emp.lastName}` : 'Wellness Administrator';
    const authorId = this.auth.currentUserAccount()?.id ?? 'USR-002';

    this.store.saveAnnouncement(
      {
        id: this.announcementId(),
        title: v.title,
        summary: v.summary,
        body: v.body,
        authorName,
        authorId,
        editionId: v.audienceType === 'program_participants' ? 'ED-2027-STEP' : null,
        editionName: v.audienceType === 'program_participants' ? '2027 Ventura County Wellness Incentive' : null,
        audienceType: v.audienceType,
        audienceAgencyId: v.audienceType === 'specific_agency' ? v.audienceAgencyId : null,
        audienceLabel: this.previewAudienceLabel(),
        status,
        publishAt: environment.simulatedNowIso,
        expiresAt: null,
      },
      authorName,
      this.auth.currentRoleDisplay(),
    );

    void this.router.navigate(['/admin/announcements']);
  }
}

@Component({
  selector: 'app-admin-notifications-page',
  imports: [MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Automated Notification Policies (Prototype State Only)"
        title="Notification Rules &amp; Policies"
        description="Configure County-wide automated notification categories, cadence, audience, and delivery channels. Prototype changes update in-memory state only; no real emails, SMS, or mobile push messages are sent."
      />

      <section class="bg-white border border-[#CBD5E6] overflow-hidden" style="border-radius: 4px;">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-sm">
            <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
              <tr>
                <th class="px-4 py-3 font-semibold">Policy Category</th>
                <th class="px-4 py-3 font-semibold">Cadence</th>
                <th class="px-4 py-3 font-semibold">Audience</th>
                <th class="px-4 py-3 font-semibold">Channels</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 font-semibold text-right">Toggle</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E6EBF6]">
              @for (pol of store.notificationPolicies(); track pol.id) {
                <tr class="hover:bg-[#F6F8FC]">
                  <td class="px-4 py-3">
                    <div class="font-semibold text-black">{{ pol.name }}</div>
                    <div class="text-xs text-[#4A5568]">{{ pol.description }}</div>
                  </td>
                  <td class="px-4 py-3">
                    <label [attr.for]="'freq-' + pol.id" class="sr-only">Cadence for {{ pol.name }}</label>
                    <select
                      [id]="'freq-' + pol.id"
                      [value]="pol.frequency"
                      (change)="onFrequencyChange(pol, $event)"
                      class="px-2 py-1 text-xs border border-[#8099D0] bg-white text-black"
                      style="border-radius: 2px;"
                    >
                      <option value="event_driven">Event Driven</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </td>
                  <td class="px-4 py-3 text-xs capitalize text-[#2D3748]">
                    {{ pol.audience.replaceAll('_', ' ') }}
                  </td>
                  <td class="px-4 py-3 text-xs text-[#2D3748]">
                    {{ pol.channels.join(', ').replaceAll('_', ' ') }}
                  </td>
                  <td class="px-4 py-3">
                    <app-status-label
                      [label]="pol.enabled ? 'Enabled' : 'Disabled'"
                      [tone]="pol.enabled ? 'forest' : 'neutral'"
                    />
                  </td>
                  <td class="px-4 py-3 text-right">
                    <button
                      type="button"
                      (click)="togglePolicy(pol)"
                      class="px-3 py-1 text-xs font-semibold border border-[#8099D0] text-[#0033A1] bg-white hover:bg-[#E6EBF6] cursor-pointer"
                      style="border-radius: 2px;"
                    >
                      {{ pol.enabled ? 'Disable' : 'Enable' }}
                    </button>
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
export class AdminNotificationsPage {
  readonly store = inject(WellnessDemoStore);
  private readonly auth = inject(AuthService);

  togglePolicy(pol: NotificationPolicy): void {
    const actor = this.auth.currentEmployee();
    this.store.updateNotificationPolicy(
      pol.id,
      {enabled: !pol.enabled},
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
  }

  onFrequencyChange(pol: NotificationPolicy, event: Event): void {
    const freq = (event.target as HTMLSelectElement).value as NotificationPolicy['frequency'];
    const actor = this.auth.currentEmployee();
    this.store.updateNotificationPolicy(
      pol.id,
      {frequency: freq},
      actor ? `${actor.firstName} ${actor.lastName}` : 'Wellness Administrator',
      this.auth.currentRoleDisplay(),
    );
  }
}
