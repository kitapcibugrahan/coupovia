"use client";

import { motion } from "framer-motion";
import { Section, SectionHeader } from "@/app/components/ui/Section";
import { NewsletterForm } from "@/app/components/ui/NewsletterForm";
import { scaleIn, transition, viewport } from "@/app/lib/motion";

export default function Newsletter() {
  return (
    <Section id="newsletter" spacing="compact">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        variants={scaleIn}
        transition={transition}
        className="relative overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-accent via-accent-hover to-accent px-6 py-14 shadow-card sm:px-12 sm:py-16 lg:px-16"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.12),transparent_50%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-black/10 blur-3xl"
          aria-hidden
        />

        <div className="relative mx-auto max-w-2xl text-center">
          <SectionHeader
            badge="Newsletter"
            title="Never miss a discount."
            description="Get the best verified deals and exclusive codes delivered straight to your inbox — free, weekly."
            inverse
          />

          <NewsletterForm variant="banner" className="mx-auto mt-10 max-w-lg" />

          <p className="mt-4 text-xs text-white/70 sm:text-sm">No spam, ever. Unsubscribe anytime.</p>
        </div>
      </motion.div>
    </Section>
  );
}
