---
name: basic-agent-loop
description: Use when building or changing the CLI agent loop that talks to an OpenAI-compatible endpoint and can call tools.
triggers:
  - "agent loop"
  - "OpenAI-compatible"
  - "chat completions"
  - "tool calling"
edges:
  - target: context/architecture.md
    condition: when changing how CLI input reaches the model and tool loop
  - target: context/setup.md
    condition: when changing CLI usage, model flags, or environment variables
  - target: context/conventions.md
    condition: when changing how the loop should be implemented or verified
last_updated: 2026-06-22
---

# Basic Agent Loop

## Context
Load `architecture.md`, `stack.md`, and `setup.md` before changing the loop. The current design is task-in, chat completion out, with tool calls in the middle. The CLI can run once per task or keep prompting in `--loop` mode.

## Steps
1. Write or update a test for the loop behavior before changing code.
2. Keep the CLI config small: model, base URL, workspace root, task, step limit, and interactive flag.
3. In single-pass mode, send the task to an OpenAI-compatible `/v1/chat/completions` endpoint.
4. Execute any tool calls from the assistant, then feed the results back into the conversation.
5. In loop mode, reuse the same agent runner for each prompted task and stop on blank input or exit.

## Gotchas
- Keep imports type-only where they are only used for types.
- Preserve compatibility with llama.cpp-style responses.
- Do not let the loop call tools outside the workspace root.
- Close the interactive prompt cleanly even when a task fails.

## Verify
- A task can reach the model.
- Tool calls execute and round-trip back into the model.
- The loop returns a final answer instead of hanging.
- Interactive loop mode accepts multiple tasks and stops on empty input.

## Debug
- If the model import path breaks, check native TypeScript module resolution.
- If tool calls fail, inspect the workspace root checks first.
