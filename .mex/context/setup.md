---
name: setup
description: Dev environment setup and commands. Load when setting up the project for the first time or when environment issues arise.
triggers:
  - "setup"
  - "install"
  - "environment"
  - "getting started"
  - "how do I run"
  - "local development"
edges:
  - target: context/stack.md
    condition: when specific technology versions or library details are needed
  - target: context/architecture.md
    condition: when understanding how components connect during setup
  - target: context/conventions.md
    condition: when setup affects testing or file layout conventions
  - target: HEARTBEAT.md
    condition: when setup questions are really about health checks or recovery
last_updated: 2026-07-16
---

# Setup

## Prerequisites
- Node.js 22.18+ or newer
- npm
- The `mex` CLI installed in this workspace
- Git / GitHub remote access for durable history
- [TO BE DETERMINED] any future model provider credentials

## Inspect
1. Read `AGENTS.md`.
2. Read `.mex/ROUTER.md`.
3. Read `.mex/HEARTBEAT.md`.
4. Run `mex heartbeat` to see whether the scaffold is fresh.
5. Inspect the manifest folders if you are changing agent, tool, or skill behavior: `agents/`, `tools/`, and `skills/`.

## First-time Setup
1. `npm install`
2. `mex heartbeat`
3. `mex check`
4. `openspec doctor`
5. `openspec validate --all`
6. `npm run dev`
7. `npm run dev -- --model <model> --base-url <http://host:port/v1> "task"`
8. `npm run dev -- --loop --model <model> --base-url <http://host:port/v1>` to keep the CLI open for multiple turns.
9. If you add a new agent/tool/skill package, create the markdown manifest first, then wire the implementation in `src/`.

## Restart
1. Re-read `AGENTS.md`, `.mex/ROUTER.md`, and `.mex/HEARTBEAT.md`.
2. Run `mex heartbeat`.
3. If the scaffold is stale, run `mex sync --dry-run` first.
4. Apply the smallest sync needed, then re-run `mex check`.

## Recover
1. Determine whether the issue is stale memory, missing state, or a stopped harness.
2. If memory drift is the issue, run `mex sync`.
3. If the harness stopped, restart it with `npm run dev`.
4. If the workspace needs a fresh task, return to `HEARTBEAT.md` and pick the smallest next step.

## Environment Variables
- `.env` is loaded automatically from the workspace root if present.
- `OPENAI_BASE_URL` - OpenAI-compatible endpoint root, usually something like `http://127.0.0.1:8080/v1`
- `OPENAI_MODEL` or `MODEL` - model name to send to the endpoint
- `OPENAI_API_KEY` - optional key if the endpoint requires one
- `BIGBRAIN_WORKSPACE` - optional workspace override for the file tool root
- `BIGBRAIN_MAX_STEPS` - optional step limit for the model/tool loop
- `BIGBRAIN_INTERACTIVE` - set to `1` to start in loop mode by default

## Common Commands
- `npm run dev` - runs the CLI entrypoint directly from TypeScript
- `npm start` - same runtime path as `dev`
- `npm test` - runs the Node test runner
- `npm run check` - runs the TypeScript type check with no emit
- `npm run dev -- --model <model> --base-url <url> "<task>"` - runs one agent pass against an OpenAI-compatible endpoint
- `npm run dev -- --loop --model <model> --base-url <url>` - keeps the CLI session open for repeated tasks
- `npm run dev -- --workspace <path>` - runs the loop against a specific workspace root
- `npm run dev` after creating `.env` - uses the endpoint and model from local configuration
- `mex heartbeat` - lightweight health check
- `mex check` - full drift report
- `mex sync --dry-run` - preview the smallest resync
- `mex sync` - realign the scaffold to current truth
- `mex log "<note>"` - record rationale, risks, or decisions
- `openspec list` - list active behavioral changes
- `openspec doctor` - check OpenSpec relationships and configuration
- `openspec validate --all` - validate all OpenSpec specs and changes
- `openspec archive <change-name>` - archive a completed behavioral change

## Common Issues
- `mex heartbeat` reports stale files - inspect the file list, then resync or update the relevant context/pattern.
- `mex` is not found - confirm the Node/npm install path and the local package install for the mex CLI.
- The CLI will refuse to run without a `--model` value or `OPENAI_MODEL`.
- The CLI will refuse to run without a task unless `--loop` or `--interactive` is set.
- Node versions older than 22.18 do not meet the native TypeScript requirement for this workspace.
- Agent/tool/skill folders remain documentation-first for general discovery, while the core workflow tools are now wired into the runtime.
- The runtime now loads core Mex/OpenSpec context and exposes controlled command and Git workflow tools; general manifest discovery remains [TO BE DETERMINED].
- [TO BE DETERMINED] first recovery issue after a real runtime service or model provider is added.
