import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../core/auth/auth.service';
import {BrandLockup} from '../../design-system/components/brand-lockup/brand-lockup';
import {PrototypeBanner} from '../../design-system/components/prototype-banner/prototype-banner';
import {environment} from '../../../environments/environment';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, BrandLockup, PrototypeBanner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F8FC] text-black">
      <app-prototype-banner />

      <!-- 3-Zone Top Bar Contract -->
      <header class="bg-white border-b border-[#CBD5E6] sticky top-0 z-30">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a routerLink="/" class="shrink-0 focus-visible:outline-2 focus-visible:outline-[#0033A1]">
            <app-brand-lockup [compact]="true" />
          </a>

          <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-[#2D3748]" aria-label="Public navigation">
            <a
              routerLink="/"
              routerLinkActive="text-[#0033A1] font-semibold underline underline-offset-4"
              [routerLinkActiveOptions]="{exact: true}"
              class="hover:text-[#0033A1] whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              routerLink="/mobile-apps"
              routerLinkActive="text-[#0033A1] font-semibold underline underline-offset-4"
              class="hover:text-[#0033A1] whitespace-nowrap shrink-0"
            >
              Mobile Apps
            </a>
            <a
              routerLink="/help"
              routerLinkActive="text-[#0033A1] font-semibold underline underline-offset-4"
              class="hover:text-[#0033A1] whitespace-nowrap shrink-0"
            >
              Employee Help
            </a>
            <a
              [href]="countyWellnessUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-[#0033A1] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              <span>County Wellness</span>
              <mat-icon class="icon-sm" aria-hidden="true">open_in_new</mat-icon>
            </a>
          </nav>

          <div class="shrink-0">
            @if (auth.isAuthenticated()) {
              <a
                [routerLink]="auth.activePortal() === 'admin' ? '/admin/dashboard' : '/app/dashboard'"
                class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">dashboard</mat-icon>
                <span>Open Portal</span>
              </a>
            } @else {
              <a
                routerLink="/login"
                class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap"
                style="border-radius: 2px;"
              >
                <mat-icon class="icon-sm" aria-hidden="true">login</mat-icon>
                <span>Sign In</span>
              </a>
            }
          </div>
        </div>
      </header>

      <main class="flex-1">
        <router-outlet />
      </main>

      <footer class="bg-white border-t border-[#CBD5E6] mt-12">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#2D3748]">
          <div>
            <div class="font-semibold text-[#0033A1]">County of Ventura · Employee Health &amp; Wellness Platform</div>
            <div class="text-xs text-[#4A5568] mt-1">
              Initial Angular Prototype Scaffold · Synthetic Data Only · Built for Stakeholder Review &amp; GRD Foundation Waves
            </div>
          </div>
          <nav class="flex flex-wrap items-center gap-5 text-sm" aria-label="Footer links">
            <a routerLink="/help" class="text-[#0033A1] hover:underline">Help</a>
            <a routerLink="/privacy" class="text-[#0033A1] hover:underline">Privacy Notice</a>
            <a routerLink="/accessibility" class="text-[#0033A1] hover:underline">Accessibility</a>
            <a [href]="countyWellnessUrl" target="_blank" rel="noopener noreferrer" class="text-[#0033A1] hover:underline">
              wellness.venturacounty.gov
            </a>
          </nav>
        </div>
      </footer>
    </div>
  `,
})
export class PublicLayout {
  readonly auth = inject(AuthService);
  readonly countyWellnessUrl = environment.countyWellnessUrl;
}
