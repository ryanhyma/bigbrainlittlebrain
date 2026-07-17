---
name: decisions
description: Key architectural and technical decisions with reasoning. Load when making design choices or understanding why something is built a certain way.
triggers:
  - "why do we"
  - "why is it"
  - "decision"
  - "alternative"
  - "we chose"
edges:
  - target: context/architecture.md
    condition: when a decision relates to system structure
  - target: context/stack.md
    condition: when a decision relates to technology choice
  - target: context/conventions.md
    condition: when a decision changes how code or memory should be written
  - target: context/setup.md
    condition: when a decision changes setup or commands
  - target: HEARTBEAT.md
    condition: when a decision changes the heartbeat or recovery model
last_updated: 2026-07-16
---

# Decisions

## Decision Log

### Separate behavioral documentation from operational memory
**Date:** 2026-07-16
**Status:** Active
**Decision:** Use OpenSpec for behavioral contracts and change history, and `.mex` for operational memory and durable project context.
**Reasoning:** The two systems solve different documentation problems; explicit ownership prevents conflicting copies while allowing each workflow to remain focused.
**Alternatives considered:** Store everything in `.mex` (rejected because behavioral change artifacts need OpenSpec's lifecycle), store everything in OpenSpec (rejected because setup, recovery, architecture, and runbooks are operational memory).
**Consequences:** Behavioral work must be validated with OpenSpec and operational consequences must be recorded through Mex GROW.

### Use agent-memory mode for this workspace
**Date:** 2026-06-22
**Status:** Active
**Decision:** Treat this repository as a living agent workspace and keep `.mex` as the operational memory layer.
**Reasoning:** The repo is meant to update, recover, and grow over time, so the scaffold must reflect runtime operations instead of just code organization.
**Alternatives considered:** Standard code-repo scaffold (rejected because it underplays heartbeat, recovery, and memory drift).
**Consequences:** Heartbeat, sync, and memory cleanup become first-class workflows.

### Use an OpenAI-compatible chat endpoint for the basic loop
**Date:** 2026-06-22
**Status:** Active
**Decision:** The first agent loop talks to an OpenAI-compatible `/v1/chat/completions` endpoint rather than a bespoke provider API.
**Reasoning:** It keeps the model layer flexible and makes llama.cpp-style endpoints usable immediately.
**Alternatives considered:** Provider-specific adapters first (rejected because they would narrow the initial loop), custom protocol (rejected because it adds unnecessary complexity).
**Consequences:** Model requests and tool-calling should stay compatible with OpenAI-style chat payloads.

### Constrain file tools to the workspace root
**Date:** 2026-06-22
**Status:** Active
**Decision:** The basic file tool can only read and write inside the current working folder.
**Reasoning:** The agent should be useful without being able to wander outside its own workspace.
**Alternatives considered:** Global filesystem access (rejected as unsafe), no file tool at all (rejected because the agent needs a basic action surface).
**Consequences:** Path resolution must reject escapes and absolute paths.

### Keep the bootstrap harness minimal
**Date:** 2026-06-22
**Status:** Active
**Decision:** Keep the executable code in `src/` tiny and focused on bootstrapping the workspace.
**Reasoning:** A lean harness keeps prompt size down and avoids building a heavy platform before the workspace proves it needs one.
**Alternatives considered:** Full orchestration framework (rejected as too much too soon).
**Consequences:** New capabilities should land as small files, helpers, or runbooks.

### Use heartbeat and drift checks as the source of truth
**Date:** 2026-06-22
**Status:** Active
**Decision:** Use `mex heartbeat` and `mex check` to decide whether the scaffold is fresh enough to trust.
**Reasoning:** The workspace must detect staleness cheaply and consistently.
**Alternatives considered:** Manual inspection only (rejected because it is easy to miss drift).
**Consequences:** Changes that affect health or state must update the scaffold immediately.

### Keep durable rationale in git and mex logs
**Date:** 2026-06-22
**Status:** Active
**Decision:** Record lasting rationale in markdown/frontmatter and `mex log`, with git history as the permanent record.
**Reasoning:** That keeps memory reviewable, lightweight, and easy to diff.
**Alternatives considered:** Database-backed memory (rejected as too heavy for the current workspace).
**Consequences:** No hidden memory store; important why should be recoverable from files and logs.

### Use native TypeScript in Node
**Date:** 2026-06-22
**Status:** Active
**Decision:** Write the harness in Node using native TypeScript execution instead of introducing a build/transpile pipeline now.
**Reasoning:** The project is deliberately lean and Node can execute the CLI directly while keeping the stack small.
**Alternatives considered:** Python (rejected for this project because mex alignment matters more than the Python ecosystem), transpiled TypeScript (rejected for now because it adds a build step too early).
**Consequences:** TypeScript syntax must stay erasable and the project should avoid non-essential language features that require compilation.

### Keep runtime code in `src/` and package manifests in top-level folders
**Date:** 2026-06-22
**Status:** Active
**Decision:** Store executable TypeScript in `src/`, while agent, tool, and skill definitions live in markdown manifests under `agents/`, `tools/`, and `skills/`.
**Reasoning:** The runtime stays easy to execute and test, while the human-readable package contracts stay easy to inspect and grow.
**Alternatives considered:** Putting all source in `src/` only (rejected because it hides the agent/tool/skill contract), moving runtime code beside manifests (rejected because it blurs implementation and documentation).
**Consequences:** New capabilities should add or update a manifest folder and link it to the corresponding TypeScript implementation.

### Prefer tests first for behavior changes
**Date:** 2026-06-22
**Status:** Active
**Decision:** Add or update tests before changing behavior whenever the change is observable.
**Reasoning:** The harness is meant to stay lean and reliable, and tests make drift visible quickly.
**Alternatives considered:** Ad hoc manual validation first (rejected because it is easy to miss regressions).
**Consequences:** New loop behavior, tool behavior, and CLI changes should ship with focused tests.

### Keep the CLI loop opt-in
**Date:** 2026-06-22
**Status:** Active
**Decision:** Support a one-shot task mode by default and use `--loop` or `--interactive` for repeated tasks in the same session.
**Reasoning:** The harness stays simple for automation while still supporting a running session when a human wants one.
**Alternatives considered:** Always-interactive CLI (rejected because it is awkward for scripts), background daemon first (rejected because it adds unnecessary operational weight).
**Consequences:** CLI parsing must allow interactive mode without a task, and the session loop must close cleanly on blank input or exit.

### Load local `.env` files instead of using `cross-env`
**Date:** 2026-06-22
**Status:** Active
**Decision:** Load a local `.env` file automatically at runtime and keep shell-specific env helpers out of the initial setup.
**Reasoning:** It keeps the setup portable, avoids another dependency, and makes local endpoint configuration a file-based workflow.
**Alternatives considered:** `cross-env` scripts (rejected because they only help with shell syntax, not config files), manual shell exports only (rejected because they are easy to forget and awkward on Windows).
**Consequences:** The CLI must read `.env` before parsing defaults, and documentation should point people to `.env.example`.

### Use `.mex` as the project memory system
**Date:** 2026-06-22
**Status:** Active
**Decision:** Keep agent memory, routing, and drift checks in `.mex` markdown/frontmatter files.
**Reasoning:** It stays human-readable, token-light, and designed for catching project drift without a heavy prompt footprint.
**Alternatives considered:** Plain README docs (too shallow), a database-backed memory store (too heavy for this project).
**Consequences:** Changes that affect behavior or workflow must update the scaffold files, not just source code.

### Keep the harness lean and two-brain oriented
**Date:** 2026-06-22
**Status:** Active
**Decision:** Build around a minimal bigbrain/littlebrain split instead of a heavyweight all-in-one agent platform.
**Reasoning:** The project is an experiment in small prompt size, low overhead, and multi-agent coordination.
**Alternatives considered:** Full orchestration framework (rejected as too heavy), single-agent design (rejected because the whole point is the two-brain split).
**Consequences:** New features should be added as small tools, skills, or commands rather than as a large framework layer.

### Use GitHub for durable project persistence
**Date:** 2026-06-22
**Status:** Active
**Decision:** Treat GitHub as the durable home for project history and memory snapshots.
**Reasoning:** It fits the repo-centric workflow and avoids adding another persistence system too early.
**Alternatives considered:** Local-only files (too fragile), a database (too much operational weight).
**Consequences:** Memory and scaffold changes should stay reviewable in git, and future sync logic should assume GitHub is the source of truth.
