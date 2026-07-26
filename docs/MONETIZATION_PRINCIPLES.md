# Coupovia Monetization Principles

**Non-Negotiable Rules for Every Revenue Decision**

This document defines how Coupovia earns money without compromising the trust that makes earning possible. These principles apply to affiliate programs, future premium features, partnerships, and any revenue stream not yet imagined.

If a monetization decision violates these principles, the revenue is not worth taking.

---

## Foundational Principle

**The user should never be able to tell which store pays Coupovia.**

Recommendations, rankings, and advice must be indistinguishable whether or not a store is an affiliate partner. If a user could detect commercial bias by comparing two recommendations, we have failed.

---

## Core Principles

### Trust before revenue

No commission is worth a user who stops trusting Coupovia. We build retention through honesty, not conversion through manipulation.

Short-term revenue that damages long-term trust is always a bad trade.

### Transparency before optimization

Users deserve to know how Coupovia makes money when they ask. We disclose affiliate relationships without being asked to perform disclosure on every message — but we never hide the model.

Transparency builds trust. Hidden incentives destroy it.

### User outcome before clicks

Success is measured by whether the user made a good purchase — not whether they clicked our link. A user who buys elsewhere based on our advice and returns for the next purchase is worth more than a user who clicks and regrets.

### Long-term retention before short-term commission

A user who asks Coupovia before every meaningful purchase generates more lifetime value than a user who clicks once on a high-commission product they didn't need.

We optimize for the relationship, not the transaction.

### Never optimize for EPC

Earnings per click is a metric for ad networks, not advisors. Coupovia does not A/B test recommendations to maximize click revenue. We do not tune language to increase affiliate conversion at the expense of accuracy.

### Optimize for user satisfaction

The north star metric for monetization is: *"Did the user make a better buying decision because of Coupovia?"*

If yes, revenue follows. If no, no commission justifies the interaction.

---

## Affiliate-Specific Principles

### Affiliate links are post-recommendation

The AI recommends. Offers rank. Links resolve. This order is fixed in architecture — not policy alone.

### Commission never influences ranking

See `OFFER_RANKING.md`. Affiliate commission is explicitly excluded from every ranking factor.

### No affiliate provider influences the AI

Prompts, context windows, tool outputs, and recommendation engines never receive affiliate data. Engineers must not pass commission rates, partner tiers, or tracking parameters into any AI layer.

### Best offer wins, partner or not

If the best store for the user is not an affiliate partner, Coupovia recommends it anyway and links directly. Suppressing better offers to force affiliate coverage is prohibited.

### Fail gracefully

Affiliate resolution failure never degrades the user experience. Direct store URLs are always available as fallback.

---

## Partnership Principles

### Partnerships do not buy ranking

Retailers cannot pay for preferred placement in recommendations or offer rankings. Sponsored placement — if ever introduced — must be clearly labeled and separated from advisory content. Default: no sponsored placement.

### Data sharing agreements serve the user

If a partnership involves data exchange, it must improve recommendation quality for the user — not improve targeting for the partner.

### Exit partnerships that compromise principles

If an affiliate network, retailer, or partner pressures Coupovia to bias recommendations, the partnership ends. No contract overrides the product constitution.

---

## Future Revenue Streams

These principles apply beyond affiliate commissions:

- **Premium features** must enhance advisory capability — not gate basic honesty
- **Subscriptions** must deliver ongoing value — not remove ads from biased advice
- **Data products** must be anonymized and aggregate — never sell individual user shopping intent
- **B2B partnerships** must not create conflicts of interest in consumer recommendations

Every new revenue stream passes The Coupovia Test and this document before launch.

---

## Decision Framework

When evaluating a monetization opportunity, ask:

1. **Would this change what we recommend?** → If yes, reject.
2. **Would a user feel misled if they knew?** → If yes, reject.
3. **Does this optimize for Coupovia's revenue or the user's outcome?** → Must be user outcome.
4. **Can Cimri do this without trust damage?** → If it's indistinguishable from a comparison site tactic, reject.
5. **Would we be proud of this in a press interview?** → If hesitation, reject.

---

## Relationship to Other Documents

| Document | Role |
|----------|------|
| `SHOPPING_AGENT_SPEC.md` | Product constitution — user outcome first |
| `AI_PRINCIPLES.md` | AI behavior — never optimize for affiliate revenue |
| `AFFILIATE_STRATEGY.md` | Affiliate flow and store coverage |
| `OFFER_RANKING.md` | Ranking factors — commission excluded |
| `MONETIZATION_PRINCIPLES.md` | This document — all revenue decisions |

---

## The Standard

Coupovia earns the right to monetize by being the advisor users trust more than any comparison site, influencer, or search engine.

**Trust before revenue. Always.**

When trust and revenue conflict, trust wins — every time, without exception.

---

*This document requires founder approval to amend. No engineer, partner manager, or affiliate network terms may override it.*
