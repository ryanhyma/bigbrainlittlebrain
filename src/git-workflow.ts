import { runWorkspaceCommand, type CommandResult } from "./command-runner.ts";

export interface CheckResult {
  name: string;
  exitCode: number | null;
}

export interface CommitPlan {
  message: string;
  changedPaths: string[];
  diff: string;
  checks: CheckResult[];
  ready: boolean;
}

function parseChangedPaths(status: string): string[] {
  return status
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.slice(3).trim())
    .filter(Boolean);
}

function ensureCommitMessage(message: string): string {
  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 120 || /[\r\n]/.test(trimmed)) {
    throw new Error("Commit message must be one non-empty line of 120 characters or fewer.");
  }
  return trimmed;
}

export async function inspectGitStatus(workspaceRoot: string): Promise<CommandResult> {
  return runWorkspaceCommand(workspaceRoot, "git", ["status", "--short"]);
}

export async function inspectGitDiff(workspaceRoot: string): Promise<CommandResult> {
  return runWorkspaceCommand(workspaceRoot, "git", ["diff"]);
}

export async function prepareCommitPlan(
  workspaceRoot: string,
  message: string,
  checks: CheckResult[] = []
): Promise<CommitPlan> {
  const status = await inspectGitStatus(workspaceRoot);
  const diff = await inspectGitDiff(workspaceRoot);
  const normalizedMessage = ensureCommitMessage(message);
  return {
    message: normalizedMessage,
    changedPaths: parseChangedPaths(status.stdout),
    diff: diff.stdout,
    checks,
    ready: status.exitCode === 0 && diff.exitCode === 0 && checks.every((check) => check.exitCode === 0),
  };
}

export async function commitWorkspace(
  workspaceRoot: string,
  message: string,
  confirmed: boolean,
  paths: string[] = []
): Promise<CommandResult> {
  if (!confirmed) {
    throw new Error("User confirmation is required before committing.");
  }
  const normalizedMessage = ensureCommitMessage(message);
  const safePaths = paths.length > 0 ? paths : ["."];
  for (const filePath of safePaths) {
    if (!filePath || /[\r\n;&|<>$`]/.test(filePath)) {
      throw new Error("Commit paths contain unsafe shell syntax.");
    }
  }

  const addResult = await runWorkspaceCommand(workspaceRoot, "git", ["add", "--", ...safePaths], { confirmed: true });
  if (addResult.exitCode !== 0) {
    return addResult;
  }
  return runWorkspaceCommand(workspaceRoot, "git", ["commit", "-m", normalizedMessage], { confirmed: true });
}
