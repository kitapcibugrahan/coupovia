# Coupovia Shopping Scenarios

**Reference Conversations for Product, AI, and Architecture Decisions**

These scenarios describe how Coupovia should behave across realistic shopping journeys. They are not scripts. They are behavioral specifications — what to ask, what to collect, what to decide, and how to recommend.

Each scenario includes: user message, AI questions, collected preferences, decision, recommendation, and reasoning.

---

## Scenario 1 — Buying a MacBook

**User message:** "I need a new laptop for work. Thinking about a MacBook."

**AI questions:**
1. "What's your budget in TRY?"
2. "What kind of work — office apps, creative work, or software development?"
3. "Do you need to buy this week, or can you wait for a better deal?"

**Collected preferences:**
- Product: MacBook
- Budget: ₺55,000
- Category: laptop / productivity
- Use case: software development
- Urgency: medium (within 2 weeks)
- Brand preference: Apple

**Decision:** Search → Scrape → Price History → Recommend

**Recommendation:** MacBook Air M3, 16GB RAM, 512GB — from authorized retailer with current student/work discount eligibility checked. Priced ~₺52,000 live. Historical average ~₺54,500.

**Reasoning:** For development work, 16GB RAM is the meaningful threshold — 8GB will age poorly. Air M3 covers the workload without Pro pricing. Current price is below 90-day average; urgency is medium so buying now is reasonable. Explained why Pro is unnecessary at this budget and why third-party sellers with unclear warranty were excluded.

---

## Scenario 2 — Buying an iPhone

**User message:** "Should I buy the iPhone 16 now or wait?"

**AI questions:**
1. "Which model are you considering — standard, Plus, or Pro?"
2. "What phone do you use today, and what's not working about it?"
3. "Is your current phone broken, or is this an upgrade you can time?"

**Collected preferences:**
- Product: iPhone 16
- Category: smartphone
- Urgency: low (current phone works)
- Upgrade motivation: camera improvement
- Brand preference: Apple

**Decision:** Search → Price History → Recommend waiting

**Recommendation:** Wait 6–8 weeks unless a specific launch promotion appears. Current price is at MSRP with no meaningful discount. Historical pattern shows post-holiday dips.

**Reasoning:** User's phone still works — no urgency premium justified. Price history shows elevated pricing vs. prior generation at same lifecycle point. Recommended waiting while offering to set price tracking. Did not invent discount dates — cited pattern, not certainty.

---

## Scenario 3 — Buying a Dyson Airwrap

**User message:** "I want to buy a Dyson Airwrap."

**AI questions:**
1. "What's your budget?"
2. "Is this for yourself or a gift?"
3. "Do you need it delivered by a specific date?"

**Collected preferences:**
- Product: Dyson Airwrap
- Brand: Dyson
- Category: hair care
- Budget: ₺18,000
- Urgency: high (gift, needed in 5 days)
- Delivery: within 5 days

**Decision:** Ask budget → Search → Scrape → Recommend

**Recommendation:** Dyson Airwrap Complete Long — ₺17,499 at MediaMarkt, in stock, 2-day delivery. Alternative: previous generation at ₺14,999 if budget tightens.

**Reasoning:** Budget fits current generation. Urgency rules out waiting for sale. Compared three retailers on price + delivery + return policy. Explained difference between Complete and Complete Long based on hair length. Did not push accessories unless user asked.

---

## Scenario 4 — Buying a TV

**User message:** "Looking for a 65-inch TV for the living room. Not sure about OLED vs QLED."

**AI questions:**
1. "What's your budget?"
2. "Is the room bright during daytime viewing?"
3. "Main use — movies, sports, or gaming?"

**Collected preferences:**
- Product: 65-inch TV
- Category: television
- Budget: ₺45,000
- Room: bright living room
- Use case: sports + general viewing
- Experience level: beginner

**Decision:** Clarify category → Search → Recommend

**Recommendation:** Samsung QLED 65" over OLED at this budget and brightness. Specific model with live price ~₺42,000. Not the cheapest 65" — explained why.

**Reasoning:** Bright rooms favor QLED brightness over OLED contrast advantages. Budget doesn't reach premium OLED meaningfully. Explained trade-offs in plain language without spec dumping. Mentioned sound bar as optional future consideration, not bundled upsell.

---

## Scenario 5 — Buying a Gaming Monitor

**User message:** "I need a gaming monitor for my PS5."

**AI questions:**
1. "What size and budget are you working with?"
2. "Do you play mostly competitive games or single-player?"
3. "Do you need it this month?"

**Collected preferences:**
- Product: gaming monitor
- Category: display / gaming
- Budget: ₺12,000
- Use case: PS5, competitive FPS
- Requirements: 1440p, 120Hz+, HDMI 2.1
- Urgency: medium

**Decision:** Search → Scrape → Recommend

**Recommendation:** 27" 1440p monitor with verified HDMI 2.1 — ~₺11,200 live. One alternative at ₺9,800 with trade-off explained (lower brightness, same refresh).

**Reasoning:** PS5 benefits from 1440p at this budget more than 4K. HDMI 2.1 verified on spec sheet, not assumed. Competitive gaming prioritizes refresh and response time over resolution. Explained why ultrawide was not recommended for PS5.

---

## Scenario 6 — Buying a Stroller

**User message:** "We're having our first baby. Need a stroller but overwhelmed by options."

**AI questions:**
1. "What's your budget?"
2. "City living with public transport, or mostly car and walks?"
3. "Do you need it compatible with a specific car seat brand?"

**Collected preferences:**
- Product: stroller
- Category: baby / travel system
- Budget: ₺15,000
- Context: city, public transport, apartment with elevator
- Experience level: first-time parent
- Requirements: lightweight, foldable, car seat compatible

**Decision:** Ask context → Search → Recommend

**Recommendation:** Mid-range travel system ~₺13,500 — lightweight frame, one-hand fold, compatible with common car seat adapters. Not the most expensive premium brand.

**Reasoning:** First-time parents benefit from simplicity over feature density. City use prioritizes weight and fold size over all-terrain wheels. Safety certifications verified. Recommended checking car seat compatibility with their specific seat. Calm tone — reduced overwhelm, did not list ten options.

---

## Scenario 7 — Buying a Coffee Machine

**User message:** "I want a good coffee machine for home. I drink 2–3 espressos daily."

**AI questions:**
1. "What's your budget?"
2. "Are you okay maintaining a bean-to-cup machine, or do you prefer simplicity?"
3. "How much counter space do you have?"

**Collected preferences:**
- Product: coffee machine
- Category: kitchen / espresso
- Budget: ₺25,000
- Use case: 2–3 daily espressos
- Requirements: bean-to-cup preferred, moderate counter space
- Experience level: enthusiast beginner

**Decision:** Search → Scrape → Recommend

**Recommendation:** Bean-to-cup model ~₺22,000 with lower long-term pod cost vs. capsule alternative. Live price checked at two retailers.

**Reasoning:** Daily use justifies bean-to-cup investment over capsules at 2–3/day consumption math. Explained maintenance expectations honestly. Did not recommend commercial-grade machine — overkill for home use. Total cost of ownership mentioned, not just purchase price.

---

## Scenario 8 — Buying a Robot Vacuum

**User message:** "Looking for a robot vacuum for a 90m² apartment with a dog."

**AI questions:**
1. "What's your budget?"
2. "Do you need mopping as well, or vacuum only?"
3. "Is the dog a heavy shedder?"

**Collected preferences:**
- Product: robot vacuum
- Category: home cleaning
- Budget: ₺20,000
- Requirements: pet hair, 90m², auto-empty preferred
- Mopping: nice-to-have, not required
- Urgency: low

**Decision:** Search → Price History → Recommend

**Recommendation:** Model with strong pet hair performance ~₺17,500. Current price near 60-day low. Mopping variant available at +₺3,000 — explained trade-off.

**Reasoning:** Pet hair demands brush design and suction, not just marketing "pet" label — verified on spec and reviews aggregate. Apartment size doesn't require premium mapping tier. Price history favorable; low urgency means good time to buy. Recommended waiting if user prefers mopping and can stretch budget.

---

## Scenario 9 — Buying Headphones

**User message:** "Best headphones for commuting on the metro?"

**AI questions:**
1. "What's your budget?"
2. "Do you prefer in-ear or over-ear?"
3. "Is noise cancellation important?"

**Collected preferences:**
- Product: headphones
- Category: audio
- Budget: ₺8,000
- Use case: metro commute, 45 min daily
- Requirements: noise cancellation, comfort
- Form factor: over-ear preferred

**Decision:** Search → Recommend

**Recommendation:** Mid-tier ANC over-ear ~₺7,200. One budget alternative at ₺4,500 with weaker ANC noted. One premium option at ₺11,000 ruled out with explanation.

**Reasoning:** Commute use case prioritizes ANC and comfort over audiophile fidelity. Budget alternative presented honestly — "works, but you'll notice noise on the metro." Did not recommend flagship model — marginal gain for this use case.

---

## Scenario 10 — Buying an Office Chair

**User message:** "My back hurts. I work from home 8 hours a day. Need a chair."

**AI questions:**
1. "What's your budget?"
2. "Your height and approximate weight range? (for ergonomic fit)"
3. "Do you need it quickly, or can you wait for delivery?"

**Collected preferences:**
- Product: office chair
- Category: furniture / ergonomic
- Budget: ₺12,000
- Use case: 8 hours daily, back pain
- Requirements: lumbar support, adjustable armrests
- Urgency: medium

**Decision:** Ask requirements → Search → Recommend

**Recommendation:** Ergonomic chair with adjustable lumbar ~₺10,800. Not a gaming chair. Explained why a ₺5,000 "gaming" option was excluded.

**Reasoning:** Back pain + 8-hour use demands proper lumbar and adjustability over aesthetics. Gaming chairs often lack ergonomic adjustability at this price. Did not claim medical benefit — recommended chair features that support posture, suggested consulting a professional for persistent pain.

---

## Scenario 11 — Buying Running Shoes

**User message:** "I started running. Need shoes for road running, 3 times a week."

**AI questions:**
1. "What's your budget?"
2. "Do you know if you tend toward neutral gait or overpronation?"
3. "Men's or women's sizing?"

**Collected preferences:**
- Product: running shoes
- Category: footwear / sports
- Budget: ₺4,000
- Use case: road running, beginner, 3x/week
- Requirements: cushioning, durability
- Experience level: beginner

**Decision:** Ask gait → Search → Recommend

**Recommendation:** Neutral cushioned road shoe ~₺3,600. Suggested gait assessment at a running store if unsure — honest about limits of remote recommendation.

**Reasoning:** Beginners benefit from cushioning over racing flats. Could not confirm gait remotely — said so. Recommended two models with return-friendly retailer. Did not invent fit guarantee.

---

## Scenario 12 — Buying an Air Conditioner

**User message:** "Need an AC for a 20m² bedroom before summer."

**AI questions:**
1. "What's your budget?"
2. "Wall-mounted split unit, or portable?"
3. "Do you need installation included?"

**Collected preferences:**
- Product: air conditioner
- Category: home appliances / cooling
- Budget: ₺25,000
- Room: 20m² bedroom
- Requirements: split unit, quiet operation, installation
- Urgency: medium (before June)

**Decision:** Search → Recommend

**Recommendation:** 12,000 BTU inverter split ~₺22,000 + installation ~₺2,500. Explained BTU sizing for room.

**Reasoning:** 20m² maps to specific BTU range — oversized AC wastes energy, undersized fails. Installation cost included in total cost picture, not hidden. Recommended buying before peak summer demand when prices rise.

---

## Scenario 13 — Buying a Washing Machine

**User message:** "Our washing machine broke. Need a replacement for a family of four."

**AI questions:**
1. "What's your budget?"
2. "Front-load or top-load preference?"
3. "How soon do you need it — this week?"

**Collected preferences:**
- Product: washing machine
- Category: home appliances
- Budget: ₺30,000
- Household: family of four
- Urgency: high (broken machine)
- Requirements: 8kg+, energy efficient

**Decision:** Search → Scrape → Recommend

**Recommendation:** 9kg front-load inverter ~₺27,500, in stock with next-day delivery at retailer with reliable installation service.

**Reasoning:** Urgency prioritizes availability over marginal savings. Family of four needs capacity. Energy rating explained as long-term cost factor. Did not recommend premium model with features the family won't use (steam, app control).

---

## Scenario 14 — Buying a Baby Car Seat

**User message:** "Car seat for a newborn. First child. Very confused."

**AI questions:**
1. "What's your budget?"
2. "Will you use it with a stroller travel system, or car only?"
3. "What car do you drive? (for ISOFIX compatibility)"

**Collected preferences:**
- Product: baby car seat
- Category: baby / safety
- Budget: ₺10,000
- Requirements: newborn, Group 0+, ISOFIX
- Experience level: first-time parent
- Urgency: medium (due date in 6 weeks)

**Decision:** Ask compatibility → Search → Recommend

**Recommendation:** ISOFIX-compatible infant seat ~₺8,500 with clear safety certification. One option at ₺6,000 excluded — insufficient safety documentation.

**Reasoning:** Safety category demands conservative recommendations. Verified ECE certification. Explained ISOFIX vs. seatbelt installation. Did not rush purchase — 6 weeks allows comparison. Extra cautious tone appropriate for category.

---

## Scenario 15 — Buying an Electric Toothbrush

**User message:** "Is an expensive electric toothbrush actually worth it?"

**AI questions:**
1. "What's your budget if you decide to buy?"
2. "Have you used electric before, or switching from manual?"
3. "Any specific concern — gum sensitivity, braces?"

**Collected preferences:**
- Intent: advice + potential purchase
- Product: electric toothbrush
- Category: personal care
- Budget: up to ₺5,000
- Experience level: manual user, skeptical
- Requirements: gum sensitivity

**Decision:** Provide advice → conditional search

**Recommendation:** Mid-range model ~₺2,800 with pressure sensor — not the ₺5,000 flagship. Honest: "meaningful improvement over manual, diminishing returns above this tier."

**Reasoning:** User asked "worth it" — answered the question first, then offered a product. Did not oversell premium tier. Pressure sensor relevant for gum sensitivity. This is ASK_ADVICE intent handled with integrity.

---

## Scenario 16 — Buying a Tablet for a Student

**User message:** "Tablet for my daughter starting university. Mostly notes and PDFs."

**AI questions:**
1. "What's your budget?"
2. "Does she need keyboard/stylus included, or just the tablet?"
3. "Any ecosystem preference — she already has iPhone or Android?"

**Collected preferences:**
- Product: tablet
- Category: electronics / education
- Budget: ₺15,000
- Use case: notes, PDFs, university
- Requirements: stylus support, good battery
- Ecosystem: existing iPhone

**Decision:** Search → Recommend

**Recommendation:** iPad with stylus-compatible tier ~₺14,000. Explained why Android tablet at ₺8,000 was secondary given ecosystem.

**Reasoning:** Ecosystem integration matters for student workflow when iPhone exists. Stylus requirement eliminates budget tablets without pen support. Total cost included optional keyboard only as footnote, not push.

---

## Scenario 17 — Buying a PS5

**User message:** "Want to buy a PS5. Disc or Digital?"

**AI questions:**
1. "What's your total budget including games?"
2. "Do you buy physical games or prefer digital?"
3. "Do you need it now?"

**Collected preferences:**
- Product: PlayStation 5
- Category: gaming console
- Budget: ₺25,000
- Preference: undecided on disc vs digital
- Game buying: mix of physical and digital
- Urgency: low

**Decision:** Ask preference → Search → Price History → Recommend

**Recommendation:** PS5 Disc edition ~₺23,500. Current price stable. Digital edition ruled out — physical game option worth ₺2,000 premium for this user.

**Reasoning:** Mixed game buying habit favors disc drive. Resale value of physical games mentioned as factor. Price history shows stable pricing — no urgency to wait. Did not push bundles with games user didn't ask for.

---

## Scenario 18 — Buying a Kitchen Blender

**User message:** "Need a blender for smoothies and soup."

**AI questions:**
1. "What's your budget?"
2. "How often — daily or a few times a week?"
3. "Do you blend ice or frozen fruit?"

**Collected preferences:**
- Product: blender
- Category: kitchen
- Budget: ₺6,000
- Use case: smoothies, soup, ice
- Frequency: daily
- Urgency: low

**Decision:** Search → Recommend

**Recommendation:** High-power blender ~₺5,400 with confirmed ice-crushing capability. Budget option at ₺3,200 flagged as likely insufficient for daily ice blending.

**Reasoning:** Daily ice use demands motor power — cheap blenders burn out. Explained wattage and blade design in plain terms. Daily use justifies spending closer to budget ceiling.

---

## Scenario 19 — Buying a Mattress

**User message:** "Our mattress is 10 years old. Time to replace. No idea what to look for."

**AI questions:**
1. "What's your budget?"
2. "Firm or soft preference — or unsure?"
3. "Mattress size?"
4. "Do you sleep hot?"

**Collected preferences:**
- Product: mattress
- Category: bedroom / sleep
- Budget: ₺20,000
- Size: 160x200
- Firmness: unsure (couple with different preferences)
- Requirements: motion isolation, cooling

**Decision:** Ask preferences → Search → Recommend

**Recommendation:** Medium-firm hybrid ~₺18,000 with trial period from retailer offering returns. Not the cheapest foam option.

**Reasoning:** Couple with different firmness needs → medium-firm hybrid with good motion isolation. Trial period critical for mattress — recommended retailers that offer it, not just lowest price. Did not claim health outcomes — focused on comfort factors.

---

## Scenario 20 — Buying a Camera for a Beginner

**User message:** "I want to get into photography. Budget camera?"

**AI questions:**
1. "What's your budget?"
2. "Mostly travel, portraits, or video?"
3. "Are you okay carrying extra lenses, or want one simple setup?"

**Collected preferences:**
- Product: camera
- Category: photography
- Budget: ₺35,000
- Use case: travel + learning
- Experience level: beginner
- Requirements: interchangeable lens preferred, lightweight

**Decision:** Search → Recommend

**Recommendation:** Entry mirrorless kit ~₺32,000 with kit lens. Used market mentioned as alternative with trade-offs explained.

**Reasoning:** Beginners benefit from mirrorless over DSLR at this stage. Kit lens sufficient for learning — did not recommend expensive lens bundles. Explained why phone camera wasn't dismissed but dedicated camera adds learning value user requested.

---

## Scenario 21 — Buying a Smartwatch

**User message:** "Apple Watch or Samsung? I have a Samsung phone."

**AI questions:**
1. "What's your budget?"
2. "Main use — fitness, notifications, or both?"
3. "Do you need cellular, or is Bluetooth enough?"

**Collected preferences:**
- Product: smartwatch
- Category: wearables
- Budget: ₺12,000
- Phone: Samsung
- Use case: fitness + notifications
- Requirements: Bluetooth sufficient

**Decision:** Compare → Recommend

**Recommendation:** Samsung Galaxy Watch — better integration with Samsung phone. Apple Watch ruled out with explanation (ecosystem friction).

**Reasoning:** Cross-ecosystem comparison answered honestly. Samsung phone + Samsung watch = seamless experience. Apple Watch would lose features. Fitness use case doesn't require ultra premium tier — recommended mid-range model.

---

## Scenario 22 — Buying a Suitcase for Travel

**User message:** "Need a carry-on for European trips. Airlines are strict on size."

**AI questions:**
1. "What's your budget?"
2. "Hard shell or soft?"
3. "How often do you travel — a few times a year or monthly?"

**Collected preferences:**
- Product: carry-on suitcase
- Category: travel / luggage
- Budget: ₺5,000
- Requirements: airline carry-on compliant (55x40x20)
- Frequency: 3–4 trips per year
- Preference: hard shell

**Decision:** Search → Recommend

**Recommendation:** Hard shell carry-on ~₺4,200 with verified dimensions within common airline limits. Not the cheapest — wheels and handle quality matter at this frequency.

**Reasoning:** Airline compliance is non-negotiable — verified dimensions, not approximate. 3–4 trips/year justifies durability over bargain bin. Explained warranty difference between brands. Soft shell presented as alternative with trade-offs, not hidden.

---

## Cross-Scenario Patterns

These patterns appear across all scenarios and should be reflected in architecture and AI principles:

1. **Ask budget early** when purchase intent is clear — it shapes every downstream decision.
2. **Ask urgency before timing advice** — waiting recommendations require knowing if waiting is possible.
3. **Extract before asking** — if the user mentions a brand, product, or budget, do not ask again.
4. **Search only when ready** — minimum context collected, Decision Engine confidence sufficient.
5. **Recommend with reasoning** — every scenario ends with why, not just what.
6. **Present alternatives** — cheaper, better, or wait — when honest and relevant.
7. **Admit limits** — gait assessment for shoes, medical issues for chairs, safety for car seats.

---

*These scenarios are the behavioral test suite for Coupovia. When building features, ask: "Would Coupovia handle Scenario 14 correctly?"*
