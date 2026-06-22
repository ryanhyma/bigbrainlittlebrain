---
name: router
description: Session bootstrap and navigation hub for the persistent agent workspace. Read at the start of every session before any task. Contains project state, routing table, and behavioural contract.
edges:
  - target: context/architecture.md
    condition: when working on system design, integrations, or understanding how components connect
  - target: context/stack.md
    condition: when working with specific technologies, libraries, or making tech decisions
  - target: context/conventions.md
    condition: when writing new code, reviewing code, or unsure about project patterns
  - target: context/decisions.md
    condition: when making architectural choices or understanding why something is built a certain way
  - target: context/setup.md
    condition: when setting up the dev environment, running the workspace, or recovering it
  - target: HEARTBEAT.md
    condition: when running a heartbeat, checking workspace health, or resuming after a restart
  - target: patterns/INDEX.md
    condition: when starting a task - check the pattern index for a matching pattern file
last_updated: 2026-06-22
---

# Session Bootstrap

If you haven't already read `AGENTS.md`, read it now - it contains the project identity, non-negotiables, and commands.
If you haven't already read `HEARTBEAT.md`, read it now - it contains the lightweight health checks and recovery path.

Then read this file fully before doing anything else in this session.

## Current Project State
**Working:**
- `.mex` agent-memory scaffold exists and is the primary operating memory
- `HEARTBEAT.md` exists and defines the workspace health check path
- Node.js + TypeScript bootstrap harness exists in `src/cli.ts`
- Basic OpenAI-compatible agent loop works against a llama.cpp-style endpoint
- Interactive CLI loop mode exists for running multiple agent turns in one session
- `.env` configuration is loaded automatically for local endpoint defaults
- Workspace-only file read/write tool exists in `src/tools/file-tool.ts` and is constrained to the working folder
- Agent, tool, and skill manifests live under `agents/`, `tools/`, and `skills/` while executable TypeScript stays in `src/`
- BigBrain and LittleBrain manifests exist as directory-based agent packages
- `mex` CLI is available in this workspace for heartbeat, check, sync, and log
- Git-backed repository history is available for durable change tracking

**Not yet built:**
- BigBrain/littlebrain model routing
- Tool and skill registry
- Web UI or polling client
- Persistent long-running daemon or background watcher
- Memory cleanup automation and schedules
- Any actual external services, machines, or containers
- Any chosen model providers
- Any real skill execution beyond the file access manifest
- Any runtime loader that discovers agent/tool/skill manifests automatically

**Known issues:**
- No live runtime services are defined yet
- No scheduled jobs or background workers are defined yet
- The agent is still CLI-driven, not a background daemon
- The directory manifests are present but still documentation-first, not yet wired into the runtime loop
- Several operational details remain [TO BE DETERMINED]

## Routing Table

Load the relevant file based on the current task. Always load `context/architecture.md` first if not already in context this session.

| Task type | Load |
|-----------|------|
| Understanding how the system works | `context/architecture.md` |
| Working with a specific technology | `context/stack.md` |
| Writing or reviewing code | `context/conventions.md` |
| Making a design decision | `context/decisions.md` |
| Setting up, running, or recovering the workspace | `context/setup.md` |
| Checking workspace health or responding to a heartbeat | `HEARTBEAT.md` |
| Any specific task | Check `patterns/INDEX.md` for a matching pattern |

## Behavioural Contract

For every task, follow this loop:

1. **CONTEXT** - Load `HEARTBEAT.md` first for health, then the relevant context file(s). Check `patterns/INDEX.md` for a matching pattern. If one exists, follow it. Narrate what you load: "Loading architecture context..."
2. **BUILD** - Do the work. If a pattern exists, follow its Steps. If you are about to deviate from an established pattern, say so before writing any code - state the deviation and why.
3. **VERIFY** - Load `context/conventions.md` and run the Verify Checklist item by item. State each item and whether the output passes. Do not summarise - enumerate explicitly.
4. **DEBUG** - If verification fails, heartbeat reports staleness, or something breaks, check `patterns/INDEX.md` for a recovery pattern. Follow it. Fix the issue and re-run VERIFY.
5. **GROW** - After meaningful work, run this binary checklist:
   - **Ground:** What changed in reality? Name the changed behavior, system, command, dependency, or workflow.
   - **Record:** If project state changed, update the "Current Project State" section above. If documented facts changed, update the relevant `context/` file surgically.
   - **Orient:** If this task can recur and no pattern exists, create one in `patterns/` using `patterns/README.md`, then add it to `patterns/INDEX.md`. If a pattern exists but you learned a gotcha, update it.
   - **Write:** Bump `last_updated` in every scaffold file you changed. If the why matters, run `mex log --type decision "<what changed and why>"` or `mex log "<note>"`.
