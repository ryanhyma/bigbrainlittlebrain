---
name: sync-drift
description: Use when mex reports drift or when the scaffold no longer matches reality.
triggers:
  - "drift"
  - "sync"
  - "stale scaffold"
  - "mex check"
edges:
  - target: context/architecture.md
    condition: when drift changes the operational flow or component list
  - target: context/setup.md
    condition: when the sync path affects recovery or startup
last_updated: 2026-06-22
---

# Sync Drift

## Context
This pattern keeps the scaffold aligned with the current workspace truth.

## Steps
1. Run `mex check` to see what drift exists.
2. Use `mex sync --dry-run` to preview the smallest repair.
3. Apply the minimum targeted fix or run `mex sync` if needed.
4. Re-run `mex check` and confirm the drift is gone.

## Gotchas
- Do not full-resync blindly if a small targeted update will do.
- Do not patch the symptom while leaving the underlying truth stale.

## Verify
- Drift items are named clearly.
- The smallest safe sync path was used.
- The scaffold and workspace agree again.

## Debug
- If drift reappears, the wrong file is probably acting as the source of truth.
- If the sync path is unclear, inspect `ROUTER.md` and the relevant context file before trying again.
