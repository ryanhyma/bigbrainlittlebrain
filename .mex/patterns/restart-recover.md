---
name: restart-recover
description: Use when the agent or workspace restarts and needs to recover state quickly.
triggers:
  - "restart"
  - "recover"
  - "resume"
  - "workspace interruption"
edges:
  - target: ROUTER.md
    condition: when reorienting after a restart
  - target: HEARTBEAT.md
    condition: when checking whether the workspace is healthy after a restart
last_updated: 2026-06-22
---

# Restart and Recover

## Context
This pattern is for getting back to a known-good state after the workspace or agent process stops.

## Steps
1. Re-read `AGENTS.md`, `.mex/ROUTER.md`, and `HEARTBEAT.md`.
2. Run `mex heartbeat`.
3. If the scaffold is stale, run `mex check` and then `mex sync --dry-run`.
4. Resume the smallest meaningful task, not the whole backlog.

## Gotchas
- Do not assume the in-memory state survived the restart.
- Do not jump straight into feature work before confirming the workspace is healthy.

## Verify
- The workspace can explain its current state again after the restart.
- Any drift is named explicitly.
- The next task is small enough to finish safely.

## Debug
- If the workspace feels lost, return to `ROUTER.md` and `HEARTBEAT.md`.
- If state keeps disappearing, inspect whether the workspace needs a more durable memory location.
