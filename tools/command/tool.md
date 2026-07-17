---
name: command
description: Run a small allowlist of workspace validation and inspection commands.
implementation: src/command-runner.ts
skills:
  - skills/self-building/skill.md
agents:
  - agents/bigbrain/agent.md
  - agents/littlebrain/agent.md
---

# Command Tool

Runs allowlisted `npm`, `mex`, `openspec`, and read-only `git` commands in the workspace. It uses bounded arguments, a timeout, structured results, and no arbitrary shell access.
