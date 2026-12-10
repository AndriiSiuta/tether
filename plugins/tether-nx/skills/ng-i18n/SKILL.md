---
name: ng-i18n
description: Use when an Angular screen shows text a user reads in more than one language, or a project chooses how to translate — Angular's built-in `i18n` attributes and `$localize`, `ng extract-i18n`, XLIFF files, ICU plural and select, per-locale builds, or a runtime library such as ngx-translate or Transloco with its JSON files — and when reviewing copy, plurals, dates, numbers or currency in a template.
---

# Internationalisation

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

## Overview

The rules file's `i18n` key names the approach. Angular's built-in i18n marks text in templates with `i18n` and in code with `$localize`, extracts it with `ng extract-i18n`, and compiles one build per locale (angular.dev/guide/i18n). A runtime library (ngx-translate, Transloco) keeps keys in JSON per language and switches without a rebuild; `COPY-1`'s default assumes this. A project with no translation layer says so (`COPY-1` override); the plural, date and number rules still apply to its one language.

## Rules

| Id | Rule | Not |
|---|---|---|
| `I18N-1` | Built-in: every element with fixed text carries `i18n` (or `<ng-container i18n>`), every translatable attribute `i18n-<attr>`, and code text `$localize`; each gets a custom id `@@<feature>.<screen>.<name>` and a `meaning|description` when the text alone is ambiguous. | a template string concatenated in TS; an auto-generated id a text edit silently changes |
| `I18N-2` | Runtime library: one key per string, named by feature and screen (`orders.orderList.title`), present in every language file (`COPY-1`); a key is never built at runtime from data (`'status.' + status`) unless a typed map lists every value. | a key that exists only in `en.json` |
| `I18N-3` | A count is an ICU plural (`{count, plural, =0 {…} one {…} other {…}}`) or the library's plural form, with `other` always present; a variant by value is ICU `select`. Never `count === 1 ? 'item' : 'items'` in code. | English plural logic in a template |
| `I18N-4` | Dates, numbers, currency and percentages go through the locale-aware pipes (`date`, `number`, `currency`, `percent`) or `Intl`, with the locale from `LOCALE_ID`; amounts keep their currency code. Never a hand-built format string or `toFixed(2) + ' €'`. | `` `${amount.toFixed(2)} EUR` `` |
| `I18N-5` | A sentence is translated whole, with its variables as placeholders; never split into fragments glued in the template, because word order differs between languages. | `{{ 'you.have' | translate }} {{ count }} {{ 'new.messages' | translate }}` |
| `I18N-6` | Built-in i18n: translation units' ids are never edited by hand; `i18nMissingTranslation` is `error` in the production build configuration; the dev server serves one locale. With SSR, hydration needs `withI18nSupport()` or those components re-render. | a release build that ships untranslated units silently |

## Common mistakes

- Translating a label but leaving its `aria-label`, `title` or `placeholder` hard-coded.
- One key reused for two places that only look alike in English.
