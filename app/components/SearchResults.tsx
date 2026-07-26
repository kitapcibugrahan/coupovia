"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LinkButton } from "@/app/components/ui/Button";
import PriceHistoryChart from "@/app/components/PriceHistoryChart";
import { StoreLogo } from "@/app/components/store-logos";
import type { ProductCashback, ProductCoupon, ProductOffer, SearchResult } from "@/app/lib/search";
import { fadeInUp, staggerContainer, transition } from "@/app/lib/motion";

type SearchResultsProps = {
  query: string;
  result: SearchResult;
  insight: string | null;
};

function StoreLogoBadge({ storeId, storeName }: { storeId: ProductOffer["store"]["storeId"]; storeName: string }) {
  if (storeId) {
    return <StoreLogo id={storeId} className="max-h-6 max-w-full" />;
  }

  return <span className="text-sm font-semibold text-foreground">{storeName.charAt(0)}</span>;
}

function OfferStoreBadge({ offer }: { offer: ProductOffer }) {
  return <StoreLogoBadge storeId={offer.store.storeId} storeName={offer.store.name} />;
}

function CouponStoreBadge({ coupon }: { coupon: ProductCoupon }) {
  return <StoreLogoBadge storeId={coupon.store.storeId} storeName={coupon.store.name} />;
}

function CashbackStoreBadge({ cashback }: { cashback: ProductCashback }) {
  return <StoreLogoBadge storeId={cashback.store.storeId} storeName={cashback.store.name} />;
}

export default function SearchResults({ query, result, insight }: SearchResultsProps) {
  const { product, offers, coupons, cashbackSites } = result;
  const bestOffer = offers[0] ?? null;
  const otherOffers = offers.slice(1);
  const pageTitle = product?.name ?? query;

  if (!query) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <p className="text-lg text-muted-foreground">Arama terimi girilmedi.</p>
        <Link
          href="/"
          className="mt-6 inline-flex text-sm font-medium text-accent transition-colors hover:text-accent-hover"
        >
          Ana sayfaya dön
        </Link>
      </div>
    );
  }

  return (
    <div className="relative px-4 pb-16 pt-8 sm:px-6 sm:pb-24 sm:pt-12">
      <div className="pointer-events-none absolute inset-0 -z-10">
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
        className="mx-auto w-full max-w-2xl"
      >
        <motion.header variants={fadeInUp} transition={transition}>
          <h1 className="text-balance text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[2.25rem]">
            {pageTitle}
          </h1>
        </motion.header>

        {!product ? (
          <motion.p
            variants={fadeInUp}
            transition={transition}
            className="mt-8 text-base text-muted-foreground sm:mt-10"
          >
            Bu ürün için sonuç bulunamadı.
          </motion.p>
        ) : (
          <>
            {insight && (
              <motion.section
                variants={fadeInUp}
                transition={transition}
                aria-labelledby="ai-insight-heading"
                className="mt-8 overflow-hidden rounded-2xl border border-border/80 bg-accent-muted/30 shadow-sm sm:mt-10"
              >
                <div className="border-b border-border/60 px-5 py-3.5 sm:px-6">
                  <h2 id="ai-insight-heading" className="text-sm font-medium text-foreground">
                    🤖 AI Shopping Insight
                  </h2>
                </div>

                <p className="px-5 py-5 text-[15px] leading-relaxed text-foreground sm:px-6 sm:py-6">
                  {insight}
                </p>
              </motion.section>
            )}

            <PriceHistoryChart productSlug={product.slug} />

            {offers.length === 0 ? (
              <motion.p
                variants={fadeInUp}
                transition={transition}
                className="mt-8 text-base text-muted-foreground sm:mt-10"
              >
                Bu ürün için henüz teklif yok.
              </motion.p>
            ) : (
              <>
                <motion.section
                  variants={fadeInUp}
                  transition={transition}
                  aria-labelledby="best-offer-heading"
                  className="mt-8 overflow-hidden rounded-2xl border border-accent/20 bg-surface shadow-sm sm:mt-10"
                >
                  <div className="border-b border-border/60 px-5 py-3.5 sm:px-6">
                    <h2 id="best-offer-heading" className="text-sm font-medium text-foreground">
                      🏆 Best Offer
                    </h2>
                  </div>

                  <div className="px-5 py-5 sm:px-6 sm:py-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-24 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted px-3">
                        <OfferStoreBadge offer={bestOffer!} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-muted-foreground">{bestOffer!.store.name}</p>
                        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                          {bestOffer!.formattedPrice}
                        </p>
                      </div>
                    </div>

                    <LinkButton href={`/go/${bestOffer!.id}`} className="mt-5 w-full py-3.5 text-[15px] sm:mt-6">
                      Mağazaya Git
                    </LinkButton>
                  </div>
                </motion.section>

                {otherOffers.length > 0 && (
                  <motion.section
                    variants={fadeInUp}
                    transition={transition}
                    aria-labelledby="other-offers-heading"
                    className="mt-6 overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-sm sm:mt-8"
                  >
                    <div className="border-b border-border/60 px-5 py-3.5 sm:px-6">
                      <h2 id="other-offers-heading" className="text-sm font-medium text-foreground">
                        Other Offers
                      </h2>
                    </div>

                    <ul className="divide-y divide-border/60">
                      {otherOffers.map((offer) => (
                        <li key={offer.id}>
                          <Link
                            href={`/go/${offer.id}`}
                            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-muted sm:px-6 sm:py-5"
                          >
                            <div className="flex min-w-0 items-center gap-4">
                              <div className="flex h-10 w-20 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted px-2.5">
                                <OfferStoreBadge offer={offer} />
                              </div>
                              <span className="truncate text-sm font-medium text-foreground sm:text-base">
                                {offer.store.name}
                              </span>
                            </div>
                            <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground sm:text-base">
                              {offer.formattedPrice}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.section>
                )}
              </>
            )}

            {coupons.length > 0 && (
              <motion.section
                variants={fadeInUp}
                transition={transition}
                aria-labelledby="coupons-heading"
                className="mt-6 overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-sm sm:mt-8"
              >
                <div className="border-b border-border/60 px-5 py-3.5 sm:px-6">
                  <h2 id="coupons-heading" className="text-sm font-medium text-foreground">
                    Coupons
                  </h2>
                </div>

                <ul className="divide-y divide-border/60">
                  {coupons.map((coupon) => (
                    <li key={coupon.id} className="px-5 py-4 sm:px-6 sm:py-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-20 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted px-2.5">
                          <CouponStoreBadge coupon={coupon} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground">{coupon.store.name}</p>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                Code
                              </p>
                              <p className="mt-0.5 font-mono text-sm font-semibold tracking-wide text-accent">
                                {coupon.code}
                              </p>
                            </div>

                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                Discount
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-foreground">
                                {coupon.formattedDiscount}
                                <span className="ml-1.5 font-normal capitalize text-muted-foreground">
                                  {coupon.discountType}
                                </span>
                              </p>
                            </div>

                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                                Expires
                              </p>
                              <p className="mt-0.5 text-sm text-foreground">{coupon.formattedExpires}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}

            {cashbackSites.length > 0 && (
              <motion.section
                variants={fadeInUp}
                transition={transition}
                aria-labelledby="cashback-heading"
                className="mt-6 overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-sm sm:mt-8"
              >
                <div className="border-b border-border/60 px-5 py-3.5 sm:px-6">
                  <h2 id="cashback-heading" className="text-sm font-medium text-foreground">
                    💰 Cashback
                  </h2>
                </div>

                <ul className="divide-y divide-border/60">
                  {cashbackSites.map((cashback) => (
                    <li key={cashback.id}>
                      {cashback.url ? (
                        <a
                          href={cashback.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-muted sm:px-6 sm:py-5"
                        >
                          <CashbackRow cashback={cashback} />
                        </a>
                      ) : (
                        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5">
                          <CashbackRow cashback={cashback} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </motion.section>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}

function CashbackRow({ cashback }: { cashback: ProductCashback }) {
  return (
    <>
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-10 w-20 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-muted px-2.5">
          <CashbackStoreBadge cashback={cashback} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground sm:text-base">{cashback.store.name}</p>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{cashback.providerName}</p>
        </div>
      </div>
      <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground sm:text-base">
        {cashback.formattedCashback}
      </span>
    </>
  );
}
