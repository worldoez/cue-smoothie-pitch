# Shared brief for every worker: CUE 15 s riso ad

You are one of several workers building ONE animated ad as a single canvas page. Edit ONLY the file(s) your own task names. Other files belong to other workers or to the lead.

## Paths (absolute)
- PIECE = /Users/ezhao/Downloads/smoothie_R/PRESENTATION/ad/pieces/cue-ad
- SK    = /Users/ezhao/Downloads/smoothie_R/PRESENTATION/ad/_animate_repo/plugins/animate/skills/animate
- Run all commands with absolute paths, from any directory. Never write outside PIECE/src (and /tmp for test PNGs).

## READ FIRST (in this order)
1. `$SK/styles/riso/STYLE.md` : the look and its checklist. Every colour is plate tones `{teal,pink,yellow}` or a `MIX.*` name. NEVER hex/RGB inside a scene.
2. `$SK/styles/riso/demo/src/scenes.js` : a complete working riso scene. Copy its patterns (`beginSheet()`, `printed(PITCH.x, {...}, () => {...})`, `fill`, `line`, `rim`, `type`, `hand`, `ell`, `circ`, `rect`, `poly`, `boxPts`, `ellipsePts`, `lin`, `rad`, `specks`).
3. `$SK/styles/riso/kit.js` lines ~290-440 : `type`, `risoHero` (a blob hero; use it as the model for drawing a character from fill/line/ell), `printTag`, `printCard`, `risoTag`, `risoCaption`, `defer`.
4. `$SK/kit/core.js` from line ~470: globals `TT` (time in seconds, steps every 2 frames), `E0` (start time of the current shot), `B` (boil variant), `ev(t,d)`, `popS(t)`, `seg(x,a,b)`, `lerp`, `clamp`, `EZ.o2/io/back/...`, `RNG(...)`, `TAU`.
5. `$SK/kit/morph.js` lines 20-35: `push(t,a,b,cam,oa,ob)` and `camOf({z,p,to})` camera helpers.
6. `$PIECE/src/head.html` (the TIMELINE, shot list and cue times, read it, never edit) and `$PIECE/src/bridges.js`.

## The ad (hard cuts on the beat; 1 beat = 0.6752 s; 13.96 s total; times in beats)
Brand: CUE smoothies ("Your smoothie, on cue."), a mascot monkey "Cue" (a cup-shaped monkey, cream/peach body, big round eyes, small tail and a leaf tuft), fruit: mango (yellow+pink), strawberry (pink), matcha (teal+yellow = green). Paper is cream. Palette = only the three inks. Loud, zine-like, playful, Gen Z "brainrot-fast" energy: bold chunky type, stickers, tape, big expressions. English text only, short, sticker-style.
The song's sung lyric is ONE continuous take, so captions must land on the sung words (times are in TIMELINE.cues, absolute seconds):
"I want CUE" (wordI 2.92 / wordWant 3.76 / wordCUE 4.60), "you want CUE" (youWord 5.30 / youWant 5.50 / youCUE 5.82), "Fresh smoothies made for you" (6.34-9.02), "Healthy" 9.04, "fruity" 10.0, "tasty" 10.62, "too" 11.04, "Fresh smoothies made for" 12.08-13.9 then the video cuts off on "for" and loops.

| Beats | Shot key / scene function | What happens |
|---|---|---|
| 0-0.5 | `zoom` / `sceneZoom()` | Pattern interrupt: extreme close-up of Cue's face, frozen, wide eyes. Sticker "unmute for 3 seconds". |
| 0.5-3.6 | `desk` / `sceneDesk()` | The boring part: a library desk, laptop with blinking cursor, a progress bar creeping to 99%, a clock at 3:07. Tag "me locking in at 3pm". Then caption "wait for it". Tension builds (slow camera push in). Cue is absent, or only an eye peeks from behind the laptop in the last beat. |
| 3.6-4.0 | `black` / `sceneBlack()` | Freeze then near-black (olive-black fill, a tiny paper-white dot). |
| 4.0-7.85 | `split` / `sceneSplit(0)` | BOOM at beat 4 (t=2.70 s): screen shake + flash, Cue slams in huge and settles. Split screen: TOP half Cue + word-pop captions "I" (wordI) "WANT" (wordWant) "CUE" (wordCUE), each a zoom-punch pop. BOTTOM half: a satisfying cup filling with fruit layers: layer1 at cues.layer1, layer2 at cues.layer2 (squash + tiny splash). |
| 7.85-9.4 | `reply` / `sceneReply()` | "you want CUE": Cue points straight at the camera; sticker "your turn"; a big speech bubble with dashed outline + blinking "..." that fills with "you want CUE" word by word on youWord/youWant/youCUE (the duet slot for the viewer). |
| 9.4-13.4 | `split2` / `sceneSplit(1)` | Same split screen layout and the same cup (layers 1-2 already full, absolute time!), captions "FRESH SMOOTHIES / MADE FOR YOU" popping on the sung words; layer3 at cues.layer3, layer4 (topper) at cues.layer4; last beat: Cue holds the full cup out toward the camera. |
| 13.4-14.8 | `flash1` / `sceneFlash(0)` | Full-bleed flash on cues.flash1: huge "HEALTHY" with a green leaf and tick, Cue peeking. |
| 14.8-15.7 | `flash2` / `sceneFlash(1)` | cues.flash2: "FRUITY" with fruit confetti, tick. |
| 15.7-17.2 | `flash3` / `sceneFlash(2)` | cues.flash3: "TASTY" then "too" pops at cues.too, star burst, tick. |
| 17.2-20.2 | `sip` / `sceneSip()` | Cue sips the finished cup through a straw, cheeks puff (during "Fresh smoothies made for"). |
| 20.2-20.7 | `logo` / `sceneLogo()` | Huge "CUE" wordmark slam on cues.logo + small "on cue." under it; the video hard-cuts at the end (loops back to the hook). |

Cues you can use (absolute seconds, from `TIMELINE.cues`): boom, wordI, wordWant, wordCUE, youWord, youWant, youCUE, layer1..4, reply, fresh, flash1..3, too, sip, fresh2, logo. A scene knows its own start `E0` and the global time `TT`.
Safe area: keep key text inside x 60..940, y 240..1500 (`SAFE`).

## Rules of the code (the build refuses violations)
- Deterministic only: no `Math.random()`, no `Date`; use `RNG('key', i)` and `B`/`TT`.
- Everything you define is global in one big script: PREFIX every top-level name you create with your file's prefix (given in your task) so nothing collides.
- Unique `key:` strings for every wobbled line/shape you draw (include the shot and an index).
- No data: URIs, no URLs, no web fonts, no images: everything is drawn with the kit.
- No real brands, logos, people. Text is short sticker English.
- Captions and tags in a shot shorter than 1 s must be fully drawn on the first frame (no late pops) except where your task says a pop is the point.
- Do NOT edit `head.html`, `bridges.js`, `piece.json`, the kit or the style.

## How to check your work (you cannot see images, so use the tools)
- Build: `node $SK/tools/build.mjs $PIECE`  -> must end with `syntax ok`.
- Render test frames: `node $SK/tools/tile.mjs $PIECE /tmp/<yourname>_tile.png <frame numbers at 24 fps>`: it must finish without a JS error. (Frame = seconds*24.) The lead will look at the PNGs; mention the path in your report.
- If a function from another file is missing yet (`cueMonkey` etc.), define a temporary stub inside YOUR file guarded by `if (typeof cueMonkey !== 'function')`... but better: wait for it to exist if art.js is already filled.
- Report: what you wrote (function names, parameters), what frames you rendered, any error you could not fix. Be honest about anything unverified.
