"use client";

import { motion } from "framer-motion";
import { ChatAvatar } from "@/app/components/chat/ChatAvatar";
import { ChatMarkdown } from "@/app/components/chat/ChatMarkdown";
import { SEARCH_SYSTEM_MESSAGE } from "@/lib/ai/constants";
import type { ChatMessage } from "@/app/lib/chat/types";
import { cn } from "@/app/lib/cn";
import { transitionFast } from "@/app/lib/motion";

type ChatMessageItemProps = {
  message: ChatMessage;
};

function StreamingCursor() {
  return (
    <motion.span
      className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] rounded-full bg-accent"
      animate={{ opacity: [1, 0.2, 1] }}
      transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    />
  );
}

function SystemMessage({ content }: { content: string }) {
  const isResearching = content === SEARCH_SYSTEM_MESSAGE;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFast}
      className="flex justify-center px-1"
    >
      <p
        className={cn(
          "inline-flex max-w-full items-center gap-2 rounded-full border px-4 py-2 text-sm",
          isResearching
            ? "border-accent/25 bg-accent/[0.05] font-medium text-foreground"
            : "border-border/60 bg-surface-muted text-muted-foreground",
        )}
      >
        {isResearching ? (
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/40 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
        ) : null}
        {content}
      </p>
    </motion.div>
  );
}

export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";
  const isStreaming = message.status === "streaming";
  const isError = message.tone === "error";

  if (isSystem) {
    return <SystemMessage content={message.content} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFast}
      className={cn("flex items-start gap-2.5 sm:gap-3", isUser ? "flex-row-reverse" : "flex-row")}
    >
      <ChatAvatar role={isUser ? "user" : "assistant"} />

      <div
        className={cn(
          "max-w-[min(92%,42rem)] text-left shadow-sm",
          isUser
            ? "rounded-[1.25rem] rounded-tr-md bg-accent px-4 py-3 text-accent-foreground shadow-accent/15 sm:max-w-[min(85%,42rem)] sm:px-5 sm:py-3.5"
            : isError
              ? "rounded-[1.25rem] rounded-tl-md border border-rose-500/25 bg-rose-500/[0.06] px-4 py-3 sm:px-5 sm:py-3.5"
              : "rounded-[1.25rem] rounded-tl-md border border-border/60 bg-surface px-4 py-3 shadow-xs sm:px-5 sm:py-3.5",
        )}
      >
        {isUser ? (
          <p className="text-[15px] leading-relaxed sm:text-base">{message.content}</p>
        ) : (
          <div className="relative">
            {isError ? (
              <div className="flex items-start gap-2.5">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.75}
                  stroke="currentColor"
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                  />
                </svg>
                <p className="text-[15px] leading-relaxed text-foreground sm:text-base">{message.content}</p>
              </div>
            ) : (
              <>
                <ChatMarkdown content={message.content} />
                {isStreaming ? <StreamingCursor /> : null}
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
