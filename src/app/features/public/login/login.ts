import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from '../../../core/auth/auth.service';
import {StatusLabel} from '../../../design-system/components/status-label/status-label';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, MatIconModule, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-[1040px] mx-auto px-4 sm:px-6 py-10">
      <div class="mb-6">
        <p class="cov-subheading uppercase text-sm text-[#007934]">
          County Employee Authentication
        </p>
        <h1 class="cov-heading uppercase text-4xl font-bold text-[#0033A1] mt-1">
          Sign In to Ventura County Health &amp; Wellness
        </h1>
      </div>

      <!-- Prototype Notice -->
      <div class="mb-6 bg-[#FEF8E6] border border-[#FBDE80] p-4 flex items-start gap-3" style="border-radius: 4px;">
        <mat-icon class="text-black shrink-0 mt-0.5" aria-hidden="true">info</mat-icon>
        <div class="text-sm text-black">
          <span class="font-semibold">Development-Only Demonstration Authentication:</span>
          Do not enter real County credentials. Production authentication will integrate with the approved Ventura County VC Auth API and Duo Multifactor Authentication during Foundation Wave 03.
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Demonstration Persona Selection -->
        <section class="lg:col-span-7 bg-white border border-[#CBD5E6] p-6" style="border-radius: 4px;" aria-labelledby="persona-heading">
          <h2 id="persona-heading" class="cov-heading uppercase text-2xl font-bold text-[#0033A1]">
            Select a Demonstration Persona
          </h2>
          <p class="mt-1 text-sm text-[#2D3748]">
            Choose a fictional County persona to explore the Employee Wellness Portal or Wellness Administration Portal.
          </p>

          <div class="mt-5 space-y-3" role="radiogroup" aria-label="Demonstration account personas">
            @for (persona of auth.availablePersonas(); track persona.id) {
              <button
                type="button"
                role="radio"
                [attr.aria-checked]="selectedPersonaId() === persona.id"
                (click)="selectedPersonaId.set(persona.id)"
                class="w-full text-left p-4 border transition-colors cursor-pointer flex items-start gap-3"
                style="border-radius: 4px;"
                [class.bg-[#E6EBF6]]="selectedPersonaId() === persona.id"
                [class.border-[#0033A1]]="selectedPersonaId() === persona.id"
                [class.bg-white]="selectedPersonaId() !== persona.id"
                [class.border-[#CBD5E6]]="selectedPersonaId() !== persona.id"
                [attr.data-testid]="'auth.persona.' + persona.id"
              >
                <mat-icon
                  class="mt-0.5 shrink-0"
                  [class.text-[#0033A1]]="selectedPersonaId() === persona.id"
                  [class.text-[#4A5568]]="selectedPersonaId() !== persona.id"
                  aria-hidden="true"
                >
                  {{ selectedPersonaId() === persona.id ? 'radio_button_checked' : 'radio_button_unchecked' }}
                </mat-icon>
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-semibold text-base text-black">{{ persona.label }}</span>
                    <app-status-label
                      [label]="
                        persona.id === 'persona-new-employee'
                          ? 'First-Time Onboarding'
                          : persona.defaultPortal === 'admin'
                            ? 'Admin + Employee'
                            : 'Employee Only'
                      "
                      [tone]="
                        persona.id === 'persona-new-employee'
                          ? 'sun'
                          : persona.defaultPortal === 'admin'
                            ? 'ocean'
                            : 'forest'
                      "
                    />
                  </div>
                  <div class="text-sm font-medium text-[#0033A1] mt-0.5">{{ persona.subtitle }}</div>
                  <p class="text-sm text-[#2D3748] mt-1">{{ persona.description }}</p>
                </div>
              </button>
            }
          </div>

          <div class="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E6EBF6]">
            <button
              type="button"
              (click)="onSignIn()"
              [disabled]="signingIn()"
              data-testid="auth.demo-sign-in"
              class="inline-flex items-center gap-2 px-6 py-3 bg-[#0033A1] text-white text-base font-semibold hover:opacity-95 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              style="border-radius: 2px;"
            >
              <mat-icon class="icon-sm" aria-hidden="true">login</mat-icon>
              <span>{{ signingIn() ? 'Initializing Demo Session...' : 'Sign In with Selected Persona' }}</span>
            </button>

            <a routerLink="/" class="text-sm font-medium text-[#0033A1] hover:underline">
              Return to Landing Page
            </a>
          </div>
        </section>

        <!-- Production VC Auth API & Duo MFA Guidance -->
        <aside class="lg:col-span-5 space-y-4">
          <div class="bg-[#E6EBF6] border border-[#BFCCE8] p-5" style="border-radius: 4px;">
            <div class="flex items-center gap-2">
              <mat-icon class="text-[#0033A1]" aria-hidden="true">security</mat-icon>
              <h2 class="cov-heading uppercase text-xl font-bold text-[#0033A1]">
                Production Sign-In Architecture
              </h2>
            </div>
            <p class="mt-2 text-sm text-[#2D3748]">
              In production, Ventura County employees will sign in using their County credentials through the <strong>VC Auth API</strong> followed by <strong>Duo Multifactor Authentication</strong>.
            </p>
            <ul class="mt-3 space-y-2 text-sm text-[#2D3748]">
              <li class="flex items-start gap-2">
                <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                <span>No separate wellness password database is created.</span>
              </li>
              <li class="flex items-start gap-2">
                <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                <span>County identity is mapped to official Employee ID (EEID) on the shared backend.</span>
              </li>
              <li class="flex items-start gap-2">
                <mat-icon class="icon-sm text-[#007934] mt-0.5" aria-hidden="true">check_circle</mat-icon>
                <span>Administrative portals require explicit backend role authorization.</span>
              </li>
            </ul>
          </div>

          <div class="bg-white border border-[#CBD5E6] p-5" style="border-radius: 4px;">
            <h3 class="font-semibold text-base text-black">Need Account Assistance?</h3>
            <p class="mt-1 text-sm text-[#2D3748]">
              If you experience issues with County login or Duo MFA in production, contact Ventura County IT Services Service Desk or review Employee Help.
            </p>
            <div class="mt-3">
              <a routerLink="/help" class="inline-flex items-center gap-1 text-sm font-semibold text-[#0033A1] hover:underline">
                <span>View Employee Help &amp; FAQs</span>
                <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `,
})
export class LoginPage {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly selectedPersonaId = signal('persona-employee');
  readonly signingIn = signal(false);

  async onSignIn(): Promise<void> {
    this.signingIn.set(true);
    const ok = await this.auth.signInWithPersona(this.selectedPersonaId());
    this.signingIn.set(false);
    if (!ok) return;

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl && returnUrl.startsWith('/')) {
      if (returnUrl.startsWith('/admin') && !this.auth.canAccessAdminPortal()) {
        void this.router.navigate(['/access-denied']);
        return;
      }
      void this.router.navigateByUrl(returnUrl);
      return;
    }

    const persona = this.auth.currentPersona();
    const target =
      persona?.defaultPortal === 'admin'
        ? '/admin/dashboard'
        : this.auth.requiresOnboarding()
          ? '/app/onboarding'
          : '/app/dashboard';
    void this.router.navigate([target]);
  }
}
