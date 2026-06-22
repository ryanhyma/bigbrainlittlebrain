import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runAgent } from "./agent.ts";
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
