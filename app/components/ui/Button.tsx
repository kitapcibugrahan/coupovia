"use client";

import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/app/lib/cn";
import { buttonHover, buttonTap } from "@/app/lib/motion";

type ButtonVariant = "primary" | "secondary" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white shadow-sm shadow-accent/20 hover:bg-accent-hover ring-1 ring-inset ring-white/10",
  secondary:
    "border border-border bg-surface text-foreground shadow-xs hover:border-accent/30 hover:bg-surface-muted",
  ghost: "text-muted-foreground hover:bg-surface-muted hover:text-accent",
};

type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

export function Button({ variant = "primary", className, children, ...props }: ButtonProps) {
  return (
    <motion.button
      whileHover={buttonHover}
      whileTap={buttonTap}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
}

type LinkButtonProps = HTMLMotionProps<"a"> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

export function LinkButton({ variant = "primary", className, children, ...props }: LinkButtonProps) {
  return (
    <motion.a
      whileHover={buttonHover}
      whileTap={buttonTap}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </motion.a>
  );
}
