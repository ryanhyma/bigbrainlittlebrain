# bigbrainlittlebrain

Minimal agent harness for experimenting with a two-brain setup:

- `bigbrain` for higher-reasoning or ambiguous work
- `littlebrain` for cheaper, smaller, repeatable tasks

The project is intentionally lean. Runtime code lives in `src/`, while agent/tool/skill contracts live as human-readable markdown manifests in `agents/`, `tools/`, and `skills/`. The `.mex/` scaffold is the project memory layer and should be kept in sync with the real state of the workspace.

## Getting Started

```powershell
npm install
npm run dev
npm run dev -- --model <model> --base-url <http://host:port/v1> "task"
npm run dev -- --loop --model <model> --base-url <http://host:port/v1>
```

Copy [`.env.example`](./.env.example) to `.env` and fill in your local endpoint details if you want the CLI to pick them up automatically.

## Common Commands

```powershell
npm run dev
npm test
npm run check
mex heartbeat
mex check
```

## Current Approach

- Node.js 22.18+ with native TypeScript execution
- OpenAI-compatible `/v1/chat/completions` endpoint for the first agent loop
- Optional interactive `--loop` mode for repeated tasks in one session
- `.env` support for local endpoint configuration
- Workspace-scoped file read/write tool only
- Tests first, then implementation
- `.mex` for memory, routing, and recurring runbooks
- OpenSpec for behavioral requirements, acceptance scenarios, change plans, tasks, and completed change history

The harness can now load `.mex` and active OpenSpec context, run a restricted set of
workspace checks, inspect Git changes, and prepare a commit plan. Commits require
explicit user confirmation. Every behavioral implementation requires focused tests
and a passing type check.

## Mex + OpenSpec Workflow

Use `.mex` to understand and maintain the workspace. Use OpenSpec when a change affects
observable behavior:

1. Read `.mex/ROUTER.md`, the relevant context, and the pattern index.
2. Create or continue an OpenSpec change for the behavioral contract and implementation plan.
3. Implement and validate the change, then archive it when complete.
4. Run the Mex GROW loop to update operational memory, runbooks, and rationale.

During an interactive session, the harness follows this sequence automatically:

```text
load Mex/OpenSpec context -> plan -> edit files -> run checks -> review Git diff -> request commit confirmation
```

Useful checks:

```powershell
mex heartbeat
mex check
openspec doctor
openspec validate --all
```

## Notes

- Keep TypeScript syntax erasable at runtime so Node can execute files without a build step.
- Update the relevant `.mex` files when the workspace changes in a meaningful way.
