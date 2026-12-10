# Layout reads, visibility and scrolling (`DOM-1`…`DOM-4`)

A browser lays a page out lazily. Reading a geometry property after a write forces the layout to run now, synchronously; in a handler that fires per keystroke, per scroll event or per checkbox, that is jank. The rules move every read to an API the browser schedules itself, or to the one render phase where reading is cheap.

## A scroll spy

Before: every scroll event measures every section (`DOM-1`), and the jump computes a `top` from a rect (`DOM-3`).

```ts
@HostListener('window:scroll')
onScroll(): void {
  const active = this.sections().find((section) => {
    const rect = section.nativeElement.getBoundingClientRect();
    return rect.top >= 0 && rect.top < window.innerHeight / 2;
  });
  this.activeId.set(active?.nativeElement.id);
}

jumpTo(id: string): void {
  const top = this.byId(id).getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top, behavior: 'smooth' });
}
```

After: an `IntersectionObserver` per section writes a signal (`DOM-2`); the jump lets the browser compute the position, and the sticky header's height lives in CSS as `scroll-margin-top` (`DOM-3`).

```ts
export function observeVisibility(element: Element, root: Element | null, destroyRef: DestroyRef): Signal<boolean> {
  const isVisible = signal(false);
  const observer = new IntersectionObserver(([entry]) => isVisible.set(entry?.isIntersecting ?? false), {
    root,
    rootMargin: '0px 0px -50% 0px',
  });
  observer.observe(element);
  destroyRef.onDestroy(() => observer.disconnect());
  return isVisible.asReadonly();
}

jumpTo(id: string): void {
  this.byId(id).scrollIntoView({ block: 'start', behavior: 'smooth' });
}
```

```html
<section class="scroll-mt-16" [id]="section.id">…</section>
```

## A layout that depends on width

Before: `isWide = computed(() => window.innerWidth > 1280)` never updates, and reads layout state the signal graph does not track (`DOM-2`).

After: a responsive class (`xl:grid-cols-3`) when only the layout changes; when the code must know, `BreakpointObserver`:

```ts
readonly isWide = toSignal(
  inject(BreakpointObserver).observe('(min-width: 1280px)').pipe(map((state) => state.matches)),
  { initialValue: false },
);
```

## A measurement nothing else gives

A popover the UI library does not place needs its anchor's rect. Read and write in separate phases of one `afterRenderEffect`, so the browser lays out once per render (`DOM-4`):

```ts
afterRenderEffect({
  earlyRead: () => this.anchor().nativeElement.getBoundingClientRect(),
  write: (rect) => {
    const { bottom, left } = rect();
    this.popover().nativeElement.style.transform = `translate(${left}px, ${bottom}px)`;
  },
});
```

## In a spec

jsdom lays nothing out: every rect is zeros and `IntersectionObserver` and `scrollIntoView` do not exist. A spec stubs them in `setup()`, flips visibility through the observer's kept callback and asserts the scroll call's arguments, never a pixel value. With Spectator, `tether-web:testing-jest-spectator` rule `JEST-11` and its recipe §11 show the stub.
