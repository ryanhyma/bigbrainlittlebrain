---
name: conventions
description: How code is written in this project - naming, structure, patterns, and style. Load when writing new code or reviewing existing code.
triggers:
  - "convention"
  - "pattern"
  - "naming"
  - "style"
  - "how should I"
  - "what's the right way"
edges:
  - target: context/architecture.md
    condition: when a convention depends on understanding the system structure
  - target: context/setup.md
    condition: when a convention affects commands, local setup, or verification
  - target: context/decisions.md
    condition: when a convention reflects a deliberate project choice
  - target: HEARTBEAT.md
    condition: when a convention affects health checks or operational recovery
last_updated: 2026-07-16
---

# Conventions

## Naming
- Root anchors use uppercase conventional names: `AGENTS.md`, `ROUTER.md`, `HEARTBEAT.md`.
- Context and pattern files use lowercase, kebab-case when there is more than one word.
- Markdown frontmatter keys stay lowercase and predictable.
- TypeScript functions and variables use `camelCase`; types use `PascalCase`.

## Structure
- `.mex/` is the source of truth for operational memory, routing, and runbooks.
- `HEARTBEAT.md` is the first place to check for workspace health.
- `context/` stores durable current truth; `patterns/` stores reusable runbooks.
- `src/` is for executable TypeScript.
- `agents/`, `tools/`, and `skills/` are for markdown manifests and prompt contracts, not npm package code.
- Tests, if added, stay small and sit close to the behavior they validate.
- New operational behaviors are added as files or tiny modules, not giant frameworks.
- Every behavior change starts with a test whenever it is practical to do so.

## Patterns
Always update the memory scaffold when reality changes.
```md
// Correct
- update ROUTER.md when a new workflow exists
- update HEARTBEAT.md when health checks change

// Wrong
// leave stale state in the scaffold
```

Write the smallest test or check first before changing behavior.
```ts
// Correct
test("prints ready", () => {
  expect(runCli()).toBe("bigbrainlittlebrain is ready.")
})

// Wrong
runCli()
// then add the test later
```

Keep unknowns explicit and say what needs inspection.
```md
// Correct
[TO BE DETERMINED] - inspect the current runtime before filling this slot.

// Wrong
// silently guessing at services, schedules, or models
```

Keep any future bigbrain/littlebrain responsibilities explicit.
```ts
// Correct
const model = isAmbiguous(task) ? bigBrain : littleBrain

// Wrong
const model = chooseWhatever()
```

Keep package manifests human-readable and linked to implementation.
```md
<!-- Correct -->
agents/bigbrain/agent.md -> src/agent.ts
tools/file/tool.md -> src/tools/file-tool.ts

<!-- Wrong -->
agents/bigbrain/agent.ts
tools/file/tool.ts
```

## Verify Checklist
- [ ] `AGENTS.md`, `ROUTER.md`, and `HEARTBEAT.md` were read before making changes.
- [ ] Unknowns are marked `[TO BE DETERMINED]` instead of being invented.
- [ ] `.mex` context and pattern files match current operational truth.
- [ ] `mex heartbeat` or `mex check` was used when state could drift.
- [ ] No new service, model, or schedule was assumed without evidence.
- [ ] Executable code stayed in `src/` and manifests stayed in `agents/`, `tools/`, or `skills/`.
- [ ] Behavioral requirements and acceptance scenarios live in OpenSpec, not duplicated in `.mex`.
- [ ] `openspec doctor` and `openspec validate --all` pass when OpenSpec artifacts are involved.
- [ ] Every behavioral implementation adds or updates focused tests.
- [ ] `npm run check` passes before a task is marked complete.
- [ ] Git commits are confirmation-gated and preceded by a status/diff review.
