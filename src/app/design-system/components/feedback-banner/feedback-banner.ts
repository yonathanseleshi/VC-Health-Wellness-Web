import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'error';

@Component({
  selector: 'app-feedback-banner',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="p-4 border text-sm text-black flex items-start gap-2.5"
      style="border-radius: var(--cov-radius-md);"
      [class]="containerClass()"
      [attr.role]="tone() === 'error' || tone() === 'warning' ? 'alert' : 'status'"
    >
      <mat-icon class="icon-md shrink-0 mt-0.5" [class]="iconClass()" aria-hidden="true">
        {{ resolvedIcon() }}
      </mat-icon>
      <div class="min-w-0 flex-1">
        @if (title()) {
          <div class="font-semibold text-black">{{ title() }}</div>
        }
        <div class="text-black">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class FeedbackBanner {
  readonly tone = input<FeedbackTone>('info');
  readonly title = input<string>('');
  readonly icon = input<string>('');

  readonly containerClass = computed(() => {
    switch (this.tone()) {
      case 'success':
        return 'bg-[#E6F2EB] border-[#80BC9A]';
      case 'warning':
      case 'error':
        return 'bg-[#FEF8E6] border-[#FBDE80]';
      default:
        return 'bg-[#E6EBF6] border-[#8099D0]';
    }
  });

  readonly iconClass = computed(() => {
    switch (this.tone()) {
      case 'success':
        return 'text-[#007934]';
      case 'warning':
      case 'error':
        return 'text-black';
      default:
        return 'text-[#0033A1]';
    }
  });

  readonly resolvedIcon = computed(() => {
    if (this.icon()) return this.icon();
    switch (this.tone()) {
      case 'success':
        return 'check_circle';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  });
}
