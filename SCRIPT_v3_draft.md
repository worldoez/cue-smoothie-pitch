# CUE deck v3 — draft script (made up by Claude for the team to edit; NOT yet reconciled into SCRIPT.md)

Rules: numbers come only from `content/data.js`, `content/menu.js` (printed menu v16) and `output/tables`. Items marked CHECK must be re-verified against the tables at build time. Every slide has: on-screen text (max 3 points), what the speaker says, the animation, the sound.
Look: CUE brand tokens (charcoal #25292B, peach #F2D9C2, straw #B83A32, plus brand.js accents mango #E08A45, leaf #6A9467, berry #9A3E4B, sky #9EC4C0, gold #E8C26A, rust #C4501E), Fraunces + Hanken Grotesk. Rendering = crosshatch (boiling ink on 2s, hatching clipped inside shapes, grain). Night world = charcoal with peach lines.

Sample: n = 72 raw, 66 after duplicates, **55 usable**. All percentages below are of 55 unless stated.

## PLANT — "a seed" (dawn: peach sky, gold sun) · loop: soft guitar/pad (synth placeholder)

**1. Brand opener (0:25).** Cup draws itself on a cart counter; sticker stamps on; slogan "Blended fresh on your cue." Speaker: "Hi, we're team ___. This is CUE." Sound: pencil scratch, stamp thunk, sparkle.

**2. Cuethie and the spill (0:35) — ONE slide, three steps, no slide change.**
- Entry: empty floorboards + counter. Click 1: Cuethie walks out with the smoothie (footsteps), bubble "Fresh smoothie, coming through!".
- Click 2: he trips, cup arcs, lands; the drink becomes a PUDDLE on the floor (spreads along the boards, a few drips off the counter edge, a sad trombone sfx). Bubble: "Oh no!!"
- Click 3: bubble "That's okay. We'll grow a new one." The puddle soaks into the floor and the floor turns into soil for slide 3.
- Speaker: "Cuethie has carried our first smoothie all week. Let's make a better one, from the seed up."

**3. Let's grow something new (0:35).** Ask: "What should we make? Professor, you decide. Your order is Order #1." QR "Scan to order" + live Order #1 card (relay). Speaker hands the phone over. Sound: seed drop.

**4. The idea (0:30).** Title: "One question, one seed." On screen: "Would CUHK students buy a fresh, affordable smoothie on campus?" Speaker: no smoothie stand operates on campus today; the old YIA cafe is gone. Seed sprouts as the line completes.

**5. Why CUHK, why now (0:40).** Points: **25–32k** students and staff on campus every day; the district around us skews old (**7.7%** aged 15–24), so campus is the young market; HK cold-pressed juice market growing about **4.9%** a year to 2028. Sources on slide (CUHK Facts & Figures, C&SD 2025, CRI). Animation: campus skyline draws in, people dots fill it.

**6. Where students drink now (0:40).** Survey Q6, n = 51: canteens **78%**, vending **61%**, UC Boba **31%**, smoothie stands **0%** (none exist). Animation: bars grow like stalks; the smoothie stalk is a bare stem. Speaker: "The gap is the product."

**7. Inspiration: Booster Juice (0:30).** Canadian chain, founded 1999, smoothie plus add-ins. We copy the idea (base drink plus extras), not the price: ours is cheaper and campus-sized. Survey tie-in: **62%** want several add-ons, **56%** would pay extra for them. Our add-ons get our own names (Glow Getter, Power Up, Wake-Up Cue ...). Slide art: leaf grows a second leaf per add-on.

## WATER — "how we grew it" (rain, sky blue) · loop: rain + soft piano

**8. Two interviews first (0:50).** Two in-depth interviews (daily fruit-tea buyer + one more). Show the theme output from `06_theme_counts` / quote bank: sugar worry, queues, ~15-minute class gaps, smoothie = healthy treat. Raindrops land on each quote. Speaker: "These shaped the survey questions."

**9. Survey design (0:45).** "37 questions, grown in order": product, price, place, habits, open text. Big **QR code** to the HTML clone of our Google Form on GitHub Pages (audience can scan). Animation: question leaves unfurl one by one.

**10. 72 answers, 55 kept (0:40).** Funnel 72 → 67 eligible → 66 not duplicates → **55** passed attention check. Sample: 93% undergrad, 62% male, 56% HK / 24% international / 20% mainland. Honest line: convenience sample. Animation: water level rinses down.

**11. Taste comes first (0:40).** 100-point allocation: taste **28%**, price **22%**, health **14%**, convenience **13%**. Test shown on slide: Friedman test, p < .001; taste beats every other factor after Holm correction. Speaker: "Taste and price first; health is the entry ticket."

## HARVEST — "what we picked" (golden hour, mango/gold) · loop: warm acoustic

**12. STP (0:50).** Three k-means segments (`05_segments`). Target: "taste + fresh" segment, n = 19, **79%** top-2 buy intent. Position: tasty fresh fruit smoothie that is affordable and ready fast. Animation: a vine, one fruit ripens per finding (segment, target, position).

**13. Would they buy? (0:50).** **69%** would probably or definitely buy. Tests, one line each, with n and p on slide: paired t-test WTP vs usual drink spend, +HK$12.67, t(50) = 6.08, p < .001 (they will pay above what they spend now); Welch t-tests by gender, residence and origin: not significant, so no group is priced out; ANOVA intent by campus frequency p = .003 (small group n = 3, so caution). Animation: scale/balance.

## BLEND — "the 4 Ps" (blender, berry + mango) · loop: upbeat blender groove

**14. Place: a dart from space (1:00).** Earth, click, zoom to CUHK. Interactive: an audience member throws a dart; it always lands on the YIA Building. Then pull back and show the hotspot dots: YIA **47%**, Central Campus **45%**, college areas **36%**, University Station **22%**. Pickup line: YIA ground floor. Sound: whoosh, dart thunk.

**15. Product: the fruit race (0:50).** Fruits race to the blender: mango **73%**, strawberry **60%**, banana **47%**. Base: yogurt and fruit juice **53%** each. Extras: protein **51%**, vitamins **49%**. Rule: 2 fruits, first extra free, each more HK$5. Packaging (Packaging.pdf) shown on the cup.

**16. Order #1 revealed (0:50).** Read the professor's order from the app (reload button) and pour it into the cup. If none arrives, show Mango Sunrise (example order). Menu names (Golden Hour / Fruit Classics / Morning Blends). Next click: the cup slides off to the right (cardboard cutout cue: pull the real one out from behind the screen and hand it over).

## SERVE — "the rest of the 4 Ps" (café warm, rust + gold) · loop: café

**17. Price (0:50).** Menu v16: Regular 16 oz **HK$25** (CUHK ID) / 28, Large 20 oz **30** / 33, XL 24 oz **34** / 37; extras HK$5 after the first free. Evidence: price ladder, share who would pay: 25 → **75%** (74.5%), 28 → 58%, 30 → 51%, 35 → 38% (from `03_candidate_prices.csv`). Animation: price tags hang on the menu board; the chosen tag swings.

**18. Skip the queue for your CUE (0:40).** Night world (charcoal, peach lines): phone animation of the order-ahead prototype: choose fruit, base, extra, size, "Place order". **65%** would use a pre-order app; **74%** want size choice. Speaker: "This is the app Order #1 came from."

**19. Promotion (0:50).** Poster (Posters.pdf) next to a ~20 s animated promo of a CUHK student with a CUE cup. Brand jingle slot: the track is added later at `assets/audio/brand-song.mp3`; until then the slide is silent with a visible "jingle goes here" note in speaker view only. Promo message order from the survey: taste, then fresh, less sugar, online ordering. A/B test plan on one line.

**20. Store layout (0:45).** Plan view of the YIA cart/counter: order-ahead pickup shelf, blending counter, tiny seating. **Study music plays quietly under the slide: `Library & Latte (Throwback Instrumental Take).mp3`** while the teammate presents; fades out on the next click. Sound note: this file is the study track, NOT the brand song.

## CHEERS — "harvest festival" · loop: celebration

**21. Evidence, risks, limits, next steps (1:10).** Evidence: 69% intent, WTP above usual spend (p < .001), YIA 47%. Risks: habit/"don't need" is the biggest barrier (24% of open-text reasons), price-value (21%). Limits: n = 55 (about plus or minus 10 points), convenience sample, 93% undergrad, stated not revealed WTP. Next steps: second survey wave (near-stratified, aligned with the interviews), field counts at YIA, real cost per cup. AI store image.

**22. Finale (0:40).** On entry: AI store image with Cue the monkey presenting a smoothie. Click: the mascot goes wild with celebration music and throws the cup into the screen; the screen fills with the splat (confetti optional in the room). Last frame: logo + "Thank you!" + Q&A.

## Timing
Sum of the budgets above is about 16:05, leaving about 3:55 for the Order #1 handover, applause, the jingle moment and overruns under the 20:00 hard limit. Cut first: slide 7, then the A/B detail in 19.

## Open checks before build
- Interview count and who was interviewed: take wording from `data/interviews`.
- HK$25 share is 74.5% in `03_candidate_prices.csv`; `menu.js` priceLadder was stale (77%) and is now fixed.
- Stat quotes (t = 6.08, p, d.f., Friedman p, ANOVA p) must be copied from `08_course_tests_summary.csv` and `12_factor_ranking_tests.csv`; tier B is the reported tier.
- Segment sizes and "79%" from `05_segments.csv`; "24% / 21%" barrier shares from `06_theme_counts.csv`.
- Company names for "owner of each section" are in PLAN_v2.md; nothing here assigns speakers.
