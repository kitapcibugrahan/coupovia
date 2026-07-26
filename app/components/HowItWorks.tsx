"use client";

import { motion } from "framer-motion";
import { Section, SectionGrid, SectionHeader, SectionGlow } from "@/app/components/ui/Section";
import { GlassCard } from "@/app/components/ui/GlassCard";
import { Stagger, StaggerItem } from "./motion";
import { cardHover } from "@/app/lib/motion";

const steps = [
  {
    number: 1,
    title: "Browse stores",
    description:
      "Explore hundreds of verified retailers across Türkiye — fashion, electronics, travel, and more.",
    Illustration: BrowseIllustration,
  },
  {
    number: 2,
    title: "Copy coupon",
    description:
      "Grab verified coupon codes with one click. Every code is checked before it goes live.",
    Illustration: CopyIllustration,
  },
  {
    number: 3,
    title: "Save money",
    description:
      "Apply your code at checkout and watch the savings add up. It's that simple.",
    Illustration: SaveIllustration,
  },
];

function BrowseIllustration() {
  return (
    <svg viewBox="0 0 200 140" fill="none" className="h-full w-full" aria-hidden>
      <rect x="20" y="24" width="160" height="92" rx="12" fill="white" fillOpacity="0.9" stroke="#E9D5FF" strokeWidth="1.5" />
      <rect x="32" y="36" width="60" height="8" rx="4" fill="#EDE9FE" />
      <rect x="32" y="52" width="136" height="6" rx="3" fill="#F5F3FF" />
      <rect x="32" y="66" width="40" height="40" rx="8" fill="#7C3AED" fillOpacity="0.12" stroke="#C4B5FD" strokeWidth="1" />
      <rect x="80" y="66" width="40" height="40" rx="8" fill="#7C3AED" fillOpacity="0.12" stroke="#C4B5FD" strokeWidth="1" />
      <rect x="128" y="66" width="40" height="40" rx="8" fill="#7C3AED" fillOpacity="0.12" stroke="#C4B5FD" strokeWidth="1" />
      <circle cx="52" cy="86" r="8" fill="#7C3AED" fillOpacity="0.25" />
      <circle cx="100" cy="86" r="8" fill="#7C3AED" fillOpacity="0.25" />
      <circle cx="148" cy="86" r="8" fill="#7C3AED" fillOpacity="0.25" />
      <path d="M72 76h8M96 76h8M120 76h8" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" />
      <motion.circle
        cx="100"
        cy="18"
        r="6"
        fill="#7C3AED"
        animate={{ y: [0, 3, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

function CopyIllustration() {
  return (
    <svg viewBox="0 0 200 140" fill="none" className="h-full w-full" aria-hidden>
      <rect x="48" y="20" width="104" height="100" rx="10" fill="white" fillOpacity="0.9" stroke="#E9D5FF" strokeWidth="1.5" />
      <rect x="60" y="36" width="80" height="10" rx="5" fill="#EDE9FE" />
      <rect x="60" y="56" width="80" height="32" rx="8" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="100" y="77" textAnchor="middle" fill="#7C3AED" fontSize="13" fontWeight="700" fontFamily="monospace">
        SAVE20
      </text>
      <motion.rect
        x="68"
        y="98"
        width="64"
        height="12"
        rx="6"
        fill="#7C3AED"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.g
        animate={{ x: [0, 4, 0], y: [0, -2, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="130" y="68" width="28" height="28" rx="6" fill="#7C3AED" fillOpacity="0.15" stroke="#7C3AED" strokeWidth="1.5" />
        <path d="M138 82l6 6 12-12" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  );
}

function SaveIllustration() {
  return (
    <svg viewBox="0 0 200 140" fill="none" className="h-full w-full" aria-hidden>
      <ellipse cx="100" cy="118" rx="56" ry="8" fill="#7C3AED" fillOpacity="0.08" />
      <rect x="52" y="44" width="96" height="68" rx="14" fill="white" fillOpacity="0.9" stroke="#E9D5FF" strokeWidth="1.5" />
      <path d="M52 58h96" stroke="#EDE9FE" strokeWidth="1.5" />
      <circle cx="68" cy="52" r="4" fill="#FCA5A5" />
      <circle cx="80" cy="52" r="4" fill="#FDE68A" />
      <circle cx="92" cy="52" r="4" fill="#86EFAC" />
      <text x="100" y="88" textAnchor="middle" fill="#7C3AED" fontSize="28" fontWeight="800" fontFamily="system-ui">
        -25%
      </text>
      <motion.g
        animate={{ y: [0, -4, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="148" cy="48" r="18" fill="#10B981" fillOpacity="0.15" stroke="#10B981" strokeWidth="1.5" />
        <text x="148" y="53" textAnchor="middle" fill="#059669" fontSize="14" fontWeight="700">
          ₺
        </text>
      </motion.g>
      <motion.path
        d="M72 100c8-6 16-6 24 0s16 6 24 0"
        stroke="#A78BFA"
        strokeWidth="2"
        strokeLinecap="round"
        animate={{ pathLength: [0.3, 1, 0.3] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

function TimelineArrow({ direction }: { direction: "horizontal" | "vertical" }) {
  const isHorizontal = direction === "horizontal";
  const gradientId = `arrow-gradient-${direction}`;

  return (
    <div
      className={
        isHorizontal
          ? "flex shrink-0 items-center justify-center self-center px-1 pt-20"
          : "flex items-center justify-center py-3"
      }
      aria-hidden
    >
      <svg
        viewBox={isHorizontal ? "0 0 80 24" : "0 0 24 80"}
        className={isHorizontal ? "h-6 w-16 xl:w-20" : "h-16 w-6"}
        fill="none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <motion.path
          d={isHorizontal ? "M4 12h56" : "M12 4v56"}
          stroke={`url(#${gradientId})`}
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        />
        <motion.path
          d={isHorizontal ? "M52 6l8 6-8 6" : "M6 52l6 8 6-8"}
          stroke={`url(#${gradientId})`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ opacity: 0, x: isHorizontal ? -8 : 0, y: isHorizontal ? 0 : -8 }}
          whileInView={{ opacity: 1, x: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.8 }}
        />
        <motion.circle
          cx={isHorizontal ? "32" : "12"}
          cy={isHorizontal ? "12" : "32"}
          r="3"
          fill="#7C3AED"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}

function StepCard({
  number,
  title,
  description,
  Illustration,
}: (typeof steps)[number]) {
  return (
    <StaggerItem className="relative flex-1">
      <motion.article whileHover={cardHover} className="h-full">
        <GlassCard className="h-full" padding="lg">
        <div className="relative mb-6 flex items-center gap-4 lg:justify-center">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white shadow-sm lg:h-14 lg:w-14 lg:text-base">
            {number}
          </div>
          <div className="h-px flex-1 bg-gradient-to-r from-border to-transparent lg:hidden" />
        </div>

        <div className="relative mb-6 flex h-36 items-center justify-center overflow-hidden rounded-xl border border-border bg-accent-muted/40 p-4 sm:h-40">
          <Illustration />
        </div>

        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
        </GlassCard>
      </motion.article>
    </StaggerItem>
  );
}

export default function HowItWorks() {
  return (
    <Section id="how-it-works" background="muted" aria-labelledby="how-heading">
      <SectionGlow />

      <SectionHeader
        badge="Simple process"
        title="How It Works"
        description="Start saving in three simple steps — no sign-up required."
        titleId="how-heading"
      />

      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto mt-16 hidden h-px max-w-4xl origin-left bg-gradient-to-r from-transparent via-accent/25 to-transparent lg:block"
      />

      <SectionGrid className="mt-14 lg:mt-16">
        <Stagger className="relative flex flex-col lg:hidden">
          {steps.map((step, index) => (
            <div key={step.number}>
              <StepCard {...step} />
              {index < steps.length - 1 && <TimelineArrow direction="vertical" />}
            </div>
          ))}
        </Stagger>

        <Stagger className="relative hidden items-start lg:flex">
          {steps.map((step, index) => (
            <div key={step.number} className="flex flex-1 items-start">
              <StepCard {...step} />
              {index < steps.length - 1 && <TimelineArrow direction="horizontal" />}
            </div>
          ))}
        </Stagger>
      </SectionGrid>
    </Section>
  );
}
