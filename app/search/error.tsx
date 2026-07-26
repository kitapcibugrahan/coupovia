"use client";

import { useEffect } from "react";
import Link from "next/link";

type SearchErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function SearchError({ error, reset }: SearchErrorProps) {
  useEffect(() => {
    console.error("[search/error]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <h1 className="text-lg font-semibold text-foreground">Couldn&apos;t load search results</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        The search page failed to load. Please try again or start from the homepage.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm hover:bg-accent-hover"
        >
          Retry search
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-border/70 bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-surface-muted"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
