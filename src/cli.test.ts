import assert from "node:assert/strict";
import test from "node:test";
import { parseCliArgs } from "./cli.ts";

test("parseCliArgs reads the OpenAI-compatible base url, model, and task", () => {
  const config = parseCliArgs(["--base-url", "http://localhost:8080", "--model", "llama", "make", "a", "plan"], {
    OPENAI_BASE_URL: "http://ignored",
    OPENAI_MODEL: "ignored",
  });

  assert.equal(config.baseUrl, "http://localhost:8080");
  assert.equal(config.model, "llama");
  assert.equal(config.task, "make a plan");
});
