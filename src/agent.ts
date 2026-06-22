import { createWorkspaceFileTool } from "./tools/file-tool.ts";
import { createChatCompletion } from "./openai.ts";
import type { ChatToolDefinition } from "./openai.ts";
import type { AgentRunOptions, OpenAIChatMessage } from "./types.ts";

const SYSTEM_PROMPT = [
  "You are a minimal agent running inside a workspace.",
  "You may use tools only to read and write files under the workspace root.",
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
  toolArgs: Record<string, unknown>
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

  const messages: OpenAIChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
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
      const result = await callTool(workspaceRoot, toolCall.function.name, args);
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: stringifyToolResult(result),
      });
    }
  }

  throw new Error(`Agent loop exceeded ${maxSteps} steps without a final response.`);
}
