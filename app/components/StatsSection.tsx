"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Section, SectionGrid, SectionGlow, SectionHeader } from "@/app/components/ui/Section";
import { GlassCard } from "@/app/components/ui/GlassCard";
import { springSoft, staggerContainer, staggerItem } from "@/app/lib/motion";

const stats = [
  {
    value: 500,
    suffix: "+",
    label: "Active coupons",
    description: "Verified and ready to use",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a3.001 3.001 0 0 0 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3.001 3.001 0 0 0 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
      </svg>
    ),
  },
  {
    value: 200,
    suffix: "+",
    label: "Partner stores",
    description: "Top retailers across Türkiye",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.244a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z" />
      </svg>
    ),
  },
  {
    value: 50,
    suffix: "K+",
    label: "Codes copied",
    description: "By shoppers this month",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 1.927-.184" />
      </svg>
    ),
  },
];

function useCountUp(target: number, active: boolean, delay = 0, duration = 2000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) return;

    let frame: number;
    let startTime: number | null = null;
    const delayMs = delay;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime - delayMs;

      if (elapsed < 0) {
        frame = requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.round(eased * target));

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, delay, duration]);

  return count;
}

function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -48px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

function StatCard({
  value,
  suffix,
  label,
  description,
  icon,
  active,
  index,
}: (typeof stats)[number] & { active: boolean; index: number }) {
  const count = useCountUp(value, active, index * 120);

  return (
    <motion.div variants={staggerItem} transition={springSoft}>
      <GlassCard className="flex flex-col items-center text-center">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl border border-border/80 bg-accent-muted/50 text-accent">
          {icon}
        </div>

        <p className="text-4xl font-semibold tabular-nums tracking-tight text-accent sm:text-5xl">
          {count.toLocaleString()}
          <span className="text-accent/70">{suffix}</span>
        </p>

        <h3 className="mt-3 text-base font-semibold text-foreground sm:text-lg">{label}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      </GlassCard>
    </motion.div>
  );
}

export default function StatsSection() {
  const { ref, inView } = useInView(0.2);

  return (
    <Section>
      <SectionGlow />

      <SectionHeader
        title="Trusted by shoppers nationwide"
        description="Real numbers from a growing community of deal hunters."
      />

      <SectionGrid>
        <div ref={ref}>
          <motion.div
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            variants={staggerContainer}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {stats.map((stat, index) => (
              <StatCard key={stat.label} {...stat} active={inView} index={index} />
            ))}
          </motion.div>
        </div>
      </SectionGrid>
    </Section>
  );
}
