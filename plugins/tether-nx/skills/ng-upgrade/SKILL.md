---
name: ng-upgrade
description: Use when an Angular or Nx workspace moves to a new major or minor version, or adopts a new Angular API across the code — `nx migrate`, `ng update`, `migrations.json`, a schematic migration such as control flow, standalone, `inject()`, signal inputs, outputs or queries, self-closing tags, lazy routes, cleaning up unused imports — or when planning and reviewing an upgrade branch.
---

# Upgrading Angular and Nx

Read `.claude/tether-nx.md` first; where it differs from this file, it wins.

## Overview

An upgrade is two separate kinds of change: the version bump with its automatic migrations, and the adoption of new APIs. Mixing them in one commit hides which caused a regression. In an Nx workspace the version bump goes through `nx migrate`, which also runs the Angular migrations; the Angular CLI's own optional migrations are run afterwards one at a time.

## Rules

| Id | Rule | Not |
|---|---|---|
| `UPG-1` | One major version at a time (Nx's recommendation): Angular 20 → 21 → 22, never 20 → 22 in one step; the latest patch of each major first. | jumping two majors because the update guide allows it |
| `UPG-2` | Nx workspace: `nx migrate <version>` (updates `package.json`, writes `migrations.json`, touches no source), install, `nx migrate --run-migrations`, verify, commit. `nx` and every `@nx/*` package stay on one version; `migrations.json` is kept until branches cut before the upgrade are merged. A plain Angular CLI workspace uses `ng update @angular/core@^<major> @angular/cli@^<major>` instead. | `npm install @angular/core@latest` by hand |
| `UPG-3` | The bump commit holds only the version change and what the automatic migrations wrote; fixes needed to make the build green are a second commit that names each fix; API adoption comes later. | a bump commit that also converts every component to signal inputs |
| `UPG-4` | An optional migration (`control-flow`, `standalone`, `inject-function`, `signal-inputs`, `outputs`, `signal-queries`, `self-closing-tags`, `cleanup-unused-imports`, `route-lazy-loading`, `ngclass-to-class`, `ngstyle-to-style`, `common-to-standalone`, …; the list is at angular.dev/reference/migrations) runs one at a time, scoped to a path when the workspace is large, each in its own commit with the verify result. Read the migration's page first: several leave TODO comments or skip cases they cannot convert, and those are listed in the report, not left silently. | three migrations in one commit; a migration's TODOs shipped |
| `UPG-5` | Breaking changes are read before the bump, from the Angular update guide for the exact from/to versions and each `@nx/*` changelog; anything they ask for by hand is a task in the plan. Peer-dependency conflicts are resolved by upgrading the library, never with `--force` or `--legacy-peer-deps` left in the instructions. | `ng update --force` to get past a library that does not support the new major |
| `UPG-6` | After the bump, the rules files are checked against the new defaults: a rule a new version makes the default (zoneless, the test runner, a template syntax) becomes an override or is deleted, and the vendored skills' version notes are re-read (`syncing-docs`). | a rules file that still tells agents to add `provideZonelessChangeDetection()` on 21 |

## The upgrade branch

1. Read the update guide and changelogs; list manual steps (`UPG-5`).
2. `nx migrate` to the next major, install, run migrations, `verify`; commit (`UPG-2`, `UPG-3`).
3. Fix what broke, one commit per cause.
4. Repeat for the next major.
5. Optional migrations, each its own commit (`UPG-4`), and the rules files (`UPG-6`).

## Common mistakes

- Deleting `migrations.json` straight after the run; a branch cut earlier then misses the migrations when it rebases.
- Treating a schematic's output as reviewed: it compiles, but a converted `@Input` with a setter or an `ngOnChanges` may behave differently.
