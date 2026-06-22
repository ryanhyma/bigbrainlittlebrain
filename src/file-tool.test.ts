import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createWorkspaceFileTool, getWorkspacePathForTest, WorkspacePathError } from "./tools/file-tool.ts";

test("workspace file tool reads and writes inside the root", async () => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bigbrainlittlebrain-"));
  const tool = createWorkspaceFileTool(workspaceRoot);

  await tool.writeFile("notes/todo.txt", "hello workspace");
  const contents = await tool.readFile("notes/todo.txt");

  assert.equal(contents, "hello workspace");
});

test("workspace file tool rejects path escapes", async () => {
  const workspaceRoot = await fs.mkdtemp(path.join(os.tmpdir(), "bigbrainlittlebrain-"));
  const tool = createWorkspaceFileTool(workspaceRoot);

  await assert.rejects(() => tool.readFile("../outside.txt"), WorkspacePathError);
  assert.throws(() => getWorkspacePathForTest(workspaceRoot, "../../escape.txt"), WorkspacePathError);
});
