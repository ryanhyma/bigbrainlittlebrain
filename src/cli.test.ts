import assert from "node:assert/strict";
import test from "node:test";
import { parseCliArgs, runInteractiveLoop } from "./cli.ts";

test("parseCliArgs reads the OpenAI-compatible base url, model, and task", () => {
  const config = parseCliArgs(["--base-url", "http://localhost:8080", "--model", "llama", "make", "a", "plan"], {
    OPENAI_BASE_URL: "http://ignored",
    OPENAI_MODEL: "ignored",
    BIGBRAIN_INTERACTIVE: "0",
  });

  assert.equal(config.baseUrl, "http://localhost:8080");
  assert.equal(config.model, "llama");
  assert.equal(config.task, "make a plan");
  assert.equal(config.interactive, false);
});

test("parseCliArgs enables interactive mode without requiring a task", () => {
  const config = parseCliArgs(["--loop", "--model", "llama"], {
    OPENAI_MODEL: "ignored",
  });

  assert.equal(config.model, "llama");
  assert.equal(config.interactive, true);
  assert.equal(config.task, "");
});

test("runInteractiveLoop runs the initial task and then keeps prompting until blank input", async () => {
  const prompts = ["next task", ""];
  const seenTasks: string[] = [];
  const lines: string[] = [];
  const session = {
    async question() {
      return prompts.shift() ?? "";
    },
    close() {
      lines.push("closed");
    },
  };
  const config = {
    baseUrl: "http://localhost:8080/v1",
    model: "llama",
    workspaceRoot: ".",
    maxSteps: 4,
    interactive: true,
    task: "first task",
  };

  await runInteractiveLoop(
    config,
    session,
    async (task) => {
      seenTasks.push(task);
      return `result:${task}`;
    },
    (line) => {
      lines.push(line);
    }
  );

  assert.deepEqual(seenTasks, ["first task", "next task"]);
  assert.deepEqual(lines, ["result:first task", "result:next task", "closed"]);
});
