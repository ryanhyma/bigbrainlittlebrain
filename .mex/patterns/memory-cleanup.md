---
name: memory-cleanup
description: Use when workspace memory cleanup is due or when durable notes need promotion.
triggers:
  - "memory cleanup"
  - "cleanup"
  - "promote memory"
edges:
  - target: context/decisions.md
    condition: when cleanup reveals a durable decision or rationale
  - target: HEARTBEAT.md
    condition: when cleanup is triggered by a heartbeat check
last_updated: 2026-06-22
---

# Memory Cleanup

## Context
The goal is to keep the workspace memory small, current, and useful across sessions.

## Steps
1. Identify which memory files are stale or too detailed.
2. Promote only durable insights into the relevant scaffold files.
3. Leave unresolved items as `[TO BE DETERMINED]` with a note about what to inspect next.
4. Record any lasting rationale with `mex log`.

## Gotchas
- Do not move every note into permanent memory.
- Do not delete history; supersede or narrow it instead.

## Verify
- Durable facts are in the right scaffold file.
- Temporary notes are not promoted unnecessarily.
- Cleanup markers or notes are updated.

## Debug
- If cleanup keeps recurring, the workspace may need a better retention rule.
- If a note feels important but not permanent, leave it in a task-specific file instead of forcing it into decisions.
