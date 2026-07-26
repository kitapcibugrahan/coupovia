# Coupovia Affiliate Strategy

**Internal Monetization Strategy Document**

Version 1.0 · Founders · Confidential

---

## Mission

Coupovia monetizes by helping users buy better — not by steering them toward whoever pays us the most.

**Revenue follows trust.**

We earn when users act on advice they believe in. That only works if recommendations remain honest, transparent, and free from commercial bias. Affiliate commissions are a business model — not a ranking signal, not an input to the AI, and never a reason to prefer one store over another.

**Never sacrifice recommendation quality for affiliate revenue.**

If a partnership, commission structure, or monetization experiment would change what Coupovia recommends, the experiment is rejected — not the principle.

The user should never feel sold to. The user should never wonder whether Coupovia pushed a store because it paid more. Trust is the product. Affiliate revenue is a consequence of trust — not a substitute for it.

---

## Supported Stores

Coupovia begins with affiliate relationships across major Turkish retailers:

| Store | Identifier |
|-------|------------|
| Amazon TR | `amazon` |
| MediaMarkt | `mediamarkt` |
| Hepsiburada | `hepsiburada` |
| Trendyol | `trendyol` |
| Teknosa | `teknosa` |

These stores cover the core electronics, general retail, and marketplace categories where Coupovia delivers the most value early on.

**Future stores should be easy to add.**

New retailers are registered as affiliate providers — not woven into recommendation logic. Adding a store means implementing one provider adapter and registering it in the resolver. It does not require changes to the AI, the Decision Engine, or the ranking algorithm.

Stores without affiliate partnerships still appear in recommendations when they serve the user best. Coupovia recommends the right store — then resolves whatever link is available.

---

## Recommendation Flow

Affiliate monetization sits at the **end** of the pipeline — never at the beginning, never in the middle.

```
User
  ↓
AI Recommendation
  ↓
Offer Ranking
  ↓
Affiliate Resolver
  ↓
Purchase Links
```

### User

The user receives shopping advice through conversation. They never interact with affiliate systems directly.

### AI Recommendation

The AI Recommendation Engine produces justified advice: which product, why it fits, what trade-offs exist, and whether to buy now or wait. This layer has **no knowledge of affiliate programs, commission rates, or tracking links.**

The AI optimizes for user outcome. Full stop.

### Offer Ranking

Once a recommendation exists, candidate offers from retailers are ranked by quality factors: price, store reputation, delivery, warranty, return policy, historical price context, and AI confidence in the match. **Affiliate commission is not a ranking factor.**

Ranking produces an ordered list of offers the user should consider — best first, with alternatives visible.

### Affiliate Resolver

After ranking is complete, the Affiliate Resolver takes each ranked offer and attempts to generate an affiliate tracking link for that store. If a provider exists and credentials are configured, the purchase URL is wrapped. If not, the original store URL is returned unchanged.

The resolver never reorders offers. It never filters offers. It only transforms URLs.

### Purchase Links

The user sees purchase links attached to already-ranked, already-explained offers. The recommendation they read is identical whether or not affiliate links exist behind the buttons.

**Explain that AI never sees affiliate links.**

The Planner, Decision Engine, Recommendation Engine, and ranking layer operate in an affiliate-free zone. Affiliate resolution is a post-processing step — architecturally enforced, not merely policy.

---

## Ranking Principles

Offer ranking reflects what is best for the user — not what is best for Coupovia's revenue.

Ranking is based on:

- **Recommendation quality** — how well the offer matches the user's stated needs and preferences
- **Price** — current live price, evaluated against budget and historical context
- **Store reputation** — reliability, authenticity of products, customer service track record
- **Delivery** — speed, cost, and reliability given the user's urgency
- **Warranty** — manufacturer and retailer warranty coverage where relevant
- **Historical price** — whether the current price is fair, elevated, or historically low

**Never on affiliate commission.**

A store paying 8% commission ranks no higher than an identical offer from a store paying 2% — or from a store paying nothing. If ranking logic ever incorporates commission, it is a bug and a trust violation.

See `OFFER_RANKING.md` for the full ranking specification.

---

## Affiliate Rules

These rules are architectural constraints, not guidelines.

1. **Affiliate links are generated only after ranking.** Ranking completes first. The resolver runs second.

2. **Affiliate links never change ranking.** No offer moves up or down because of monetization potential.

3. **Affiliate links never change recommendations.** The AI's advice — product, store preference, timing — is identical with or without affiliate partnerships.

4. **Missing affiliate coverage does not suppress offers.** If the best store has no affiliate program, Coupovia still recommends it and links to the direct URL.

5. **Affiliate failure is silent to the user.** If link resolution fails, the user gets the original store URL. No error, no degraded experience, no different recommendation.

6. **Commission rates are never exposed to the AI or ranking systems.** They exist only inside provider configuration, accessible to the resolver alone.

---

## Trust Rules

Monetization must be invisible to the user's decision-making process — but transparency about *why* we recommend a store is mandatory.

- **Always explain why a store is recommended.** Price, delivery, warranty, reliability — the user understands the reasoning.

- **Never hide alternatives.** If multiple good options exist, show them. The user chooses with full information.

- **Always show at least one alternative if available.** Even when one offer is clearly best, alternatives build trust and give the user agency.

- **Never manipulate users.** No dark patterns, no artificial scarcity, no commission-driven nudging, no hidden preferences for paying partners.

- **Disclose the business model when asked.** Coupovia may earn a commission when users purchase through our links. This does not affect recommendations. Users who ask deserve a straight answer.

---

## Relationship to Product Constitution

This strategy operates under the Coupovia product constitution (`SHOPPING_AGENT_SPEC.md`) and AI principles (`AI_PRINCIPLES.md`).

Key alignments:

- *"Never optimize for affiliate revenue"* — AI_PRINCIPLES.md
- *"Always optimize for user outcome"* — SHOPPING_AGENT_SPEC.md
- *The Coupovia Test* — every monetization feature must pass before shipping

Affiliate monetization succeeds when users return because they trust Coupovia — not because they were tricked once.

---

## Long-Term Monetization Vision

Coupovia earns sustainably by being the most trusted shopping advisor in every market we enter. Affiliate commissions, premium features, and future revenue streams all depend on the same foundation: users who believe Coupovia is on their side.

We do not optimize for EPC (earnings per click). We optimize for users who come back — who tell friends — who ask Coupovia before every meaningful purchase.

**Revenue follows trust. Always.**

---

*This document governs every affiliate partnership, engineering decision, and business negotiation at Coupovia.*
