# Coupovia Affiliate Architecture

This module prepares Coupovia for affiliate-based monetization without coupling affiliate logic to the AI or offer ranking.

## Principles

1. **AI never sees affiliate links.** The Planner, Decision Engine, Recommendation Engine, and ranking layer operate in an affiliate-free zone.
2. **Ranking happens before resolution.** Offers are ordered by user benefit — then URLs are wrapped.
3. **Failure is graceful.** If resolution fails, the original store URL is used. Ranking never changes.

See `docs/AFFILIATE_STRATEGY.md`, `docs/OFFER_RANKING.md`, and `docs/MONETIZATION_PRINCIPLES.md`.

## Flow

```
AI Recommendation
      ↓
Offer Ranking          ← commission NOT a factor
      ↓
resolveAffiliateLinks()  ← this module
      ↓
Purchase Links shown to user
```

## Files

| File | Purpose |
|------|---------|
| `types.ts` | `AffiliateProvider`, `OfferLink`, `ResolvedAffiliateLink`, `ResolverResult` |
| `providers.ts` | Provider registry — register implementations per store |
| `resolver.ts` | Post-ranking link resolution |

## Supported Stores

Initial affiliate store identifiers:

- `amazon` — Amazon TR
- `mediamarkt` — MediaMarkt
- `hepsiburada` — Hepsiburada
- `trendyol` — Trendyol
- `teknosa` — Teknosa

## Usage (future)

```typescript
import { resolveAffiliateLinks } from "@/lib/affiliate/resolver";
import { registerAffiliateProvider } from "@/lib/affiliate/providers";

// At startup — register providers when partnerships are live
registerAffiliateProvider(myAmazonProvider);

// After ranking — never before
const batch = await resolveAffiliateLinks(rankedOffers);
```

## Implementing a Provider

When a partnership is confirmed, implement `AffiliateProvider`:

```typescript
const amazonProvider: AffiliateProvider = {
  storeId: "amazon",
  displayName: "Amazon TR",
  canResolve(url) {
    return url.includes("amazon.com.tr");
  },
  async resolve(link) {
    // Wrap URL with affiliate tracking parameters
    return {
      storeId: "amazon",
      originalUrl: link.productUrl,
      affiliateUrl: "...",
      resolvedAt: new Date().toISOString(),
    };
  },
};
```

Register with `registerAffiliateProvider(amazonProvider)`.

## What Not to Do

- Do not import this module from `lib/ai/`
- Do not pass commission rates into ranking or prompts
- Do not reorder offers based on resolution success
- Do not suppress non-affiliate stores

## Status

**Architecture only.** No affiliate providers are implemented. No API keys. No network integrations.
