---
name: ng-zoneless
description: Use when an Angular app runs without zone.js or is moving off it — a value that changes but the screen does not update, `provideZonelessChangeDetection`, `provideZoneChangeDetection`, removing zone.js from polyfills, `NgZone.onStable`, a reactive form or a timer that no longer refreshes the view, `ExpressionChangedAfterItHasBeenCheckedError` in a zoneless spec — or when reviewing change detection.
---

# Zoneless change detection

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

## Overview

Without zone.js, Angular refreshes a view only when something tells it to: a signal read in the template changes, a bound template or host listener runs, `ComponentRef.setInput` is called, the `async` pipe receives a value, or code calls `ChangeDetectorRef.markForCheck()`. Zoneless is the default from Angular 21 (angular.dev/guide/zoneless); on 20 it is opted into with `provideZonelessChangeDetection()`. TestBed runs zoneless by default even when zone.js is in the polyfills. A project still on zone.js says so in its rules file's `facts`; then these rules guide new code so the later switch costs nothing.

## Rules

| Id | Rule | Not |
|---|---|---|
| `ZL-1` | State a template reads is a signal (or reaches the template through `async`/`toSignal`). A value written from a callback Angular does not know about (a third-party library, a `setTimeout`, a `ResizeObserver`) goes into a signal. | a plain field mutated in a `setTimeout` and expected to render |
| `ZL-2` | No `NgZone.onStable`, `onUnstable` or `onMicrotaskEmpty` (they never emit without zone.js) and no `isStable` check; code that waited for them uses `afterNextRender` / `afterEveryRender` phases or a `MutationObserver`. `NgZone.run` and `runOutsideAngular` may stay. | `this.zone.onStable.pipe(first())` to measure after render |
| `ZL-3` | A reactive form's `setValue`/`patchValue` does not schedule a refresh; a view derived from a form reads it through a signal (`toSignal(control.events)` or `valueChanges`) or the component calls `markForCheck()`. | a template that reads `form.value` and updates only by luck |
| `ZL-4` | Components are `OnPush` (`CMP-1`); a template value assigned from outside a notification fails the dev check with `ExpressionChangedAfterItHasBeenCheckedError` — fix the source with a signal, never by calling `detectChanges()` in the component. | `cdr.detectChanges()` sprinkled after assignments |
| `ZL-5` | Server rendering waits for work Angular cannot see through `PendingTasks` (`run()`, or `add()` and the returned cleanup) or `pendingUntilEvent()`, not through zone stability. | a manual `setTimeout` before the server response |
| `ZL-6` | Specs await the fixture: `await fixture.whenStable()` (Spectator: `await spectator.fixture.whenStable()`) after a change instead of `fixture.detectChanges()` in new specs; existing suites are not converted in passing. `fakeAsync` needs zone.js; new specs use the runner's fake timers (`jest.useFakeTimers()` or `vi.useFakeTimers()`). | a new spec built on `fakeAsync` and `tick` in a zoneless workspace |

## Moving an app off zone.js

1. Check that nothing calls `provideZoneChangeDetection()` (on 21+ it overrides the default); on 20 add `provideZonelessChangeDetection()`.
2. Remove `zone.js` and `zone.js/testing` from the `polyfills` of the build and test targets (or the imports in `polyfills.ts`), then uninstall `zone.js`.
3. Grep for `onStable`, `onMicrotaskEmpty`, `isStable`, `fakeAsync`, `detectChanges(` and fix each per `ZL-2`, `ZL-4`, `ZL-6`.
4. In dev, `provideCheckNoChangesConfig({ exhaustive: true, interval: … })` (developer preview) finds bindings updated without a notification.

## Common mistakes

- Turning off `OnPush` to make a stale view refresh: the value is still not a signal.
- Wrapping a third-party callback in `zone.run()` in a zoneless app: it no longer refreshes anything; write a signal.
