import type { AffiliateProvider, AffiliateStoreId } from "@/lib/affiliate/types";

/**
 * Registry of affiliate providers by store.
 *
 * Providers are registered at application startup — not imported by
 * the AI, ranking, or recommendation layers.
 *
 * Implementation note: add concrete providers here when partnerships
 * are active. Until then, the registry remains empty.
 */
const PROVIDERS: Partial<Record<AffiliateStoreId, AffiliateProvider>> = {};

export function registerAffiliateProvider(provider: AffiliateProvider): void {
  PROVIDERS[provider.storeId] = provider;
}

export function getAffiliateProvider(storeId: AffiliateStoreId): AffiliateProvider | undefined {
  return PROVIDERS[storeId];
}

export function getRegisteredStoreIds(): AffiliateStoreId[] {
  return Object.keys(PROVIDERS) as AffiliateStoreId[];
}

export function hasAffiliateProvider(storeId: AffiliateStoreId): boolean {
  return PROVIDERS[storeId] !== undefined;
}

/**
 * Placeholder exports for future store-specific providers.
 * Do not implement until affiliate partnerships are confirmed.
 */
export const PROVIDER_STORE_IDS = [
  "amazon",
  "mediamarkt",
  "hepsiburada",
  "trendyol",
  "teknosa",
] as const satisfies readonly AffiliateStoreId[];
