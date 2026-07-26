export type AffiliateStoreId = "amazon" | "mediamarkt" | "hepsiburada" | "trendyol" | "teknosa";

export type OfferLink = {
  storeId: AffiliateStoreId;
  productUrl: string;
  offerId?: string;
  productTitle?: string;
};

export type ResolvedAffiliateLink = {
  storeId: AffiliateStoreId;
  originalUrl: string;
  affiliateUrl: string;
  trackingId?: string;
  resolvedAt: string;
};

export type ResolverFailure = {
  storeId: AffiliateStoreId;
  originalUrl: string;
  reason: "provider_not_found" | "provider_disabled" | "resolution_failed";
  message: string;
};

export type ResolverResult =
  | {
      status: "resolved";
      link: ResolvedAffiliateLink;
    }
  | {
      status: "fallback";
      link: OfferLink;
      failure: ResolverFailure;
    };

export type AffiliateProviderConfig = {
  enabled: boolean;
  trackingPrefix?: string;
  networkId?: string;
};

export type AffiliateProvider = {
  storeId: AffiliateStoreId;
  displayName: string;
  canResolve(url: string): boolean;
  resolve(link: OfferLink): Promise<ResolvedAffiliateLink | null>;
};

export type AffiliateProviderRegistry = Record<AffiliateStoreId, AffiliateProvider | undefined>;

export type AffiliateResolverOptions = {
  fallbackToOriginalUrl?: boolean;
};

export type RankedOfferLink = OfferLink & {
  rank: number;
};

export type BatchResolverResult = {
  results: Array<ResolverResult & { rank: number }>;
  resolvedCount: number;
  fallbackCount: number;
};
