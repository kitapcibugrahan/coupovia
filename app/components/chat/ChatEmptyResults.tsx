"use client";

import { motion } from "framer-motion";
import { transitionFast } from "@/app/lib/motion";

type ChatEmptyResultsProps = {
  onRetry?: () => void;
};

export function ChatEmptyResults({ onRetry }: ChatEmptyResultsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFast}
      className="rounded-[1.35rem] border border-dashed border-border/70 bg-surface-muted/30 px-5 py-8 text-center sm:px-8 sm:py-10"
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-muted-foreground ring-1 ring-border/60">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
          />
        </svg>
      </div>

      <h3 className="text-base font-medium text-foreground">No matching products found</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        We searched across Turkish stores but couldn&apos;t find strong matches. Try a different
        product name or broaden your search.
      </p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center justify-center rounded-full border border-border/70 bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Try another search
        </button>
      ) : null}
    </motion.div>
  );
}
