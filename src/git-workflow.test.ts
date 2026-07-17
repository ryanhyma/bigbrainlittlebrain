import assert from "node:assert/strict";
import test from "node:test";
import { commitWorkspace, prepareCommitPlan } from "./git-workflow.ts";

test("prepares a Git plan without modifying the worktree", async () => {
  const plan = await prepareCommitPlan(process.cwd(), "Review current changes", [
    { name: "tests", exitCode: 0 },
  ]);
  assert.equal(plan.message, "Review current changes");
  assert.equal(plan.ready, true);
  assert.ok(Array.isArray(plan.changedPaths));
});

test("requires explicit confirmation before committing", async () => {
  await assert.rejects(
    () => commitWorkspace(process.cwd(), "Do not commit", false),
    /confirmation is required/
  );
});

test("rejects unsafe commit messages and paths", async () => {
  await assert.rejects(() => commitWorkspace(process.cwd(), "bad\nmessage", true), /one non-empty line/);
  await assert.rejects(() => commitWorkspace(process.cwd(), "bad path", true, ["x && y"]), /unsafe shell syntax/);
});
