"use client";

import { motion } from "framer-motion";
import { cn } from "@/app/lib/cn";
import { transitionFast } from "@/app/lib/motion";

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-gradient-to-r from-surface-muted via-border/40 to-surface-muted bg-[length:200%_100%]",
        className,
      )}
    />
  );
}

function OfferCardSkeleton({ emphasized = false }: { emphasized?: boolean }) {
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-[1.35rem] border bg-surface p-4 sm:p-5",
        emphasized ? "border-accent/20 ring-1 ring-accent/10" : "border-border/60",
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <Shimmer className="h-7 w-7 rounded-full" />
        <Shimmer className="h-5 w-20 rounded-full" />
      </div>

      <Shimmer className="mb-4 aspect-square w-full rounded-2xl" />

      <div className="mb-4 flex items-center gap-3">
        <Shimmer className="h-7 w-7 rounded-md" />
        <Shimmer className="h-4 w-24" />
      </div>

      <Shimmer className="mb-2 h-4 w-full" />
      <Shimmer className="mb-4 h-4 w-4/5" />

      <div className="mb-4 grid grid-cols-2 gap-3 rounded-2xl border border-border/40 p-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-1.5">
            <Shimmer className="h-3 w-12" />
            <Shimmer className="h-4 w-16" />
          </div>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Shimmer className="h-8 w-28" />
        <Shimmer className="h-10 w-full rounded-full sm:w-36" />
      </div>
    </article>
  );
}

type ProductOfferCardSkeletonProps = {
  count?: number;
};

export function ProductOfferCardSkeleton({ count = 3 }: ProductOfferCardSkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFast}
      className="flex w-full flex-col gap-4 sm:gap-6"
      aria-busy="true"
      aria-label="Loading product recommendations"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Shimmer className="h-4 w-16" />
        {Array.from({ length: 3 }).map((_, index) => (
          <Shimmer key={index} className="h-7 w-24 rounded-full" />
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <Shimmer className="h-4 w-40" />
        <OfferCardSkeleton emphasized />
      </div>

      <div className="flex flex-col gap-3">
        <Shimmer className="h-4 w-32" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: Math.min(count - 1, 2) }).map((_, index) => (
            <OfferCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
