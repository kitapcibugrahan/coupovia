"use client";

import { Section } from "@/app/components/ui/Section";
import { LinkButton } from "@/app/components/ui/Button";
import { fadeInUp, scaleIn, transition, viewport } from "@/app/lib/motion";
import { motion } from "framer-motion";

export default function CtaBanner() {
  return (
    <Section id="submit" spacing="compact" aria-labelledby="cta-heading">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        variants={scaleIn}
        transition={transition}
        className="relative overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-accent to-accent-hover px-8 py-14 text-center shadow-card sm:px-16 sm:py-16"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.12),transparent_60%)]" />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          variants={fadeInUp}
          transition={{ ...transition, delay: 0.1 }}
          className="relative"
        >
          <h2 id="cta-heading" className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Have a coupon to share?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-violet-100/90">
            Help the community save. Submit your verified coupon codes and earn recognition.
          </p>
          <LinkButton
            href="#"
            variant="secondary"
            className="mt-8 bg-white text-accent hover:bg-violet-50"
          >
            Submit Coupon
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </LinkButton>
        </motion.div>
      </motion.div>
    </Section>
  );
}
