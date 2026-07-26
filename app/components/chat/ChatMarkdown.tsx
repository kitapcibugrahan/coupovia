"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/app/lib/cn";

type ChatMarkdownProps = {
  content: string;
  className?: string;
};

export function ChatMarkdown({ content, className }: ChatMarkdownProps) {
  return (
    <div className={cn("text-[15px] text-foreground sm:text-base", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
        p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
        strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
        ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:text-accent-hover"
          >
            {children}
          </a>
        ),
        code: ({ className: codeClassName, children }) => {
          const isBlock = codeClassName?.includes("language-");

          if (isBlock) {
            return (
              <code className="block overflow-x-auto rounded-xl bg-surface-muted px-4 py-3 font-mono text-[13px] leading-relaxed text-foreground">
                {children}
              </code>
            );
          }

          return (
            <code className="rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">
              {children}
            </code>
          );
        },
        pre: ({ children }) => <pre className="mb-3 last:mb-0">{children}</pre>,
        blockquote: ({ children }) => (
          <blockquote className="mb-3 border-l-2 border-accent/40 pl-4 text-muted-foreground last:mb-0">
            {children}
          </blockquote>
        ),
      }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
