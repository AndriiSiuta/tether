---
name: ng-ssr-hydration
description: Use when an Angular app renders on the server or prerenders — `@angular/ssr`, `provideServerRendering`, `app.routes.server.ts`, `RenderMode`, `provideClientHydration`, a hydration mismatch (NG0500-range errors), `ngSkipHydration`, `@defer` with `hydrate on`, `window` or `localStorage` undefined on the server, the HTTP transfer cache — or when reviewing code that must run on both platforms.
---

# Server rendering and hydration

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

## Overview

With `@angular/ssr` the same components run twice: once on the server to produce HTML, once in the browser where hydration reuses that DOM instead of re-rendering it. Code that touches the browser during the server run crashes it; code that renders something different on each side breaks hydration. A project without SSR says so in its `facts` (then this skill does not apply). Facts here follow angular.dev's SSR, hydration and incremental-hydration guides; check the installed version before using an API name.

## Rules

| Id | Rule | Not |
|---|---|---|
| `SSR-1` | No `window`, `document`, `navigator`, `location` or `localStorage` at construction or in a `computed`. Browser-only work runs in `afterNextRender` / `afterEveryRender` (skipped on the server); the document comes from `inject(DOCUMENT)`; a capability that differs by platform is an abstract service with a browser provider in `app.config.ts` and a server one in `app.config.server.ts`. | `localStorage.getItem(...)` in a field initialiser |
| `SSR-2` | The server and the browser render the same DOM: no `isPlatformBrowser` in a template `@if` to show different content, no reading the clock or randomness into the first render, valid HTML nesting (`<tbody>` in every table, no `<div>` in `<p>`, no `<a>` in `<a>`). | a "client only" branch in the template |
| `SSR-3` | The DOM is changed through templates only: no `innerHTML`/`outerHTML` writes, `appendChild` or node moves outside Angular (`SEC-2` agrees). A third-party widget that manipulates the DOM starts in `afterNextRender`; `ngSkipHydration` on its host component is the last resort, never on the root component. | D3 drawing into a host element during construction |
| `SSR-4` | Route render modes live in `app.routes.server.ts` (`RenderMode.Server`, `Prerender`, `Client`); a prerendered route with params has `getPrerenderParams`, which injects only synchronously and uses no browser or request API. | a per-user page marked `Prerender` |
| `SSR-5` | Data fetched on the server is not fetched again on hydration: GET requests through `HttpClient` use the transfer cache by default; a request with auth headers or credentials is excluded by default and stays excluded unless the response is safe to embed in the HTML. Sensitive headers are never added to `includeHeaders`. | turning on `includeRequestsWithAuthHeaders` to save a request |
| `SSR-6` | Below-the-fold or heavy blocks use `@defer` with a hydrate trigger (`hydrate on viewport`, `interaction`, `idle`) so the server renders the content and the browser hydrates it later; every such block keeps a `@placeholder`. Above-the-fold content is not deferred with `immediate`, `timer` or `viewport` without a hydrate trigger (layout shift). | a hero section behind `@defer (on viewport)` |
| `SSR-7` | Server-side providers hold no per-request state in `useValue`; per-request data comes from `REQUEST` / `REQUEST_CONTEXT` (null outside a real request) or a `useFactory`. | a user object in a module-level constant on the server |

## Reading a hydration error

The console names the component and the node. The usual causes, in order: browser-only code in the first render (`SSR-1`), different content per platform (`SSR-2`), DOM changed outside Angular (`SSR-3`), a browser extension or CDN rewriting HTML (not a code bug), an app that never becomes stable (a timer or unresolved promise; NG0506).

## Common mistakes

- `if (isPlatformBrowser(this.platformId)) { … }` around a template-visible value: the server and the client now disagree.
- A `setInterval` started in a constructor: the server render never becomes stable.
