"use client";

import { type FormEvent, type KeyboardEvent, useRef } from "react";
import { cn } from "@/app/lib/cn";

type ChatInputProps = {
  onSubmit: (message: string) => void;
  disabled?: boolean;
  compact?: boolean;
  busyLabel?: string;
};

export function ChatInput({ onSubmit, disabled, compact = false, busyLabel }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const message = String(formData.get("message") ?? "").trim();

    if (!message || disabled) {
      return;
    }

    onSubmit(message);
    event.currentTarget.reset();
    textareaRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full text-left" aria-label="Shopping assistant">
      <label htmlFor="shopping-query" className="sr-only">
        What are you shopping for today?
      </label>

      <div className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-surface shadow-sm transition-[box-shadow,border-color] duration-300 focus-within:border-accent/35 focus-within:shadow-[0_8px_30px_rgba(124,58,237,0.08)] dark:focus-within:shadow-[0_8px_30px_rgba(139,92,246,0.12)]">
        <textarea
          ref={textareaRef}
          id="shopping-query"
          name="message"
          rows={compact ? 2 : 3}
          placeholder="Example: I want to buy a Dyson Airwrap..."
          autoComplete="off"
          disabled={disabled}
          onKeyDown={handleKeyDown}
          className={cn(
            "block w-full resize-none bg-transparent px-5 py-4 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/65 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:px-6 sm:py-5 sm:text-lg",
          )}
        />

        <div className="border-t border-border/50 px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
          {busyLabel ? (
            <p className="mb-3 text-center text-xs text-muted-foreground sm:text-sm" aria-live="polite">
              {busyLabel}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={disabled}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-base font-medium text-accent-foreground shadow-sm shadow-accent/25 transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 sm:py-4 sm:text-lg"
          >
            Send
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
              />
            </svg>
          </button>
        </div>
      </div>
    </form>
  );
}
