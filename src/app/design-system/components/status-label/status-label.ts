import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';

export type StatusTone = 'ocean' | 'forest' | 'sun' | 'neutral';

/**
 * Accessible non-color status indicator.
 * Combines explicit text label, solid-filled Material icon, and light-tinted rectangular border.
 * Never uses Sun Yellow as an icon color or white text on Sun Yellow.
 */
@Component({
  selector: 'app-status-label',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-medium border whitespace-nowrap"
      style="border-radius: 2px;"
      [class]="containerClasses()"
    >
      @if (icon()) {
        <mat-icon class="icon-sm" [class]="iconClasses()" aria-hidden="true">{{ icon() }}</mat-icon>
      }
      <span>{{ label() }}</span>
    </span>
  `,
})
export class StatusLabel {
  readonly label = input.required<string>();
  readonly icon = input<string>('');
  readonly tone = input<StatusTone>('neutral');

  readonly containerClasses = computed(() => {
    switch (this.tone()) {
      case 'forest':
        return 'bg-[#E6F2EB] border-[#80BC9A] text-black';
      case 'ocean':
        return 'bg-[#E6EBF6] border-[#8099D0] text-[#0033A1]';
      case 'sun':
        return 'bg-[#FEF8E6] border-[#FBDE80] text-black';
      default:
        return 'bg-white border-[#CBD5E6] text-black';
    }
  });

  readonly iconClasses = computed(() => {
    switch (this.tone()) {
      case 'forest':
        return 'text-[#007934]';
      case 'ocean':
        return 'text-[#0033A1]';
      case 'sun':
        // Strictly NEVER use Sun Yellow as icon color — use black on sun tint
        return 'text-black';
      default:
        return 'text-[#2D3748]';
    }
  });
}
