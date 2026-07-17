import { createWorkspaceFileTool } from "./tools/file-tool.ts";
import { createChatCompletion } from "./openai.ts";
import { loadProjectContext, type ProjectContext } from "./context-loader.ts";
import { runWorkspaceCommand } from "./command-runner.ts";
import { commitWorkspace, inspectGitDiff, inspectGitStatus, prepareCommitPlan } from "./git-workflow.ts";
import type { ChatToolDefinition } from "./openai.ts";
import type { AgentRunOptions, OpenAIChatMessage } from "./types.ts";

export const SYSTEM_PROMPT = [
  "You are a minimal agent running inside a workspace.",
  "You may use tools only to read and write files under the workspace root.",
  "Use project context before self-building work. Keep behavioral requirements in OpenSpec and operational memory in .mex.",
  "Run only allowlisted workspace commands. Never commit without explicit user confirmation.",
  "Every behavioral implementation must include focused tests and pass type checking before it is considered complete.",
  "Prefer concise responses.",
  "If you need to inspect or change files, use the file tools.",
].join(" ");

const FILE_TOOL_DEFINITIONS: ChatToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "read_file",
      description: "Read a UTF-8 text file within the workspace root.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string" },
        },
        required: ["path"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "write_file",
      description: "Write a UTF-8 text file within the workspace root.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string" },
          contents: { type: "string" },
        },
        required: ["path", "contents"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "load_project_context",
      description: "Load the authoritative Mex memory and active OpenSpec change artifacts.",
      parameters: {
        type: "object",
        properties: { maxBytes: { type: "number" } },
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "run_workspace_command",
      description: "Run an allowlisted workspace validation or inspection command.",
      parameters: {
        type: "object",
        properties: {
          command: { type: "string", enum: ["npm", "mex", "openspec", "git"] },
          args: { type: "array", items: { type: "string" } },
        },
        required: ["command", "args"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "git_status",
      description: "Inspect workspace Git status without changing files.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function",
    function: {
      name: "git_diff",
      description: "Inspect the workspace Git diff without changing files.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function",
    function: {
      name: "prepare_commit_plan",
      description: "Prepare a reviewable Git commit plan; this does not commit.",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string" },
          checks: { type: "array", items: { type: "object" } },
        },
        required: ["message"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "git_commit",
      description: "Request a Git commit after showing a plan and obtaining explicit user confirmation.",
      parameters: {
        type: "object",
        properties: {
          message: { type: "string" },
          paths: { type: "array", items: { type: "string" } },
        },
        required: ["message"],
        additionalProperties: false,
      },
    },
  },
];

function parseToolArguments(rawArguments: string): Record<string, unknown> {
  if (!rawArguments.trim()) {
    return {};
  }

  return JSON.parse(rawArguments) as Record<string, unknown>;
}

function stringifyToolResult(result: unknown): string {
  return JSON.stringify(result, null, 2);
}

async function callTool(
  workspaceRoot: string,
  toolName: string,
  toolArgs: Record<string, unknown>,
  options: AgentRunOptions
): Promise<unknown> {
  const fileTool = createWorkspaceFileTool(workspaceRoot);

  if (toolName === "read_file") {
    const pathValue = toolArgs.path;
    if (typeof pathValue !== "string") {
      throw new Error("read_file requires a string path.");
    }

    const contents = await fileTool.readFile(pathValue);
    return { path: pathValue, contents };
  }

  if (toolName === "write_file") {
    const pathValue = toolArgs.path;
    const contentsValue = toolArgs.contents;
    if (typeof pathValue !== "string" || typeof contentsValue !== "string") {
      throw new Error("write_file requires string path and contents.");
    }

    await fileTool.writeFile(pathValue, contentsValue);
    return { path: pathValue, status: "written" };
  }

  if (toolName === "load_project_context") {
    const maxBytes = toolArgs.maxBytes;
    return loadProjectContext(workspaceRoot, {
      ...(typeof maxBytes === "number" ? { maxBytes } : {}),
    });
  }

  if (toolName === "run_workspace_command") {
    const command = toolArgs.command;
    const args = toolArgs.args;
    if (typeof command !== "string" || !Array.isArray(args) || args.some((arg) => typeof arg !== "string")) {
      throw new Error("run_workspace_command requires a command and string args.");
    }
    return runWorkspaceCommand(workspaceRoot, command, args as string[]);
  }

  if (toolName === "git_status") {
    return inspectGitStatus(workspaceRoot);
  }

  if (toolName === "git_diff") {
    return inspectGitDiff(workspaceRoot);
  }

  if (toolName === "prepare_commit_plan") {
    const message = toolArgs.message;
    if (typeof message !== "string") {
      throw new Error("prepare_commit_plan requires a message.");
    }
    return prepareCommitPlan(workspaceRoot, message, Array.isArray(toolArgs.checks) ? toolArgs.checks as Array<{ name: string; exitCode: number | null }> : []);
  }

  if (toolName === "git_commit") {
    const message = toolArgs.message;
    const paths = toolArgs.paths;
    if (typeof message !== "string" || (paths !== undefined && (!Array.isArray(paths) || paths.some((value) => typeof value !== "string")))) {
      throw new Error("git_commit requires a message and optional string paths.");
    }
    const plan = await prepareCommitPlan(workspaceRoot, message);
    if (!options.confirmCommit) {
      return { status: "confirmation_required", plan };
    }
    const confirmed = await options.confirmCommit(plan);
    if (!confirmed) {
      return { status: "not_committed", reason: "User declined the commit.", plan };
    }
    return commitWorkspace(workspaceRoot, message, true, paths as string[] | undefined);
  }

  throw new Error(`Unknown tool: ${toolName}`);
}

export async function runAgent(task: string, options: AgentRunOptions): Promise<string> {
  const {
    baseUrl,
    model,
    workspaceRoot,
    apiKey,
    maxSteps = 4,
    fetchImpl = fetch,
  } = options;

  const projectContext = await loadProjectContext(workspaceRoot);
  const messages: OpenAIChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "system", content: formatProjectContext(projectContext) },
    { role: "user", content: task },
  ];

  for (let step = 0; step < maxSteps; step += 1) {
    const completion = await createChatCompletion(
      baseUrl,
      apiKey,
      {
        model,
        messages,
        tools: FILE_TOOL_DEFINITIONS,
        tool_choice: "auto",
        temperature: 0.2,
      },
      fetchImpl
    );

    const assistantMessage = completion.choices[0]?.message;
    if (!assistantMessage) {
      throw new Error("Model returned no assistant message.");
    }

    messages.push(assistantMessage);

    const toolCalls = assistantMessage.tool_calls ?? [];
    if (toolCalls.length === 0) {
      return assistantMessage.content?.trim() ?? "";
    }

    for (const toolCall of toolCalls) {
      const args = parseToolArguments(toolCall.function.arguments);
      const result = await callTool(workspaceRoot, toolCall.function.name, args, options);
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: stringifyToolResult(result),
      });
    }
  }

  throw new Error(`Agent loop exceeded ${maxSteps} steps without a final response.`);
}

function formatProjectContext(context: ProjectContext): string {
  const files = context.files.map((file) => `FILE ${file.path}${file.truncated ? " (truncated)" : ""}\n${file.contents}`).join("\n\n");
  const changes = context.activeChanges.map((change) => `ACTIVE OPENSPEC CHANGE: ${change.name}\n${change.files.map((file) => `FILE ${file.path}${file.truncated ? " (truncated)" : ""}\n${file.contents}`).join("\n\n")}`).join("\n\n");
  return ["PROJECT CONTEXT", files || "No Mex context files found.", changes || "No active OpenSpec changes found."] .join("\n\n");
}
