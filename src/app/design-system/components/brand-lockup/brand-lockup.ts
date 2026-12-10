import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';

/**
 * County of Ventura Health & Wellness text-first Brand Lockup.
 * Per Brand Guidelines, does not recreate the County seal or alter official logo assets.
 */
@Component({
  selector: 'app-brand-lockup',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3 min-w-0">
      <div
        class="flex items-center justify-center shrink-0 bg-[#0033A1] text-white font-bold select-none"
        [class.w-9]="compact()"
        [class.h-9]="compact()"
        [class.w-10]="!compact()"
        [class.h-10]="!compact()"
        style="border-radius: 2px;"
        aria-hidden="true"
      >
        <span class="cov-heading text-lg tracking-wider leading-none">VC</span>
      </div>
      @if (!iconOnly()) {
        <div class="min-w-0 leading-tight">
          <div
            class="cov-heading uppercase font-bold text-[#0033A1] truncate"
            [class.text-lg]="compact()"
            [class.text-xl]="!compact()"
          >
            Ventura County
          </div>
          <div class="cov-subheading text-xs uppercase tracking-wider text-[#007934] truncate">
            {{ subtitle() }}
          </div>
        </div>
      }
    </div>
  `,
})
export class BrandLockup {
  readonly compact = input(false);
  readonly iconOnly = input(false);
  readonly subtitle = input('Health & Wellness');
}
