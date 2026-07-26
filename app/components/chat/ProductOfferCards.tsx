"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { LinkButton } from "@/app/components/ui/Button";
import { OfferPriceHistoryChart } from "@/app/components/chat/OfferPriceHistoryChart";
import { StoreLogo, type StoreId } from "@/app/components/store-logos";
import { AnalyticsEvents, trackEvent } from "@/app/lib/analytics/track";
import { buildProductPurchasePath } from "@/lib/affiliate/purchaseLink";
import type { ProductOffer, ProductOfferBadge, ProductPriceHistory } from "@/lib/ai/types";
import { cn } from "@/app/lib/cn";
import { transitionFast } from "@/app/lib/motion";

const STORE_IDS = new Set<StoreId>(["trendyol", "hepsiburada", "mediamarkt", "teknosa", "amazon"]);

const BADGE_STYLES: Record<ProductOfferBadge, string> = {
  Recommended: "bg-accent text-white shadow-sm shadow-accent/25",
  Alternative: "bg-surface-muted text-muted-foreground ring-1 ring-border/60",
};

const STORE_DISPLAY_NAMES: Record<string, string> = {
  amazon: "Amazon TR",
  mediamarkt: "MediaMarkt",
  trendyol: "Trendyol",
  hepsiburada: "Hepsiburada",
  teknosa: "Teknosa",
};

function toStoreId(store: string): StoreId {
  return STORE_IDS.has(store as StoreId) ? (store as StoreId) : "mediamarkt";
}

function StockStatus({ inStock }: { inStock?: boolean }) {
  if (inStock === undefined) {
    return null;
  }

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        inStock
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
      )}
    >
      {inStock ? "In stock" : "Out of stock"}
    </span>
  );
}

function RankBadge({ rank, isRecommended }: { rank: number; isRecommended?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-semibold",
        isRecommended
          ? "bg-white/90 text-accent shadow-sm"
          : "bg-surface-muted text-muted-foreground ring-1 ring-border/60",
      )}
    >
      #{rank}
    </span>
  );
}

function formatTryPrice(price: number): string {
  return `₺${price.toLocaleString("tr-TR")}`;
}

function formatUpdatedAt(value?: string): string | null {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function PriceHistoryStats({
  history,
  formattedCurrentPrice,
}: {
  history?: ProductPriceHistory;
  formattedCurrentPrice: string;
}) {
  if (!history?.lowestPrice && !history?.highestPrice && !history?.lastUpdated) {
    return null;
  }

  const lastUpdated = formatUpdatedAt(history.lastUpdated);

  return (
    <div className="mb-4 grid gap-2 rounded-2xl border border-border/60 bg-surface-muted/40 p-3 text-xs">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <p className="text-muted-foreground">Current</p>
          <p className="mt-0.5 font-medium text-foreground">{formattedCurrentPrice}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Lowest</p>
          <p className="mt-0.5 font-medium text-foreground">
            {history.lowestPrice != null ? formatTryPrice(history.lowestPrice) : "—"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Highest</p>
          <p className="mt-0.5 font-medium text-foreground">
            {history.highestPrice != null ? formatTryPrice(history.highestPrice) : "—"}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-muted-foreground">Last updated</p>
          <p className="mt-0.5 font-medium text-foreground">{lastUpdated ?? "—"}</p>
        </div>
      </div>
      {history.insight ? (
        <p className="border-t border-border/50 pt-2 text-muted-foreground">{history.insight}</p>
      ) : null}
    </div>
  );
}

type ProductOfferCardsProps = {
  offers: ProductOffer[];
};

export function ProductOfferCards({ offers }: ProductOfferCardsProps) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!offers.length || trackedRef.current) {
      return;
    }

    trackedRef.current = true;
    const recommendedOffer = offers.find((offer) => offer.isRecommended) ?? offers[0];

    trackEvent(AnalyticsEvents.RECOMMENDATION_SHOWN, {
      offer_count: offers.length,
      recommended_store: recommendedOffer?.store,
      recommended_rank: recommendedOffer?.recommendationRank,
    });
  }, [offers]);

  if (offers.length === 0) {
    return null;
  }

  const rankedOffers = [...offers].sort((left, right) => left.recommendationRank - right.recommendationRank);
  const recommendedOffer = rankedOffers.find((offer) => offer.isRecommended) ?? rankedOffers[0];
  const comparisonOffers = rankedOffers.filter((offer) => offer.id !== recommendedOffer.id);
  const comparedStores = [...new Set(rankedOffers.map((offer) => offer.store))];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitionFast}
      className="mx-auto flex w-full max-w-3xl flex-col gap-5 sm:gap-6"
    >
      {comparedStores.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-full text-xs font-medium text-muted-foreground sm:w-auto">Comparing</span>
          {comparedStores.map((store) => (
            <span
              key={store}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-surface px-2.5 py-1 text-xs text-foreground"
            >
              <StoreLogo id={toStoreId(store)} className="h-3.5 w-auto" />
              {STORE_DISPLAY_NAMES[store] ?? store}
            </span>
          ))}
        </div>
      ) : null}

      {recommendedOffer ? (
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">Our pick</p>
              <h3 className="text-base font-semibold text-foreground sm:text-lg">Top recommendation</h3>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground sm:max-w-[14rem] sm:text-right">
              Ranked by overall fit, not price alone
            </p>
          </div>
          <OfferCard offer={recommendedOffer} emphasized />
        </section>
      ) : null}

      {comparisonOffers.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-muted-foreground">Alternatives to compare</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {comparisonOffers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        </section>
      ) : null}

      <p className="px-1 text-center text-xs leading-relaxed text-muted-foreground">
        Coupovia may earn a commission from eligible purchases. Recommendations are generated
        independently.
      </p>
    </motion.div>
  );
}

function OfferCard({ offer, emphasized = false }: { offer: ProductOffer; emphasized?: boolean }) {
  const purchaseHref = buildProductPurchasePath({
    store: offer.store,
    title: offer.title,
    url: offer.url,
    recommendationRank: offer.recommendationRank,
  });

  const isRecommended = emphasized || offer.isRecommended;

  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[1.35rem] border bg-surface shadow-sm transition-shadow",
        isRecommended
          ? "border-accent/30 shadow-[0_10px_40px_rgba(124,58,237,0.1)] ring-1 ring-accent/15"
          : "border-border/60",
      )}
    >
      {isRecommended ? (
        <div className="border-b border-accent/15 bg-gradient-to-r from-accent/[0.08] via-accent/[0.04] to-transparent px-4 py-3 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <RankBadge rank={offer.recommendationRank} isRecommended />
            <div className="flex flex-wrap justify-end gap-1.5">
              {offer.badge ? (
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase",
                    BADGE_STYLES[offer.badge],
                  )}
                >
                  {offer.badge}
                </span>
              ) : null}
              <StockStatus inStock={offer.inStock} />
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {!isRecommended ? (
          <div className="mb-4 flex items-start justify-between gap-3">
            <RankBadge rank={offer.recommendationRank} isRecommended={offer.isRecommended} />
            <div className="flex flex-wrap justify-end gap-1.5">
              {offer.badge ? (
                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase",
                    BADGE_STYLES[offer.badge],
                  )}
                >
                  {offer.badge}
                </span>
              ) : null}
              <StockStatus inStock={offer.inStock} />
            </div>
          </div>
        ) : null}

        {offer.thumbnail ? (
          <div className="mb-4 overflow-hidden rounded-2xl border border-border/50 bg-surface-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={offer.thumbnail}
              alt=""
              className="aspect-[4/3] w-full object-contain p-3 sm:aspect-square sm:p-4"
            />
          </div>
        ) : null}

        <div className="mb-3 flex items-center gap-2.5 sm:mb-4 sm:gap-3">
          <StoreLogo id={toStoreId(offer.store)} className="h-6 w-auto sm:h-7" />
          <p className="text-sm font-medium text-foreground">
            {STORE_DISPLAY_NAMES[offer.store] ?? offer.store}
          </p>
        </div>

        <h3 className="mb-3 line-clamp-3 text-[15px] font-medium leading-snug text-foreground sm:mb-4 sm:line-clamp-2 sm:text-base">
          {offer.title}
        </h3>

        <PriceHistoryStats history={offer.priceHistory} formattedCurrentPrice={offer.formattedPrice} />

        <div className="mt-auto flex flex-col gap-3 border-t border-border/40 pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Price</p>
            <p
              className={cn(
                "mt-0.5 font-semibold tracking-tight text-foreground",
                offer.price != null ? "text-2xl sm:text-[1.75rem]" : "text-sm text-muted-foreground",
              )}
            >
              {offer.formattedPrice}
            </p>
          </div>
          <LinkButton
            href={purchaseHref}
            target="_blank"
            rel="noopener noreferrer"
            variant={isRecommended ? "primary" : "secondary"}
            onClick={() => {
              trackEvent(AnalyticsEvents.BUY_BUTTON_CLICKED, {
                store: offer.store,
                recommendation_rank: offer.recommendationRank,
                is_recommended: Boolean(isRecommended),
                price: offer.price ?? undefined,
              });
            }}
            className={cn(
              "w-full shrink-0 px-4 py-2.5 text-sm sm:w-auto",
              isRecommended ? "shadow-sm shadow-accent/20" : "",
            )}
          >
            {isRecommended ? "Buy Recommended" : "View Offer"}
          </LinkButton>
        </div>

        <OfferPriceHistoryChart
          productId={offer.productId}
          store={offer.store}
          storeLabel={STORE_DISPLAY_NAMES[offer.store] ?? offer.store}
        />
      </div>
    </article>
  );
}
