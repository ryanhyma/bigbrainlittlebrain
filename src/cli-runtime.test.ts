import assert from "node:assert/strict";
import test from "node:test";
import { shouldRunAsMain } from "./cli.ts";

test("shouldRunAsMain matches the entrypoint path on Windows-style argv values", () => {
  assert.equal(
    shouldRunAsMain("file:///C:/Users/hymary/repos/hyma-agent/src/cli.ts", "C:\\Users\\hymary\\repos\\hyma-agent\\src\\cli.ts"),
    true
  );
});

