---
name: heartbeat
description: Operational health and startup context for the persistent agent workspace.
last_updated: 2026-07-16
---

# Heartbeat

## Current State
- The harness exists as a minimal Node.js + TypeScript project.
- The `.mex` scaffold is populated and ready to route tasks.
- The first self-building task has not yet run.
- OpenSpec is configured for behavioral documentation and `.mex` is configured for operational memory.

## What the Agent Should Do Next
1. Read `AGENTS.md` and `.mex/ROUTER.md`.
2. Load the relevant `.mex/context/` files.
3. Follow the first task pattern that matches the requested work.
4. Keep changes lean and test-first.
5. Update memory files whenever behavior or workflow changes.
6. For behavioral changes, keep requirements and acceptance scenarios in `openspec/`, then record operational consequences in `.mex/`.

## Review Triggers
- Route here when checking whether the workspace is healthy.
- Route here when the agent restarts and needs a short operational recap.
- Route here before starting a self-building pass.
