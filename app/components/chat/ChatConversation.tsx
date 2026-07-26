"use client";

import { motion } from "framer-motion";
import { ChatInput } from "@/app/components/chat/ChatInput";
import { ChatMessageList } from "@/app/components/chat/ChatMessageList";
import Logo from "@/app/components/Logo";
import type { LoadingPhase } from "@/app/lib/chat/useChat";
import type { ProductOffer } from "@/lib/ai/types";
import type { ChatMessage } from "@/app/lib/chat/types";

type ChatConversationProps = {
  messages: ChatMessage[];
  loadingPhase: LoadingPhase;
  loadingMessage: string;
  showProductSkeletons: boolean;
  showEmptyResults: boolean;
  isBusy: boolean;
  productOffers?: ProductOffer[];
  onSend: (message: string) => void;
  onRetrySearch: () => void;
};

export function ChatConversation({
  messages,
  loadingPhase,
  loadingMessage,
  showProductSkeletons,
  showEmptyResults,
  isBusy,
  productOffers,
  onSend,
  onRetrySearch,
}: ChatConversationProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex min-h-svh w-full flex-1 flex-col"
    >
      <header className="sticky top-0 z-10 border-b border-border/50 bg-background/85 px-4 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
        <div className="mx-auto flex max-w-3xl justify-center">
          <Logo />
        </div>
      </header>

      <ChatMessageList
        messages={messages}
        loadingPhase={loadingPhase}
        loadingMessage={loadingMessage}
        showProductSkeletons={showProductSkeletons}
        showEmptyResults={showEmptyResults}
        productOffers={productOffers}
        onRetrySearch={onRetrySearch}
      />

      <div className="sticky bottom-0 border-t border-border/50 bg-background/90 px-4 py-3.5 backdrop-blur-md sm:px-6 sm:py-5">
        <div className="mx-auto w-full max-w-3xl">
          <ChatInput onSubmit={onSend} disabled={isBusy} compact busyLabel={isBusy ? loadingMessage : undefined} />
        </div>
      </div>
    </motion.div>
  );
}
