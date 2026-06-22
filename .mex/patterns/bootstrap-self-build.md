---
name: bootstrap-self-build
description: Use when the agent is given its first task to build the workspace out from the starter scaffold.
triggers:
  - "bootstrap"
  - "self build"
  - "start building itself"
  - "first task"
edges:
  - target: ROUTER.md
    condition: when the bootstrap task changes project state and the router needs a refresh
  - target: HEARTBEAT.md
    condition: when choosing the smallest next task after bootstrap
  - target: context/conventions.md
    condition: when writing the bootstrap task implementation
last_updated: 2026-06-22
---

# Bootstrap Self-Build

## Context
This is the first task the persistent agent should receive. The goal is not to build everything at once, but to establish the smallest useful loop that can keep improving the workspace.

## Steps
1. Read `HEARTBEAT.md`, `.mex/ROUTER.md`, and the relevant `context/` files.
2. Identify the smallest self-improvement task that has a testable or verifiable outcome.
3. Write the test or check first.
4. Implement only enough code to make it pass.
5. Update `.mex` files and `HEARTBEAT.md` if the project state changes.

## Gotchas
- Do not start by designing the whole agent system.
- Do not invent external services or schedules before they exist.
- Keep the first task small enough that it can finish in one pass.

## Verify
- The task is small and testable.
- The test/check comes before implementation.
- The change improves the workspace, not just the docs.
- Memory files are updated after the change.

## Debug
- If the task feels too broad, cut it down to one command, one parser, or one routing rule.
- If the agent cannot decide what to do next, return to `HEARTBEAT.md` and choose the smallest missing piece.
