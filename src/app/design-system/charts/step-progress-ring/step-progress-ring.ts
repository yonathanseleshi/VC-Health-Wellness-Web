import {ChangeDetectionStrategy, Component, computed, input} from '@angular/core';
import {DecimalPipe} from '@angular/common';

/**
 * Accessible circular SVG Step Progress Ring.
 * Visually caps ring sweep at 100% while displaying actual eligible step count & percentage.
 */
@Component({
  selector: 'app-step-progress-ring',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="relative inline-flex items-center justify-center"
      [style.width.px]="size()"
      [style.height.px]="size()"
      role="progressbar"
      [attr.aria-valuenow]="steps() ?? 0"
      aria-valuemin="0"
      [attr.aria-valuemax]="goal()"
      [attr.aria-label]="ariaSummary()"
    >
      <svg
        [attr.width]="size()"
        [attr.height]="size()"
        [attr.viewBox]="'0 0 ' + size() + ' ' + size()"
        class="-rotate-90"
        aria-hidden="true"
      >
        <circle
          [attr.cx]="center()"
          [attr.cy]="center()"
          [attr.r]="radius()"
          fill="none"
          stroke="#E6EBF6"
          [attr.stroke-width]="strokeWidth()"
        />
        <circle
          [attr.cx]="center()"
          [attr.cy]="center()"
          [attr.r]="radius()"
          fill="none"
          [attr.stroke]="achieved() ? '#007934' : '#0033A1'"
          [attr.stroke-width]="strokeWidth()"
          stroke-linecap="butt"
          [attr.stroke-dasharray]="circumference()"
          [attr.stroke-dashoffset]="dashOffset()"
          class="transition-all duration-300"
        />
      </svg>

      <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span
          class="cov-heading text-4xl sm:text-5xl font-bold tabular-nums text-[#0033A1] leading-none"
          data-testid="dashboard.step-count"
        >
          @if (steps() !== null) {
            {{ steps() | number }}
          } @else {
            —
          }
        </span>
        <span class="mt-1 text-sm font-medium text-[#2D3748]">
          of {{ goal() | number }} steps
        </span>
        <span class="mt-0.5 text-sm font-semibold tabular-nums" [class]="achieved() ? 'text-[#007934]' : 'text-[#0033A1]'">
          {{ rawPercent() | number: '1.1-1' }}%
        </span>
      </div>
    </div>
  `,
})
export class StepProgressRing {
  readonly steps = input<number | null>(0);
  readonly goal = input<number>(5000);
  readonly size = input<number>(188);
  readonly strokeWidth = input<number>(14);

  readonly center = computed(() => this.size() / 2);
  readonly radius = computed(() => (this.size() - this.strokeWidth()) / 2);
  readonly circumference = computed(() => 2 * Math.PI * this.radius());

  readonly rawPercent = computed(() => {
    const s = this.steps() ?? 0;
    const g = Math.max(1, this.goal());
    return (s / g) * 100;
  });

  readonly achieved = computed(() => (this.steps() ?? 0) >= this.goal());

  readonly dashOffset = computed(() => {
    const capped = Math.min(100, Math.max(0, this.rawPercent()));
    return this.circumference() * (1 - capped / 100);
  });

  readonly ariaSummary = computed(() => {
    const s = this.steps();
    if (s === null) return `No synchronized steps yet out of ${this.goal()} daily step goal.`;
    return `${s.toLocaleString()} eligible steps out of ${this.goal().toLocaleString()} daily step goal (${this.rawPercent().toFixed(1)}%).`;
  });
}
