import { resolveAffiliateLink } from "@/lib/affiliate/resolver";
import type { AffiliateStoreId, OfferLink, ResolverResult } from "@/lib/affiliate/types";

const AFFILIATE_STORE_IDS = new Set<AffiliateStoreId>([
  "amazon",
  "mediamarkt",
  "hepsiburada",
  "trendyol",
  "teknosa",
]);

export type ProductPurchaseLink = {
  store: string;
  title: string;
  url: string;
  recommendationRank: number;
};

export function toAffiliateStoreId(store: string): AffiliateStoreId | null {
  return AFFILIATE_STORE_IDS.has(store as AffiliateStoreId) ? (store as AffiliateStoreId) : null;
}

export function getPurchaseUrlFromResult(result: ResolverResult): string {
  if (result.status === "resolved") {
    return result.link.affiliateUrl;
  }

  return result.link.productUrl;
}

export async function resolveProductPurchaseUrl(link: ProductPurchaseLink): Promise<string> {
  const storeId = toAffiliateStoreId(link.store);

  if (!storeId) {
    return link.url;
  }

  const offerLink: OfferLink = {
    storeId,
    productUrl: link.url,
    productTitle: link.title,
  };

  const result = await resolveAffiliateLink(offerLink);
  return getPurchaseUrlFromResult(result);
}

export function buildProductPurchasePath(link: ProductPurchaseLink): string {
  const search = new URLSearchParams({
    store: link.store,
    title: link.title,
    url: link.url,
    rank: String(link.recommendationRank),
  });

  return `/go/product?${search.toString()}`;
}

export function isValidProductUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
