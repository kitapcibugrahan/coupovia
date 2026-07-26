"use client";

import { ChatEmptyResults } from "@/app/components/chat/ChatEmptyResults";
import { ChatLoadingStatus } from "@/app/components/chat/ChatLoadingStatus";
import { ChatMessageItem } from "@/app/components/chat/ChatMessageItem";
import { ProductOfferCardSkeleton } from "@/app/components/chat/ProductOfferCardSkeleton";
import { ProductOfferCards } from "@/app/components/chat/ProductOfferCards";
import { RecommendationFeedback } from "@/app/components/chat/RecommendationFeedback";
import { useAutoScroll } from "@/app/components/chat/useAutoScroll";
import type { LoadingPhase } from "@/app/lib/chat/useChat";
import type { ChatMessage } from "@/app/lib/chat/types";
import type { ProductOffer } from "@/lib/ai/types";

type ChatMessageListProps = {
  messages: ChatMessage[];
  loadingPhase: LoadingPhase;
  loadingMessage: string;
  showProductSkeletons: boolean;
  showEmptyResults: boolean;
  productOffers?: ProductOffer[];
  onRetrySearch?: () => void;
};

export function ChatMessageList({
  messages,
  loadingPhase,
  loadingMessage,
  showProductSkeletons,
  showEmptyResults,
  productOffers,
  onRetrySearch,
}: ChatMessageListProps) {
  const scrollSignature =
    messages.map((message) => `${message.id}:${message.content.length}:${message.status}`).join("|") +
    loadingPhase +
    String(productOffers?.length ?? 0) +
    String(showEmptyResults) +
    String(showProductSkeletons);
  const { endRef } = useAutoScroll(scrollSignature);

  const isLoading = loadingPhase !== "idle";

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 sm:gap-6">
        {messages.map((message) => (
          <ChatMessageItem key={message.id} message={message} />
        ))}

        {showProductSkeletons ? <ProductOfferCardSkeleton /> : null}

        {productOffers?.length ? (
          <div className="flex flex-col gap-4">
            <ProductOfferCards offers={productOffers} />
            <RecommendationFeedback offers={productOffers} />
          </div>
        ) : null}

        {showEmptyResults && !isLoading ? <ChatEmptyResults onRetry={onRetrySearch} /> : null}

        {isLoading ? (
          <ChatLoadingStatus
            message={loadingMessage}
            variant={loadingPhase === "researching" ? "researching" : "thinking"}
          />
        ) : null}

        <div ref={endRef} />
      </div>
    </div>
  );
}
