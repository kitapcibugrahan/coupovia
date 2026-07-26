"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Section, SectionGrid, SectionHeader, SectionGlow } from "@/app/components/ui/Section";
import { GlassCard } from "@/app/components/ui/GlassCard";
import { fadeInUp, transition, viewport } from "@/app/lib/motion";

const testimonials = [
  {
    id: 1,
    name: "Ayşe Kaya",
    role: "Fashion enthusiast",
    company: "Trendyol",
    quote:
      "I saved over ₺800 last month using Coupovia codes. Every Trendyol coupon worked on the first try — no more hunting through expired deals.",
    initials: "AK",
    accent: "from-violet-500 to-purple-600",
  },
  {
    id: 2,
    name: "Mehmet Yılmaz",
    role: "Tech buyer",
    company: "Hepsiburada",
    quote:
      "Found a verified Hepsiburada code in seconds before Black Friday. The copy button and verified badges make this my go-to deals site.",
    initials: "MY",
    accent: "from-indigo-500 to-violet-600",
  },
  {
    id: 3,
    name: "Zeynep Arslan",
    role: "Online shopper",
    company: "Amazon TR",
    quote:
      "Coupovia is beautifully simple. I browse stores, copy a code, and checkout — done. Saved ₺320 on electronics this week alone.",
    initials: "ZA",
    accent: "from-purple-500 to-fuchsia-600",
  },
  {
    id: 4,
    name: "Can Demir",
    role: "Deal hunter",
    company: "N11",
    quote:
      "The expiration badges are a lifesaver. I always know which N11 codes are still active. Best coupon aggregator in Türkiye, hands down.",
    initials: "CD",
    accent: "from-violet-600 to-indigo-600",
  },
  {
    id: 5,
    name: "Elif Şahin",
    role: "Home & living",
    company: "MediaMarkt",
    quote:
      "Used a MediaMarkt code from Deal of the Day and got 25% off a TV. The countdown timer pushed me to act — brilliant feature.",
    initials: "EŞ",
    accent: "from-fuchsia-500 to-violet-600",
  },
  {
    id: 6,
    name: "Burak Tekin",
    role: "Gadget lover",
    company: "Teknosa",
    quote:
      "Six stores, one place. Coupovia replaced five bookmark folders for me. Clean UI, real savings, and codes that actually work.",
    initials: "BT",
    accent: "from-purple-600 to-violet-700",
  },
];

function StarRating() {
  return (
    <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className="h-4 w-4 text-amber-400 sm:h-[18px] sm:w-[18px]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

function Avatar({ initials, accent }: { initials: string; accent: string }) {
  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-sm font-bold text-white shadow-lg shadow-violet-500/20 ring-2 ring-white dark:ring-zinc-800 sm:h-14 sm:w-14 sm:text-base`}
    >
      {initials}
    </div>
  );
}

function TestimonialCard({
  name,
  role,
  company,
  quote,
  initials,
  accent,
}: (typeof testimonials)[number]) {
  return (
    <GlassCard hover={false} className="h-full" padding="lg">
      <div className="relative flex flex-1 flex-col">
        <svg className="h-8 w-8 text-accent/25" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.29l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179Zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.29l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179Z" />
        </svg>

        <StarRating />

        <blockquote className="mt-5 flex-1 text-base leading-relaxed text-foreground/90 sm:text-[17px]">
          &ldquo;{quote}&rdquo;
        </blockquote>

        <div className="mt-7 flex items-center gap-4 border-t border-border pt-6">
          <Avatar initials={initials} accent={accent} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{name}</p>
            <p className="truncate text-sm text-muted-foreground">{role}</p>
            <p className="mt-0.5 truncate text-sm font-medium text-accent">{company}</p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

function useVisibleCount() {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const update = () => {
      if (window.matchMedia("(min-width: 1024px)").matches) setCount(3);
      else if (window.matchMedia("(min-width: 640px)").matches) setCount(2);
      else setCount(1);
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return count;
}

export default function Testimonials() {
  const visibleCount = useVisibleCount();
  const maxIndex = Math.max(0, testimonials.length - visibleCount);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = Math.min(index, maxIndex);

  const goTo = useCallback(
    (next: number) => {
      setIndex(((next % (maxIndex + 1)) + (maxIndex + 1)) % (maxIndex + 1));
    },
    [maxIndex],
  );

  const next = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);
  const prev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [next, paused]);

  const slidePercent = 100 / visibleCount;

  return (
    <Section id="testimonials" background="muted" aria-labelledby="testimonials-heading">
      <SectionGlow />

      <SectionHeader
        badge="Customer stories"
        title="Loved by shoppers across Türkiye"
        description="Real reviews from people who save every day with Coupovia."
        titleId="testimonials-heading"
      />

      <SectionGrid>
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Slider track */}
          <div className="overflow-hidden">
            <motion.div
              className="flex"
              animate={{ x: `-${safeIndex * slidePercent}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
            >
              {testimonials.map((item) => (
                <div
                  key={item.id}
                  className="w-full shrink-0 px-2 sm:px-3"
                  style={{ width: `${slidePercent}%` }}
                >
                  <TestimonialCard {...item} />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Controls */}
          <div className="mt-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonials"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-accent shadow-xs transition-colors hover:border-accent/30 hover:bg-accent-muted"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonials"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-accent shadow-xs transition-colors hover:border-accent/30 hover:bg-accent-muted"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className="group p-1"
                >
                  <motion.span
                    animate={{
                      width: i === safeIndex ? 28 : 8,
                      backgroundColor: i === safeIndex ? "var(--accent)" : "color-mix(in srgb, var(--accent) 25%, transparent)",
                    }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="block h-2 rounded-full"
                  />
                </button>
              ))}
            </div>

            <p className="hidden text-sm text-muted-foreground sm:block">
              {safeIndex + 1} / {maxIndex + 1}
            </p>
          </div>
        </div>

        {/* Trust strip */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          variants={fadeInUp}
          transition={{ ...transition, delay: 0.15 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <span className="font-semibold text-accent">4.9</span> average rating
          </span>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />
          <span>6,000+ reviews</span>
          <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />
          <span>Verified shoppers</span>
        </motion.div>
      </SectionGrid>
    </Section>
  );
}
