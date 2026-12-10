import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {environment} from '../../../../environments/environment';

@Component({
  selector: 'app-landing-page',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <!-- Hero Section (Light County Canvas + Authentic Ventura County Coastal Trail Image) -->
      <section class="bg-white border-b border-[#CBD5E6]">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div class="lg:col-span-6 flex flex-col justify-center">
            <p class="cov-subheading uppercase text-sm font-medium tracking-wider text-[#007934]">
              County of Ventura · Employee Wellness Platform
            </p>
            <h1 class="mt-2 cov-heading uppercase text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0033A1] leading-[1.05]">
              Track Daily Activity. Reach Your 2027 Wellness Incentive.
            </h1>
            <p class="mt-4 text-base sm:text-lg text-[#2D3748] max-w-xl">
              The County-owned employee wellness portal for reviewing synchronized daily steps, tracking progress toward 220 qualifying days, and administering Ventura County wellness programs.
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <a
                routerLink="/login"
                class="inline-flex items-center gap-2 px-6 py-3 bg-[#0033A1] text-white text-base font-semibold hover:opacity-95 whitespace-nowrap"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">login</mat-icon>
                <span>Employee &amp; Admin Sign In</span>
              </a>
              <a
                routerLink="/mobile-apps"
                class="inline-flex items-center gap-2 px-5 py-3 bg-[#E6EBF6] border border-[#8099D0] text-[#0033A1] text-base font-semibold hover:bg-[#BFCCE8] whitespace-nowrap"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">smartphone</mat-icon>
                <span>Mobile App Setup</span>
              </a>
            </div>

            <p class="mt-4 text-sm text-[#4A5568]">
              Advertisement-free · Designed for Ventura County employees · Integrated with native iOS &amp; Android mobile apps.
            </p>
          </div>

          <div class="lg:col-span-6 flex">
            <div class="w-full relative overflow-hidden border border-[#CBD5E6] bg-[#E6EBF6] min-h-[260px] lg:min-h-[380px]" style="border-radius: 4px;">
              <img
                src="/assets/images/ventura_coastal_trail_1796932294132.jpg"
                alt="Sunlit Ventura County coastal walking and running trail overlooking the Pacific Ocean and foothills"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover"
              />
              <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-5 text-white">
                <div class="cov-subheading uppercase text-xs tracking-wider text-[#FBDE80]">
                  2027 Annual Step Incentive
                </div>
                <div class="text-sm sm:text-base font-medium mt-0.5">
                  January 1 – September 30, 2027 · 5,000 eligible steps/day · 220 qualifying days
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2027 Incentive Key Parameters Strip -->
      <section class="max-w-[1280px] mx-auto px-4 sm:px-6 -mt-1 pt-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-[#E6EBF6] border border-[#BFCCE8] p-5" style="border-radius: 4px;">
            <div class="text-sm font-semibold text-[#2D3748]">Program Period</div>
            <div class="cov-heading text-2xl font-bold text-[#0033A1] mt-1">Jan 1 – Sep 30, 2027</div>
            <div class="text-sm text-[#2D3748] mt-1">273 inclusive calendar days</div>
          </div>
          <div class="bg-[#E6F2EB] border border-[#BFDECC] p-5" style="border-radius: 4px;">
            <div class="text-sm font-semibold text-[#2D3748]">Daily Step Requirement</div>
            <div class="cov-heading text-2xl font-bold text-[#007934] tabular-nums mt-1">5,000 Eligible Steps</div>
            <div class="text-sm text-[#2D3748] mt-1">Automatically recorded activity only</div>
          </div>
          <div class="bg-[#FEF8E6] border border-[#FBDE80] p-5" style="border-radius: 4px;">
            <div class="text-sm font-semibold text-[#2D3748]">Qualifying Threshold</div>
            <div class="cov-heading text-2xl font-bold text-black tabular-nums mt-1">220 Qualifying Days</div>
            <div class="text-sm text-[#2D3748] mt-1">Up to 53 non-qualifying days allowed</div>
          </div>
          <div class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <div class="text-sm font-semibold text-[#2D3748]">Eligible Population</div>
            <div class="cov-heading text-2xl font-bold text-[#0033A1] mt-1">All County Employees</div>
            <div class="text-sm text-[#2D3748] mt-1">Unified Web, iOS &amp; Android access</div>
          </div>
        </div>
      </section>

      <!-- Platform Overview Cards -->
      <section class="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <div class="mb-6">
          <p class="cov-subheading uppercase text-sm text-[#007934]">Platform Capabilities</p>
          <h2 class="cov-heading uppercase text-3xl font-bold text-[#0033A1] mt-1">
            Built for Reliable Tracking &amp; Transparent Incentive Progress
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <mat-icon class="icon-lg text-[#0033A1]" aria-hidden="true">directions_walk</mat-icon>
            <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mt-3">
              Daily Activity &amp; History
            </h3>
            <p class="mt-2 text-sm text-[#2D3748]">
              Review daily eligible steps, interactive monthly calendars, and historical totals with clear indicators distinguishing missing data from confirmed zero activity.
            </p>
          </article>

          <article class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <mat-icon class="icon-lg text-[#007934]" aria-hidden="true">sync</mat-icon>
            <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mt-3">
              365-Day Historical Sync via Mobile
            </h3>
            <p class="mt-2 text-sm text-[#2D3748]">
              Native iOS (Apple HealthKit) and Android (Health Connect) apps support historical recovery up to 365 days where authorized, solving rolling two-week sync limits.
            </p>
          </article>

          <article class="bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;">
            <mat-icon class="icon-lg text-[#0033A1]" aria-hidden="true">verified_user</mat-icon>
            <h3 class="cov-heading uppercase text-xl font-bold text-[#0033A1] mt-3">
              County Privacy &amp; Governance
            </h3>
            <p class="mt-2 text-sm text-[#2D3748]">
              County-owned platform designed for VC Auth API &amp; Duo MFA integration, strict role-based administrative boundaries, and stakeholder-ready CSV exports.
            </p>
          </article>
        </div>
      </section>

      <!-- Support & Existing County Wellness Portal Callout -->
      <section class="max-w-[1280px] mx-auto px-4 sm:px-6 pb-4">
        <div class="bg-[#E6F2EB] border border-[#BFDECC] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6" style="border-radius: 4px;">
          <div>
            <h2 class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
              Looking for County Wellness Resources &amp; Support?
            </h2>
            <p class="mt-1.5 text-base text-[#2D3748] max-w-2xl">
              Visit the official Ventura County Wellness website for well-being articles, benefits programs, and Wellness Team contacts, or browse our Employee Help Center.
            </p>
          </div>
          <div class="flex flex-wrap gap-3 shrink-0">
            <a
              [href]="countyWellnessUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#007934] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap"
              style="border-radius: 2px;"
            >
              <span>Visit wellness.venturacounty.gov</span>
              <mat-icon class="icon-sm" aria-hidden="true">open_in_new</mat-icon>
            </a>
            <a
              routerLink="/help"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#0033A1] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] whitespace-nowrap"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">help</mat-icon>
              <span>Employee Help</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class LandingPage {
  readonly countyWellnessUrl = environment.countyWellnessUrl;
}
