import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {WellnessDemoStore} from '../../../data-access/mocks/wellness-store';

/**
 * Persistent prototype demonstration indicator showing synthetic data boundary and simulated date.
 */
@Component({
  selector: 'app-prototype-banner',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="bg-[#FEF8E6] border-b border-[#FBDE80] px-4 py-1.5 text-xs sm:text-sm text-black flex flex-wrap items-center justify-between gap-2"
      role="region"
      aria-label="Prototype environment notice"
    >
      <div class="flex flex-wrap items-center gap-2">
        <mat-icon class="icon-sm text-black" aria-hidden="true">science</mat-icon>
        <span class="font-semibold">PROTOTYPE SCAFFOLD</span>
        <span aria-hidden="true">·</span>
        <span>Synthetic Data Only (Not Production)</span>
        <span aria-hidden="true">·</span>
        <span class="font-medium">Simulated Date: July 15, 2027</span>
      </div>

      <div class="flex items-center gap-3">
        @if (resetNotice()) {
          <span class="text-xs font-semibold text-[#007934]">Demo data reset</span>
        }
        <button
          type="button"
          (click)="onResetDemoData()"
          class="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold bg-white border border-[#0033A1] text-[#0033A1] hover:bg-[#E6EBF6] cursor-pointer whitespace-nowrap"
          style="border-radius: 2px;"
          data-testid="prototype.reset-demo-data"
        >
          <mat-icon class="icon-sm" aria-hidden="true">restart_alt</mat-icon>
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  `,
})
export class PrototypeBanner {
  private readonly store = inject(WellnessDemoStore);
  readonly resetNotice = signal(false);

  onResetDemoData(): void {
    this.store.resetDemoData();
    this.resetNotice.set(true);
    setTimeout(() => this.resetNotice.set(false), 2500);
  }
}
