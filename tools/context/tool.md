---
name: context
description: Load workspace-scoped Mex memory and active OpenSpec change artifacts.
implementation: src/context-loader.ts
skills:
  - skills/self-building/skill.md
agents:
  - agents/bigbrain/agent.md
  - agents/littlebrain/agent.md
---

# Context Tool

Loads `.mex/ROUTER.md`, `.mex/HEARTBEAT.md`, and active OpenSpec artifacts with bounded file sizes. It never reads outside the workspace root.
