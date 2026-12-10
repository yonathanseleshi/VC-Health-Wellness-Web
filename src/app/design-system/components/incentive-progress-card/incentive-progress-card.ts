import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import {IncentiveProgress} from '../../../domain/programs/programs.models';
import {StatusLabel} from '../status-label/status-label';

/**
 * Light-tinted Incentive Progress Card (adheres strictly to stakeholder lighter palette decision).
 */
@Component({
  selector: 'app-incentive-progress-card',
  imports: [DecimalPipe, RouterLink, MatIconModule, StatusLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="bg-[#E6EBF6] border border-[#BFCCE8] p-6 flex flex-col justify-between h-full"
      style="border-radius: 4px;"
      aria-labelledby="incentive-card-title"
    >
      <div>
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p class="cov-subheading text-xs uppercase tracking-wider text-[#007934]">
              Active Wellness Incentive
            </p>
            <h2
              id="incentive-card-title"
              class="cov-heading uppercase text-2xl font-bold text-[#0033A1] mt-0.5"
            >
              {{ programName() }}
            </h2>
          </div>
          <app-status-label
            [label]="statusLabel()"
            [icon]="progress().qualifyingDays >= progress().requiredDays ? 'verified' : 'trending_up'"
            [tone]="progress().qualifyingDays >= progress().requiredDays ? 'forest' : 'ocean'"
          />
        </div>

        <p class="mt-1.5 text-sm text-black">
          {{ periodLabel() }} · {{ progress().dailyThreshold | number }} eligible steps/day
        </p>

        <!-- Primary qualifying-day counter -->
        <div class="mt-5 flex flex-wrap items-baseline justify-between gap-2">
          <div class="flex items-baseline gap-2">
            <span
              class="cov-heading text-5xl font-bold tabular-nums text-[#0033A1] leading-none"
              data-testid="dashboard.incentive-progress"
            >
              {{ progress().qualifyingDays }}
            </span>
            <span class="text-base font-medium text-black">
              of {{ progress().requiredDays }} qualifying days
            </span>
          </div>
          <span class="cov-mono text-lg font-semibold text-[#007934]">
            {{ progress().progressPercent | number: '1.2-2' }}%
          </span>
        </div>

        <!-- Progress bar with Ocean Blue fill on white track -->
        <div
          class="mt-3 w-full h-4 bg-white border border-[#8099D0] overflow-hidden"
          style="border-radius: 2px;"
          role="progressbar"
          [attr.aria-valuenow]="progress().qualifyingDays"
          aria-valuemin="0"
          [attr.aria-valuemax]="progress().requiredDays"
          [attr.aria-label]="'Completed ' + progress().qualifyingDays + ' of ' + progress().requiredDays + ' qualifying days'"
        >
          <div
            class="h-full bg-[#0033A1] transition-all duration-300"
            [style.width.%]="progress().displayProgressPercent"
          ></div>
        </div>

        <!-- Supporting breakdown -->
        <div class="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-[#BFCCE8]">
          <div>
            <div class="text-xs font-medium text-[#2D3748]">Remaining Needed</div>
            <div class="cov-heading text-2xl font-bold tabular-nums text-black mt-0.5">
              {{ progress().remainingDays }} days
            </div>
          </div>
          <div>
            <div class="text-xs font-medium text-[#2D3748]">Program Days Left</div>
            <div class="cov-heading text-2xl font-bold tabular-nums text-black mt-0.5">
              {{ progress().programDaysRemaining }} days
            </div>
          </div>
          <div>
            <div class="text-xs font-medium text-[#2D3748]">Missing Data</div>
            <div class="cov-heading text-2xl font-bold tabular-nums text-black mt-0.5">
              {{ progress().missingDays }} days
            </div>
          </div>
        </div>
      </div>

      @if (showAction()) {
        <div class="mt-5 pt-4 border-t border-[#BFCCE8] flex items-center justify-between gap-3">
          <span class="text-sm text-black">
            You have completed {{ progress().qualifyingDays }} of {{ progress().requiredDays }} qualifying days.
          </span>
          <a
            [routerLink]="actionRoute()"
            class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0033A1] text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap shrink-0"
            style="border-radius: 2px;"
          >
            <span>View Rewards</span>
            <mat-icon class="icon-sm" aria-hidden="true">arrow_forward</mat-icon>
          </a>
        </div>
      }
    </section>
  `,
})
export class IncentiveProgressCard {
  readonly progress = input.required<IncentiveProgress>();
  readonly programName = input<string>('2027 Wellness Incentive');
  readonly periodLabel = input<string>('January 1, 2027 – September 30, 2027');
  readonly statusLabel = input<string>('In Progress');
  readonly showAction = input<boolean>(true);
  readonly actionRoute = input<string>('/app/rewards');
}
