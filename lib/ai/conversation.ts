import type {
  AgentMessage,
  ConversationStage,
  ConversationState,
  ExtractedPreferences,
  MessageRole,
} from "@/lib/ai/types";

export const EMPTY_PREFERENCES: ExtractedPreferences = {
  product: null,
  budget: null,
  category: null,
  brand: null,
  urgency: null,
};

export function createConversation(id = crypto.randomUUID()): ConversationState {
  return {
    id,
    messages: [],
    preferences: { ...EMPTY_PREFERENCES },
    stage: "initial",
  };
}

export function createMessage(role: MessageRole, content: string, id = crypto.randomUUID()): AgentMessage {
  return {
    id,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

export function appendMessage(
  conversation: ConversationState,
  role: MessageRole,
  content: string,
): ConversationState {
  return {
    ...conversation,
    messages: [...conversation.messages, createMessage(role, content)],
  };
}

export function mergePreferences(
  conversation: ConversationState,
  preferences: Partial<ExtractedPreferences>,
): ConversationState {
  return {
    ...conversation,
    preferences: {
      ...conversation.preferences,
      ...preferences,
    },
  };
}

export function setConversationStage(
  conversation: ConversationState,
  stage: ConversationStage,
): ConversationState {
  return {
    ...conversation,
    stage,
  };
}

export class ConversationManager {
  private state: ConversationState;

  constructor(initialState?: ConversationState) {
    this.state = initialState ?? createConversation();
  }

  getState(): ConversationState {
    return this.state;
  }

  addMessage(role: MessageRole, content: string): ConversationState {
    this.state = appendMessage(this.state, role, content);
    return this.state;
  }

  updatePreferences(preferences: Partial<ExtractedPreferences>): ConversationState {
    this.state = mergePreferences(this.state, preferences);
    return this.state;
  }

  setStage(stage: ConversationStage): ConversationState {
    this.state = setConversationStage(this.state, stage);
    return this.state;
  }

  reset(): ConversationState {
    this.state = createConversation();
    return this.state;
  }
}
