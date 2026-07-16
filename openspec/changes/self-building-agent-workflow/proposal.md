## Why

The harness can currently read and write workspace files, but it cannot verify its work, inspect project memory as part of runtime behavior, or prepare reviewable Git changes. Adding a controlled self-building workflow now will let the agent interactively improve the repository while preserving user control over commands and commits.

## What Changes

- Add a project-context loader for `.mex` routing/memory and active OpenSpec change artifacts.
- Add a controlled command capability for tests, type checks, Mex checks, OpenSpec validation, and Git inspection.
- Add a reviewable persistence workflow that can prepare Git commits but requires explicit user approval before committing.
- Add tests for command authorization, context loading, failure reporting, and persistence boundaries.
- Document the spec-driven, test-required self-building workflow.

## Capabilities

### New Capabilities

- `project-context-loading`: Load the relevant `.mex` memory and active OpenSpec artifacts into an agent session.
- `workspace-command-execution`: Execute a restricted set of repository development and validation commands through an explicit tool.
- `reviewable-git-persistence`: Inspect changes and prepare durable Git history while requiring confirmation for commits.
- `self-building-workflow`: Coordinate interactive planning, implementation, testing, OpenSpec validation, Mex updates, and Git review.

### Modified Capabilities

- None. There are no existing canonical OpenSpec specs yet.

## Impact

- Affected runtime code: `src/agent.ts`, `src/cli.ts`, `src/types.ts`, and new workspace/context or command helpers under `src/`.
- Affected contracts: `agents/`, `skills/`, and `tools/` manifests.
- Affected documentation: `.mex/` context and runbooks, `README.md`, and project instructions.
- Dependencies: prefer Node.js built-ins and existing CLI tools; no OpenAI SDK or heavy orchestration framework is required.
- Security boundary: command execution and Git persistence must remain workspace-scoped, allowlisted, observable, and confirmation-gated.
