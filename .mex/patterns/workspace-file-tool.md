---
name: workspace-file-tool
description: Use when building or changing the read/write file tool that is limited to the workspace root.
triggers:
  - "file tool"
  - "workspace root"
  - "read file"
  - "write file"
edges:
  - target: context/architecture.md
    condition: when the tool changes the agent flow or safety boundary
  - target: context/conventions.md
    condition: when changing file safety rules or tests
  - target: context/setup.md
    condition: when changing the CLI or environment needed to use the tool
last_updated: 2026-06-22
---

# Workspace File Tool

## Context
The file tool is the only basic side-effect surface in the current workspace loop. It must never escape the working folder.

## Steps
1. Resolve every requested path against the workspace root.
2. Reject absolute paths.
3. Reject `..` traversal outside the root.
4. Write tests for both allowed and blocked paths.
5. Keep the tool simple: read a UTF-8 file, write a UTF-8 file.

## Gotchas
- OS path separators can differ; use resolved paths, not string concatenation.
- Never rely on the model to police its own path arguments.

## Verify
- Reads and writes stay inside the workspace root.
- Path escapes are rejected.
- Nested directories are created when needed for writes.

## Debug
- If a path unexpectedly escapes, inspect the resolved root comparison.
- If a file write fails, check directory creation and UTF-8 encoding.
