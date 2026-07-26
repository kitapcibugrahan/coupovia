"use client";

import { motion } from "framer-motion";
import type { Coupon } from "@/app/lib/coupons";
import { Section, SectionGrid, SectionGlow } from "@/app/components/ui/Section";
import { CopyCodeButton } from "@/app/components/ui/CopyCodeButton";
import { LinkButton } from "@/app/components/ui/Button";
import { Stagger, StaggerItem } from "./motion";
import { StoreLogo } from "./store-logos";
import { cardHover } from "@/app/lib/motion";

function ExpirationBadge({ expires, daysLeft }: { expires: string; daysLeft: number }) {
  const urgent = daysLeft <= 2;
  const soon = daysLeft <= 5;

  return (
    <span
      className={
        urgent
          ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-600 ring-1 ring-red-500/20 dark:text-red-400"
          : soon
            ? "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-500/20 dark:text-amber-400"
            : "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border"
      }
    >
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      {expires}
    </span>
  );
}

function CouponCard({ store, storeId, title, code, discount, expires, daysLeft }: Coupon) {
  return (
    <motion.article
      whileHover={cardHover}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface/80 shadow-card backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-accent/20 hover:shadow-card-hover"
    >
      <div className="absolute -left-3 top-[58%] z-10 h-6 w-6 -translate-y-1/2 rounded-full border border-border bg-background shadow-xs" />
      <div className="absolute -right-3 top-[58%] z-10 h-6 w-6 -translate-y-1/2 rounded-full border border-border bg-background shadow-xs" />

      <div className="relative flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-lg bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
              {discount}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              Verified
            </span>
          </div>
          <ExpirationBadge expires={expires} daysLeft={daysLeft} />
        </div>

        <div className="mt-6 flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted p-3 transition-transform duration-300 group-hover:scale-[1.02]">
            <StoreLogo id={storeId} className="max-h-9 max-w-full" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-muted-foreground transition-colors group-hover:text-accent">
              {store}
            </p>
            <h3 className="mt-1 text-lg font-semibold leading-snug text-foreground">{title}</h3>
          </div>
        </div>
      </div>

      <div className="relative border-t border-dashed border-border px-6 py-5 sm:px-7">
        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Coupon code
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-accent/25 bg-accent-muted/40 px-5 py-3.5">
            <code className="truncate font-mono text-xl font-semibold tracking-[0.15em] text-accent sm:text-2xl">
              {code}
            </code>
          </div>
          <CopyCodeButton code={code} className="rounded-xl sm:min-w-[140px]" />
        </div>
      </div>
    </motion.article>
  );
}

export default function LatestCoupons({ coupons }: { coupons: Coupon[] }) {
  return (
    <Section id="coupons" background="muted" aria-labelledby="coupons-heading">
      <SectionGlow />

      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 id="coupons-heading" className="text-3xl font-semibold tracking-tight text-foreground sm:text-[2.5rem] sm:leading-tight">
            Latest Coupons
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Fresh deals added and verified by our community.
          </p>
        </div>
        <LinkButton href="#" variant="ghost" className="gap-1.5 px-0 hover:bg-transparent">
          View all coupons
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </LinkButton>
      </div>

      <SectionGrid>
        <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7">
          {coupons.map((coupon) => (
            <StaggerItem key={coupon.id} className="h-full">
              <CouponCard {...coupon} />
            </StaggerItem>
          ))}
        </Stagger>
      </SectionGrid>
    </Section>
  );
}
