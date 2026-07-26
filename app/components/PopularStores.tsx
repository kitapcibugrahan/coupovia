"use client";

import type { ReactNode } from "react";
import { Section, SectionGrid, SectionGlow, SectionHeader } from "@/app/components/ui/Section";
import { GlassCard } from "@/app/components/ui/GlassCard";
import { LinkButton } from "@/app/components/ui/Button";
import type { FeaturedStore } from "@/app/lib/stores";
import { Stagger, StaggerItem } from "./motion";
import { StoreLogo } from "./store-logos";

function StatItem({
  icon,
  label,
  value,
  accent = false,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border/80 bg-surface-muted/60 px-4 py-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="text-accent">{icon}</span>
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className={`mt-1.5 text-lg font-semibold tabular-nums ${accent ? "text-accent" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  );
}

type PopularStoresProps = {
  stores: FeaturedStore[];
};

export default function PopularStores({ stores }: PopularStoresProps) {
  return (
    <Section id="stores" background="muted">
      <SectionGlow className="opacity-60" />

      <SectionHeader
        title="Popular Stores"
        description="Shop smarter at Türkiye's most-loved online retailers."
      />

      <SectionGrid>
        <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {stores.map((store) => (
            <StaggerItem key={store.id} className="h-full">
              <GlassCard className="flex h-full flex-col">
                <div className="mb-6 flex h-16 items-center rounded-xl border border-border/80 bg-surface px-5 py-4 shadow-xs">
                  <StoreLogo id={store.storeId} className="max-h-9 max-w-[150px]" />
                </div>

                <span className="mb-3 inline-flex w-fit items-center rounded-full border border-accent/20 bg-accent-muted/60 px-3 py-1 text-xs font-semibold text-accent">
                  {store.category}
                </span>

                <h3 className="text-xl font-semibold tracking-tight text-foreground transition-colors duration-300 group-hover:text-accent">
                  {store.name}
                </h3>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <StatItem
                    icon={
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z" />
                      </svg>
                    }
                    label="Coupons"
                    value={store.couponCount}
                  />
                  <StatItem
                    icon={
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 0v-.375A.75.75 0 0 1 3 15h-.375M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z" />
                      </svg>
                    }
                    label="Avg. savings"
                    value={store.avgSavings}
                    accent
                  />
                </div>

                <div className="mt-7 pt-2">
                  <LinkButton
                    href={store.website ?? "#coupons"}
                    variant="secondary"
                    className="w-full rounded-xl"
                    {...(store.website ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    Visit Store
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </LinkButton>
                </div>
              </GlassCard>
            </StaggerItem>
          ))}
        </Stagger>
      </SectionGrid>
    </Section>
  );
}
