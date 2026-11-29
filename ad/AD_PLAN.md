# CUE theme-song ad: script and plan (for review, nothing built yet)

Status: DRAFT v1, 2026-11-29. Nothing below is implemented until you approve.

## 1. What I measured in the song
File: `/Users/ezhao/Downloads/CUE Vibraphone Study Earworm.mp3` (62.9 s, stereo, 48 kHz)

| Fact | Value | Use |
|---|---|---|
| Tempo | ~89 BPM (beat every 0.67 s, first beat 0.07 s) | 1 bar = 2.70 s; ~22 bars in total |
| 0-6 s | very quiet, sparse (RMS 0.04) | the "brain fog" setup |
| 6-12 s | builds fast (0.08 to 0.11) | the monkey arrives |
| 12-57 s | full and steady (0.12-0.15) | main body |
| Loudest moment | 47.8 s | the logo and slogan slam |
| 57-60 s | fades out; 60-63 s silence | logo hold |

Not measured yet: where each sung word lands. I can't listen to audio, so Phase 0 runs
`faster-whisper` plus the skill's `beats.mjs`. All lyric times below are provisional and labelled by bar.

## 2. Brainstorm: what a Gen Z uni student responds to
Research caveat: I found no verified November 2026 trend report. The sources below are 2025 to early 2026
and point the same way. Please check the ideas against your own For You Page before approving.
- Relatable POV, skits and mini-stories beat polished ads, and the product should sit inside the story rather than interrupt it ([ContentGrip](https://contentgrip.com/tiktok-trends-gen-z-marketing-guide)).
- Drinks as a "little treat" or small daily reward, bought partly for the photo or video ([VinePair](https://vinepair.com/articles/how-little-treat-drinks-won-over-gen-z)).
- Matcha and "aesthetic drink" content is huge ([Exolyt](https://exolyt.com/blogs/how-is-matcha-trend-brewing-buzz-on-socials)).
- Brands that use real voices and ship fast content do better ([Euromonitor](https://www.euromonitor.com/article/low-loyalty-high-scrutiny-drinks-innovation-in-the-age-of-social-media)).
- My own judgement (not sourced): satisfying ASMR assembly, karaoke-caption stickers, "tag your study buddy", an unhinged mascot, "me when..." captions and a fast hook in 1-2 s.

### Five concepts
1. **"On Cue" POV (recommended).** POV: week 12, 3 pm, your brain left the chat. The vibraphone enters, the monkey Cue swings in, and every drink-building action lands exactly on a note. The pun is "on cue". Black-and-white ink goes to colour as layers drop in.
2. **Karaoke sticker reel.** Pure sing-along typography. Cheapest and lowest risk. Folded into #1 as the lyric layer.
3. **Satisfying ASMR build.** Fruit drops on vibraphone hits. Folded into #1 as the hero sequence.
4. **Unhinged mascot.** Cue gets more chaotic each bar. Folded into #1 as 2-3 cameo gags only (full chaos clashes with the calm brand).
5. **"Study-with-me" pomodoro.** A lo-fi 25-minute timer ends in a smoothie. It fits the song title ("Study Earworm") but is slow for a 30 s ad. Kept as a backup idea.

## 3. Engine choice
| Repo | Role | Why |
|---|---|---|
| `cth9191/animate` | **Backbone** | Takes our mp3 as the music bus, `beats.mjs` snaps cuts to the beat grid, exports 9:16 / 1:1 / 16:9, has automated review checks, supports parallel workers per section. Styles: crosshatch, cut-paper, riso, sketchbook, pixel, isometric, math. |
| `deenukhan/animation-styles` | Optional inserts | 39 silent 5 s clips at 4:5. Could supply one liquid-pour insert. Off by default (aspect ratio, no sync). |
| `artemnovitckii/claude-animation-skills` | Optional | `/graph` for one stat sticker, `/stick-figure` as a fallback look. Off by default. |

Style: **crosshatch ink** (matches the deck's existing `shared/hatch.js` and boil). Riso is the alternate if you want a louder print look. The skill's look-check shows both before we commit.

## 4. The script (master 60 s, 9:16). Bars are song time, lyric alignment TBC
| Bar / time | Song | On screen | Caption / sticker | Cue (sound or motion) |
|---|---|---|---|---|
| 1-2 / 0:00-5.4 | sparse vibraphone | Grey library desk. Laptop cursor blinks on each note. Phone at 3%. | "POV: week 12. 3:07 pm." then "brain: left the chat" | Cursor blink = beat. The last note = blank screen. |
| 3 / 5.4-8.1 | build | Pop. The monkey Cue drops from the top with an empty cup. | "ok but what if..." | Spring "playful" preset on the downbeat. |
| 4-5 / 8.1-13.5 | verse start | Cue taps the cup, which glows. Ink starts to colour. | **"I want CUE"** then **"you want CUE"** | Word 1 = Cue points at the camera; word 2 = the viewer's hand points back. |
| 6-8 / 13.5-21.6 | full groove | Layered cup build: mango, strawberry, matcha, one layer per vibraphone hit, drawn in ink and filling with colour. | "Fresh smoothies made for you." | One layer per 8th-note hit; the final layer lands on the line's last word. |
| 9-11 / 21.6-29.7 | second couplet | Three stickers pop in sequence, each with a tick. | **HEALTHY** / **FRUITY** / **TASTY too** | Pop on the three sung words; Cue does a tiny flip on "too". |
| 12-13 / 29.7-35.1 | groove | The cup is handed to the camera (first-person). | "Fresh smoothies made for you." | The hand-off lands on "you" (viewer is the subject). |
| 14-17 / 35.1-45.9 | groove | Cut montage, one shot per half bar, cup in every shot: after class, gym, group project, date, 8 am lecture, library. | "me after my 9 am", "tag your study buddy" | Hard cuts on `onBeat()`, 8 shots. |
| 18 / 45.9-48.6 | **loudest hit 47.8 s** | Everything freezes. The logo slams in. | **CUE** (cue-logo.png) | Slam on 47.8 s; one frame of silence before it. |
| 19-21 / 48.6-56.7 | outro | Slogan writes on. Cue waves. | "Your smoothie, on cue." / "Order #1: scan to order" | Calm vibraphone tail. |
| 22 / 56.7-60 | fade | Logo hold. | (none) | Fade, then silence to 63 s. |

**20 s cutdown (Reels / TikTok):** bars 3-8 and 18-19, with a hook caption in the first 1.5 s ("POV: you're about to lock in") and the song faded with a one-bar tail. This version carries the CTA.

Rules carried over from the skills: no real brands, logos, celebrities or songs on screen. No invented numbers. If we add "75% said yes at HK$25", I'll check it against `output/tables` first.

## 5. Plan
| Phase | What | Who | Gate |
|---|---|---|---|
| 0 Setup | Install the `animate` plugin, check Node/Playwright/ffmpeg (ffmpeg and Node are present), `pip install faster-whisper`, run whisper and `beats.mjs` on the mp3, write exact lyric times | me | `beats.json` and lyric times reported |
| 1 Story check | **You review this file** | you | approve / change beats |
| 2 Look check | 2-4 full-size frames in crosshatch (and riso if wanted) | me | thumbs up per frame |
| 3 Storyboard | One panel per beat, you thumbs up/down | me | per-panel approval |
| 4 Build | Scenes split by bar range into separate `src/` files for **glm-coder workers** (e.g. bars 1-5, 6-11, 12-17, 18-22). I own `head.html`, bridges, score and kit. Workers tile their own frames; I check every boundary in a real render. | GLM workers + me | no animating before Phase 3 sign-off |
| 5 Export | 9:16 master + 20 s cutdown + optional 1:1 / 16:9, `review.mjs` text and sound checks, contact sheets | me | numbers reported (loudest hit lands in the payoff act, no cropped text) |
| 6 Hand-off | Files to `PRESENTATION/ad/renders/`; the 60 s 16:9 version can replace the `brand-song.mp3` slot in the deck finale | me | you pick where it goes |

Prerequisites I'll handle: the mascot art is DOM/SVG (`shared/art.js`), so I'll redraw the monkey on canvas in the kit (unavoidable extra work, ~1 shot of effort). The skill forbids data URIs and web fonts in the piece; the logo goes in as an `assets/` PNG, which is allowed.

## 6. Risks and what I can't verify
- I can't listen, so beat/loudness numbers come from analysis only. You should play every cut with sound.
- The skill's browser preview plays a composed score; only the export carries our mp3.
- The trend evidence is thin (see §2). The format choices are defensible, not proven.
- Crosshatch ink may read "indie" more than "loud and fun". The look check is where we find out.
- Cheap-worker output needs real-render verification; plan time for fixes.

## 7. Decisions I need from you
1. Master length: 60 s full song plus 20 s cutdown (recommended), or only a 30 s ad?
2. Style: crosshatch (matches the deck, recommended) or riso (louder)?
3. Concept: "On Cue" POV (recommended), or one of the others?
4. Montage settings (bar 14-17): which 6-8 student moments fit CUHK best? My list is generic.
5. CTA: "Scan to order" (links to the order app / Order #1), or just the logo and slogan?
6. Include the survey stat sticker ("75% said yes at HK$25")? It needs your confirmation of the number.
