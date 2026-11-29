# 4Ps: Product and Place (Uki / Valkura, 1 speaker, 3:15 target, 3:30 hard cap)

Story spine: **"Choose it with your eyes, carry it by hand, find it on the way to class."**
Each slide is one idea, one survey number, one picture. Prices are NOT shown here (menu comes with the pricing slides).

Numbers are read from `content/data.js` (n = 55 usable of 72). The pasted team text says 53 respondents,
72% mango, 74% sizes and CC 47%; the data says 55, 72.7% (73%), 74.5% (75%) and CC 45%. Slides use the data.

| # | Deck n | Time | Slide | One idea | Survey proof (figure) | Artifact |
|---|--------|------|-------|----------|-----------------------|----------|
| 1 | 12.2 | 0:00-0:40 | Three collections | Menu = 3 collections + Mix your own | none needed (structure) | All 10 menu drinks as cut-out tiles: 3 Golden Hour, 4 Fruit Classics, 3 Morning Blends |
| 2 | 12.3 | 0:40-1:20 | 10 drinks designed | All ten named drinks, collection by collection, each built from a survey number | Chips from 04_fruit + 04_base: mango 73%, strawberry 60%, blueberry 36%, peach 36%, banana 47%, yogurt 53%, coconut 29%, juice 53%, fresh milk 45% | Autoplay coverflow of all 10 drinks (cut-outs assets/img/cutouts/, menu renders as fallback), then a filmstrip overview |
| 3 | 12.4 | 1:20-1:55 | A cup you can see through | Clear cup shows the layers; 3 sizes; kraft takeaway bag, +HK$2, added at checkout | Stacked bar: "I want a choice of cup sizes" agree 75% / neutral / disagree 7% | clear cup silhouettes 16 / 20 / 24 oz, striped straw, CUE label, bag-pair cutout |
| — | 12.5 (disabled) | — | Takeaway bag | Bag now returns as click 3 of slide 12.4 (plus the add‑on card on the menu slide) | none | — |
| 5 | 13 (existing) | 2:20-2:50 | Place: dart into CUHK | The globe dive lands on YIA | YIA 47%, CC 45% | existing slide, untouched |
| 6 | 13.5 | 2:50-3:15 | A spot at YIA | A pickup counter plus a study and relax corner; Central Campus is the next place to try | Bar graph 04_where: YIA 47, CC 45, colleges 36, LSK 25, University Station 22 | counter and study‑corner sketch |

## Spoken script

**1. Three collections (40s)**
"Three collections: Golden Hour layers, Fruit Classics, Morning Blends; ten named drinks on the menu, every one of them on this slide. Golden Hour is the one you photograph: Mango Sunrise, Berry Dusk, Peach Cloud. Fruit Classics are the safe first order: Berry Blush, Banana Boost, Peach Breeze, Blue Moon. Morning Blends put matcha, coffee and oats in a cup for the late‑morning break (we open at 10:00). And if you want your own, Mix Your Own: one or two fruits, a base, an add‑on."
Clicks: (1) title + Golden Hour panel (with its 3 drinks); (2) Fruit Classics panel (4 drinks); (3) Morning Blends panel (3 drinks); (4) Mix Your Own strip.

**2. 10 drinks designed (40s)**
"Ten drinks, three collections — the carousel runs the whole menu for you in about twelve seconds, and every card shows the real survey numbers behind it."
Clicks: (1) the coverflow autoplays through all ten drinks, about 1.2 s apart (a click fast‑forwards it); (2) the filmstrip overview of all ten.
- "Golden Hour: Mango Sunrise, Berry Dusk, Peach Cloud — layered cups built on mango at 73% and strawberry at 60%, over yogurt at 53% or coconut milk at 29%."
- "Fruit Classics: Berry Blush, Banana Boost, Peach Breeze, Blue Moon — the familiar first‑order blends: banana at 47%, over fresh milk at 45% or juice at 53%."
- "Morning Blends: Matcha Banana, Coffee Oat, Berry Oat — matcha, coffee and oats for the late‑morning break; Coffee Oat shows just its base chip, because it has no fruit."

**3. A cup you can see through (35s)**
"Clear cups, because the layers are the product. A striped straw and a vintage CUE label carry the Fruit Ticket look. Three sizes: 16, 20, 24 ounces. 75% of respondents agreed they want a choice of sizes, and only 7% disagreed. For takeaway we use kraft paper bags, not plastic, with fruit drawings and a ticket-shaped tag, so the bag is part of the brand too."
Clicks: (1) cups pop in small to large; (2) agree/neutral/disagree bar fills; (3) the kraft bag pops in.

**4. Takeaway bag — back as click 3 of 12.4 (was its own 25s slide)**
The takeaway bag now appears as click 3 on slide 12.4 (Packaging) – the kraft paper bag pops in with the line “Kraft takeaway bag – HK$2, added at checkout.” The bag still appears as a small toast on the order‑app slide (deck n 18, Serve script, last click): “Need a bag?” / “+HK$2” / “Add it at checkout, in the app or at the cart.” If you speak it there: “Need a bag? Add it at checkout — in the app or at the cart, two dollars.”

**5. Place (30s, existing globe slide)**
"Where do you buy it? We asked where students want to pick up." (dart lands on YIA)

**6. One cart at YIA (25s)**
"YIA got 47% and Central Campus 45%: nearly tied. So we start with one cart on the YIA ground floor next to the stairwell, an easy landmark for a quick stop between classes, and let sales and foot traffic decide whether a second cart at Central Campus is worth testing."
Clicks: (1) bars grow with YIA highlighted; (2) cart + stairwell landmark and the "one cart, then test" rule.

## Handoff to pricing
Last line of slide 6: "Next: what each size costs." Menu with prices goes on the pricing slides.

## Style rules (crosshatch, from cth9191/animate, already in shared/hatch.js)
Stage "blend" coral world, cream cards with 5px ink border, ink outlines boil (`.ink`), hatch only inside flat shapes (cups, bag shadow, cart), never on text, charts or photos. One idea per click, each step <= 1s.
