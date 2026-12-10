import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';
import {HealthRepository} from '../../../data-access/repositories/wellness-repositories';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-employee-profile-page',
  imports: [ReactiveFormsModule, MatIconModule, PageHeader, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Account"
        title="My Profile"
        description="View your County-verified employee identity and manage approved profile display preferences."
      />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Read-only County Identity -->
        <section class="lg:col-span-6 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <div class="flex items-center justify-between gap-2 mb-4">
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">County Identity (Read-Only)</h2>
            <app-status-label label="Verified Directory" icon="verified_user" tone="forest" />
          </div>
          <p class="text-xs text-[#4A5568] mb-4">
            Official employee identity attributes are managed by Ventura County HR / Directory systems and are read-only here.
          </p>

          @if (employee(); as emp) {
            <dl class="divide-y divide-[#E6EBF6] text-sm">
              <div class="py-2.5 flex justify-between gap-3">
                <dt class="text-[#4A5568]">Legal Name</dt>
                <dd class="font-semibold text-black">{{ emp.firstName }} {{ emp.lastName }}</dd>
              </div>
              <div class="py-2.5 flex justify-between gap-3">
                <dt class="text-[#4A5568]">Employee ID (EEID)</dt>
                <dd class="cov-mono font-semibold text-black">{{ emp.employeeNumber }}</dd>
              </div>
              <div class="py-2.5 flex justify-between gap-3">
                <dt class="text-[#4A5568]">County Username</dt>
                <dd class="cov-mono text-black">{{ emp.username }}</dd>
              </div>
              <div class="py-2.5 flex justify-between gap-3">
                <dt class="text-[#4A5568]">Email Address</dt>
                <dd class="text-black">{{ emp.email }}</dd>
              </div>
              <div class="py-2.5 flex justify-between gap-3">
                <dt class="text-[#4A5568]">Agency</dt>
                <dd class="font-medium text-black">{{ agency()?.name }}</dd>
              </div>
              <div class="py-2.5 flex justify-between gap-3">
                <dt class="text-[#4A5568]">Department</dt>
                <dd class="font-medium text-black">{{ department()?.name }}</dd>
              </div>
            </dl>
          }
        </section>

        <!-- Editable Display Preferences -->
        <section class="lg:col-span-6 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Profile Display Preferences</h2>
          <form [formGroup]="profileForm" (ngSubmit)="onSaveProfile()" class="mt-4 space-y-4">
            <div>
              <label for="prof-display" class="block text-sm font-semibold text-black mb-1">Display Name</label>
              <input
                id="prof-display"
                type="text"
                formControlName="displayName"
                class="w-full px-3 py-2 border border-[#8099D0] bg-white text-sm text-black"
                style="border-radius: 2px;"
              />
            </div>
            <div>
              <label for="prof-bio" class="block text-sm font-semibold text-black mb-1">Wellness Note (Optional)</label>
              <textarea
                id="prof-bio"
                rows="3"
                formControlName="bio"
                class="w-full px-3 py-2 border border-[#8099D0] bg-white text-sm text-black"
                style="border-radius: 2px;"
              ></textarea>
            </div>
            <div class="flex items-center gap-3">
              <button
                type="submit"
                [disabled]="profileForm.invalid"
                class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">save</mat-icon>
                <span>Update Profile</span>
              </button>
              @if (savedNotice()) {
                <span class="text-sm font-semibold text-[#007934]">Profile updated</span>
              }
            </div>
          </form>

          <div class="mt-6 pt-5 border-t border-[#E6EBF6] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div class="p-3 bg-[#E6EBF6] border border-[#BFCCE8]" style="border-radius: 2px;">
              <div class="text-xs font-semibold text-[#0033A1]">Active Program</div>
              <div class="font-medium text-black mt-0.5">2027 Wellness Incentive</div>
            </div>
            <div class="p-3 bg-[#E6F2EB] border border-[#BFDECC]" style="border-radius: 2px;">
              <div class="text-xs font-semibold text-[#007934]">Health Connection</div>
              <div class="font-medium text-black mt-0.5">{{ healthSummary() }}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class EmployeeProfilePage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly healthRepo = inject(HealthRepository);

  readonly savedNotice = signal(false);

  readonly employee = computed(() => this.auth.currentEmployee());
  readonly agency = computed(() => {
    const id = this.employee()?.id;
    return id ? this.store.getAgencyForEmployee(id) : null;
  });
  readonly department = computed(() => {
    const id = this.employee()?.id;
    return id ? this.store.getDepartmentForEmployee(id) : null;
  });
  readonly healthSummary = computed(() => {
    const id = this.employee()?.id;
    if (!id) return 'Not connected';
    const c = this.healthRepo.getConnectionForEmployee(id);
    if (!c || c.provider === 'none') return 'Setup required';
    return c.provider === 'apple_healthkit' ? 'Apple HealthKit (Connected)' : 'Android Health Connect (Connected)';
  });

  readonly profileForm = new FormGroup({
    displayName: new FormControl(this.auth.currentUserProfile()?.displayName ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    bio: new FormControl(this.auth.currentUserProfile()?.bio ?? '', {nonNullable: true}),
  });

  onSaveProfile(): void {
    const uid = this.auth.currentUserAccount()?.id;
    if (!uid || this.profileForm.invalid) return;
    const {displayName, bio} = this.profileForm.getRawValue();
    this.store.updateProfile(uid, {displayName, bio: bio || null});
    this.savedNotice.set(true);
    setTimeout(() => this.savedNotice.set(false), 2500);
  }
}

@Component({
  selector: 'app-employee-settings-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Account"
        title="Settings & Preferences"
        description="Manage notification channels, display preferences, and review prototype privacy notices."
      />

      <div class="space-y-6 max-w-4xl">
        <!-- Notification Preferences -->
        <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Notification Preferences</h2>
          <p class="mt-1 text-sm text-[#2D3748]">
            Choose how you prefer to receive optional wellness reminders. Mandatory program deadline and official Wellness Team notices remain active.
          </p>

          <div class="mt-4 overflow-x-auto border border-[#CBD5E6]">
            <table class="w-full text-left border-collapse text-sm">
              <thead class="bg-[#E6EBF6] text-[#0033A1] border-b border-[#BFCCE8]">
                <tr>
                  <th class="px-4 py-3 font-semibold">Category</th>
                  <th class="px-4 py-3 font-semibold text-center">In-App</th>
                  <th class="px-4 py-3 font-semibold text-center">Mobile Push</th>
                  <th class="px-4 py-3 font-semibold text-center">Email</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E6EBF6]">
                @for (pref of notifPrefs(); track pref.category) {
                  <tr>
                    <td class="px-4 py-3">
                      <div class="font-medium text-black">{{ pref.label }}</div>
                      @if (pref.mandatory) {
                        <div class="text-xs text-[#4A5568]">Mandatory official notice</div>
                      }
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        [checked]="pref.inApp"
                        [disabled]="pref.mandatory"
                        (change)="togglePref(pref.category, 'inApp', !pref.inApp)"
                        [attr.aria-label]="pref.label + ' in-app'"
                        class="w-4 h-4 accent-[#0033A1] cursor-pointer"
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        [checked]="pref.mobilePush"
                        (change)="togglePref(pref.category, 'mobilePush', !pref.mobilePush)"
                        [attr.aria-label]="pref.label + ' mobile push'"
                        class="w-4 h-4 accent-[#0033A1] cursor-pointer"
                      />
                    </td>
                    <td class="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        [checked]="pref.email"
                        (change)="togglePref(pref.category, 'email', !pref.email)"
                        [attr.aria-label]="pref.label + ' email'"
                        class="w-4 h-4 accent-[#0033A1] cursor-pointer"
                      />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <!-- Privacy Preferences Placeholder -->
        <section class="bg-[#FEF8E6] border border-[#FBDE80] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-black">Privacy &amp; Data Governance (Prototype Controls)</h2>
          <p class="mt-1.5 text-sm text-black">
            These settings represent planned employee privacy preferences and do not constitute finalized production County privacy or consent workflows.
          </p>
          <div class="mt-4 flex flex-wrap gap-3">
            <a routerLink="/privacy" class="px-4 py-2 bg-white border border-[#0033A1] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6]" style="border-radius: 2px;">
              Read Privacy Notice Placeholder
            </a>
            <a routerLink="/app/health-connections" class="px-4 py-2 bg-white border border-[#CBD5E6] text-black text-sm font-semibold hover:bg-[#F6F8FC]" style="border-radius: 2px;">
              Health Connection Info
            </a>
          </div>
        </section>

        <!-- Application Info & Demo Onboarding Reset -->
        <section class="bg-white border border-[#CBD5E6] p-6 text-sm" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Application Information</h2>
          <dl class="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <dt class="text-xs text-[#4A5568]">Version</dt>
              <dd class="cov-mono font-semibold">{{ appVersion }}</dd>
            </div>
            <div>
              <dt class="text-xs text-[#4A5568]">Environment</dt>
              <dd class="font-semibold">{{ envName }}</dd>
            </div>
            <div>
              <dt class="text-xs text-[#4A5568]">Program Timezone</dt>
              <dd class="cov-mono font-semibold">{{ timezone }}</dd>
            </div>
          </dl>

          <div class="mt-5 pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-xs font-semibold uppercase tracking-wide text-[#0033A1]">
                Development-Only Onboarding Verification Control
              </div>
              <p class="text-xs text-[#2D3748] mt-0.5">
                Reset onboarding completion for the active demo user to verify the first-time onboarding guard flow.
              </p>
            </div>
            <button
              type="button"
              (click)="onResetOnboardingDemo()"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-xs font-semibold hover:bg-[#BFCCE8] cursor-pointer whitespace-nowrap"
              style="border-radius: 2px;"
              data-testid="settings.reset-onboarding-demo"
            >
              <mat-icon class="icon-sm" aria-hidden="true">restart_alt</mat-icon>
              <span>Simulate First-Time Onboarding</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class EmployeeSettingsPage {
  private readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly router = inject(Router);

  readonly appVersion = environment.appVersion;
  readonly envName = environment.environmentName;
  readonly timezone = environment.programTimezone;

  readonly userId = computed(() => this.auth.currentUserAccount()?.id ?? 'USR-001');
  readonly notifPrefs = computed(() => this.store.getNotificationPreferences(this.userId()));

  togglePref(
    category: 'daily_goal' | 'missing_activity' | 'sync_alert' | 'health_connection' | 'program_reminder' | 'program_deadline' | 'incentive_progress' | 'incentive_completion' | 'announcement',
    field: 'inApp' | 'email' | 'mobilePush',
    value: boolean,
  ): void {
    this.store.updateNotificationPreference(this.userId(), category, {[field]: value});
  }

  onResetOnboardingDemo(): void {
    this.store.resetOnboardingForUser(this.userId());
    void this.router.navigate(['/app/onboarding']);
  }
}

@Component({
  selector: 'app-employee-help-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Information & Support"
        title="Help & Employee Support"
        description="Setup guidance for Apple Health, Android Health Connect, supported wearables, 365-day historical synchronization, and 2027 Wellness Incentive rules."
      />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 space-y-4">
          @for (faq of faqs; track faq.id) {
            <section class="bg-white border border-[#CBD5E6]" style="border-radius: 4px;">
              <button
                type="button"
                (click)="toggleFaq(faq.id)"
                [attr.aria-expanded]="openFaqId() === faq.id"
                class="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-[#F6F8FC] cursor-pointer"
              >
                <span class="font-semibold text-base text-[#0033A1]">{{ faq.question }}</span>
                <mat-icon class="text-[#0033A1] shrink-0" aria-hidden="true">
                  {{ openFaqId() === faq.id ? 'expand_less' : 'expand_more' }}
                </mat-icon>
              </button>
              @if (openFaqId() === faq.id) {
                <div class="px-5 pb-5 pt-1 text-sm text-[#2D3748] border-t border-[#E6EBF6]">
                  {{ faq.answer }}
                </div>
              }
            </section>
          }
        </div>

        <aside class="lg:col-span-4 space-y-4">
          <div class="bg-[#E6EBF6] border border-[#BFCCE8] p-5" style="border-radius: 4px;">
            <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Wellness Team Support</h2>
            <p class="mt-2 text-sm text-[#2D3748]">
              Contact details below are prototype placeholders pending official Wellness Team launch confirmation.
            </p>
            <dl class="mt-3 space-y-2 text-sm">
              <div>
                <dt class="text-xs text-[#4A5568]">Email (Placeholder)</dt>
                <dd class="font-semibold text-black">wellness-support&#64;example.venturacounty.demo</dd>
              </div>
              <div>
                <dt class="text-xs text-[#4A5568]">County Wellness Website</dt>
                <dd>
                  <a [href]="countyWellnessUrl" target="_blank" rel="noopener noreferrer" class="text-[#0033A1] font-semibold hover:underline">
                    wellness.venturacounty.gov
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Revisit Onboarding</h3>
            <p class="mt-1 text-sm text-[#2D3748]">
              Need a refresher on connecting your phone or wearable? Walk through the 8-step onboarding guide anytime.
            </p>
            <div class="mt-3">
              <a routerLink="/app/onboarding" class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold" style="border-radius: 2px;">
                <mat-icon class="icon-sm" aria-hidden="true">checklist</mat-icon>
                <span>Open Onboarding Guide</span>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `,
})
export class EmployeeHelpPage {
  readonly countyWellnessUrl = environment.countyWellnessUrl;
  readonly openFaqId = signal<string>('faq-1');

  readonly faqs = [
    {
      id: 'faq-1',
      question: 'How do I earn the 2027 Ventura County Wellness Incentive?',
      answer:
        'Record at least 5,000 validated eligible steps on 220 distinct calendar days between January 1, 2027 and September 30, 2027 (273 inclusive days). Each date counts once. Completion of the activity requirement is followed by official Wellness Team verification.',
    },
    {
      id: 'faq-2',
      question: 'Why cannot I manually enter or edit my steps on the Web Portal?',
      answer:
        'Under County wellness integrity rules, official incentive totals are calculated solely from automatically recorded device and wearable activity synchronized through Apple HealthKit or Android Health Connect. Identifiable manually entered records are excluded.',
    },
    {
      id: 'faq-3',
      question: 'How does 365-day historical synchronization work if I forget to open the app?',
      answer:
        'Unlike previous two-week sync windows, the Ventura County native iOS and Android apps support retrieving up to 365 days of historical step data where available and authorized. On Android, make sure "Read health data history" is enabled in Health Connect settings.',
    },
    {
      id: 'faq-4',
      question: 'How do I connect my Fitbit, Garmin, or Apple Watch?',
      answer:
        'Install your wearable’s companion app and enable step sharing to Apple Health (iOS) or Health Connect (Android). Then open the Ventura County Health & Wellness mobile app to synchronize those records to the shared backend. Device-specific setup guides will be validated prior to production launch.',
    },
    {
      id: 'faq-5',
      question: 'What is the difference between Missing Data and Confirmed Zero steps?',
      answer:
        'Missing Data means no synchronized activity has been received for that calendar day yet. Confirmed Zero means synchronized records confirmed 0 recorded steps for that day. Neither counts toward the 5,000-step threshold.',
    },
  ];

  toggleFaq(id: string): void {
    this.openFaqId.set(this.openFaqId() === id ? '' : id);
  }
}

@Component({
  selector: 'app-employee-onboarding-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-page-header
        kicker="Employee Setup · Resumable Guide"
        title="Employee Onboarding"
        description="Complete your initial setup and learn how to link your native iOS or Android mobile app for automatic step synchronization."
      >
        <a
          routerLink="/app/help"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] whitespace-nowrap"
          style="border-radius: 2px;"
        >
          <mat-icon class="icon-sm" aria-hidden="true">help_outline</mat-icon>
          <span>Help &amp; FAQs</span>
        </a>
      </app-page-header>

      <div class="bg-white border border-[#CBD5E6] p-6 max-w-4xl" style="border-radius: 4px;">
        <!-- Step Indicator -->
        <div class="mb-6 pb-4 border-b border-[#E6EBF6]">
          <div class="flex items-center justify-between text-xs font-semibold text-[#0033A1] mb-2">
            <span>Step {{ currentStep() }} of 8 · {{ steps[currentStep() - 1].title }}</span>
            <span class="tabular-nums">{{ ((currentStep() / 8) * 100).toFixed(0) }}%</span>
          </div>
          <div class="w-full h-2.5 bg-[#E6EBF6] overflow-hidden" style="border-radius: 2px;">
            <div class="h-full bg-[#0033A1] transition-all duration-200" [style.width.%]="(currentStep() / 8) * 100"></div>
          </div>
        </div>

        <!-- Step Content -->
        <div class="min-h-[220px]">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
            {{ currentStep() }}. {{ steps[currentStep() - 1].title }}
          </h2>
          <p class="mt-2 text-base text-[#2D3748]">
            {{ steps[currentStep() - 1].body }}
          </p>

          @if (currentStep() === 2 && auth.currentEmployee(); as emp) {
            <dl class="mt-4 p-4 bg-[#E6EBF6] border border-[#BFCCE8] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm" style="border-radius: 2px;">
              <div><dt class="text-xs text-[#4A5568]">Employee Name</dt><dd class="font-semibold">{{ emp.firstName }} {{ emp.lastName }}</dd></div>
              <div><dt class="text-xs text-[#4A5568]">Employee ID</dt><dd class="cov-mono font-semibold">{{ emp.employeeNumber }}</dd></div>
              <div><dt class="text-xs text-[#4A5568]">County Username</dt><dd class="cov-mono">{{ emp.username }}</dd></div>
              <div><dt class="text-xs text-[#4A5568]">Email</dt><dd>{{ emp.email }}</dd></div>
            </dl>
          }

          @if (currentStep() === 6 || currentStep() === 7) {
            <div class="mt-4 p-4 bg-[#E6F2EB] border border-[#BFDECC] text-sm text-black" style="border-radius: 2px;">
              <strong>Web Application Boundary:</strong> This browser application does not directly request native Apple HealthKit or Android Health Connect permissions. Select your mobile platform below for native setup guidance:
              <div class="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  (click)="selectedPlatform.set('ios')"
                  class="px-3.5 py-2 text-xs font-semibold border cursor-pointer"
                  style="border-radius: 2px;"
                  [class.bg-[#0033A1]]="selectedPlatform() === 'ios'"
                  [class.text-white]="selectedPlatform() === 'ios'"
                  [class.border-[#0033A1]]="selectedPlatform() === 'ios'"
                  [class.bg-white]="selectedPlatform() !== 'ios'"
                  [class.text-black]="selectedPlatform() !== 'ios'"
                >
                  iPhone / Apple HealthKit
                </button>
                <button
                  type="button"
                  (click)="selectedPlatform.set('android')"
                  class="px-3.5 py-2 text-xs font-semibold border cursor-pointer"
                  style="border-radius: 2px;"
                  [class.bg-[#0033A1]]="selectedPlatform() === 'android'"
                  [class.text-white]="selectedPlatform() === 'android'"
                  [class.border-[#0033A1]]="selectedPlatform() === 'android'"
                  [class.bg-white]="selectedPlatform() !== 'android'"
                  [class.text-black]="selectedPlatform() !== 'android'"
                >
                  Android / Health Connect
                </button>
              </div>
              <p class="mt-3 text-xs text-[#2D3748]">
                @if (selectedPlatform() === 'ios') {
                  Install the Ventura County Health &amp; Wellness iOS app, sign in with VC Auth + Duo MFA, and enable Step Count read access in Apple Health.
                } @else {
                  Install the Ventura County Health &amp; Wellness Android app, grant Steps read permission in Health Connect, and enable 365-day historical read access.
                }
              </p>
            </div>
          }
        </div>

        <!-- Wizard Controls -->
        <div class="mt-6 pt-4 border-t border-[#E6EBF6] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            (click)="prevStep()"
            [disabled]="currentStep() === 1"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E6] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] cursor-pointer disabled:opacity-40"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">arrow_back</mat-icon>
            <span>Previous</span>
          </button>

          @if (currentStep() < 8) {
            <button
              type="button"
              (click)="nextStep()"
              class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
              style="border-radius: 2px;"
            >
              <span>Continue</span>
              <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
            </button>
          } @else {
            <button
              type="button"
              (click)="finishOnboarding()"
              class="inline-flex items-center gap-1.5 px-5 py-2 bg-[#007934] text-white text-sm font-semibold hover:opacity-95 cursor-pointer"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">check_circle</mat-icon>
              <span>Complete Onboarding &amp; Go to Dashboard</span>
            </button>
          }
        </div>
      </div>
    </div>
  `,
})
export class EmployeeOnboardingPage {
  readonly auth = inject(AuthService);
  private readonly store = inject(WellnessDemoStore);
  private readonly router = inject(Router);

  private readonly initialState = this.auth.onboardingProgress();
  readonly currentStep = signal(
    this.initialState && !this.initialState.completedAt
      ? Math.min(8, Math.max(1, this.initialState.currentStep))
      : 1,
  );
  readonly selectedPlatform = signal<'ios' | 'android'>(
    this.initialState?.selectedMobilePlatform === 'android' ? 'android' : 'ios',
  );

  readonly steps = (() => {
    const rule = this.store.activeProgramRule();
    return [
      {
        title: 'Welcome to Ventura County Health & Wellness',
        body: 'Welcome to the County-owned employee wellness platform. This short setup confirms your profile, introduces the 2027 Wellness Incentive, and explains how to connect your mobile health platform.',
      },
      {
        title: 'Confirm Your County Employee Identity',
        body: 'Review your verified County employee details below. Your Employee ID ensures your activity history and incentive progress stay linked even if you replace your mobile device.',
      },
      {
        title: 'Profile Initialization',
        body: 'Your display name is initialized from your County profile and can be customized anytime under My Profile without altering your official County identity record.',
      },
      {
        title: 'Privacy & Activity Data Explanation',
        body: 'Only validated step activity summaries needed for County wellness programs are collected. Your personal step records are never shared with supervisors or coworkers by default, and the platform contains zero commercial advertising.',
      },
      {
        title: '2027 Wellness Incentive Introduction',
        body: `Complete at least ${rule.requiredQualifyingDays} qualifying days of ${rule.dailyThreshold.toLocaleString()}+ eligible steps between January 1, 2027 and September 30, 2027 (273 inclusive days). Identifiable manually entered steps are automatically excluded.`,
      },
      {
        title: 'Mobile Application Setup Guidance',
        body: 'Use the native iOS or Android County Wellness application to retrieve steps from Apple HealthKit or Android Health Connect. You can review synchronized progress anytime here on the Web Portal.',
      },
      {
        title: 'Health Platform & 365-Day Sync Guidance',
        body: 'Connect your wearable companion app (Apple Watch, Fitbit, Garmin, Samsung, or phone motion sensor) to Apple Health or Health Connect. The native mobile apps support up to 365 days of historical recovery where authorized.',
      },
      {
        title: 'Onboarding Complete',
        body: 'You are all set! Head to your Employee Dashboard to view today’s step progress, explore your activity calendar, and monitor your 2027 Wellness Incentive.',
      },
    ];
  })();

  nextStep(): void {
    if (this.currentStep() < 8) {
      this.currentStep.update((s) => s + 1);
      this.persistProgress();
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((s) => s - 1);
    }
  }

  finishOnboarding(): void {
    const uid = this.auth.currentUserAccount()?.id;
    if (uid) {
      this.store.updateOnboardingProgress(uid, {
        currentStep: 8,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        completedAt: environment.simulatedNowIso,
        selectedMobilePlatform: this.selectedPlatform(),
      });
    }
    void this.router.navigate(['/app/dashboard']);
  }

  private persistProgress(): void {
    const uid = this.auth.currentUserAccount()?.id;
    if (!uid) return;
    const step = this.currentStep();
    const completed = Array.from({length: step - 1}, (_, i) => i + 1);
    this.store.updateOnboardingProgress(uid, {
      currentStep: step,
      completedSteps: completed,
      selectedMobilePlatform: this.selectedPlatform(),
    });
  }
}
