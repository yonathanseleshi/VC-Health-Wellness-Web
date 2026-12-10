import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';

export type MetricSurfaceTone = 'white' | 'ocean' | 'forest' | 'sun';

@Component({
  selector: 'app-metric-card',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="p-5 border flex flex-col justify-between h-full"
      style="border-radius: 4px;"
      [class]="surfaceClass()"
    >
      <div class="flex items-start justify-between gap-3">
        <span class="text-sm font-semibold text-[#2D3748]">{{ label() }}</span>
        @if (icon()) {
          <mat-icon
            class="shrink-0"
            [class]="iconClass()"
            aria-hidden="true"
          >
            {{ icon() }}
          </mat-icon>
        }
      </div>
      <div class="mt-3">
        <div
          class="cov-heading text-3xl sm:text-4xl font-bold tabular-nums leading-none text-[#0033A1]"
          [attr.data-testid]="testId() || null"
        >
          {{ value() }}
        </div>
        @if (subtext()) {
          <p class="mt-2 text-sm text-[#2D3748]">{{ subtext() }}</p>
        }
      </div>
    </div>
  `,
})
export class MetricCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly subtext = input<string>('');
  readonly icon = input<string>('');
  readonly tone = input<MetricSurfaceTone>('white');
  readonly testId = input<string>('');

  readonly surfaceClass = computed(() => {
    switch (this.tone()) {
      case 'ocean':
        return 'bg-[#E6EBF6] border-[#BFCCE8]';
      case 'forest':
        return 'bg-[#E6F2EB] border-[#BFDECC]';
      case 'sun':
        return 'bg-[#FEF8E6] border-[#FDEFBF]';
      default:
        return 'bg-white border-[#CBD5E6]';
    }
  });

  readonly iconClass = computed(() => {
    switch (this.tone()) {
      case 'forest':
        return 'text-[#007934]';
      case 'sun':
        return 'text-black';
      default:
        return 'text-[#0033A1]';
    }
  });
}
