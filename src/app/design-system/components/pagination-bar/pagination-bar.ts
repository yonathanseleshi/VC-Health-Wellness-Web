import {ChangeDetectionStrategy, Component, computed, input, output} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'app-pagination-bar',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      class="px-4 py-3 bg-[#F6F8FC] border-t border-[#CBD5E6] flex flex-wrap items-center justify-between gap-3 text-sm text-black"
      [attr.aria-label]="ariaLabel()"
    >
      <span>
        Showing <strong>{{ rangeStart() }}–{{ rangeEnd() }}</strong> of
        <strong>{{ totalItems() }}</strong> {{ itemLabel() }}
        <span class="text-[#2D3748]">(Page {{ currentPage() }} of {{ totalPages() }})</span>
      </span>

      <div class="flex items-center gap-2">
        <button
          type="button"
          (click)="pageChange.emit(currentPage() - 1)"
          [disabled]="currentPage() <= 1"
          class="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] cursor-pointer disabled:opacity-40"
          style="border-radius: var(--cov-radius-sm);"
        >
          <mat-icon class="icon-sm" aria-hidden="true">chevron_left</mat-icon>
          <span>Previous</span>
        </button>
        <button
          type="button"
          (click)="pageChange.emit(currentPage() + 1)"
          [disabled]="currentPage() >= totalPages()"
          class="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#8099D0] text-[#0033A1] text-sm font-semibold hover:bg-[#E6EBF6] cursor-pointer disabled:opacity-40"
          style="border-radius: var(--cov-radius-sm);"
        >
          <span>Next</span>
          <mat-icon class="icon-sm" aria-hidden="true">chevron_right</mat-icon>
        </button>
      </div>
    </nav>
  `,
})
export class PaginationBar {
  readonly currentPage = input.required<number>();
  readonly totalItems = input.required<number>();
  readonly pageSize = input<number>(20);
  readonly itemLabel = input<string>('records');
  readonly ariaLabel = input<string>('Table pagination');
  readonly pageChange = output<number>();

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / Math.max(1, this.pageSize()))),
  );

  readonly rangeStart = computed(() => {
    if (this.totalItems() === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize() + 1;
  });

  readonly rangeEnd = computed(() =>
    Math.min(this.totalItems(), this.currentPage() * this.pageSize()),
  );
}
