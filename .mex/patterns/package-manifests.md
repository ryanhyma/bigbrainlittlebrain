---
name: package-manifests
description: Use when adding or changing an agent, tool, or skill package stored as a markdown manifest directory.
triggers:
  - "agent package"
  - "tool package"
  - "skill package"
  - "manifest"
  - "directory contract"
edges:
  - target: context/architecture.md
    condition: when deciding how the new package connects to runtime code
  - target: context/conventions.md
    condition: when naming the manifest, choosing folder layout, or linking to implementation
  - target: context/setup.md
    condition: when wiring the package into the first-time setup or command flow
last_updated: 2026-06-22
---

# Package Manifests

## Context
Agent, tool, and skill packages live in their own directories and are described by markdown manifests. The manifest is the human-readable contract; `src/` holds the executable TypeScript that implements it.

## Steps
1. Create the package directory with a single markdown manifest as the entrypoint.
2. Keep the manifest frontmatter small and explicit: name, description, and links to related packages or implementation.
3. Add any supporting files only if the package actually needs them.
4. If runtime code is required, place it in `src/` and link it from the manifest.
5. Update `.mex/ROUTER.md` and the relevant context file if the package changes project behavior.

## Gotchas
- Do not put executable TypeScript in the manifest directory just because the package is conceptually separate.
- Do not invent runtime wiring that does not exist yet.
- Keep the folder focused on one agent, one tool, or one skill.

## Verify
- The package is easy to locate from the repo root.
- The manifest points at the real implementation or related packages.
- The runtime code still lives in `src/`.

## Debug
- If the package feels ambiguous, split it into separate agent/tool/skill folders.
- If the manifest and code disagree, update the manifest first and then adjust the runtime code.
