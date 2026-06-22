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

## Notes

- Keep TypeScript syntax erasable at runtime so Node can execute files without a build step.
- Update the relevant `.mex` files when the workspace changes in a meaningful way.
