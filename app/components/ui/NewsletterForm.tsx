"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/app/lib/cn";
import { Button } from "./Button";

type NewsletterFormProps = {
  variant?: "banner" | "footer";
  className?: string;
};

export function NewsletterForm({ variant = "banner", className }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = email.trim();
    if (!trimmed) {
      setError(variant === "footer" ? "Enter your email." : "Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(variant === "footer" ? "Invalid email." : "Please enter a valid email address.");
      return;
    }
    setSubmitted(true);
    setEmail("");
  };

  const isFooter = variant === "footer";

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex items-center gap-2 rounded-xl border px-4 py-3 text-sm",
          isFooter
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
            : "border-emerald-500/30 bg-white/10 text-emerald-100",
          className,
        )}
        role="status"
      >
        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
        {isFooter ? "Subscribed! Check your inbox." : "You're subscribed! Check your inbox."}
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn("mt-4", className)} noValidate>
      <div className={cn("flex gap-2", isFooter ? "flex-col sm:flex-row" : "flex-col sm:flex-row sm:items-stretch")}>
        <label htmlFor={isFooter ? "footer-email" : "newsletter-email"} className="sr-only">
          Email address
        </label>
        <input
          id={isFooter ? "footer-email" : "newsletter-email"}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          placeholder="you@example.com"
          autoComplete="email"
          className={cn(
            "min-w-0 flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/30",
            isFooter
              ? "border-zinc-700/80 bg-zinc-800/80 text-white placeholder:text-zinc-500"
              : "border-white/20 bg-white/95 text-foreground placeholder:text-zinc-400",
          )}
        />
        <Button
          type="submit"
          className={cn(
            "shrink-0 rounded-xl",
            isFooter ? "bg-accent hover:bg-accent-hover" : "bg-white text-accent hover:bg-zinc-50",
          )}
        >
          Subscribe
        </Button>
      </div>
      {error && (
        <p className={cn("mt-2 text-xs", isFooter ? "text-red-400" : "text-red-200")} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
