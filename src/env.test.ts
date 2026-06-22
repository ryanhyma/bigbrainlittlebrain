import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadEnvFile, parseEnvFile } from "./env.ts";

test("parseEnvFile reads basic key value pairs", () => {
  const env = parseEnvFile([
    "# comment",
    "OPENAI_BASE_URL=http://127.0.0.1:8080/v1",
    "OPENAI_MODEL=\"llama\"",
    "export BIGBRAIN_MAX_STEPS=6",
  ].join("\n"));

  assert.equal(env.OPENAI_BASE_URL, "http://127.0.0.1:8080/v1");
  assert.equal(env.OPENAI_MODEL, "llama");
  assert.equal(env.BIGBRAIN_MAX_STEPS, "6");
});

test("loadEnvFile loads .env values without overriding existing process env", async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "bigbrainlittlebrain-env-"));
  const envPath = path.join(tempDir, ".env");
  const previousBaseUrl = process.env.OPENAI_BASE_URL;
  const previousModel = process.env.OPENAI_MODEL;

  try {
    await fs.writeFile(envPath, "OPENAI_BASE_URL=http://127.0.0.1:9999/v1\nOPENAI_MODEL=from-file\n", "utf8");
    process.env.OPENAI_BASE_URL = "http://already-set/v1";
    delete process.env.OPENAI_MODEL;

    const loaded = await loadEnvFile(envPath);

    assert.equal(loaded, true);
    assert.equal(process.env.OPENAI_BASE_URL, "http://already-set/v1");
    assert.equal(process.env.OPENAI_MODEL, "from-file");
  } finally {
    if (previousBaseUrl === undefined) {
      delete process.env.OPENAI_BASE_URL;
    } else {
      process.env.OPENAI_BASE_URL = previousBaseUrl;
    }

    if (previousModel === undefined) {
      delete process.env.OPENAI_MODEL;
    } else {
      process.env.OPENAI_MODEL = previousModel;
    }

    await fs.rm(tempDir, { recursive: true, force: true });
  }
});
