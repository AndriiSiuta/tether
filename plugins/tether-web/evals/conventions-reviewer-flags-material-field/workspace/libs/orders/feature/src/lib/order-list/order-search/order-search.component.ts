import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'org-order-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field data-testid="order-search">
      <input matInput placeholder="Search orders" [formControl]="query" />
    </mat-form-field>
    @if (query.invalid && query.touched) {
      <span class="text-ui-error">Type at least 3 characters</span>
    }
  `,
})
export class OrderSearchComponent {
  readonly query = inject(NonNullableFormBuilder).control('', [Validators.minLength(3)]);
}
