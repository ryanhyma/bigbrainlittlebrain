import assert from "node:assert/strict";
import test from "node:test";
import { assertAllowedCommand, runWorkspaceCommand } from "./command-runner.ts";

test("runs an allowlisted Git inspection command", async () => {
  const result = await runWorkspaceCommand(process.cwd(), "git", ["status", "--short"]);
  assert.equal(result.exitCode, 0);
  assert.equal(result.timedOut, false);
  assert.equal(result.cwd, process.cwd());
});

test("returns nonzero command results without throwing", async () => {
  const result = await runWorkspaceCommand(process.cwd(), "git", ["diff", "--definitely-invalid"]);
  assert.notEqual(result.exitCode, 0);
  assert.ok(result.stderr.length > 0);
});

test("times out a long-running allowlisted command", async () => {
  const result = await runWorkspaceCommand(process.cwd(), "npm", ["test"], { timeoutMs: 1 });
  assert.equal(result.timedOut, true);
});

test("rejects unauthorized commands and shell syntax", () => {
  assert.throws(() => assertAllowedCommand("powershell", ["-Command", "Write-Host"]), /not allowlisted/);
  assert.throws(() => assertAllowedCommand("git", ["status", "&&", "whoami"]), /unsafe shell syntax/);
  assert.doesNotThrow(() => assertAllowedCommand("git", ["commit", "-m", "message with spaces"], true));
});

test("rejects invalid timeout values", async () => {
  await assert.rejects(() => runWorkspaceCommand(process.cwd(), "git", ["status"], { timeoutMs: 0 }), /positive integer/);
});
