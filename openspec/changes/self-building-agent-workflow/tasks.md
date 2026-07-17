## 1. Context Loading

- [x] 1.1 Add a workspace-scoped context loader that reads `.mex/ROUTER.md` and `.mex/HEARTBEAT.md` with size limits.
- [x] 1.2 Add active OpenSpec change discovery and artifact loading for proposal, specs, design, and tasks.
- [x] 1.3 Add context-loader tests for normal files, no active change, path escapes, and size limits.
- [x] 1.4 Add an explicit context tool definition and include loaded context in the agent session workflow.

## 2. Controlled Commands

- [x] 2.1 Add a command runner using Node.js process APIs with workspace cwd, timeout, and structured results.
- [x] 2.2 Implement an allowlist for `npm test`, `npm run check`, `mex`, `openspec`, and safe Git inspection commands.
- [x] 2.3 Reject unapproved executables, shell operators, unsafe arguments, and directories outside the workspace.
- [x] 2.4 Add command-runner tests covering success, nonzero exit, timeout, rejection, and workspace boundaries.
- [x] 2.5 Add the command tool to the agent loop and document its safety boundary in the tool manifest.

## 3. Reviewable Git Persistence

- [x] 3.1 Add workspace-scoped Git status and diff operations with structured output.
- [x] 3.2 Add commit-plan generation that includes changed paths and required check results.
- [x] 3.3 Add explicit user confirmation handling before any `git commit` operation.
- [x] 3.4 Add Git persistence tests proving inspection is read-only and unconfirmed commits do not run.

## 4. Self-Building Workflow

- [x] 4.1 Update the system prompt and interactive loop to guide context -> OpenSpec -> implementation -> tests -> validation -> review.
- [x] 4.2 Add or update agent, tool, and skill manifests for context loading, command execution, and Git review.
- [x] 4.3 Add focused tests requiring implementation tasks that change behavior to include passing tests and type checks.
- [x] 4.4 Update README and `.mex` context/runbooks with the implemented self-building workflow and command boundaries.
- [x] 4.5 Run `npm test`, `npm run check`, `mex check`, `openspec doctor`, and `openspec validate --all`.
