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

**4. What should we make? (0:30).** Hook. Meadow at sunrise, QR + empty dotted cup. Say: "Every great thing starts as a seed. Professor, you're our first customer: build whatever you like and place Order #1." No plant yet. Sound: pop, sparkle.

**4.5. Our foundation (0:25).** A cross-section of the soil bed is dug: a hand-drawn shovel scoops, soil clumps arc out and land beside the hole, then three foundation stones drop in one at a time: *Fresh fruit* (bottom), *Your base* (a yogurt / fruit juice / fresh milk / coconut milk base), *Your extras* (top). Card: "Our inspiration: Booster Juice — Canadian fresh-smoothie chain. We borrow its base-plus-extras idea, not its price." Say: "Before we plant anything we need a foundation. Our idea is not new: it comes from Booster Juice, the Canadian fresh-smoothie chain with add-ins. We borrow the base-plus-extras idea and make it ours, cheaper and on campus." Sound: splat, pop, thunk, sparkle.

**5. Why a drink? (0:30).** Three bands narrow like a funnel: *Food and drink* (the one thing we all consume) -> *Drinks* (students have little time, a drink is quick) -> *CUHK* (a small campus that includes all of you). Click 3: the seed drops into the soil, then puts out a root and shoot. Say: "When we chose a product we asked what we all consume as consumers: food and beverage. As students with limited time, a beverage is the focused bet, and it lets us use a small sample that includes every one of you: CUHK." Booster Juice is covered on the previous slide (Our foundation).

**6. Why CUHK, why now (0:30).** Points: ~25,000 people on campus daily and all of you are in our sample; the old YIA cafe sold smoothies at HK$25 and closed, so 0 smoothie stalls remain; health drinks in HK and the GBA grow 4.9% a year (CRI). A crowd of little people walks along the ground; one is marked "you". Plant: seed leaves open.

**7. Where CUHK drinks now (0:45).** Bars are stalks (survey Q6, shares from `02_shops_used`): canteens 78%, vending 61% (everyday drinks), UC Boba 31%, Cafe Tolo 20%, Kunkle 14% (specialist), smoothies 0% (a bare seed, there is no stand). Say: "Other specialist drinks are used, but the most popular by far are non-specialist canteen and vending drinks. Specialists aren't making a big enough impact or attraction." Takeaway card: "Everyday drinks win. Specialists barely register." Plant: first true leaves.

**8. The gap in the market (0:30).** Three signposts the specialists don't tap: Healthy (55% agree smoothies are healthier than campus drinks), Smart price (median usual spend HK$10, student budgets), Fresh (58% would pay more for fresh). Banner: "Open plot. We'll fill it." Plant: second pair of leaves. Honest note: in the 100-point allocation health is 14% vs taste 28%, so say health-conscious, not health-first.

**9. The catch (0:30).** Seesaw. Their edge: cheap as an add-on to a meal, right there. Our match: fairly priced for the quality, highly convenient in place and time (YIA pick-up, order ahead: the next sections). No numbers here. Plant: the bud appears. Say: "The challenge is to match that, and we think we can."

*(The old slides 4 "The idea", 5 "Why CUHK", 6 "Where students drink" are replaced by 4-9 above. Numbers in the rest of this file still use the old slide numbers.)*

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

**14.5. When we open (0:30) — deck n:13.6, after the YIA spot slide.**
- On-screen: kicker "Place: when we open", title "When we open". A day clock strip from sun to moon: five daypart cup-levels, each labelled **%** and **count** (Q7, select all, tier B n = 51): before morning classes **8 (16%)**, late morning **10 (20%)**, lunchtime **38 (75%)**, afternoon classes **22 (43%)**, evening after 17:00 **24 (47%)**. A "peak" medal stamps on lunchtime. One card: "We open for every slot that at least 4 in 10 students use." + big derived hours **12:00 – 18:00** + note "Stated habits, n = 51; we will check with a field count at YIA."
- Speaker: "We asked when students would buy a drink on campus. Three dayparts beat the rest: lunchtime, afternoon classes and evening after 5. So we open for every slot that at least 4 in 10 students use: we open at lunchtime and stay open through the evening. These are stated habits, so we will verify them with a field count at YIA."
- Animation: entry fills the five cup levels bottom-up in clock order (power3.out), the peak medal stamps with a pop; click 2 draws the open-window bracket across the kept slots with pencil hatch (thunk) and pops the hours card. Print-safe: the final frame shows all bars, the medal, the bracket and the card.
- Data source: `04_when_buy.csv` (Q7 multi-select, `rank_multi("when_buy")` in R/04_product.R) synced into `content/data.js`; the slide derives bars, the 4-in-10 cut and the opening hours from the table at runtime, so no number is hard-coded. Cross-checks: **65%** would use the pre-order app (`02_likert_summary`, Wilson CI 52-77%), wait time is worth **11%** of the 100 importance points (`02_importance`), and the occasion table agrees on the afternoon (**afternoon snack 35%**, **with lunch 18%**, `04_occasion`).


**15. Product: the fruit race (0:50).** Fruits race to the blender: mango **73%**, strawberry **60%**, banana **47%**. Base: yogurt and fruit juice **53%** each. Extras: protein **51%**, vitamins **49%**. Rule: 2 fruits, first extra free, each more HK$5. Packaging (Packaging.pdf) shown on the cup.

**16. Order #1 revealed (0:50).** Read the professor's order from the app (reload button) and pour it into the cup. If none arrives, show Mango Sunrise (example order). Menu names (Golden Hour / Fruit Classics / Morning Blends). Next click: the cup slides off to the right (cardboard cutout cue: pull the real one out from behind the screen and hand it over).

## SERVE — "the rest of the 4 Ps" (café warm, rust + gold) · loop: café

**17. Price (0:50).** Menu v16: Regular 16 oz **HK$25** (CUHK ID) / 28, Large 20 oz **30** / 33, XL 24 oz **34** / 37; extras HK$5 after the first free. Evidence: price ladder, share who would pay: 25 → **75%** (74.5%), 28 → 58%, 30 → 51%, 35 → 38% (from `03_candidate_prices.csv`). Animation: price tags hang on the menu board; the chosen tag swings.

**18. Skip the queue for your CUE (0:40).** Night world (charcoal, peach lines): phone animation of the order-ahead prototype: choose fruit, base, extra, size, "Place order". **65%** would use a pre-order app; **74%** want size choice. Speaker: "This is the app Order #1 came from."

**19. Promotion (0:50).** Poster (Posters.pdf) next to a ~20 s animated promo of a CUHK student with a CUE cup. Brand jingle slot: the track is added later at `assets/audio/brand-song.mp3`; until then the slide is silent with a visible "jingle goes here" note in speaker view only. Promo message order from the survey: taste, then fresh, less sugar, online ordering. A/B test plan on one line.

**20. Store layout (0:45).** Plan view of the YIA cart/counter: order-ahead pickup shelf, blending counter, tiny seating. **Study music plays quietly under the slide: `Library & Latte (Throwback Instrumental Take).mp3`** while the teammate presents; fades out on the next click. Sound note: this file is the study track, NOT the brand song.

## CHEERS — "harvest festival" · loop: celebration

**21. Evidence, risks, limits, next steps (1:10).** Evidence: 69% intent, WTP above usual spend (p < .001), YIA 47%. Risks: habit/"don't need" is the biggest barrier (24% of open-text reasons), price-value (21%). Limits: n = 55 (about plus or minus 10 points), convenience sample, 93% undergrad, stated not revealed WTP. Next steps: second survey wave (near-stratified, aligned with the interviews), field counts at YIA, real cost per cup. AI store image.

**22. Finale (deck n:21) (0:40).** On entry: AI store image with Cue the monkey presenting a smoothie. Click: the mascot goes wild with celebration music and throws the cup into the screen; the screen fills with the splat (confetti optional in the room). Last frame (end card): logo + hand-lettered "Thank you!", four QR tiles (website, order app, survey, Q&A page) in one tidy row, and **Cuethie's scorecard** — fun line "Did you notice how many times Cuethie appeared?" with a **live counter that counts up to "×N, times Cuethie showed up"** (N = window.CueCount: every random pop-up plus every slide Cuethie appears on; kept in sessionStorage, so a reload does not reset it) and a small Cuethie waving right beside the number.

**23. Questions? (deck n:22, one more click after the finale) (0:40).** Big serif **"Questions?"**; Cuethie pops up waving. Click 1: link card with QR — "Open our Q&A page / Browse the answers on our site" (`site/qa.html`; it is a static FAQ, there is no question-submission form). Click 2: three sample question cards appear one by one, each with the data behind it: **Why target the taste + fresh group?** (this segment, `05_segments`: **79%** would buy — the most eager); **Is a sample of 55 enough?** (**55** usable of **72** collected — enough to rank, not to forecast); **Why HK$25 at the regular size?** (price ladder: **74.5%** would pay it). Speaker invites the room's own questions here.

## Timing
Sum of the budgets above is about 16:05, leaving about 3:55 for the Order #1 handover, applause, the jingle moment and overruns under the 20:00 hard limit. Cut first: slide 7, then the A/B detail in 19.

## Open checks before build
- Interview count and who was interviewed: take wording from `data/interviews`.
- HK$25 share is 74.5% in `03_candidate_prices.csv`; `menu.js` priceLadder was stale (77%) and is now fixed.
- Stat quotes (t = 6.08, p, d.f., Friedman p, ANOVA p) must be copied from `08_course_tests_summary.csv` and `12_factor_ranking_tests.csv`; tier B is the reported tier.
- Segment sizes and "79%" from `05_segments.csv`; "24% / 21%" barrier shares from `06_theme_counts.csv`.
- Company names for "owner of each section" are in PLAN_v2.md; nothing here assigns speakers.
