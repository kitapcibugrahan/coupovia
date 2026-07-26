"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/app/lib/cn";
import { fadeInUp, transition, viewport } from "@/app/lib/motion";

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  background?: "default" | "muted" | "none";
  spacing?: "default" | "compact" | "hero";
  bordered?: boolean;
  "aria-labelledby"?: string;
};

const spacingMap = {
  default: "py-24 sm:py-32",
  compact: "py-16 sm:py-20",
  hero: "py-0",
};

const backgroundMap = {
  default: "bg-background",
  muted: "bg-surface-muted",
  none: "",
};

export function Section({
  id,
  children,
  className,
  containerClassName,
  background = "default",
  spacing = "default",
  bordered = false,
  "aria-labelledby": ariaLabelledBy,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "relative overflow-hidden",
        spacingMap[spacing],
        backgroundMap[background],
        bordered && "border-b border-border",
        className,
      )}
    >
      <div className={cn("mx-auto max-w-6xl px-4 sm:px-6 lg:px-8", containerClassName)}>
        {children}
      </div>
    </section>
  );
}

type SectionHeaderProps = {
  badge?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  titleId?: string;
  inverse?: boolean;
};

export function SectionHeader({
  badge,
  title,
  description,
  align = "center",
  className,
  titleId,
  inverse = false,
}: SectionHeaderProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      variants={fadeInUp}
      transition={transition}
      className={cn(align === "center" ? "text-center" : "text-left", className)}
    >
      {badge && (
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
            inverse
              ? "border-white/20 bg-white/10 text-violet-100"
              : "border-accent/20 bg-accent-muted/60 text-accent",
          )}
        >
          {badge}
        </span>
      )}
      <h2
        id={titleId}
        className={cn(
          "text-balance font-semibold tracking-tight",
          badge ? "mt-4" : "",
          inverse ? "text-white" : "text-foreground",
          "text-3xl sm:text-[2.5rem] sm:leading-tight",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 max-w-2xl text-base leading-relaxed sm:text-[17px] sm:leading-7",
            align === "center" && "mx-auto",
            inverse ? "text-violet-100/90" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}

export function SectionGlow({ className }: { className?: string }) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
      aria-hidden
    >
      <div className="absolute left-1/2 top-0 h-72 w-[640px] -translate-x-1/2 rounded-full bg-accent/5 blur-3xl dark:bg-accent/10" />
    </div>
  );
}

export function SectionGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mt-16", className)}>{children}</div>;
}
