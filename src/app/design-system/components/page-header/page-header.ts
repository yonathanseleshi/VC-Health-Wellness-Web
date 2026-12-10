import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatIconModule} from '@angular/material/icon';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Component({
  selector: 'app-page-header',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 pb-4 border-b border-[#CBD5E6] flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div class="min-w-0">
        @if (breadcrumbs().length > 0) {
          <nav aria-label="Breadcrumb" class="mb-1.5 flex flex-wrap items-center gap-1.5 text-sm text-[#4A5568]">
            @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
              @if (crumb.route && !last) {
                <a
                  [routerLink]="crumb.route"
                  class="text-[#0033A1] hover:underline whitespace-nowrap"
                >
                  {{ crumb.label }}
                </a>
                <span aria-hidden="true">/</span>
              } @else {
                <span class="text-black font-medium whitespace-nowrap">{{ crumb.label }}</span>
              }
            }
          </nav>
        }
        @if (kicker()) {
          <p class="cov-subheading text-sm uppercase tracking-wider text-[#007934] mb-0.5">
            {{ kicker() }}
          </p>
        }
        <h1 class="cov-heading uppercase text-3xl sm:text-4xl font-bold text-[#0033A1] leading-tight">
          {{ title() }}
        </h1>
        @if (description()) {
          <p class="mt-1.5 text-base text-[#2D3748] max-w-3xl">
            {{ description() }}
          </p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <ng-content />
      </div>
    </div>
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly kicker = input<string>('');
  readonly description = input<string>('');
  readonly breadcrumbs = input<BreadcrumbItem[]>([]);
}
