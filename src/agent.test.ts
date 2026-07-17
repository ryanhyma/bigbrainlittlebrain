import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runAgent, SYSTEM_PROMPT } from "./agent.ts";
import type { ChatCompletionResponse, FetchLike } from "./types.ts";

test("agent loop can use the workspace file tool and then return a final answer", async () => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bigbrainlittlebrain-"));
  const responses: ChatCompletionResponse[] = [
    {
      choices: [
        {
          message: {
            role: "assistant",
            content: null,
            tool_calls: [
              {
                id: "call_1",
                type: "function",
                function: {
                  name: "write_file",
                  arguments: JSON.stringify({
                    path: "workspace/result.txt",
                    contents: "hello from the agent",
                  }),
                },
              },
            ],
          },
        },
      ],
    },
    {
      choices: [
        {
          message: {
            role: "assistant",
            content: "done",
          },
        },
      ],
    },
  ];

  const fetchImpl: FetchLike = async () =>
    new Response(JSON.stringify(responses.shift()), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  const result = await runAgent("write a file", {
    baseUrl: "http://example.com/v1",
    model: "local-model",
    workspaceRoot,
    fetchImpl,
  });

  const written = await fs.readFile(path.join(workspaceRoot, "workspace/result.txt"), "utf8");

  assert.equal(result, "done");
  assert.equal(written, "hello from the agent");
});

test("agent starts with project context and exposes controlled workflow tools", async () => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bigbrainlittlebrain-context-"));
  await fs.mkdir(path.join(workspaceRoot, ".mex"), { recursive: true });
  await fs.writeFile(path.join(workspaceRoot, ".mex/ROUTER.md"), "router context", "utf8");
  await fs.writeFile(path.join(workspaceRoot, ".mex/HEARTBEAT.md"), "heartbeat context", "utf8");
  let requestBody: { tools?: Array<{ function?: { name?: string } }>; messages?: Array<{ content?: string | null }> } | undefined;
  const fetchImpl: FetchLike = async (_input, init) => {
    requestBody = JSON.parse(String(init?.body)) as typeof requestBody;
    return new Response(JSON.stringify({ choices: [{ message: { role: "assistant", content: "ready" } }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const result = await runAgent("inspect the project", {
    baseUrl: "http://example.com/v1",
    model: "local-model",
    workspaceRoot,
    fetchImpl,
  });

  const toolNames = requestBody?.tools?.map((tool) => tool.function?.name) ?? [];
  const messages = requestBody?.messages?.map((message) => message.content ?? "").join("\n") ?? "";
  assert.equal(result, "ready");
  assert.ok(toolNames.includes("load_project_context"));
  assert.ok(toolNames.includes("run_workspace_command"));
  assert.ok(toolNames.includes("git_commit"));
  assert.match(messages, /router context/);
  assert.match(messages, /heartbeat context/);
});

test("system policy requires tests for behavioral implementation", () => {
  assert.match(SYSTEM_PROMPT, /Every behavioral implementation must include focused tests/);
  assert.match(SYSTEM_PROMPT, /Never commit without explicit user confirmation/);
});
