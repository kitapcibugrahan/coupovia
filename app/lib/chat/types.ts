export type MessageRole = "user" | "assistant" | "system";

export type MessageStatus = "complete" | "streaming";

export type MessageTone = "default" | "error";

export type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  tone?: MessageTone;
};

export type StreamAssistantCallbacks = {
  onThinkingStart: () => void;
  onThinkingEnd: () => void;
  onMessageStart: (messageId: string) => void;
  onMessageDelta: (messageId: string, content: string) => void;
  onMessageComplete: (messageId: string) => void;
  onError?: (error: Error) => void;
};

export type StreamAssistantOptions = {
  signal?: AbortSignal;
  thinkingDelayMs?: number;
  chunkDelayMs?: number;
};

export type StreamAssistantFn = (
  messages: ChatMessage[],
  callbacks: StreamAssistantCallbacks,
  options?: StreamAssistantOptions,
) => Promise<void>;
