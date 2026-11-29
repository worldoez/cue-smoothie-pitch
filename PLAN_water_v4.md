# Deck v4 plan: the plant grows with the story (written 2026-11-29)

Goal: Plant = a seed that waits. Water = the survey section, where the plant actually grows, one watering per slide.
Water -> Harvest = the bucket makes it bloom. Every section change gets its own short motion graphic ("SectionFX").
Rules taken from cth9191/animate (crosshatch): one constant the eye follows (our PLANT), colour means one thing
(pink/red = the bud/flower, the thing the story follows), act the idea out, do not label it; silence before the payoff;
every filled shape hatched, lines boil, no hatching on text/charts/photos.

## Section timing (sum 17:00 + 1:30 order activity = under the 20:00 hard limit). Editable in the new Timing panel.
Plant 3:00 · Water 3:00 · Harvest 2:30 · Blend 2:45 · Pour 1:00 · Serve 3:00 · Cheers 1:45.
Per-slide `budget` values are only RELATIVE weights; the section total is what the presenter edits (scaled proportionally).

## Plant growth levels (Kit.sprout, deck/slides/kit.js)
0 seed (Plant section, all slides after the seed drop) · 1 root + shoot (the Plant->Water transition) ·
2 seed leaves (end of Water slide 1) · 3 first true leaves (W2) · 4 second pair (W3) · 5 bud (W4) · W5 holds the bud ·
6 BLOOM (the Water->Harvest transition, bucket). API: `Kit.sprout(from,to)` html, `Kit.sproutGrow(el, tl, at, sfx, maxLv)`,
`Kit.waterCan(el, tl, at, {y, x, big})` (can pours drops onto y; `big:true` = bucket). Pattern for a growth moment:
`Kit.waterCan(el, tl, t, { y: <top of current plant, slide px> }); Kit.sproutGrow(el, tl, t + 1.1);`
Plant sits at slide x 1390..1810, ground y 890. Keep the right 1380..1840 x 230..900 free on every Water slide.

## WATER section = "Customer & methodology" (speaker: Caleb, ~3 min). Slides (n sorts before Harvest's n = 10)
Section kicker on every slide: "Water: who we asked and how". Colours: rain blue bg #9EC9D3 (STAGES.water), ink #25292B, cream cards #FFF1DD, accent #B83A32.
| n | title | what it shows (all numbers from CONTENT.data / output/tables, never invented) | plant |
|---|---|---|---|
| 7 | Who we asked first | Exploratory research. In-depth interview with a Year 2 CUHK student who buys a drink every day (fruit tea, zero sugar) + an interview with a Year 3 exchange student about what makes a drink healthy and which drinks they like. Asked about: purchase habits, priorities (location, fresh, taste), pain points (queues, health/sugar), then opinions on smoothies (price, ingredients). Source: data/interviews/*.md (read them, quote only what is there). Animation: speech bubbles rise from two cups like raindrops. | 1 -> 2 |
| 7.5 | What they kept saying | Keywords across interviews + survey open text (n = 72 retained open-text answers, 06_theme_counts.csv): taste 26%, price 21%, convenience/location 15%, health 10%, sugar worry 6%, "low need/habit" barrier 24%. 06_word_freq.csv top words: price 10, taste 6, enjoy 5, fruit 5, location 4. Importance allocation (02_importance.csv, n = 55): taste 28%, price 22%, health 14%, convenience 13%. Say: price, location + convenience and taste lead; health is a real but smaller concern. Animation: words grow like leaves, size = share. | 2 -> 3 |
| 8 | From interview to survey | SWITCHED OFF in v4 (`disabled: true`): exploratory→descriptive is folded into 8.5's opening ("How we sampled"), and the survey QR door lives on the finale. Re-enable here first if the team wants it back. Conclusive, descriptive research. The survey was built from the interview, sent to fellow students, ~70 responses (72 raw). Keep the existing vine of question blocks + QR to survey/index.html (10_question_coverage.csv count). | 3 -> 4 |
| 9 | Cleaning the data: 72 -> 55 | Keep the existing "rinse" dot basin driven by 01_funnel.csv (72 raw, 67 eligible, 66 not duplicate, 55 passed attention check). Add the REASONS from 01_exclusion_log.csv (count by exclude_reason: screened out / duplicate / failed attention check) and a second click: "Did cleaning change the answer?" a 4-row mini table from 11_robustness_by_cleaning_tier.csv (tier, n, intent_top2, median_wtp, taste_share): the story is that results barely move (intent 67-69%, median WTP HK$30). Also mention 01_q9_rule_sensitivity.csv (importance rule: all rows vs only rows summing to 100: taste 28% vs 30%). | 4 -> 5 (bud) |
| 9.5 | Who answered, and who will buy | Sample profile chips (02_sample_profile.csv: 93% undergraduate, 62% male / 38% female, 56% HK / 24% international / 20% mainland, 66% on campus every day). Then MAIN POTENTIAL BUYERS AND WHY: three k-means segments (05_segments.csv); the target is "taste + fresh" (n = 19, 79% top-2 buy intent, median WTP HK$30); overall 69% would probably/definitely buy (results.intent.top2). Honest line: convenience sample, n = 55. Animation: three plant pots, the target pot's bud glows. | hold 5 |

Section transitions (deck/sectionfx.js): plant->water (can pours on the seed, rain comes in, shoot grows), water->harvest (bucket, bloom, sun, gold),
harvest->blend (fruit falls into a blender swirl), blend->pour (liquid fills the screen), pour->serve (awning unrolls), serve->cheers (confetti).
Each 1.8-3.2 s, skippable (SectionFX.finish), shows a short chapter card (section name + one line).

## Notes for the team (flagged, not hidden)
- The team text mentions ONE interview; the repo has TWO (interview 1 = daily fruit-tea buyer; interview 2 = Year 3 exchange student, about healthy drinks and their preferences). The slide shows both, leading with the first.
- "Health is a major concern": the data says taste > price > convenience, health is 14% of the allocation and ~10% of open-text themes (sugar worry 6%). The slide says "a real but smaller concern". Change the wording if the team disagrees, not the numbers.
- "Main potential buyers and why" was blank in the pasted text; filled from 05_segments.csv.
