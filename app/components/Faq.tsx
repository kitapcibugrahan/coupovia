"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/app/lib/cn";
import { faqs } from "@/app/lib/faqs";
import { Section, SectionGlow, SectionHeader } from "@/app/components/ui/Section";
import { Stagger, StaggerItem } from "./motion";

function FaqItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-surface/80 shadow-card backdrop-blur-xl transition-colors duration-300",
        isOpen ? "border-accent/25 shadow-card-hover" : "border-border/80 hover:border-border",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left sm:px-7 sm:py-6"
      >
        <span
          className={cn(
            "text-base font-semibold transition-colors duration-300 sm:text-lg",
            isOpen ? "text-accent" : "text-foreground",
          )}
        >
          {question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300",
            isOpen ? "bg-accent text-white" : "border border-border bg-surface-muted text-accent",
          )}
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-6 pb-5 pt-1 sm:px-7 sm:pb-6">
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Section id="faq" aria-labelledby="faq-heading">
      <SectionGlow />

      <div className="grid gap-12 lg:grid-cols-5 lg:items-start lg:gap-16">
        <div className="text-center lg:col-span-2 lg:text-left">
          <SectionHeader
            badge="FAQ"
            title="Frequently asked questions"
            titleId="faq-heading"
            description="Everything you need to know about finding, using, and sharing coupons on Coupovia."
            align="left"
          />
          <p className="mt-6 hidden text-sm text-muted-foreground lg:block">
            Still have questions?{" "}
            <a href="#" className="font-semibold text-accent transition-colors hover:text-accent-hover">
              Contact our team
            </a>
          </p>
        </div>

        <Stagger className="space-y-4 lg:col-span-3">
          {faqs.map((faq, index) => (
            <StaggerItem key={faq.question}>
              <FaqItem
                question={faq.question}
                answer={faq.answer}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              />
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <p className="mt-10 text-center text-sm text-muted-foreground lg:hidden">
        Still have questions?{" "}
        <a href="#" className="font-semibold text-accent transition-colors hover:text-accent-hover">
          Contact our team
        </a>
      </p>
    </Section>
  );
}
