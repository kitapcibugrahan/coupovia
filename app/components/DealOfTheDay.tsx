"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { featuredDeal } from "@/app/lib/coupons";
import { CopyCodeButton } from "@/app/components/ui/CopyCodeButton";
import { Section, SectionHeader } from "@/app/components/ui/Section";
import { StoreLogo } from "./store-logos";
import { fadeInUp, transition, viewport } from "@/app/lib/motion";

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());

      setTimeLeft({
        hours: Math.floor(diff / 3_600_000),
        minutes: Math.floor((diff % 3_600_000) / 60_000),
        seconds: Math.floor((diff % 60_000) / 1_000),
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return timeLeft;
}

function TimeBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-xl font-semibold tabular-nums text-white backdrop-blur-sm sm:h-16 sm:w-16 sm:text-2xl">
        {String(value).padStart(2, "0")}
      </div>
      <span className="mt-2 text-[10px] font-medium uppercase tracking-wider text-violet-200/80 sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export default function DealOfTheDay() {
  const { hours, minutes, seconds } = useCountdown();
  const deal = featuredDeal;

  return (
    <Section
      id="deal-of-the-day"
      spacing="compact"
      background="none"
      className="relative bg-zinc-950 text-white"
      aria-labelledby="deal-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-90"
          style={{
            background:
              "linear-gradient(135deg, #1e1035 0%, var(--accent) 45%, #4c1d95 100%)",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.08),transparent_55%)]" />
      </div>

      <SectionHeader
        badge="Daily pick"
        title="Deal of the Day"
        description="One exclusive offer — refreshed every 24 hours"
        inverse
        titleId="deal-heading"
      />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        variants={fadeInUp}
        transition={{ ...transition, delay: 0.08 }}
        className="relative mt-12 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8 lg:p-10"
      >
        <div className="absolute -left-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 rounded-full border border-white/10 bg-zinc-950" />
        <div className="absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 rounded-full border border-white/10 bg-zinc-950" />

        <div className="absolute right-6 top-6 sm:right-8 sm:top-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-950">
            Featured
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="pt-8 sm:pt-0">
            <div className="inline-flex rounded-xl border border-white/15 bg-white px-4 py-3">
              <StoreLogo id={deal.storeId} className="max-h-8 max-w-[120px]" />
            </div>

            <span className="mt-6 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-semibold uppercase tracking-wide text-accent">
              {deal.discount}
            </span>

            <h3 className="mt-5 text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">
              {deal.title}
            </h3>
            {deal.description && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-violet-100/80 sm:text-base">
                {deal.description}
              </p>
            )}
            <p className="mt-2 text-sm font-medium text-violet-200/70">{deal.store}</p>
          </div>

          <div className="flex flex-col gap-6 rounded-xl border border-white/10 bg-black/20 p-6 sm:p-8">
            <div>
              <p className="text-center text-xs font-semibold uppercase tracking-[0.15em] text-violet-200/80">
                Offer expires in
              </p>
              <div className="mt-4 flex items-center justify-center gap-3 sm:gap-4">
                <TimeBlock value={hours} label="Hours" />
                <span className="text-2xl font-light text-white/30">:</span>
                <TimeBlock value={minutes} label="Min" />
                <span className="text-2xl font-light text-white/30">:</span>
                <TimeBlock value={seconds} label="Sec" />
              </div>
            </div>

            <div className="border-t border-white/10 pt-6">
              <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-violet-200/80">
                Your coupon code
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/5 px-5 py-4">
                  <code className="font-mono text-2xl font-semibold tracking-[0.18em] text-white sm:text-3xl">
                    {deal.code}
                  </code>
                </div>
                <CopyCodeButton
                  code={deal.code}
                  size="lg"
                  className="rounded-xl !bg-white !text-accent hover:!bg-violet-50"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
}
