import type { ChatCompletionResponse, FetchLike, OpenAIChatMessage } from "./types.ts";

export interface ChatToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/v1") ? trimmed : `${trimmed}/v1`;
}

export async function createChatCompletion(
  baseUrl: string,
  apiKey: string | undefined,
  body: {
    model: string;
    messages: OpenAIChatMessage[];
    tools: ChatToolDefinition[];
    tool_choice?: "auto";
    temperature?: number;
  },
  fetchImpl: FetchLike = fetch
): Promise<ChatCompletionResponse> {
  const response = await fetchImpl(`${normalizeBaseUrl(baseUrl)}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Chat completion request failed: ${response.status} ${response.statusText} ${text}`);
  }

  return (await response.json()) as ChatCompletionResponse;
}
