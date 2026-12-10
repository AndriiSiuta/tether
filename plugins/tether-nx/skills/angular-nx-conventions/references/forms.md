# Forms (`FORM-1`…`FORM-5`)

A typed reactive form, its validators as pure functions, errors a screen reader announces, and one mapper between the form and the request.

## The form

```ts
export function orderNoteForm(fb: NonNullableFormBuilder) {
  return fb.group(
    {
      reference: fb.control('', [Validators.required, Validators.maxLength(20)]),
      deliverFrom: fb.control(''),
      deliverTo: fb.control(''),
    },
    { validators: [dateRangeValidator('deliverFrom', 'deliverTo')] },
  );
}
export type OrderNoteForm = ReturnType<typeof orderNoteForm>;
```

`NonNullableFormBuilder` makes `reset()` return to the initial value instead of `null`, so every control's type is exactly its value type (`FORM-1`).

## A validator

```ts
export function dateRangeValidator(fromKey: string, toKey: string): ValidatorFn {
  return (group) => {
    const from = group.get(fromKey)?.value;
    const to = group.get(toKey)?.value;
    return from && to && from > to ? { dateRange: true } : null;
  };
}
```

Pure, so its spec builds a `FormGroup`, sets values and asserts the result; no TestBed (`FORM-2`). `null` is Angular's "valid" in the `ValidatorFn` contract, the one place a validator returns it.

## Errors

```ts
const ERROR_KEYS: Readonly<Record<string, string>> = {
  required: 'orders.note.errors.required',
  maxlength: 'orders.note.errors.tooLong',
};

export function errorKey(errors: ValidationErrors | null): string | undefined {
  return Object.keys(errors ?? {})
    .map((name) => ERROR_KEYS[name])
    .find((key) => key !== undefined);
}
```

```ts
readonly form = orderNoteForm(inject(NonNullableFormBuilder));
private readonly submitted = signal(false);
private readonly referenceStatus = toSignal(this.form.controls.reference.events, { initialValue: undefined });
readonly referenceError = computed(() => {
  this.referenceStatus();
  const control = this.form.controls.reference;
  return control.touched || this.submitted() ? errorKey(control.errors) : undefined;
});
```

```html
<label for="order-reference">{{ 'orders.note.reference' | translate }}</label>
<input id="order-reference" formControlName="reference" [attr.aria-describedby]="referenceError() ? 'order-reference-error' : null" [attr.aria-invalid]="!!referenceError()" />
@if (referenceError(); as key) {
  <p id="order-reference-error" data-testid="order-reference-error">{{ key | translate }}</p>
}
```

The control's `events` stream (Angular 18+) re-runs the `computed` on value, status and touched changes (`FORM-3`).

## Submit

```ts
submit(): void {
  this.submitted.set(true);
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }
  this.store.saveNote(toOrderNoteRequest(this.form.getRawValue()));
}
```

`toOrderNoteRequest` is the one mapper from the form's raw value to the API's request model. The store's error state carries field errors from the server; an `effect` in the component sets them back with `control.setErrors({ server: message })`, and the button binds `[disabled]` to the store's pending state (`FORM-4`).

## In a spec

Drive the form through the DOM: `spectator.typeInElement('', byTestId('order-reference'))`, `spectator.blur(...)`, `spectator.click(byTestId('order-note-submit'))`, then assert the error text by `data-testid` and that the store method was not called.

## Signal Forms (`FORM-5`)

Only where the rules file's `facts` choose them. Check the installed Angular version's guide first: angular.dev's comparison page lists Signal Forms as stable from v22, and its overview requires v21 or later.

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, required, submit } from '@angular/forms/signals';

interface OrderNoteDraft {
  reference: string;
  note: string;
}

@Component({
  selector: 'org-order-note-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="noteForm" (submit)="save($event)">
      <label for="order-reference">Reference</label>
      <input id="order-reference" data-testid="order-reference" [formField]="noteForm.reference" />
      @if (noteForm.reference().touched() && noteForm.reference().errors().length) {
        <p data-testid="order-reference-error">{{ noteForm.reference().errors()[0].message }}</p>
      }
      <button data-testid="order-note-submit" [disabled]="noteForm().submitting()">Save</button>
    </form>
  `,
})
export class OrderNoteFormComponent {
  private readonly store = inject(OrderNotesStore);
  private readonly draft = signal<OrderNoteDraft>({ reference: '', note: '' });

  readonly noteForm = form(this.draft, (path) => {
    required(path.reference, { message: 'Reference is required' });
    maxLength(path.note, 500, { message: 'Note is too long' });
  });

  save(event: Event): void {
    event.preventDefault();
    void submit(this.noteForm, async (value) => this.store.addNote(toOrderNoteRequest(value())));
  }
}
```

The rules sit in the schema, not the template; the error shows once the field is touched, and `submit` marks every field touched and skips the action while the form is invalid, which is `FORM-4`'s contract. Exact signatures (`maxLength`'s arguments, `submit`'s callback) change between versions: read them from the installed version's API reference before copying.
