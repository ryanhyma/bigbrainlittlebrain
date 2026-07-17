import { spawn } from "node:child_process";
import path from "node:path";
import type { ChildProcess } from "node:child_process";

export interface CommandResult {
  command: string;
  args: string[];
  cwd: string;
  exitCode: number | null;
  signal: string | null;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
}

export interface CommandOptions {
  timeoutMs?: number;
  confirmed?: boolean;
  spawnImpl?: (command: string, args: string[], options: { cwd: string; shell: boolean }) => ChildProcess;
}

const DEFAULT_TIMEOUT_MS = 60_000;
const SAFE_TOKEN = /^[a-zA-Z0-9_./:@%+=,-]+$/;

function launchSpec(command: string, args: string[]): { executable: string; args: string[] } {
  if (process.platform === "win32" && ["npm", "mex", "openspec"].includes(command)) {
    const commandLine = [`${command}.cmd`, ...args].join(" ");
    return {
      executable: process.env.ComSpec ?? "cmd.exe",
      args: ["/d", "/s", "/c", commandLine],
    };
  }

  return { executable: command, args };
}

function assertSafeArgs(command: string, args: string[]): void {
  const safe = args.every((arg, index) => {
    if (command === "git" && args[0] === "commit" && args[index - 1] === "-m") {
      return arg.length > 0 && arg.length <= 120 && !/[\r\n;&|<>$`]/.test(arg);
    }
    return SAFE_TOKEN.test(arg);
  });
  if (args.length > 20 || !safe) {
    throw new Error("Command arguments contain unsafe shell syntax or exceed the argument limit.");
  }
}

function isAllowedCommand(command: string, args: string[], confirmed: boolean): boolean {
  if (command === "npm") {
    return (args.length === 1 && args[0] === "test") ||
      (args.length === 2 && args[0] === "run" && args[1] === "check");
  }

  if (command === "mex") {
    return args.length === 1 && (args[0] === "heartbeat" || args[0] === "check");
  }

  if (command === "openspec") {
    return args[0] === "doctor" || args[0] === "list" || args[0] === "validate" ||
      args[0] === "status" || args[0] === "instructions";
  }

  if (command === "git") {
    return args[0] === "status" || args[0] === "diff" ||
      (confirmed && (args[0] === "add" || args[0] === "commit"));
  }

  return false;
}

export function assertAllowedCommand(command: string, args: string[], confirmed = false): void {
  if (!SAFE_TOKEN.test(command) || !isAllowedCommand(command, args, confirmed)) {
    throw new Error(`Command is not allowlisted: ${command} ${args.join(" ")}`.trim());
  }
  assertSafeArgs(command, args);
}

export async function runWorkspaceCommand(
  workspaceRoot: string,
  command: string,
  args: string[] = [],
  options: CommandOptions = {}
): Promise<CommandResult> {
  assertAllowedCommand(command, args, options.confirmed);
  const cwd = path.resolve(workspaceRoot);
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
    throw new Error("timeoutMs must be a positive integer.");
  }

  const startedAt = Date.now();
  const spawnImpl = options.spawnImpl ?? ((executable, executableArgs, spawnOptions) =>
    spawn(executable, executableArgs, spawnOptions));
  const launch = launchSpec(command, args);
  const child = spawnImpl(launch.executable, launch.args, { cwd, shell: false });

  return new Promise<CommandResult>((resolve, reject) => {
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeoutMs);

    child.stdout?.on("data", (chunk: Buffer | string) => {
      stdout += chunk.toString();
    });
    child.stderr?.on("data", (chunk: Buffer | string) => {
      stderr += chunk.toString();
    });
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("close", (exitCode, signal) => {
      clearTimeout(timer);
      resolve({
        command,
        args,
        cwd,
        exitCode,
        signal,
        stdout,
        stderr,
        durationMs: Date.now() - startedAt,
        timedOut,
      });
    });
  });
}
