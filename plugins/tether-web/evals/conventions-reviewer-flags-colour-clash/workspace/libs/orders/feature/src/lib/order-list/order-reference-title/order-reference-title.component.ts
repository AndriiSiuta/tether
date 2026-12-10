import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'org-order-reference-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      data-testid="order-reference-title"
      class="truncate text-3xl text-ui-high-emphasis"
      [class.text-ui-error]="invalid()"
    >
      {{ reference() ?? '—' }}
    </span>
  `,
})
export class OrderReferenceTitleComponent {
  readonly reference = input<string | null>(null);
  readonly invalid = input(false);
}
