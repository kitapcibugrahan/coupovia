import { getAffiliateProvider } from "@/lib/affiliate/providers";
import type {
  AffiliateResolverOptions,
  BatchResolverResult,
  OfferLink,
  RankedOfferLink,
  ResolverResult,
} from "@/lib/affiliate/types";

/**
 * Resolves a single ranked offer into an affiliate link.
 *
 * Important: this runs AFTER offer ranking. It must never influence
 * ranking order or AI recommendations.
 */
export async function resolveAffiliateLink(
  link: OfferLink,
  options: AffiliateResolverOptions = {},
): Promise<ResolverResult> {
  const { fallbackToOriginalUrl = true } = options;
  const provider = getAffiliateProvider(link.storeId);

  if (!provider) {
    return buildFallbackResult(link, "provider_not_found", "No affiliate provider registered for this store.", fallbackToOriginalUrl);
  }

  if (!provider.canResolve(link.productUrl)) {
    return buildFallbackResult(link, "resolution_failed", "Provider cannot resolve this URL.", fallbackToOriginalUrl);
  }

  try {
    const resolved = await provider.resolve(link);

    if (!resolved) {
      return buildFallbackResult(link, "resolution_failed", "Provider returned no affiliate URL.", fallbackToOriginalUrl);
    }

    return {
      status: "resolved",
      link: resolved,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown resolver error.";
    return buildFallbackResult(link, "resolution_failed", message, fallbackToOriginalUrl);
  }
}

/**
 * Resolves affiliate links for a batch of already-ranked offers.
 * Preserves rank order — never re-sorts.
 */
export async function resolveAffiliateLinks(
  rankedLinks: RankedOfferLink[],
  options?: AffiliateResolverOptions,
): Promise<BatchResolverResult> {
  const results: BatchResolverResult["results"] = [];
  let resolvedCount = 0;
  let fallbackCount = 0;

  for (const rankedLink of rankedLinks) {
    const { rank, ...offerLink } = rankedLink;
    const result = await resolveAffiliateLink(offerLink, options);

    results.push({ ...result, rank });

    if (result.status === "resolved") {
      resolvedCount += 1;
    } else {
      fallbackCount += 1;
    }
  }

  return {
    results,
    resolvedCount,
    fallbackCount,
  };
}

function buildFallbackResult(
  link: OfferLink,
  reason: "provider_not_found" | "provider_disabled" | "resolution_failed",
  message: string,
  fallbackToOriginalUrl: boolean,
): ResolverResult {
  if (!fallbackToOriginalUrl) {
    return {
      status: "fallback",
      link,
      failure: {
        storeId: link.storeId,
        originalUrl: link.productUrl,
        reason,
        message,
      },
    };
  }

  return {
    status: "fallback",
    link,
    failure: {
      storeId: link.storeId,
      originalUrl: link.productUrl,
      reason,
      message,
    },
  };
}
