---
name: heartbeat
description: Lightweight checks for scheduled persistent-agent heartbeat events.
edges:
  - target: ROUTER.md
    condition: when the heartbeat reports stale state or the workspace needs a full reorientation
  - target: context/setup.md
    condition: when heartbeat issues are really setup or recovery issues
  - target: patterns/INDEX.md
    condition: when a heartbeat problem matches a known maintenance runbook
last_updated: 2026-07-16
---

# Heartbeat

This is the authoritative heartbeat for the development agent's `.mex` memory layer.
Run these checks when the agent receives a heartbeat event or when the workspace is resumed after a pause.

## Checks

1. Run `mex heartbeat`.
2. If it prints `HEARTBEAT_OK`, respond with exactly `HEARTBEAT_OK`.
3. If it reports stale scaffold files, tell the user which files need review and suggest `mex sync --dry-run` first, then `mex sync` if they confirm.
4. If memory cleanup is due, inspect the workspace memory files, promote durable insights into the relevant scaffold files, and note what still needs inspection with `[TO BE DETERMINED]`.
5. If the harness has restarted, re-read `AGENTS.md` and `.mex/ROUTER.md` before doing anything else.
6. Do not perform unrelated work during heartbeat.
7. When OpenSpec artifacts exist, run `openspec doctor`; run `openspec validate --all` when validating a behavioral change.

## Defaults

- Context staleness threshold: [TO BE DETERMINED] inspect `.mex/config.json` or the current `mex heartbeat` output.
- Memory cleanup threshold: [TO BE DETERMINED] inspect `.mex/config.json` or the current `mex heartbeat` output.
- Memory file location: [TO BE DETERMINED] inspect the workspace convention before cleanup is automated.
