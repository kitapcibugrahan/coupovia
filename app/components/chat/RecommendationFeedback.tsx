"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { AnalyticsEvents, trackEvent } from "@/app/lib/analytics/track";
import { cn } from "@/app/lib/cn";
import { transitionFast } from "@/app/lib/motion";
import type { ProductOffer } from "@/lib/ai/types";

type RecommendationFeedbackProps = {
  offers: ProductOffer[];
};

type FeedbackVote = "yes" | "no";

export function RecommendationFeedback({ offers }: RecommendationFeedbackProps) {
  const [vote, setVote] = useState<FeedbackVote | null>(null);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "submitted">("idle");

  const recommendedOffer = offers.find((offer) => offer.isRecommended) ?? offers[0];

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!vote || status === "submitting" || status === "submitted") {
      return;
    }

    setStatus("submitting");

    const payload = {
      helpful: vote === "yes",
      comment: comment.trim() || null,
      recommendedStore: recommendedOffer?.store ?? null,
      recommendedTitle: recommendedOffer?.title ?? null,
      offerCount: offers.length,
    };

    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Keep UX smooth even if persistence fails.
    }

    trackEvent(AnalyticsEvents.RECOMMENDATION_FEEDBACK, {
      helpful: vote === "yes",
      offer_count: offers.length,
      store: recommendedOffer?.store,
      has_comment: Boolean(comment.trim()),
    });

    setStatus("submitted");
  }

  if (status === "submitted") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transitionFast}
        className="rounded-[1.25rem] border border-border/60 bg-surface px-5 py-4 text-center sm:px-6"
      >
        <p className="text-sm font-medium text-foreground">Thanks for your feedback</p>
        <p className="mt-1 text-xs text-muted-foreground">Your input helps us improve Coupovia.</p>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFast}
      onSubmit={handleSubmit}
      className="rounded-[1.25rem] border border-border/60 bg-surface px-5 py-5 sm:px-6"
    >
      <p className="text-sm font-medium text-foreground">Was this recommendation helpful?</p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={status === "submitting"}
          onClick={() => setVote("yes")}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:min-w-28",
            vote === "yes"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-border/70 bg-surface-muted text-foreground hover:bg-surface",
          )}
        >
          <span aria-hidden>👍</span>
          Yes
        </button>
        <button
          type="button"
          disabled={status === "submitting"}
          onClick={() => setVote("no")}
          className={cn(
            "inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:min-w-28",
            vote === "no"
              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-border/70 bg-surface-muted text-foreground hover:bg-surface",
          )}
        >
          <span aria-hidden>👎</span>
          No
        </button>
      </div>

      <label htmlFor="recommendation-feedback-comment" className="mt-4 block text-xs font-medium text-muted-foreground">
        Optional comment
      </label>
      <textarea
        id="recommendation-feedback-comment"
        rows={2}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="What worked or what didn't?"
        className="mt-2 block w-full resize-none rounded-2xl border border-border/70 bg-surface-muted/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent/35 focus:outline-none"
      />

      <button
        type="submit"
        disabled={!vote || status === "submitting"}
        className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {status === "submitting" ? "Sending…" : "Send feedback"}
      </button>
    </motion.form>
  );
}
