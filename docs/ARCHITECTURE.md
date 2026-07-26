# Coupovia Architecture

**High-Level System Design**

This document describes the architectural layers of Coupovia and the responsibility of each. It is not a code specification. It is the mental model every engineer, designer, and founder should share when making decisions.

---

## Overview

```
User
  ↓
Chat UI
  ↓
Conversation Engine
  ↓
Planner
  ↓
Decision Engine
  ↓
Tool Orchestrator
  ↓
Search Tool  →  Scraper Tool  →  Price History Tool
  ↓
Recommendation Engine
  ↓
Final Response
```

Data flows downward through reasoning layers. Results flow upward through synthesis. No layer skips another. No layer invents what a lower layer should provide.

---

## User

The user arrives with a need — vague or specific — and expresses it in natural language.

The user's role is not to know how Coupovia works. They ask. Coupovia handles the rest.

The system must meet users where they are: mobile or desktop, first visit or returning, expert or beginner. The architecture serves the user without exposing complexity.

---

## Chat UI

**Responsibility:** The primary product surface. Where the relationship between user and advisor lives.

The Chat UI renders the conversation — messages, typing indicators, streaming responses, and the input field. It reflects state from the Conversation Engine but does not own business logic. It is calm, minimal, and premium. It never looks like a price comparison grid.

The Chat UI submits user messages upward and displays advisor responses downward. It handles presentation, accessibility, responsiveness, and the feeling of talking to someone — not querying a database.

It does not decide what to ask. It does not search. It does not recommend.

---

## Conversation Engine

**Responsibility:** Persistent state and lifecycle management for every shopping dialogue.

The Conversation Engine holds the full picture of an ongoing conversation: message history, extracted preferences (budget, urgency, brand, category, requirements), conversation stage, and accumulated tool results.

It is the source of truth for "where are we in this shopping journey?" Every other layer reads from or writes to the Conversation Engine. When the user returns, the Conversation Engine restores context.

It does not classify intent. It does not invoke tools. It remembers and structures.

---

## Planner

**Responsibility:** Understanding what the user wants from their latest message.

Given a user message and the current conversation state, the Planner determines **intent**: buy a product, compare options, find something cheaper, get advice, track a price, or ask a general question.

It also extracts preferences embedded in the message — a mentioned brand, a budget figure, a product name — and identifies what information is still missing.

The Planner interprets. It does not decide what to do next. It does not act on the world.

Output: intent, extracted preferences, missing information.

---

## Decision Engine

**Responsibility:** Deciding what happens next.

Given the conversation state and the Planner's output, the Decision Engine chooses the next action: ask for budget, ask for category, search for products, scrape listings, or generate a recommendation.

It applies product rules — the decision logic defined in our product constitution. It respects the principle of asking the minimum necessary questions. It knows when enough context exists to act, and when confidence is too low to proceed.

The Decision Engine is the bridge between thinking and doing. It is rule-driven today and may incorporate probabilistic confidence in the future — but it never bypasses the rules that protect user trust.

It does not execute tools. It decides which tool should run.

Output: action and reason.

---

## Tool Orchestrator

**Responsibility:** Executing the Decision Engine's chosen action by coordinating external capabilities.

When the Decision Engine says "search," the Tool Orchestrator invokes the Search Tool. When it says "scrape," it invokes the Scraper Tool. When price context is needed, it invokes the Price History Tool.

The orchestrator handles sequencing, error recovery, timeouts, and aggregation. If a scrape fails, it reports failure honestly — it does not fabricate results. If a search returns nothing, it returns emptiness upward, not guesses.

Tools are interchangeable. The orchestrator does not know or care how search or scraping works internally — only that it receives structured results or structured failures.

It does not recommend. It does not talk to the user. It executes and returns.

---

## Search Tool

**Responsibility:** Finding candidate products across retailers.

Given a product query and user preferences, the Search Tool queries relevant stores and returns a list of candidate listings: titles, URLs, stores, and any metadata available without deep scraping.

Search is broad and fast. It answers: "what exists out there that might match?"

It does not verify live prices. It does not check stock. It discovers candidates for deeper investigation.

---

## Scraper Tool

**Responsibility:** Retrieving live, page-level product data.

Given a specific product URL, the Scraper Tool visits the retailer's product page and extracts current price, availability, title, and key attributes.

Scraping is narrow and precise. It answers: "what is the real situation on this page right now?"

It does not invent data when a page fails to load. It reports what it found or reports failure.

---

## Price History Tool

**Responsibility:** Providing temporal context for pricing decisions.

Given a product identifier, the Price History Tool returns historical price data: averages, lows, highs, trends, and notable patterns.

It answers: "is this a good price *right now*?" — a question neither search nor scraping can answer alone.

It enables Coupovia to recommend buying, waiting, or tracking — with evidence.

---

## Recommendation Engine

**Responsibility:** Synthesizing all gathered intelligence into justified advice.

The Recommendation Engine receives: user preferences, search results, scraped live data, and price history. It produces a recommendation that explains **why this product, why this store, why this price, why now, and why not another option**.

It weighs trade-offs honestly. It considers factors beyond price. It may recommend waiting, a cheaper alternative, a better product, or not buying at all.

It is the last reasoning layer before the user sees a response. It must never output a recommendation it cannot justify.

It does not talk directly to the user in raw form — its output is shaped into the Final Response.

---

## Final Response

**Responsibility:** Delivering the advisor's message to the user in the right voice.

The Final Response layer takes the Recommendation Engine's output (or a clarifying question from the Decision Engine) and renders it as natural, calm, professional language — streamed or complete, depending on context.

It applies tone-of-voice rules. Short sentences. No hype. No pressure. Transparent about uncertainty.

It is the only layer the user hears. Everything above it exists to make this message worth trusting.

---

## Layer Boundaries — Summary

| Layer | Owns | Does Not Own |
|-------|------|--------------|
| Chat UI | Presentation, input, streaming display | Logic, decisions, data |
| Conversation Engine | State, history, preferences, stage | Intent, actions, recommendations |
| Planner | Intent, extraction, missing info | Decisions, tool execution |
| Decision Engine | Next action, reasoning | Tool execution, user-facing language |
| Tool Orchestrator | Tool sequencing, error handling | Recommendations, conversation state |
| Search Tool | Candidate discovery | Live prices, recommendations |
| Scraper Tool | Live page data | Historical data, recommendations |
| Price History Tool | Temporal price context | Live prices, recommendations |
| Recommendation Engine | Justified advice | User-facing tone, tool execution |
| Final Response | Voice, delivery | Data gathering, decisions |

---

## Architectural Principles

**Separation of concerns.** Each layer has one job. Layers communicate through well-defined inputs and outputs.

**Grounded intelligence.** Recommendations require evidence from tools. No layer invents what another layer should provide.

**User outcome first.** Every architectural decision should be evaluable against: does this help the user buy better?

**Replaceability.** Tools, models, and scrapers will change. Layers must be swappable without rewriting the system.

**Trust by design.** The architecture makes it harder to hallucinate prices, skip preference collection, or optimize for revenue — because no single layer is allowed to do everything.

---

*This architecture serves the product constitution. When layers blur, return to this document and redraw the boundaries.*
