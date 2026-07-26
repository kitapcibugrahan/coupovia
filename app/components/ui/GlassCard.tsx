"use client";

import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/app/lib/cn";
import { cardHover } from "@/app/lib/motion";

type GlassCardProps = HTMLMotionProps<"div"> & {
  children: ReactNode;
  hover?: boolean;
  padding?: "md" | "lg";
};

export function GlassCard({
  children,
  className,
  hover = true,
  padding = "lg",
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? cardHover : undefined}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/80 bg-surface/80 shadow-card backdrop-blur-xl",
        "transition-[border-color,box-shadow] duration-300",
        "hover:border-accent/20 hover:shadow-card-hover",
        padding === "lg" ? "p-7 sm:p-8" : "p-5 sm:p-6",
        className,
      )}
      {...props}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/0 via-transparent to-accent/0 opacity-0 transition-opacity duration-500 group-hover:from-accent/[0.03] group-hover:to-transparent group-hover:opacity-100"
        aria-hidden
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
