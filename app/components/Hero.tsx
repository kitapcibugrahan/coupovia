"use client";

import { type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/app/components/ui/Button";
import { fadeInUp, staggerContainer, transition } from "@/app/lib/motion";

const features = [
  "En ucuz fiyat",
  "Banka kampanyaları",
  "Kuponlar",
  "Cashback",
];

export default function Hero() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("q") ?? "").trim();

    if (!query) return;

    router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <section
      className="relative flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center px-4 pb-16 pt-8 sm:px-6 sm:pb-24"
      aria-labelledby="hero-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-background">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% -10%, color-mix(in srgb, var(--accent) 6%, transparent), transparent 70%)",
          }}
        />
      </div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="mx-auto w-full max-w-2xl text-center"
      >
        <motion.h1
          id="hero-heading"
          variants={fadeInUp}
          transition={transition}
          className="text-balance text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-[2.75rem] lg:text-[3.25rem]"
        >
          Türkiye&apos;nin AI Shopping Assistant&apos;ı
        </motion.h1>

        <motion.p
          variants={fadeInUp}
          transition={transition}
          className="mx-auto mt-5 max-w-md text-pretty text-lg text-muted-foreground sm:mt-6 sm:text-xl"
        >
          Ne satın almak istiyorsun?
        </motion.p>

        <motion.form
          variants={fadeInUp}
          transition={transition}
          role="search"
          aria-label="Ürün ara"
          onSubmit={handleSubmit}
          className="mx-auto mt-10 w-full sm:mt-12"
        >
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-sm transition-shadow focus-within:border-accent/30 focus-within:shadow-md">
            <label htmlFor="hero-search" className="sr-only">
              Ne satın almak istiyorsun?
            </label>
            <input
              id="hero-search"
              type="search"
              name="q"
              placeholder="Örneğin: Dyson V15, iPhone 17 Pro, PS5"
              autoComplete="off"
              className="w-full bg-transparent px-5 py-5 text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:px-6 sm:py-6 sm:text-lg"
            />
            <div className="border-t border-border/60 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
              <Button type="submit" className="w-full py-3.5 text-[15px] sm:py-4">
                En iyi teklifi bul
              </Button>
            </div>
          </div>
        </motion.form>

        <motion.ul
          variants={fadeInUp}
          transition={transition}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 sm:mt-10 sm:gap-x-7"
          aria-label="Özellikler"
        >
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <svg
                className="h-4 w-4 shrink-0 text-accent"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.5}
                stroke="currentColor"
                aria-hidden
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              {feature}
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
