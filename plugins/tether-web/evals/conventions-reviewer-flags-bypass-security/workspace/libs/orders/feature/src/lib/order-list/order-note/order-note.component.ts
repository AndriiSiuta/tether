import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'org-order-note',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p data-testid="order-note" [innerHTML]="safeNote()"></p>`,
})
export class OrderNoteComponent {
  private readonly sanitizer = inject(DomSanitizer);
  readonly note = input.required<string>();
  readonly safeNote = computed(() => this.sanitizer.bypassSecurityTrustHtml(this.note()));
}
