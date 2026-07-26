import type { MessageRole } from "@/app/lib/chat/types";
import { cn } from "@/app/lib/cn";

type ChatAvatarProps = {
  role: MessageRole;
  className?: string;
};

export function ChatAvatar({ role, className }: ChatAvatarProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm sm:h-9 sm:w-9",
        isAssistant
          ? "bg-accent text-accent-foreground shadow-accent/20"
          : "border border-border/70 bg-surface-muted text-muted-foreground",
        className,
      )}
      aria-hidden
    >
      {isAssistant ? (
        <svg className="h-4 w-4 sm:h-[1.125rem] sm:w-[1.125rem]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a3.001 3.001 0 0 0 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3.001 3.001 0 0 0 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z"
          />
        </svg>
      ) : (
        <svg className="h-4 w-4 sm:h-[1.125rem] sm:w-[1.125rem]" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
          />
        </svg>
      )}
    </div>
  );
}
