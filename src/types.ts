export interface OpenAIChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content?: string | null;
  tool_call_id?: string;
  tool_calls?: Array<{
    id: string;
    type: "function";
    function: {
      name: string;
      arguments: string;
    };
  }>;
}

export interface ChatCompletionResponse {
  choices: Array<{
    message: OpenAIChatMessage;
  }>;
}

export interface AgentRunOptions {
  baseUrl: string;
  model: string;
  workspaceRoot: string;
  apiKey?: string;
  maxSteps?: number;
  fetchImpl?: FetchLike;
  confirmCommit?: (plan: {
    message: string;
    changedPaths: string[];
    diff: string;
    checks: Array<{ name: string; exitCode: number | null }>;
    ready: boolean;
  }) => Promise<boolean>;
}

export interface CliConfig {
  baseUrl: string;
  model: string;
  workspaceRoot: string;
  apiKey?: string;
  maxSteps: number;
  interactive: boolean;
  task?: string;
  confirmCommit?: AgentRunOptions["confirmCommit"];
}

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
