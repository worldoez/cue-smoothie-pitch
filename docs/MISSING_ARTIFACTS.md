# Missing artifacts: what to move into the project

Written 2026-11-29. I scanned every `.js`, `.html` and `.css` file in `PRESENTATION/` for image, audio and video paths and checked each against disk. Everything the **live** slides need is already there except the items below. Nothing here stops the talk: every missing audio file has a built-in synth fallback, so the deck plays either way. The audio items just make it sound better.

## 1. Worth adding (the deck uses it on a live slide)

| Missing file | Put it here | Used by | What it is | Without it |
|---|---|---|---|---|
| **brand song** | `assets/audio/brand-song.mp3` | slide 19.5 (posters), `content/brand.js` | The CUE jingle, 20 to 40 s, loops. Not the study music. | The posters slide is silent. |
| **section loops (7)** | `assets/audio/loop-plant.mp3`, `loop-water.mp3`, `loop-harvest.mp3`, `loop-blend.mp3`, `loop-pour.mp3`, `loop-serve.mp3`, `loop-cheers.mp3` | background music under each section, `content/brand.js` | Quiet instrumental loops, about 60 s, seamless. | A synthesized loop plays instead. |
| **celebration track** | `assets/audio/celebration.mp3` | finale, `deck/music.js` | Short upbeat ending, 20 to 40 s. | A synthesized celebration plays instead. |

## 2. Optional polish

| Missing file | Put it here | Notes |
|---|---|---|
| **sound effects** | `assets/audio/sfx-<name>.mp3` | Any name from this list overrides the synthesized sound automatically: `pop`, `click`, `whoosh`, `swoosh`, `thunk`, `splat`, `drop`, `pour`, `water`, `blender`, `sparkle`, `seed`, `cheer`, `tada`, `chime`, `jingle`, `scratch`, `pencil`. Real recordings of the **bell**, **pour** and **splat** help most. Note `pencil` has no synth version yet, so it is silent until you add `sfx-pencil.mp3`. |
| **product photos for 3 drinks** | `assets/img/products/banana-boost.jpg`, `matcha-banana.jpg`, `berry-dusk.jpg` | Photos exist for 7 of the 10 drinks. These 3 fall back to the cut-out render, which is fine. |

## 3. Not needed (only used by switched-off slides)

- `assets/video/promo.mp4` (old promo slide, `disabled: true`)
- `assets/img/store.png` (old evidence slide, `disabled: true`)

## 4. Not a file, but easy to miss

1. **Host the deck before presenting.** The QR codes on the order slide and finale are built from the address the deck is opened from. If you present from `localhost`, a phone cannot open that address. Put the `PRESENTATION` folder on GitHub Pages (or any public host) and open the deck from there, then test with a real phone.
2. **Team name.** Slide 1's notes still say "Hi, we're team ___".
3. **QR on the Skip the queue poster does not scan** (it is AI art). The live QR on the order slide is the one to use.
4. **Rehearsal order.** Press the "fresh" action in the deck menu to get a new order room before the real talk.

## 5. Files already in place

Logo, menu, the three posters, all 10 drink cut-outs, the 3 cup sizes, the takeaway bag, the two study tracks (`library-and-latte.mp3`, `quiet-hours.mp3`) and 7 drink product photos are all in `assets/`.

## 6. ARTIFACTS folder renames (done 2026-11-29)

Nothing in the code loads from `ARTIFACTS/`; it is the source folder. I renamed the files so each name says what it is.

| Old name | New name |
|---|---|
| CUE logo.png | brand-cue-logo.png |
| CUE_Studio_Menu_v16.pdf | menu.pdf |
| Designer.png | poster-buddy-bundle.png |
| Mobile app.png | poster-skip-the-queue.png |
| study spot ad.png | poster-chill-hangout-spot.png |
| (new, added 2026-11-29) | poster-mango-sunrise.png (the "MANGO RISE" poster; web copy in `assets/img/posters/mango-sunrise.jpg`) |
| Gemini_Generated_Image_dgsgy9dgsgy9dgsg.jpeg | product-blue-moon.jpeg |
| Gemini_Generated_Image_dgsgy9dgsgy9dgsg (1).jpeg | product-coffee-oat.jpeg |
| Gemini_Generated_Image_dgsgy9dgsgy9dgsg (2).jpeg | product-berry-oat.jpeg |
| Gemini_Generated_Image_t2if1tt2if1tt2if.jpeg | product-mango-sunrise.jpeg |
| Gemini_Generated_Image_t2if1tt2if1tt2if (1).jpeg | product-peach-cloud.jpeg |
| Gemini_Generated_Image_t2if1tt2if1tt2if (2).jpeg | product-berry-blush.jpeg |
| Gemini_Generated_Image_t2if1tt2if1tt2if (3).jpeg | product-peach-breeze.jpeg |
| Library & Latte (Throwback Instrumental Take).mp3 | music-library-and-latte-study.mp3 |
| Quiet Hours (Sleek Take).mp3 | music-quiet-hours-study.mp3 |
| Packaging.pdf | packaging-examples.pdf |
| Posters.pdf | posters-examples.pdf |
| product. examplespdf.pdf | product-examples.pdf |

I named the Gemini images by opening each one and reading the drink name printed on it.

## 7. ARTIFACTS renames (done 2026-11-30)

| Old name | New name |
|---|---|
| CUE Vibraphone Study Earworm.mp3 | music-vibraphone-study-earworm.mp3 |
| Designer.png | (removed — it was a byte-identical duplicate of photo-cuhk-students-smoothies-campus.png) |
