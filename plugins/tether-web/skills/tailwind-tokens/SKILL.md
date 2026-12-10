---
name: tailwind-tokens
description: Use when writing or reviewing Tailwind 3 or 4 classes in an Angular template — a layout copied from a design frame, a width or height that looks fixed, a colour or spacing value the design gives in pixels, a two-column page, an icon that needs a size, an arbitrary value in square brackets, a state class that changes a colour, a Tailwind 3 to 4 upgrade — before the template is written and again at review.
---

# Tailwind tokens

Read `.claude/tether-web.md` first; where it differs from this file, it wins.

## Overview

A design frame gives pixels at one viewport; the template gives tokens and flow. A box takes its size from flex or grid, padding and margins, never from a copied number (`CON-6`). Colours and spacing come from the project's Tailwind config by name, so a theme change reaches every screen.

## The recipe

Each row is a rule with an id, `TW-1` to `TW-11`; a reviewer cites the id, and a project replaces a row with an `overrides:` line in `.claude/tether-nx.md`, where every rule override lives. `TW-3` and `TW-4` are `CON-6` written for Tailwind: where the project's constitution carries `CON-6`, a reviewer writes one row citing both.

| Id | Situation | Write | Not |
|---|---|---|---|
| `TW-1` | Spacing, radius, type size, line height | A scale token: `gap-2.5`, `p-4`, `rounded-md`, `text-sm`, `leading-6` | `gap-[10px]`, `p-[16px]`, `rounded-[6px]` |
| `TW-2` | A colour | The project's colour token by name, from `tailwind.config.js` (the rules file's `facts` may name the prefix, e.g. `ui-`): `text-ui-high-emphasis`, `bg-ui-surface`, `border-ui-outline` | a hex (`text-[#1f2937]`), a palette colour (`text-gray-800`) the config does not bind to the theme |
| `TW-3` | A box the frame shows at 869 px | `flex-1`, `min-w-0`, `grid` tracks, padding | `w-[869px]`, `w-80`, `max-w-[869px]` |
| `TW-4` | A card the frame shows at 240 px tall | content plus padding (`p-4`), `gap-*` between rows | `h-[240px]`, `h-60`, `min-h-[240px]` |
| `TW-5` | A two-column frame (main and side) | `grid grid-cols-1 gap-6 xl:grid-cols-3`, main `xl:col-span-2`, side in the third column; stacks below `xl` | `flex` with `w-2/3` and `w-1/3`, or fixed column widths |
| `TW-6` | Equal columns of cards | `grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3` | `w-[calc(33%-1rem)]` |
| `TW-7` | An image thumbnail | A fixed size is right here: `size-12 object-cover`, `h-24 w-40 object-cover` | a thumbnail that stretches with its column |
| `TW-8` | An icon | `size-*` on the icon host: `class="flex size-5 shrink-0"`; an inline SVG inside fills it (`[&>svg]:size-full`) | `w-5 h-5` pairs, `width`/`height` attributes on the SVG |
| `TW-9` | A value with no token | An arbitrary value (`rounded-[10px]`, `text-[28px]`) only when no token is close **and** a sibling library already uses the same value | a new arbitrary value per screen |
| `TW-10` | A one-off style | A utility class in the template | a component `.scss` rule a utility can express |
| `TW-11` | A state that changes a colour, size or other property (error, selected, disabled) | One class per property at a time: bind both sides (`[class.text-ui-error]="invalid"` and `[class.text-ui-high-emphasis]="!invalid"`) or one `[ngClass]`/`[class]` expression that picks one. Two utilities for the same property on one element resolve by their order in the generated stylesheet, not in the `class` attribute, so the state class can silently lose. The same holds for a class string a `computed` or a `host: { class }` builds in TypeScript: it returns one class per property, never a fixed one plus a state one. | `class="text-ui-high-emphasis" [class.text-ui-error]="invalid"`, an error state that never shows |

## Before and after

```html
<!-- Before: a frame copied pixel for pixel -->
<div class="flex">
  <section class="w-[869px] h-[640px] p-[24px] bg-[#f8fafc]">…</section>
  <aside class="w-[320px] rounded-[12px] text-[#6b7280]">…</aside>
</div>

<!-- After -->
<div class="grid grid-cols-1 gap-6 xl:grid-cols-3">
  <section class="bg-ui-surface p-6 xl:col-span-2">…</section>
  <aside class="rounded-xl text-ui-medium-emphasis">…</aside>
</div>
```

## Tailwind 4

Tailwind 4 declares tokens in CSS, not `tailwind.config.js`: `@theme { --color-ui-error: …; }` creates `text-ui-error`, and every token is also a CSS variable. A JavaScript config still loads, but only through `@config "…/tailwind.config.js";`. The `TW-*` rules hold, with these renames (tailwindcss.com/docs/upgrade-guide):

| Tailwind 3 | Tailwind 4 |
|---|---|
| `shadow-sm`, `shadow` | `shadow-xs`, `shadow-sm` (same for `drop-shadow`, `blur`, `backdrop-blur`, `rounded`) |
| `outline-none` | `outline-hidden` |
| `ring` (3px, blue) | `ring-3`; a bare `ring` is now 1px in `currentColor` |
| `bg-opacity-50` and the other `*-opacity-*` | `bg-black/50` |
| `flex-shrink-0`, `flex-grow` | `shrink-0`, `grow` |
| `!flex` | `flex!` |
| `bg-[--brand]` | `bg-(--brand)` |
| `border` with the gray-200 default | `border` in `currentColor`: name the colour (`border-ui-outline`) |

Upgrade with `npx @tailwindcss/upgrade` (Node 20+) on its own branch, then review the diff against `TW-2` (colour tokens by name) and `TW-11`; an upgrade commit holds only what the tool wrote (`UPG-3`).

## Not this skill's job

Attribute order, self-closing tags, class sorting and control flow belong to lint and the formatter, not here.

## Before you report a task done

- Run this skill's `scripts/check-sizes.sh <touched .html files>`: every line it prints is a thumbnail or an icon (exit 1 with only those is a pass); anything else is fixed first.
- Every arbitrary value left has no close token and a sibling that uses it.
- The page is checked at a width below `xl`: the columns stack, nothing scrolls sideways.

## Common mistakes

- `w-80` because "it is a token". A width token on a layout box is still a fixed width.
- `min-h-[…]` to make two cards match; a `grid` row already stretches them.
- A colour picked by eye from the palette instead of the token the design system names.
