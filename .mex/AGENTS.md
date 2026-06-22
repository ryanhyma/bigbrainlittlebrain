---
name: agents
description: Always-loaded project anchor for the persistent agent workspace. Read this first. Contains project identity, non-negotiables, commands, and pointer to ROUTER.md for full context.
last_updated: 2026-06-22
---

# BigBrainLittleBrain

## What This Is
A persistent AI agent workspace for BigBrainLittleBrain, using `.mex` as the operational memory layer, a minimal Node/TypeScript bootstrap harness, and markdown manifests for agents, tools, and skills.

## Non-Negotiables
- Never invent services, schedules, models, or storage that do not exist yet.
- Never change persistent state without updating the relevant `.mex` files and `HEARTBEAT.md`.
- Never run non-trivial work without reading `AGENTS.md`, `.mex/ROUTER.md`, `.mex/HEARTBEAT.md`, and the relevant `context/` files.
- Never trust stale memory; verify with `mex heartbeat` or `mex check` before assuming the workspace is current.
- Never add heavy infrastructure unless the workspace actually needs it.
- Never skip the test-first workflow for behavior changes.
- Never move executable TypeScript out of `src/`; keep agent, tool, and skill manifests in their own folders.

## Commands
- Bootstrap harness: `npm run dev`
- Type-check: `npm run check`
- Test: `npm test`
- Heartbeat: `mex heartbeat`
- Drift check: `mex check`
- Sync preview: `mex sync --dry-run`
- Log rationale: `mex log "<note>"`
- Build: none yet; run directly from TypeScript with `npm run dev`

## Scaffold Growth
After meaningful work, run GROW:
- Ground: what changed in reality?
- Record: update `ROUTER.md` and relevant `context/` files
- Orient: create or update a `patterns/` runbook if this can recur
- Write: bump `last_updated` on changed scaffold files and run `mex log` when rationale matters

The scaffold grows from real work, not just setup. See the GROW step in `ROUTER.md` for details.

## Navigation
At the start of every session, read `ROUTER.md` before doing anything else.
For full project context, patterns, and task guidance - everything is there.
