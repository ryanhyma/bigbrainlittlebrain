---
name: architecture
description: How the major pieces of this project connect and flow. Load when working on system design, integrations, or understanding how components interact.
triggers:
  - "architecture"
  - "system design"
  - "how does X connect to Y"
  - "integration"
  - "flow"
edges:
  - target: context/stack.md
    condition: when specific technology details are needed
  - target: context/decisions.md
    condition: when understanding why the architecture is structured this way
  - target: context/conventions.md
    condition: when adding a new command, agent folder, or harness capability
  - target: context/setup.md
    condition: when the flow involves recovery, restart, or bootstrap steps
last_updated: 2026-07-16
---

# Architecture

## System Overview
This repository is the living workspace for one persistent agent.
Startup flow: read `AGENTS.md` -> read `.mex/ROUTER.md` -> read `HEARTBEAT.md` -> load the needed context/pattern files.
The Node/TypeScript bootstrap harness in `src/cli.ts` parses a task, calls an OpenAI-compatible `/v1/chat/completions` endpoint, loads bounded Mex/OpenSpec context, and lets the model use workspace-scoped file, command, and Git workflow tools.
The basic loop is: CLI task input -> chat completion request -> optional file tool call(s) -> final model response.
The CLI can also run in interactive loop mode, where it keeps asking for the next task and runs another agent pass until the session is closed.
`mex heartbeat` checks whether the current memory is still fresh.
`mex check` and `mex sync` are the drift-recovery path when context and reality diverge.
`mex log` records rationale, risks, and decisions that need to persist across sessions.
OpenSpec under `openspec/` records behavioral requirements and the lifecycle of behavioral changes; its configured context points back to this Mex layer.
Agent, tool, and skill definitions are written as markdown manifests in `agents/`, `tools/`, and `skills/`, while the executable TypeScript implementation stays under `src/`.
There are no real services, machines, containers, or schedules defined yet; those remain [TO BE DETERMINED].

## Key Components
- **Workspace memory scaffold** - `.mex/AGENTS.md`, `.mex/ROUTER.md`, `HEARTBEAT.md`, `context/`, and `patterns/` define the current operating contract.
- **Bootstrap CLI (`src/cli.ts`)** - minimal executable entrypoint for the workspace, parses CLI config and starts the agent loop.
- **Interactive loop mode** - keeps the CLI session open for multiple tasks in a row without changing the underlying one-pass agent run.
- **OpenAI-compatible chat client** - sends tasks to a llama.cpp-style endpoint and handles tool-calling responses.
- **Workspace file tool implementation** - `src/tools/file-tool.ts` provides the read/write helper constrained to the working folder so the agent can inspect and change local files safely.
- **Project context loader** - `src/context-loader.ts` loads `.mex/ROUTER.md`, `.mex/HEARTBEAT.md`, and active OpenSpec artifacts within size and workspace boundaries.
- **Controlled command runner** - `src/command-runner.ts` runs only allowlisted npm, Mex, OpenSpec, and Git inspection commands with timeouts and structured results.
- **Reviewable Git workflow** - `src/git-workflow.ts` provides status, diff, commit plans, and confirmation-gated commits.
- **Agent/tool/skill manifests** - `agents/`, `tools/`, and `skills/` hold human-readable package contracts and pointers back to the runtime code.
- **Heartbeat routine** - lightweight operational check that detects stale context and recovery needs.
- **Drift recovery loop** - `mex check` -> `mex sync --dry-run` -> `mex sync` when memory falls out of date.
- **Behavioral change workflow** - OpenSpec proposal/spec/design/tasks -> implementation -> OpenSpec validation/archive -> Mex GROW for operational memory.
- **Self-building workflow** - context load -> OpenSpec plan -> file edits -> tests/checks -> Git review -> explicit commit confirmation.
- **Future brains** - bigbrain and littlebrain are still [TO BE DETERMINED] models and routing rules.

## External Dependencies
The current loop expects a llama.cpp-style OpenAI-compatible endpoint and a local workspace filesystem, but neither is defined as a repo-tracked service or package. No other services, machines, containers, schedules, or model providers have been defined yet.

## What Does NOT Exist Here
- No cloud service inventory.
- No container or VM fleet.
- No scheduler, cron, or background worker.
- No database, queue, or vector store.
- No model provider choice yet.
- Agent/tool/skill manifests now document the runtime workflow, but there is still no general-purpose discovery registry beyond the implemented workflow tools.
