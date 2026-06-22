---
name: heartbeat-check
description: Use when the agent receives a heartbeat or the workspace health needs a quick check.
triggers:
  - "heartbeat"
  - "HEARTBEAT_OK"
  - "workspace health"
edges:
  - target: HEARTBEAT.md
    condition: when executing the heartbeat checks or reporting the result
  - target: context/setup.md
    condition: when the heartbeat reveals recovery or setup issues
last_updated: 2026-06-22
---

# Heartbeat Check

## Context
Load `HEARTBEAT.md` first, then `ROUTER.md` if the workspace needs reorientation.

## Steps
1. Run `mex heartbeat`.
2. If it prints `HEARTBEAT_OK`, return exactly that result.
3. If it reports stale files, name the files and point to `mex sync --dry-run`.
4. If the harness restarted, re-read `AGENTS.md` and `ROUTER.md`.

## Gotchas
- Do not turn a heartbeat into feature work.
- Do not guess at missing thresholds or memory paths.

## Verify
- The heartbeat result matches the workspace state.
- Stale files are identified by name when present.
- The response stays short unless recovery is needed.

## Debug
- If `mex heartbeat` is missing, confirm the mex CLI install.
- If stale files repeat, run `mex check` and then `mex sync`.
