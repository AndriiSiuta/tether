---
name: testing-playwright-e2e
description: Use when writing or reviewing a Playwright end-to-end test in an Nx workspace — an `*-e2e` project, `playwright.config.ts`, a user journey across routes, a login that every test needs, a backend that must be stubbed, a flaky test that waits on a timeout or a CSS selector — and not for the ui-checker's one-line `UI:` checks or for unit specs.
---

# End-to-end tests with Playwright

Read `.claude/tether-web.md` first; where it differs from this file, it wins.

## Overview

An e2e test proves a user journey through the real app in a real browser: what a user sees and does, not how components are built. Unit specs (`testing-jest-spectator`) prove behaviour; e2e tests prove the pieces are wired together. Keep them few, one per journey that matters, and make each one independent and deterministic. The rules follow playwright.dev's best-practices, locators, assertions, auth and mock pages. In Nx, an app's e2e project is a separate project (usually `<app>-e2e`) created with the `@nx/playwright` configuration generator; read its options with `npx nx g @nx/playwright:configuration --help` before running it, and its `webServer`/`baseURL` from the generated `playwright.config.ts`.

## Rules

| Id | Rule | Not |
|---|---|---|
| `E2E-1` | Locate by what the user perceives: `getByRole` with the accessible name, `getByLabel` for fields, `getByText` for static text; `getByTestId` (the project's `data-testid`, set as `testIdAttribute` if it differs) when nothing user-facing is stable. | `page.locator('div.card > button.btn-primary')`; XPath; `.nth(2)` |
| `E2E-2` | Wait through web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`, `toHaveCount`), which retry; `expect.poll` for a value that is not on the page. | `waitForTimeout(2000)`; `expect(await locator.isVisible()).toBe(true)` |
| `E2E-3` | Each test is isolated: its own browser context, its own data, no order dependence. Login happens once in a setup project that saves `storageState` to a git-ignored file (`playwright/.auth/`); tests that change server state use one account per worker. | test B relying on the order created by test A; a committed auth file |
| `E2E-4` | Third-party services are stubbed with `page.route(...).fulfill(...)` registered before `page.goto`; the app's own API is real against a seeded environment, or stubbed from a fixture whose shape comes from the project's generated client types, never an object typed by hand. | a journey that depends on a live payment provider; a stub with fields the API does not return |
| `E2E-5` | Shared steps are Playwright fixtures (`test.extend`) or small page-object functions that return locators and perform actions; assertions stay in the test. | a page object whose methods assert and swallow failures |
| `E2E-6` | Specs live in the app's e2e project, named for the journey (`checkout-pays-with-saved-card.spec.ts`); they run in CI on the affected apps (`nx affected -t e2e`), with traces kept on the first retry. A test that fails once and passes on retry is flaky and is fixed, not retried more. | `retries: 5` to hide a race |
| `E2E-7` | A state is asserted by what defines it: `toHaveAttribute('aria-invalid', 'true')`, the error message text, `toBeDisabled()`, or the component's state class. A computed colour is asserted only when the colour is the requirement, and then against one shared constant named after the design token (`ERROR_COLOR` for `--color-error`), never a literal `rgb(...)` per spec. | `toHaveCSS('color', 'rgb(220, 38, 38)')` copied into every spec, which breaks on a restyle that changes nothing a user relies on |

## A journey

```ts
import { test, expect } from '@playwright/test';

test('an open order can be cancelled from the list', async ({ page }) => {
  await page.route('**/api/orders?status=open', (route) =>
    route.fulfill({ json: [{ id: 'o-1', status: 'open', total: 120 }] }),
  );
  await page.goto('/orders?status=open');

  const row = page.getByRole('row', { name: /o-1/ });
  await row.getByRole('button', { name: 'Cancel order' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm' }).click();

  await expect(row.getByText('Cancelled')).toBeVisible();
});
```

## Common mistakes

- An e2e test per component state: that is a unit spec's job and slows CI.
- Selecting by the CSS classes of a component library; they change on upgrade.
