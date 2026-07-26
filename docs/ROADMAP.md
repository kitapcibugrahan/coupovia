# Coupovia Roadmap

**Product Development Phases**

This roadmap describes *what* we are building and *why*, in what order. It intentionally avoids implementation details. Engineering decisions serve the phases — not the other way around.

---

## Phase 1 — Foundation

**Objective:** Establish the core architecture, product identity, and technical skeleton that every future capability will plug into.

This phase is about building the brain before building the body. We define the AI Shopping Advisor philosophy, the conversation lifecycle, the decision model, and the layer boundaries between chat, planning, deciding, and acting. We prove that the system can hold a conversation, understand intent, and decide what to do next — even before it can search or scrape live data.

Success looks like: a coherent internal architecture, a product constitution the team aligns on, and a chat experience that feels like talking to an advisor — not browsing a catalog.

**Outcome:** Coupovia knows *what it is* and *how it thinks*.

---

## Phase 2 — Shopping Conversation

**Objective:** Make the conversational experience the primary product surface.

Users arrive, ask a question, and enter a guided shopping dialogue. The assistant collects preferences intelligently, asks the minimum necessary questions, and responds with calm, justified language. Mock and rule-based intelligence is replaced gradually with real reasoning — but the *experience* of being advised must feel complete from the user's perspective.

Success looks like: users describe what they want to buy, answer a few smart questions, and receive responses that feel personal, transparent, and trustworthy — even before live product data is wired in.

**Outcome:** Coupovia feels like an advisor in conversation.

---

## Phase 3 — Tool Orchestration

**Objective:** Connect the Decision Engine to real capabilities — search, scraping, and price history — through a unified orchestration layer.

The assistant stops being a conversational shell and becomes an agent that *acts*: searching retailers, retrieving live prices, checking availability, and pulling historical context. Tools are invoked only when the Decision Engine determines they are needed. Results flow back into the conversation as grounded inputs for recommendation — never as raw dumps.

Success looks like: when Coupovia says it searched, it actually searched. When it cites a price, that price came from a real source. When it recommends waiting, that advice is backed by historical data.

**Outcome:** Coupovia can research on the user's behalf.

---

## Phase 4 — Live Shopping Intelligence

**Objective:** Deliver recommendations that reflect the real market in real time.

This phase transforms research into advice. Coupovia compares options across stores, weighs price against delivery and trust, evaluates timing using price history, and produces fully justified recommendations — explaining why this product, this store, this price, and this moment. The gap between "here are some links" and "here is what I recommend and why" closes completely.

Success looks like: a user asks about a product and receives a recommendation they could not have produced themselves in ten minutes of manual comparison — and they understand exactly why Coupovia said what it said.

**Outcome:** Coupovia gives advice worth trusting.

---

## Phase 5 — Memory

**Objective:** Give Coupovia continuity — across sessions, across purchases, across time.

The assistant remembers preferences, past conversations, products the user considered, prices they tracked, and decisions they made. Memory is always transparent and user-controlled. It exists to reduce repetition and improve personalization — never to manipulate or pressure.

Success looks like: a returning user says "I'm ready to buy that vacuum we discussed" and Coupovia picks up with full context — budget, preferences, and prior reasoning — without starting from zero.

**Outcome:** Coupovia knows the user over time.

---

## Phase 6 — Personal AI Shopper

**Objective:** Realize the full vision — a personal shopping advisor that proactively helps users buy better across their entire life as a consumer.

Coupovia anticipates needs (with permission), tracks prices the user cares about, surfaces timing opportunities, learns category-level preferences, and becomes the default layer between the user and e-commerce. It is not a notification machine. It is a trusted advisor that happens to be always available.

Success looks like: users say "I ask Coupovia before I buy anything meaningful" — and mean it. Coupovia is the AI layer between consumers and e-commerce, at scale, in every market we enter.

**Outcome:** Coupovia becomes indispensable.

---

## Guiding Principle Across All Phases

Each phase must pass **The Coupovia Test** (see `SHOPPING_AGENT_SPEC.md`):

1. Does this help the user make a better buying decision?
2. Does this make the AI smarter?
3. Can Cimri already do this?
4. Would a user tell a friend about this?

Phases are sequential in priority but overlapping in execution. We do not advance to the next phase by checking boxes — we advance when the previous phase genuinely delivers user value.

**Coupovia does not help people buy more. It helps people buy better.**

---

*This roadmap is a living document. Update it when strategy shifts — never silently, always with founder alignment.*
