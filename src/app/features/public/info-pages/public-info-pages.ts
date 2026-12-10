import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {PageHeader} from '../../../design-system/components/page-header/page-header';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-public-help-page',
  imports: [RouterLink, MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1040px] mx-auto px-4 sm:px-6 py-8">
      <app-page-header
        kicker="Public Support"
        title="Employee Help & Getting Started"
        description="Guidance for signing in, connecting mobile health apps, and participating in the 2027 Ventura County Wellness Incentive."
      />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">How Activity Tracking Works</h2>
          <ol class="mt-3 space-y-2.5 text-sm text-[#2D3748] list-decimal list-inside">
            <li>Record steps automatically on your iPhone, Apple Watch, Android phone, or compatible wearable.</li>
            <li>Ensure your wearable companion app (e.g., Garmin, Fitbit) syncs steps into Apple Health or Android Health Connect.</li>
            <li>Install the Ventura County Health &amp; Wellness mobile app to synchronize up to 365 days of eligible steps.</li>
            <li>Sign in here on the Web Portal anytime to review synchronized daily activity and 2027 incentive progress.</li>
          </ol>
        </div>

        <div class="bg-[#E6EBF6] border border-[#BFCCE8] p-6" style="border-radius: 4px;">
          <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Support Contacts (Prototype Placeholder)</h2>
          <p class="mt-2 text-sm text-[#2D3748]">
            Official production support contact details will be confirmed by the Ventura County Wellness Team and IT Services prior to launch.
          </p>
          <dl class="mt-4 space-y-2 text-sm">
            <div>
              <dt class="font-semibold text-black">Wellness Program Inquiries</dt>
              <dd class="text-[#2D3748]">Ventura County Wellness Team · wellness-support&#64;example.venturacounty.demo</dd>
            </div>
            <div>
              <dt class="font-semibold text-black">County Account &amp; Duo MFA</dt>
              <dd class="text-[#2D3748]">Ventura County IT Services Service Desk (Placeholder)</dd>
            </div>
          </dl>
          <div class="mt-4">
            <a [href]="countyWellnessUrl" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline">
              <span>Visit wellness.venturacounty.gov</span>
              <mat-icon class="icon-sm" aria-hidden="true">open_in_new</mat-icon>
            </a>
          </div>
        </div>
      </div>

      <div class="mt-6">
        <a routerLink="/login" class="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0033A1] text-white text-sm font-semibold" style="border-radius: 2px;">
          <mat-icon class="icon-sm" aria-hidden="true">login</mat-icon>
          <span>Sign In to Portal</span>
        </a>
      </div>
    </div>
  `,
})
export class PublicHelpPage {
  readonly countyWellnessUrl = environment.countyWellnessUrl;
}

@Component({
  selector: 'app-mobile-apps-page',
  imports: [MatIconModule, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1040px] mx-auto px-4 sm:px-6 py-8">
      <app-page-header
        kicker="Unified Platform"
        title="Native Mobile Applications"
        description="Native Android and iOS applications handle Apple HealthKit and Android Health Connect authorization and 365-day historical synchronization."
      />

      <div class="bg-[#E6EBF6] border border-[#BFCCE8] p-5 mb-6" style="border-radius: 4px;">
        <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Activity Data Architecture</h2>
        <div class="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium text-black">
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Wearable / Phone</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Apple HealthKit / Health Connect</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Native Mobile App</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-white border border-[#8099D0]">Shared Backend</span>
          <mat-icon class="icon-sm text-[#0033A1]" aria-hidden="true">arrow_forward</mat-icon>
          <span class="px-3 py-1.5 bg-[#E6F2EB] border border-[#80BC9A]">Angular Web Portal</span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <div class="flex items-center gap-2">
            <mat-icon class="text-[#0033A1]" aria-hidden="true">phone_iphone</mat-icon>
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">iOS Application (Apple HealthKit)</h2>
          </div>
          <p class="mt-2 text-sm text-[#2D3748]">
            Built natively with SwiftUI for iPhone and Apple Watch users. Connects directly to Apple HealthKit to retrieve authorized step samples and compatible third-party wearable data.
          </p>
          <ul class="mt-3 space-y-1.5 text-sm text-[#2D3748] list-disc list-inside">
            <li>Supports 365+ days of historical step recovery where available.</li>
            <li>Excludes identifiable manually entered step records.</li>
            <li>Distribution channel to be confirmed prior to Version 1.0 launch.</li>
          </ul>
        </section>

        <section class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
          <div class="flex items-center gap-2">
            <mat-icon class="text-[#007934]" aria-hidden="true">android</mat-icon>
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">Android Application (Health Connect)</h2>
          </div>
          <p class="mt-2 text-sm text-[#2D3748]">
            Built natively with Kotlin and Jetpack Compose. Integrates with Android Health Connect to synchronize phone, Pixel Watch, Samsung, Garmin, and Fitbit step activity.
          </p>
          <ul class="mt-3 space-y-1.5 text-sm text-[#2D3748] list-disc list-inside">
            <li>Supports Health Connect 365-day historical read permissions.</li>
            <li>Provides transparent permission status diagnostics.</li>
            <li>Distribution channel to be confirmed prior to Version 1.0 launch.</li>
          </ul>
        </section>
      </div>
    </div>
  `,
})
export class MobileAppsPage {}

@Component({
  selector: 'app-privacy-page',
  imports: [PageHeader, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[920px] mx-auto px-4 sm:px-6 py-8">
      <app-page-header
        kicker="Draft Placeholder · Not Approved County Policy"
        title="Privacy Notice Placeholder"
        description="This placeholder outlines planned privacy principles for the Ventura County Employee Health & Wellness Platform pending official County legal and privacy approval."
      />
      <div class="bg-[#FEF8E6] border border-[#FBDE80] p-4 mb-6 text-sm text-black flex items-start gap-2.5" style="border-radius: 4px;">
        <mat-icon class="text-black shrink-0" aria-hidden="true">warning</mat-icon>
        <span>This text is a prototype placeholder only and does not represent finalized or legally approved County of Ventura policy.</span>
      </div>
      <div class="bg-white border border-[#CBD5E6] p-6 space-y-4 text-sm text-[#2D3748]" style="border-radius: 4px;">
        <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Data Minimization &amp; Purpose</h2>
        <p>The initial release collects only employee step activity summaries and identity associations required to administer the County wellness incentive program. Commercial advertising and third-party ad tracking are strictly prohibited.</p>
        <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">Restricted Administrative Access</h2>
        <p>Individual employee health and activity records are never exposed to supervisors or agency colleagues by default. Administrative access is restricted to explicitly authorized Wellness Team and IT Services roles.</p>
      </div>
    </div>
  `,
})
export class PrivacyPage {}

@Component({
  selector: 'app-accessibility-page',
  imports: [PageHeader, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[920px] mx-auto px-4 sm:px-6 py-8">
      <app-page-header
        kicker="Draft Placeholder · Not Approved County Policy"
        title="Accessibility Statement Placeholder"
        description="Accessibility engineering targets for the Ventura County Employee Health & Wellness Web Application."
      />
      <div class="bg-[#FEF8E6] border border-[#FBDE80] p-4 mb-6 text-sm text-black flex items-start gap-2.5" style="border-radius: 4px;">
        <mat-icon class="text-black shrink-0" aria-hidden="true">warning</mat-icon>
        <span>This accessibility statement is a prototype placeholder subject to formal County accessibility compliance review.</span>
      </div>
      <div class="bg-white border border-[#CBD5E6] p-6 space-y-4 text-sm text-[#2D3748]" style="border-radius: 4px;">
        <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">WCAG 2.2 AA Engineering Target</h2>
        <p>This application is engineered with semantic HTML landmarks, keyboard navigation, visible focus rings, screen-reader chart summaries, reduced-motion support, and non-color status indicators across activity calendars and administrative tables.</p>
      </div>
    </div>
  `,
})
export class AccessibilityPage {}

@Component({
  selector: 'app-access-denied-page',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[680px] mx-auto px-4 sm:px-6 py-16">
      <div class="bg-white border border-[#8099D0] p-8 text-center" style="border-radius: 4px;">
        <div class="w-14 h-14 mx-auto bg-[#FEF8E6] border border-[#FBDE80] flex items-center justify-center mb-4" style="border-radius: 2px;">
          <mat-icon class="icon-lg text-black" aria-hidden="true">gpp_bad</mat-icon>
        </div>
        <h1 class="cov-heading uppercase text-3xl font-bold text-[#0033A1]">Access Denied</h1>
        <p class="mt-2 text-base text-[#2D3748]">
          Your current demonstration persona does not have permission to access this administrative area. Standard County Employee accounts are restricted to the Employee Wellness Portal.
        </p>
        <p class="mt-2 text-xs text-[#4A5568]">
          Note: Frontend route guards provide demonstration access controls; production security is enforced on the shared backend.
        </p>
        <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
          @if (auth.isAuthenticated()) {
            <a
              routerLink="/app/dashboard"
              class="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0033A1] text-white text-sm font-semibold"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">dashboard</mat-icon>
              <span>Return to Employee Portal</span>
            </a>
          }
          <a
            routerLink="/login"
            class="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-sm font-semibold"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">switch_account</mat-icon>
            <span>Switch Demo Persona</span>
          </a>
        </div>
      </div>
    </div>
  `,
})
export class AccessDeniedPage {
  readonly auth = inject(AuthService);
}

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[680px] mx-auto px-4 sm:px-6 py-16">
      <div class="bg-white border border-[#CBD5E6] p-8 text-center" style="border-radius: 4px;">
        <p class="cov-subheading uppercase text-sm text-[#007934]">404 · Page Not Found</p>
        <h1 class="cov-heading uppercase text-3xl font-bold text-[#0033A1] mt-1">
          The Requested Page Could Not Be Found
        </h1>
        <p class="mt-2 text-base text-[#2D3748]">
          The link may have moved or the feature may currently be disabled in system configuration.
        </p>
        <div class="mt-6">
          <a
            routerLink="/"
            class="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0033A1] text-white text-sm font-semibold"
            style="border-radius: 2px;"
          >
            <mat-icon class="icon-sm" aria-hidden="true">home</mat-icon>
            <span>Return Home</span>
          </a>
        </div>
      </div>
    </div>
  `,
})
export class NotFoundPage {}
