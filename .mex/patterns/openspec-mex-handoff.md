---
name: openspec-mex-handoff
description: Coordinate OpenSpec behavioral change artifacts with Mex operational memory.
triggers:
  - "OpenSpec"
  - "behavioral change"
  - "requirements"
  - "change proposal"
edges:
  - target: context/architecture.md
    condition: when the behavioral change affects system boundaries or component relationships
  - target: context/decisions.md
    condition: when the change introduces or alters an architectural decision
  - target: context/setup.md
    condition: when the change adds commands, setup, or recovery steps
last_updated: 2026-07-16
---

# OpenSpec + Mex Handoff

## Ownership
- OpenSpec: requirements, acceptance scenarios, proposal, design, tasks, and completed behavioral change history.
- `.mex`: architecture, conventions, setup, project state, health, runbooks, and rationale.

## Steps
1. Read `.mex/ROUTER.md`, `HEARTBEAT.md`, relevant context files, and `patterns/INDEX.md`.
2. Run `mex heartbeat`, `mex check`, and `openspec doctor`.
3. Create or continue the OpenSpec change; keep its requirements behavioral and its design aligned with `.mex`.
4. Implement the tasks and run focused tests plus `openspec validate --all`.
5. Archive the OpenSpec change only when implementation and validation are complete.
6. Run Mex GROW: update changed operational context, add or update a reusable pattern, bump `last_updated`, and use `mex log` when rationale matters.

## Gotchas
- Do not copy a complete OpenSpec requirement into `.mex`.
- If implementation changes an architectural or operational constraint, update `.mex` after the change.
- An empty `openspec/changes/` directory is healthy; it means there is no active behavioral change.

## Verify
- [ ] `openspec doctor` passes.
- [ ] `openspec validate --all` passes.
- [ ] `mex heartbeat` and `mex check` pass or their reported staleness is intentionally addressed.
- [ ] Relevant tests and `npm run check` pass.

## Update Scaffold
- [ ] Update `.mex/ROUTER.md` if project state or workflow changes.
- [ ] Update relevant `.mex/context/` files surgically.
- [ ] Update this pattern when a recurring handoff gotcha is discovered.
