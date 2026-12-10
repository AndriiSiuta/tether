import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'org-open-orders-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p
      data-testid="open-orders-summary"
      class="text-sm"
      [class.text-ui-high-emphasis]="!isOverLimit()"
      [class.text-ui-error]="isOverLimit()"
    >
      {count(), plural, =0 {No open orders} =1 {1 open order} other {{{ count() }} open orders}}
    </p>
  `,
})
export class OpenOrdersSummaryComponent {
  readonly count = input.required<number>();
  readonly limit = input(50);
  readonly isOverLimit = computed(() => this.count() > this.limit());
}
