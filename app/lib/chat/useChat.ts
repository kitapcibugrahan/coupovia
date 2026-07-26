"use client";

import { useCallback, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { createConversation } from "@/lib/ai/conversation";
import { SEARCH_SYSTEM_MESSAGE } from "@/lib/ai/constants";
import { AnalyticsEvents, trackEvent } from "@/app/lib/analytics/track";
import type { ChatTurnResponse, ConversationState, ProductOffer } from "@/lib/ai/types";
import type { ChatMessage } from "@/app/lib/chat/types";

const THINKING_DELAY_MS = 900;
const RESEARCHING_DELAY_MS = 700;

export type LoadingPhase = "idle" | "thinking" | "researching";

function toChatMessage(
  id: string,
  role: ChatMessage["role"],
  content: string,
  options: Partial<Pick<ChatMessage, "status" | "tone">> = {},
): ChatMessage {
  return { id, role, content, status: options.status ?? "complete", tone: options.tone };
}

async function streamAssistantMessage(
  assistantId: string,
  fullContent: string,
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>,
): Promise<void> {
  setMessages((current) => [
    ...current,
    toChatMessage(assistantId, "assistant", "", { status: "streaming" }),
  ]);

  let index = 0;

  await new Promise<void>((resolve) => {
    const interval = setInterval(() => {
      index += 1;
      const partial = fullContent.slice(0, index);

      setMessages((current) =>
        current.map((message) => (message.id === assistantId ? { ...message, content: partial } : message)),
      );

      if (index >= fullContent.length) {
        clearInterval(interval);
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId ? { ...message, status: "complete" } : message,
          ),
        );
        resolve();
      }
    }, 12);
  });
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [productOffers, setProductOffers] = useState<ProductOffer[]>([]);
  const [loadingPhase, setLoadingPhase] = useState<LoadingPhase>("idle");
  const [showEmptyResults, setShowEmptyResults] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const conversationRef = useRef<ConversationState>(createConversation());
  const lastUserQueryRef = useRef<string>("");
  const [userTurnCount, setUserTurnCount] = useState(0);

  const isThinking = loadingPhase === "thinking";
  const isResearching = loadingPhase === "researching";
  const isStreaming = messages.some((message) => message.status === "streaming");
  const isBusy = loadingPhase !== "idle" || isStreaming || isProcessing;

  const hasConversation = messages.length > 0 || loadingPhase !== "idle";

  const sendMessage = useCallback(async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || isProcessing) {
      return;
    }

    setIsProcessing(true);
    setShowEmptyResults(false);
    setProductOffers([]);
    const nextTurnCount = userTurnCount + 1;
    setUserTurnCount(nextTurnCount);

    const userMessage = toChatMessage(crypto.randomUUID(), "user", trimmed);
    lastUserQueryRef.current = trimmed;

    setMessages((current) => [...current, userMessage]);

    if (nextTurnCount === 1) {
      trackEvent(AnalyticsEvents.FIRST_MESSAGE, {
        message_length: trimmed.length,
      });
    }

    const searchLikely = nextTurnCount >= 2;
    setLoadingPhase(searchLikely ? "researching" : "thinking");

    try {
      await new Promise((resolve) => setTimeout(resolve, THINKING_DELAY_MS));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          conversation: conversationRef.current,
          message: trimmed,
        }),
      });

      let result: ChatTurnResponse;

      try {
        result = (await response.json()) as ChatTurnResponse;
      } catch {
        throw new Error("Invalid server response");
      }

      if (!response.ok || result.error) {
        setMessages((current) => [
          ...current,
          toChatMessage(crypto.randomUUID(), "assistant", result.error ?? "Something went wrong. Please try again.", {
            tone: "error",
          }),
        ]);
        return;
      }

      if (result.conversation) {
        conversationRef.current = result.conversation;
      }

      const isSearchResponse = Boolean(result.systemMessage);

      if (result.systemMessage) {
        setLoadingPhase("researching");
        setMessages((current) => [
          ...current,
          toChatMessage(crypto.randomUUID(), "system", result.systemMessage!),
        ]);
        await new Promise((resolve) => setTimeout(resolve, RESEARCHING_DELAY_MS));
      }

      if (result.assistantMessage) {
        setLoadingPhase("idle");
        await streamAssistantMessage(result.assistantMessage.id, result.assistantMessage.content, setMessages);
      }

      if (result.productOffers?.length) {
        setProductOffers(result.productOffers);
        setShowEmptyResults(false);
      } else if (isSearchResponse) {
        setShowEmptyResults(true);
      }

      if (isSearchResponse) {
        trackEvent(AnalyticsEvents.SEARCH_COMPLETED, {
          offer_count: result.productOffers?.length ?? 0,
          has_offers: Boolean(result.productOffers?.length),
        });
      }
    } catch {
      setMessages((current) => [
        ...current,
        toChatMessage(
          crypto.randomUUID(),
          "assistant",
          "I couldn't reach the server. Please check your connection and try again.",
          { tone: "error" },
        ),
      ]);
    } finally {
      setLoadingPhase("idle");
      setIsProcessing(false);
    }
  }, [isProcessing, userTurnCount]);

  const retryLastSearch = useCallback(() => {
    const query = lastUserQueryRef.current.trim();
    if (!query || isProcessing) {
      return;
    }

    void sendMessage(query);
  }, [isProcessing, sendMessage]);

  return {
    messages,
    productOffers,
    isThinking,
    isResearching,
    loadingPhase,
    isStreaming,
    isBusy,
    hasConversation,
    showEmptyResults,
    showProductSkeletons: loadingPhase === "researching",
    loadingMessage:
      isResearching || (loadingPhase !== "idle" && userTurnCount >= 2)
        ? SEARCH_SYSTEM_MESSAGE
        : "Thinking...",
    sendMessage,
    retryLastSearch,
  };
}
