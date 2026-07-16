## Context

The current runtime is an interactive Node.js/TypeScript loop with a workspace-scoped read/write file tool. It does not load project guidance automatically, execute validation commands, or provide a controlled path from edits to durable Git history. The design must remain small, local, and safe for a pre-production harness.

## Goals / Non-Goals

**Goals:**

- Give each run a compact, deterministic project context assembled from `.mex` and any active OpenSpec change.
- Allow the model to run only approved workspace development and documentation commands.
- Let the model inspect diffs and request a commit without silently committing.
- Keep all new behavior testable with Node's built-in test runner and type checking.

**Non-Goals:**

- Automatic model routing between BigBrain and LittleBrain.
- Arbitrary shell access, network administration, deployment, or background daemons.
- Automatic commits, pushes, pull requests, or external coordination.
- A database/vector store for runtime memory.

## Decisions

- **Use explicit tools in `src/agent.ts`:** Add context, command, and Git tool definitions to the existing tool loop so the model has observable, bounded capabilities.
- **Use an allowlist of commands:** Permit only repository-local checks and OpenSpec/Mex workflows, with argument validation and a timeout. Reject shell metacharacters and commands outside the workspace.
- **Keep Git commit confirmation outside the model:** Provide status/diff and a commit-plan operation; require the interactive user to confirm before executing `git commit`.
- **Load context from files, not hidden memory:** Read `.mex/ROUTER.md`, `.mex/HEARTBEAT.md`, selected context/pattern files, and active OpenSpec artifacts. Truncate or cap loaded content to protect the prompt budget.
- **Keep OpenSpec and Mex separate:** OpenSpec remains the behavioral source of truth; `.mex` remains operational memory. The runtime can read both but must not merge their ownership.

## Risks / Trade-offs

- [Command escape or destructive arguments] → Use an explicit command/argument allowlist, workspace cwd, timeout, and tests for rejection.
- [Prompt growth from context loading] → Load the router first and only relevant files or active change artifacts, with size limits.
- [Model commits unwanted changes] → Do not expose unrestricted commit; require a user confirmation step and show the proposed scope.
- [Local CLI differences] → Treat `npm`, `mex`, `openspec`, and `git` as configurable executable names where needed, and report unavailable commands clearly.
- [Self-modification breaks the harness] → Require tests and type checks before a commit plan is considered ready.
