# Coupovia Offer Ranking

**How Offers Are Ranked After AI Recommendation**

This document defines how Coupovia ranks retail offers once the AI has produced a recommendation. Ranking is a separate, deterministic layer — it does not involve the language model, and it does not consider affiliate economics.

---

## Purpose

After the AI recommends a product, Coupovia typically finds multiple offers across retailers — different prices, delivery terms, and store policies. Ranking orders these offers so the user sees the best options first, with clear reasoning.

Ranking answers: **"Given this recommendation, where should the user actually buy?"**

It does not answer: **"Where does Coupovia earn the most commission?"**

---

## Ranking Pipeline Position

```
AI Recommendation  →  Candidate Offers  →  Offer Ranking  →  Affiliate Resolver  →  Purchase Links
```

Ranking sits **before** affiliate resolution. Affiliate links are attached to already-ranked offers — never the other way around.

---

## Ranking Factors

Each factor contributes to an offer's score. No single factor dominates unless the user's context makes it decisive (e.g., urgency elevates delivery speed).

### Price

Current live price from scraping — never estimated, never stale without disclosure.

Evaluated against:
- User's stated budget
- Historical price average and recent lows
- Total cost including shipping when applicable

A lower price ranks higher when all else is comparable. A slightly higher price at a significantly better store may still rank first — price is important, not absolute.

### Store Reputation

Reliability of the retailer: authentic products, fulfillment track record, customer service quality, and known issues (counterfeits, delayed shipping, poor support).

Coupovia maintains store reputation as structured data — not sentiment, not affiliate relationship status.

### Delivery Speed

Time to deliver given the user's location and urgency.

A user who needs a product in two days ranks fast delivery higher. A user with no urgency ranks delivery cost over speed.

### Warranty

Manufacturer warranty validity when buying from this retailer. Authorized dealer status where relevant. Extended warranty availability — noted but not pushed.

Electronics, appliances, and high-value items weight warranty more heavily.

### Return Policy

Ease and duration of returns. Critical for categories where fit, compatibility, or preference matter (mattresses, shoes, strollers, chairs).

A generous return policy can justify a modest price premium — Coupovia explains this when it matters.

### Historical Price

Is the current price fair relative to this product's price history?

- **Below average** — positive signal; note as good timing
- **At average** — neutral; no urgency either way
- **Above average** — negative signal; may recommend waiting unless urgency overrides

Historical price informs ranking and the AI's "why now" explanation — it never triggers a different product recommendation on its own.

### AI Confidence

How confidently the scraped offer matches the recommended product: exact model match, correct variant, correct region, correct condition (new vs. refurbished).

A perfect match at a slightly higher price ranks above a ambiguous listing at a lower price. Coupovia does not send users to the wrong product to save money.

---

## What Is NOT a Ranking Factor

These must never influence offer order:

- **Affiliate commission rate**
- **Affiliate partnership existence**
- **EPC or revenue per click**
- **Coupovia's commercial relationship with the store**
- **Promotional bonuses from affiliate networks**
- **Click-through rate optimization**

If any of these appear in ranking logic, it is a critical bug.

---

## Ranking Output

Ranking produces an ordered list:

```
RankedOffer {
  rank: number
  offer: Offer
  score: OfferScore
  reasoning: string[]    // human-readable factors
  isPrimary: boolean     // top recommendation
}
```

Every ranked offer includes reasoning the UI can display: *"Lowest live price"*, *"Fastest delivery"*, *"Authorized dealer with 2-year warranty"*.

The primary offer (rank 1) is Coupovia's top pick. At least one alternative is shown when available.

---

## Tie-Breaking

When offers score similarly:

1. Prefer the offer that best matches user-stated preferences (brand authorized, delivery urgency)
2. Prefer the store with stronger reputation
3. Prefer the lower price
4. If still tied, prefer any order — **never** use affiliate commission as tiebreaker

---

## Edge Cases

### Best offer has no affiliate program

Rank it first. Link to the direct store URL. Coupovia's job is to serve the user, not to maximize commission coverage.

### Affiliate link resolution fails

Keep the offer at its ranked position. Use the original product URL. Do not downgrade, hide, or deprioritize.

### Only one offer found

Show it with full reasoning. Do not invent alternatives. Note if search coverage was limited.

### Price changed since scrape

Re-scrape or mark price as unverified. Do not rank stale prices as confirmed. Downrank or exclude unverified offers until refreshed.

### Refurbished or marketplace third-party seller

Label clearly. Rank below new/authorized offers unless user explicitly requested refurbished or budget constraints require it.

---

## Transparency Requirements

For the primary ranked offer, Coupovia explains:

- **Why this store** — reputation, delivery, warranty, or price leadership
- **Why this price** — fair, good, or elevated relative to history
- **Why now** — or why waiting might be smarter

For alternatives, Coupovia explains the trade-off: *"₺400 cheaper but 5-day delivery"*, *"Same price, better return policy"*.

The user always understands the ranking — never just sees an ordered list without context.

---

## Evaluation

Before shipping ranking changes, confirm:

- [ ] Commission rate does not appear in any ranking input
- [ ] AI layer has no access to affiliate data
- [ ] Best offer ranks first regardless of affiliate status
- [ ] At least one alternative shown when multiple offers exist
- [ ] Every ranked offer has human-readable reasoning
- [ ] Passes The Coupovia Test

---

*Offer ranking serves the user. Affiliate resolution serves the business. They never overlap.*
