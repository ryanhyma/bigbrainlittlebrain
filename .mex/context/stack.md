---
name: stack
description: Technology stack, library choices, and the reasoning behind them. Load when working with specific technologies or making decisions about libraries and tools.
triggers:
  - "library"
  - "package"
  - "dependency"
  - "which tool"
  - "technology"
edges:
  - target: context/decisions.md
    condition: when the reasoning behind a tech choice is needed
  - target: context/conventions.md
    condition: when understanding how to use a technology in this codebase
  - target: context/setup.md
    condition: when installing or running the stack locally
  - target: context/architecture.md
    condition: when mapping stack pieces to runtime flow
  - target: HEARTBEAT.md
    condition: when stack details affect heartbeat or recovery behavior
last_updated: 2026-06-22
---

# Stack

## Core Technologies
- **Node.js 22.18+** - runtime for the harness and native TypeScript execution.
- **TypeScript** - primary language for source files, using erasable syntax so Node can run them directly.
- **GitHub** - durable project persistence and versioned history for memory and scaffold changes.
- **Git** - local persistence and diffable state for the workspace.

## Key Libraries
- **typescript** - the only declared package dependency in this repo right now.

## Model Slots
- **BigBrain** - [TO BE DETERMINED] model/provider/version not chosen yet; likely reserved for higher-risk or ambiguous work.
- **LittleBrain** - [TO BE DETERMINED] model/provider/version not chosen yet; likely reserved for cheap, narrow, repeatable work.

## Storage
- Markdown frontmatter files in `.mex/` store the workspace memory.
- Markdown frontmatter also powers the agent, tool, and skill manifests in `agents/`, `tools/`, and `skills/`.
- `HEARTBEAT.md` stores the current health checklist.
- `.env` files store local runtime configuration for model endpoints and workspace settings.
- Git history stores durable change history.
- `agents/`, `tools/`, and `skills/` store manifest-style markdown contracts for reusable agent pieces.
- [TO BE DETERMINED] any future event or memory cleanup store.

## What We Deliberately Do NOT Use
- No heavyweight agent orchestration framework.
- No database or vector store by default.
- No transpile/build pipeline unless it becomes necessary.
- No monolithic "everything agent" design.
- No runtime package loader for manifests yet.
- No cross-env dependency yet.

## Version Constraints
Node must be recent enough to run TypeScript natively; keep syntax compatible with runtime type stripping.
