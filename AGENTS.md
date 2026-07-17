---
name: agents
description: Always-loaded project anchor. Read this first. Contains project identity, non-negotiables, commands, and pointer to ROUTER.md for full context.
last_updated: 2026-07-16
---

# [Project Name]
BigBrainLittleBrain

## What This Is
An experiment creating a minimal agent harness where one big brain governs little brains.

## Ownership
- OpenSpec owns behavioral requirements, acceptance scenarios, proposed changes, designs, tasks, and completed change history.
- `.mex` owns operational memory: architecture, conventions, setup, project state, runbooks, health, recovery, and rationale.
- Do not duplicate complete behavioral specifications in `.mex`.

## Non-Negotiables
- Read `.mex/ROUTER.md` before task work and load the relevant `.mex` context and patterns, including `.mex/HEARTBEAT.md` for health/recovery work.
- Keep executable TypeScript in `src/`; keep manifests and workflow documentation in their established folders.
- Run the relevant code and documentation checks before handing off work.
- Every behavioral implementation must add or update focused tests and pass `npm run check` before it is considered complete.
- Git commits require explicit user confirmation after reviewing the proposed scope and checks.

## Commands

- Install: `npm install`
- Development: `npm run dev`
- Tests: `npm test`
- Type check: `npm run check`
- Mex health: `mex heartbeat`
- Mex drift: `mex check`
- OpenSpec status: `openspec list`
- OpenSpec health: `openspec doctor`
- OpenSpec validation: `openspec validate --all`
- Git review: `git status --short` and `git diff`

## After Every Task
After meaningful work, run GROW. For behavioral changes, use the OpenSpec lifecycle first and then update `.mex`:
- OpenSpec: propose/design/tasks -> implement -> validate -> archive when complete
- Ground: what changed in reality?
- Record: update `.mex/ROUTER.md` and relevant `.mex/context/` files
- Orient: create or update a `.mex/patterns/` runbook if this can recur
- Write: bump `last_updated` on changed scaffold files and run `mex log` when rationale matters

## Navigation
At the start of every session, read `.mex/ROUTER.md` before doing anything else.
For full project context, patterns, and task guidance — everything is there.
