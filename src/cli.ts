#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { runAgent } from "./agent.ts";
import { loadEnvFile } from "./env.ts";
import type { CliConfig } from "./types.ts";

export function parseCliArgs(argv: string[], env: NodeJS.ProcessEnv = process.env): CliConfig {
  const args = [...argv];
  const config: Partial<CliConfig> = {
    baseUrl: env.OPENAI_BASE_URL ?? "http://127.0.0.1:8080/v1",
    model: env.OPENAI_MODEL ?? env.MODEL,
    apiKey: env.OPENAI_API_KEY,
    workspaceRoot: env.BIGBRAIN_WORKSPACE ?? process.cwd(),
    maxSteps: env.BIGBRAIN_MAX_STEPS ? Number(env.BIGBRAIN_MAX_STEPS) : 4,
    interactive: env.BIGBRAIN_INTERACTIVE === "1",
  };
  const promptParts: string[] = [];

  while (args.length > 0) {
    const token = args.shift();
    if (!token) {
      continue;
    }

    if (token === "--base-url") {
      config.baseUrl = args.shift();
      continue;
    }

    if (token === "--model") {
      config.model = args.shift();
      continue;
    }

    if (token === "--api-key") {
      config.apiKey = args.shift();
      continue;
    }

    if (token === "--workspace") {
      config.workspaceRoot = args.shift() ?? process.cwd();
      continue;
    }

    if (token === "--max-steps") {
      const value = args.shift();
      config.maxSteps = value ? Number(value) : config.maxSteps;
      continue;
    }

    if (token === "--loop" || token === "--interactive") {
      config.interactive = true;
      continue;
    }

    if (token === "--prompt") {
      promptParts.push(args.join(" "));
      args.length = 0;
      continue;
    }

    if (!token.startsWith("--")) {
      promptParts.push(token, ...args);
      break;
    }
  }

  const task = promptParts.join(" ").trim();
  if (!config.model) {
    throw new Error("Usage: bigbrainlittlebrain --model <model> [--base-url <url>] [--workspace <dir>] [--loop] <task>");
  }

  if (!config.interactive && !task) {
    throw new Error("Usage: bigbrainlittlebrain --model <model> [--base-url <url>] [--workspace <dir>] [--loop] <task>");
  }

  return {
    baseUrl: config.baseUrl ?? "http://127.0.0.1:8080/v1",
    model: config.model,
    apiKey: config.apiKey,
    workspaceRoot: path.resolve(config.workspaceRoot ?? process.cwd()),
    maxSteps: Number.isFinite(config.maxSteps as number) ? (config.maxSteps as number) : 4,
    interactive: config.interactive ?? false,
    task,
  };
}

export interface InteractiveSession {
  question(prompt: string): Promise<string>;
  close(): void;
}

export async function runInteractiveLoop(
  config: CliConfig,
  session: InteractiveSession,
  runTask: typeof runAgent = runAgent,
  writeLine: (text: string) => void = (text) => {
    process.stdout.write(`${text}\n`);
  }
): Promise<void> {
  try {
    if (config.task) {
      const firstResult = await runTask(config.task, config);
      if (firstResult) {
        writeLine(firstResult);
      }
    }

    while (true) {
      const task = (await session.question("> ")).trim();
      if (!task) {
        break;
      }

      const result = await runTask(task, config);
      if (result) {
        writeLine(result);
      }
    }
  } finally {
    session.close();
  }
}

export async function main(argv = process.argv.slice(2)): Promise<void> {
  await loadEnvFile();
  const config = parseCliArgs(argv);
  if (config.interactive) {
    const session = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    config.confirmCommit = async (plan) => {
      process.stdout.write(`Commit plan: ${plan.message}\n`);
      process.stdout.write(`Changed paths: ${plan.changedPaths.join(", ") || "none"}\n`);
      const answer = await session.question("Commit these changes? [y/N] ");
      return /^y(es)?$/i.test(answer.trim());
    };
    await runInteractiveLoop(config, session);
    return;
  }

  if (!config.task) {
    throw new Error("No task was provided.");
  }

  const result = await runAgent(config.task, config);
  if (result) {
    process.stdout.write(`${result}\n`);
  }
}

export function shouldRunAsMain(importMetaUrl: string, argv1: string | undefined): boolean {
  if (!argv1) {
    return false;
  }

  return path.resolve(fileURLToPath(importMetaUrl)) === path.resolve(argv1);
}

if (shouldRunAsMain(import.meta.url, process.argv[1])) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
