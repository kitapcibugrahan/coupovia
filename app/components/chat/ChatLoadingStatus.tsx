"use client";

import { motion } from "framer-motion";
import { ChatAvatar } from "@/app/components/chat/ChatAvatar";
import { cn } from "@/app/lib/cn";

type ChatLoadingStatusProps = {
  message: string;
  variant?: "thinking" | "researching";
};

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function ChatLoadingStatus({ message, variant = "thinking" }: ChatLoadingStatusProps) {
  const isResearching = variant === "researching";

  return (
    <div className="flex items-start gap-3">
      <ChatAvatar role="assistant" />

      <div
        className={cn(
          "rounded-[1.25rem] rounded-tl-md border px-4 py-3 shadow-xs sm:px-5 sm:py-3.5",
          isResearching
            ? "border-accent/25 bg-accent/[0.04] shadow-accent/5"
            : "border-border/60 bg-surface",
        )}
        role="status"
        aria-live="polite"
        aria-label={message}
      >
        <div className="flex items-center gap-3">
          {isResearching ? (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
              <SpinnerIcon />
            </span>
          ) : (
            <div className="flex items-center gap-1.5 px-1">
              {[0, 1, 2].map((index) => (
                <motion.span
                  key={index}
                  className="h-2 w-2 rounded-full bg-muted-foreground/55"
                  animate={{ opacity: [0.35, 1, 0.35], y: [0, -4, 0] }}
                  transition={{
                    duration: 0.95,
                    repeat: Infinity,
                    delay: index * 0.16,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          )}

          <p
            className={cn(
              "text-sm leading-relaxed sm:text-[15px]",
              isResearching ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
