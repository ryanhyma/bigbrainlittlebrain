import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadProjectContext } from "./context-loader.ts";

async function makeWorkspace(): Promise<string> {
  return fs.mkdtemp(path.join(os.tmpdir(), "bigbrain-context-"));
}

test("loads Mex context and active OpenSpec artifacts", async () => {
  const workspace = await makeWorkspace();
  await fs.mkdir(path.join(workspace, ".mex"), { recursive: true });
  await fs.mkdir(path.join(workspace, "openspec/changes/example/specs"), { recursive: true });
  await fs.writeFile(path.join(workspace, ".mex/ROUTER.md"), "router", "utf8");
  await fs.writeFile(path.join(workspace, ".mex/HEARTBEAT.md"), "heartbeat", "utf8");
  await fs.writeFile(path.join(workspace, "openspec/changes/example/proposal.md"), "proposal", "utf8");
  await fs.writeFile(path.join(workspace, "openspec/changes/example/specs/example.md"), "spec", "utf8");

  const context = await loadProjectContext(workspace);
  assert.deepEqual(context.files.map((file) => file.path), [".mex/ROUTER.md", ".mex/HEARTBEAT.md"]);
  assert.equal(context.activeChanges[0]?.name, "example");
  assert.deepEqual(context.activeChanges[0]?.files.map((file) => file.path), [
    "openspec/changes/example/proposal.md",
    "openspec/changes/example/specs/example.md",
  ]);
});

test("reports no active change when none exists", async () => {
  const workspace = await makeWorkspace();
  await fs.mkdir(path.join(workspace, "openspec/changes"), { recursive: true });
  const context = await loadProjectContext(workspace);
  assert.deepEqual(context.activeChanges, []);
});

test("ignores the OpenSpec archive directory", async () => {
  const workspace = await makeWorkspace();
  await fs.mkdir(path.join(workspace, "openspec/changes/archive/old"), { recursive: true });
  const context = await loadProjectContext(workspace);
  assert.deepEqual(context.activeChanges, []);
});

test("truncates oversized context files", async () => {
  const workspace = await makeWorkspace();
  await fs.mkdir(path.join(workspace, ".mex"), { recursive: true });
  await fs.writeFile(path.join(workspace, ".mex/ROUTER.md"), "1234567890", "utf8");
  const context = await loadProjectContext(workspace, { maxBytes: 4 });
  assert.equal(context.files[0]?.contents, "1234");
  assert.equal(context.files[0]?.truncated, true);
});

test("rejects invalid context size", async () => {
  await assert.rejects(() => loadProjectContext(process.cwd(), { maxBytes: 0 }), /positive integer/);
});
