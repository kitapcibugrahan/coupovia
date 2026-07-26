"use client";

import { AnimatePresence } from "framer-motion";
import { ChatConversation } from "@/app/components/chat/ChatConversation";
import { ChatIntro } from "@/app/components/chat/ChatIntro";
import { useChat } from "@/app/lib/chat/useChat";

export default function HomePage() {
  const {
    messages,
    productOffers,
    isBusy,
    hasConversation,
    loadingPhase,
    loadingMessage,
    showProductSkeletons,
    showEmptyResults,
    sendMessage,
    retryLastSearch,
  } = useChat();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={`outline-none flex min-h-svh flex-col ${hasConversation ? "" : "items-center justify-center px-4 py-10 sm:px-6"}`}
    >
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-background" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 50% -5%, color-mix(in srgb, var(--accent) 7%, transparent), transparent 68%)",
          }}
        />
      </div>

      <AnimatePresence mode="wait">
        {!hasConversation ? (
          <ChatIntro key="intro" onSend={sendMessage} disabled={isBusy} />
        ) : (
          <ChatConversation
            key="conversation"
            messages={messages}
            loadingPhase={loadingPhase}
            loadingMessage={loadingMessage}
            showProductSkeletons={showProductSkeletons}
            showEmptyResults={showEmptyResults}
            isBusy={isBusy}
            productOffers={productOffers}
            onSend={sendMessage}
            onRetrySearch={retryLastSearch}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
