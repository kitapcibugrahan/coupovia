"use client";

import { motion } from "framer-motion";
import { Section, SectionGrid } from "@/app/components/ui/Section";
import { Stagger, StaggerItem } from "./motion";

const trendingSearches = [
  "Nike",
  "Adidas",
  "Apple",
  "Amazon",
  "Trendyol",
  "Hepsiburada",
  "MediaMarkt",
];

function TrendingIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
    </svg>
  );
}

function handleSearch(keyword: string) {
  const input = document.getElementById("hero-search") as HTMLInputElement | null;
  if (input) {
    input.value = keyword;
    input.focus();
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  window.location.hash = "coupons";
}

export default function TrendingSearches() {
  return (
    <Section id="trending" spacing="compact" background="muted" bordered aria-labelledby="trending-heading">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-center sm:text-left">
          <h2 id="trending-heading" className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Trending Searches
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Popular keywords shoppers are searching right now
          </p>
        </div>
        <div className="hidden items-center gap-1.5 text-xs font-medium text-accent sm:flex">
          <TrendingIcon />
          Updated live
        </div>
      </div>

      <SectionGrid className="mt-8">
        <Stagger className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          {trendingSearches.map((keyword) => (
            <StaggerItem key={keyword}>
              <motion.button
                type="button"
                onClick={() => handleSearch(keyword)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="group inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground shadow-xs transition-colors hover:border-accent/30 hover:bg-accent-muted hover:text-accent"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-muted text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                  <TrendingIcon className="h-3 w-3" />
                </span>
                {keyword}
              </motion.button>
            </StaggerItem>
          ))}
        </Stagger>
      </SectionGrid>
    </Section>
  );
}
