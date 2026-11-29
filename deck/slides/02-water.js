/* Stage 2: WATER — "Customer & methodology" (slides 7, 7.5, 7.8, 8, 9, 9.5), deck v4 (PLAN_water_v4.md).
 * One plant (Kit.sprout) grows a level per slide on the right, watered at the end of each growing slide:
 *   7: 1→2 (seed leaves) · 7.5: 2→3 (first true leaves) · 8.5: holds 4 (no watering) · 8: 3→4 (second pair) · 9: 4→5 (bud) · 9.5: holds at 5.
 * Slide 7.5 is the EXPLORATORY read, so no percentages: the top open-text words (06_word_freq) render as a
 * hand-placed, overlap-checked word cloud (size = 30..120px by sqrt of count) beside the one plant, with
 * seed puffs drifting from the plant crown into the cloud edge. Bullets are plain words, never numbers.
 * Slide 7 renders the stage backdrop with dry:true (Backdrop.html) — rain fades in during its watering step.
 * Speaker here: Caleb. Numbers come from content/data.js (auto-generated from output/tables) — never typed in.
 * 01_exclusion_log / 11_robustness_by_cleaning_tier are not exported yet; they are read if present,
 * otherwise equivalent numbers are computed from 01_funnel / 08_tier_stability. */
(function () {
  const P = () => (window.CONTENT || {}).data || {};
  const INK = "#25292B", CREAM = "#FFF1DD", RED = "#B83A32";
  const KICKER = "Customer, the third C: who we asked and how";
  const GROUND = Kit.earth(200, "#9A6A3E");

  const card = (extra = "") => `box-sizing:border-box;background:${CREAM};border:5px solid ${INK};border-radius:18px;box-shadow:0 8px 0 rgba(37,41,43,.22);${extra}`;
  const stamp = (el, sel, tl, at, dy = -90) => tl.fromTo(el.querySelectorAll(sel), { y: dy, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.in" }, at).add(() => Deck.ctx.sfx("thunk"), at + 0.38);
  const disp = "font-family:var(--font-display);font-weight:800", body = "font-family:var(--font-body);font-weight:600";
  const head = (size, title, sub) => `<div class="pad" style="color:${INK}">
    <div class="s-kicker">${KICKER}</div>
    <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:12px"><span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Step 2: descriptive</span><span style="${body};font-size:26px;opacity:.75;white-space:nowrap">Counting what students told us</span></div>
    <h2 class="s-title" style="${disp};font-size:${size}px;line-height:.98;margin:10px 0 0">${title}</h2>
    ${sub ? `<div class="s-sub" style="font-size:32px;max-width:30ch;margin-top:12px">${sub}</div>` : ""}</div>`;

  // ---------------- 7. Who we asked first (exploratory: two interviews) — plant 1 -> 2 ----------------
  const cupSVG = `style="width:132px;height:173px;overflow:visible;filter:url(#ink-boil)" aria-hidden="true"`;
  const bub = (x, y, rot, txt) => `<div class="bub" data-rot="${rot}" style="position:absolute;left:${x}px;top:${y}px">
    <svg viewBox="0 0 24 14" style="position:absolute;left:22px;bottom:-16px;width:24px;height:14px;z-index:2" aria-hidden="true"><path d="M3 0 L11 12 L19 0" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>
    <span style="${card("display:inline-block;padding:8px 22px;border-width:3.5px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;font-size:27px;font-weight:700;font-family:var(--font-body);color:" + INK)}">${txt}</span></div>`;
  // Two character cups, one per interviewee: 1 = the daily fruit-tea buyer (amber tea, citrus
  // slice on the rim, teabag tag on the straw), 2 = the exchange student's smoothie (mango +
  // berry layers, leaf garnish, floater ice cube). Same body so the slide layout does not move.
  const cupBody = "M30 50 H130 L120 196 Q80 206 40 196Z";
  const cupFace = (fy) => `
      <g class="cf">
        <circle cx="66" cy="${fy}" r="4.5" fill="${INK}"/><circle cx="94" cy="${fy}" r="4.5" fill="${INK}"/>
        <circle cx="67.5" cy="${fy - 1.5}" r="1.3" fill="${CREAM}"/><circle cx="95.5" cy="${fy - 1.5}" r="1.3" fill="${CREAM}"/>
        <path d="M70 ${fy + 12} Q80 ${fy + 19} 90 ${fy + 12}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" class="red"/></g>`;
  const cup = (x, kind) => {
    const id = "cupclip" + kind;
    const straw = `
      <path d="M84 46 L106 -8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M84 46 L106 -8" stroke="#D4584E" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="5 7"/>`;
    if (kind === 1) { // fruit tea
      const tea = `
      <defs><clipPath id="${id}"><path d="${cupBody}"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <path d="M30 62 Q55 70 80 62 Q105 74 130 66 L130 210 L30 210Z" fill="#E8C26A"/>
        <g opacity=".28" fill="#B98A2E">${[[64, 96, 7], [98, 118, 5.5], [72, 152, 6.5], [104, 168, 4.5]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join("")}</g>
        ${cupFace(96)}</g>
      <path d="${cupBody}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <g>
        <path d="M74 40 Q70 78 62 96" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <g transform="rotate(-8 62 96)"><rect x="48" y="96" width="30" height="26" rx="4" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/><path d="M54 104 H72 M54 111 H66" stroke="${RED}" stroke-width="2.5" stroke-linecap="round"/></g></g>
      <g>
        <circle cx="38" cy="50" r="17" fill="#F2C94C" stroke="${INK}" stroke-width="4"/>
        <path d="M38 35 V65 M24 42 L52 58 M24 58 L52 42 M32 36 L44 64 M44 36 L32 64" stroke="${INK}" stroke-width="1.8" opacity=".65"/></g>
      <path d="M26 50 H134" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      ${straw}`;
      return `<div class="cup" data-kind="tea" style="position:absolute;left:${x}px;top:455px;width:132px;height:173px">
    <svg viewBox="0 0 160 210" ${cupSVG}>${tea}</svg></div>`;
    }
    // smoothie (interview 2)
    const sm = `
      <defs><clipPath id="${id}"><path d="${cupBody}"/></clipPath></defs>
      <g clip-path="url(#${id})">
        <path d="M30 58 Q55 66 80 58 Q105 70 130 62 L130 210 L30 210Z" fill="#E08A45"/>
        <path d="M30 132 Q60 124 88 132 Q110 138 130 130 L130 210 L30 210Z" fill="#9A3E4B"/>
        ${cupFace(112)}
        <g transform="rotate(-12 60 84)"><rect x="52" y="76" width="18" height="18" rx="4" fill="#9EC4C0" stroke="${INK}" stroke-width="3"/><path d="M56 82 H66 M56 88 H64" stroke="${INK}" stroke-width="1.6" opacity=".6"/></g></g>
      <path d="${cupBody}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <g>
        <path d="M116 46 Q124 36 136 32" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M136 32 Q146 24 154 27 Q152 38 141 40 Q134 40 136 32Z" fill="#6A9467" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>
      <path d="M26 50 H134" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      ${straw}`;
    return `<div class="cup" data-kind="smoothie" style="position:absolute;left:${x}px;top:455px;width:132px;height:173px">
    <svg viewBox="0 0 160 210" ${cupSVG}>${sm}</svg></div>`;
  };
  Deck.add({
    n: 7, stage: "water", title: "Who we asked first", budget: 30, dry: true,
    notes: "SAY: \"So far you have heard two of the three Cs: the company, our idea, and the competitors, canteens and vending machines. The third C is the customer. Before we could count anyone we had to decide who we mean. Our working customer is a CUHK student who is on campus most days, because we sell on campus and only people who walk past can buy. The interviews told us that is where the drink decision happens. We started exploratory: two interviews, open questions. Then descriptive: one survey, the same 27 questions for everyone, so we could count. First, the exploratory part. Interview 1 was in depth, semi-structured, with a Year 2 CUHK student who buys a drink on campus every day — fruit tea, nothing sugary. We asked what factors matter most when choosing: habits, priorities, pain points, then smoothies. Interview 2 was with a Year 3 exchange student: health, fresh versus vending machines, smoothies.\"\nThe team text mentions one interview; the repo has two transcripts (data/interviews), so the slide shows both, leading with the daily buyer. Neither interview is part of the 55 survey answers — their words became the survey's answer options. Each card shows one real question from that interview and why it was asked.\nThe two cups are little characters to match: left = the daily fruit-tea cup (amber tea, citrus slice, teabag tag) for interview 1; right = the layered smoothie (mango + berry, leaf, ice cube) for interview 2.\nClick 1: the three points. Click 2: the watering can — the plant grows its first seed leaves (level 2).\nWHY WE DEFINE THE CUSTOMER BEFORE THE SURVEY (methodology, Lesson 7): the first design step is the target population, then the sampling frame, then the method. Population = CUHK students on campus. That is why the form's first question (Q1, days on campus) screens out 'rarely or never' and why slide 9 removes 5 such answers. WHO ACTUALLY BUYS comes AFTER the survey: slides 10.5 to 11.2 segment the 55 answers and pick the target. So: define the population before, discover the target after. 3C mapping: Company = slide 4.5, Competitors = slides 6 to 6.6, Customer = this section (who they are: 9.5; what they want: 10; how they buy: shops, occasions, times, price in the later slides).",
    html: () => `${GROUND}
      <div class="pad" style="color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:10px">
          <span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Step 1: exploratory</span>
          <span style="${body};font-size:26px;opacity:.75;white-space:nowrap">Talk first, ask open questions, no numbers yet</span>
        </div>
        <h2 class="s-title" style="${disp};font-size:80px;line-height:.98;margin:10px 0 0">Who we asked first</h2>
      </div>
      <ul class="points pp" style="position:absolute;left:1380px;top:240px;max-width:400px;gap:14px;font-size:30px;color:${INK}">
        <li><span><b>2</b> interviews before the survey.</span></li>
        <li><span><b>1</b> buys a drink every day.</span></li>
        <li><span>Working customer: a CUHK student on campus most days.</span></li>
      </ul>
      ${bub(150, 340, -3, "purchase habits")}
      ${bub(158, 434, 2, "location + fresh")}
      ${bub(172, 522, -2, "the queue")}
      ${bub(760, 340, 2, "healthy drinks")}
      ${bub(722, 434, -3, "fresh, not vending")}
      ${bub(772, 522, 1.5, "smoothies")}
      ${cup(480, 1)}${cup(1120, 2)}
      <div class="icard c1" style="${card("position:absolute;left:130px;top:648px;width:560px;padding:16px 24px;box-sizing:border-box;")}">
        <div style="${disp};font-size:38px;color:${INK}">Interview 1</div>
        <div style="font-family:var(--font-body);font-size:26px;line-height:1.22;color:${INK};margin-top:5px">A Year 2 CUHK student, in depth.</div>
        <div style="font-family:var(--font-body);font-style:italic;font-size:26px;line-height:1.22;color:${INK};opacity:.85;margin-top:7px">“What factors matter most when choosing a drink?”</div>
        <div style="${body};font-size:26px;font-weight:700;color:${RED};margin-top:6px">Why: find what students care about</div></div>
      <div class="icard c2" style="${card("position:absolute;left:720px;top:648px;width:560px;padding:16px 24px;box-sizing:border-box;")}">
        <div style="${disp};font-size:38px;color:${INK}">Interview 2</div>
        <div style="font-family:var(--font-body);font-size:26px;line-height:1.22;color:${INK};margin-top:5px">A Year 3 exchange student.</div>
        <div style="font-family:var(--font-body);font-style:italic;font-size:26px;line-height:1.22;color:${INK};opacity:.85;margin-top:7px">“Would you rather buy a freshly prepared drink or one from a vending machine?”</div>
        <div style="${body};font-size:26px;font-weight:700;color:${RED};margin-top:6px">Why: test the health and smoothie angle</div></div>
      <div class="source" style="color:${INK}">Sources: data/interviews (two interview notes) — exploratory, not part of the survey sample</div>
      ${Kit.sprout(1, 2)}`,
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".bub, .cup, .icard, .pp li"), { opacity: 0 });
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        el.querySelectorAll(".bub").forEach((b, i) => {
          const r = +b.dataset.rot || 0;
          tl.fromTo(b, { y: 150, opacity: 0, rotation: r * 2.4 }, { y: 0, opacity: 1, rotation: r, duration: 0.55, ease: "back.out(1.7)" }, 0.15 + i * 0.12)
            .add(() => Deck.ctx.sfx("drop"), 0.18 + i * 0.12);
        });
        tl.fromTo(el.querySelectorAll(".cup"), { opacity: 0, scale: 0.55, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)", stagger: 0.12 }, 0.5);
        stamp(el, ".icard", tl, 0.95);
        return tl;
      },
      (el) => gsap.timeline().to(el.querySelectorAll(".pp li"), { opacity: 1, x: 0, stagger: 0.12, duration: 0.32, ease: "power2.out" }),
      (el) => {
        const tl = gsap.timeline();
        Kit.waterCan(el, tl, 0, { y: 760 });
        Kit.sproutGrow(el, tl, 1.1); // seed leaves appear: level 2
        if (window.Backdrop && Backdrop.rain) Backdrop.rain(el, true, tl, 1.2); // rain fades in after the pour
        return tl;
      }
    ]
  });

  // ---------------- 7.5. What they kept saying (EXPLORATORY: a word cloud, no percentages) — plant 2 -> 3 ----------------
  // Words come from 06_word_freq (open text kept from 72 answers); size scales with count on a sqrt, 30..120px.
  // Text only — no boxes, no leaders. The .chip class stays so the step wiring (pop-in + stagger) still finds the words.
  const CLOUD_STOP = { lot: 1, based: 1, depends: 1, mind: 1, choose: 1, actual: 1, add: 1, added: 1, amount: 1, app: 1, bring: 1 };
  // Hand-placed anchor per word: [centre x, centre y, rotation deg]. Packed ellipse inside x 560..1330;
  // y 360..865 (the TECHNIQUE line owns the strip above; the soil starts at y 880). Est box: w = chars*size*.52, h = size*1.1.
  const CLOUD_POS = {
    price: [830, 534, 0], taste: [687, 664, -4], enjoy: [700, 412, -4], fruit: [930, 664, 4],
    location: [1150, 524, -3], options: [1190, 660, -4], boba: [845, 764, 6], coffee: [663, 762, 0],
    fair: [1245, 822, 0], healthy: [700, 830, 0], hot: [1018, 398, 6], nice: [890, 398, 4],
    sugar: [1243, 752, 0], treat: [1180, 398, 5], variety: [1037, 762, -4], avocado: [955, 822, 0]
  };
  function cloudBlock() {
    const rows = (P()["06_word_freq"] || []).filter(r => r && r.word && !CLOUD_STOP[r.word]).slice(0, 16).sort((a, b) => b.n - a.n);
    const cs = rows.map(r => r.n);
    const lo = Math.min.apply(null, cs), hi = Math.max.apply(null, cs) || 1;
    // Deterministic spiral packer: largest word first at the centre, later words walk an elliptical spiral until their padded box is free and inside the region.
    const REG = { x1: 560, x2: 1350, y1: 410, y2: 850, cx: 955, cy: 630 };
    const placed = [];
    const html = rows.slice(0, 16).map((r, i) => {
      const size = Math.round(32 + (100 - 32) * Math.sqrt(Math.max(0, (r.n - lo) / (hi - lo))));
      const rot = [0, -4, 4, 0, -3, 3][i % 6];
      const w0 = r.word.length * size * 0.6, h0 = size * 1.12, a = Math.abs(rot) * Math.PI / 180;
      const bw = w0 * Math.cos(a) + h0 * Math.sin(a) + 14, bh = w0 * Math.sin(a) + h0 * Math.cos(a) + 8;
      let spot = null;
      for (let t = 0; t < 5000 && !spot; t++) {
        const ang = t * 0.15, rad = t * 0.22;
        const cx = REG.cx + Math.cos(ang) * rad * 1.9, cy = REG.cy + Math.sin(ang) * rad * 0.9;
        const b = { x1: cx - bw / 2, y1: cy - bh / 2, x2: cx + bw / 2, y2: cy + bh / 2 };
        if (b.x1 < REG.x1 || b.x2 > REG.x2 || b.y1 < REG.y1 || b.y2 > REG.y2) continue;
        if (placed.some(q => b.x1 < q.x2 && q.x1 < b.x2 && b.y1 < q.y2 && q.y1 < b.y2)) continue;
        spot = Object.assign(b, { cx, cy });
      }
      if (!spot) return ""; // no room left: drop the smallest words rather than overlap
      placed.push(spot);
      const col = i < 3 ? [RED, "#2F6B3F", RED][i] : (i % 2 ? "#7A4A1E" : INK);
      return `<div class="chip" style="position:absolute;left:${Math.round(spot.cx - w0 / 2)}px;top:${Math.round(spot.cy - h0 / 2)}px;${disp};font-size:${size}px;line-height:1.12;color:${col};white-space:nowrap;transform:rotate(${rot}deg);transform-origin:50% 50%">${r.word}</div>`;
    }).join("");
    // Seed puffs: ink dots drifting from the plant crown (x ~1600, y ~800) up-left into the cloud edge (no lines).
    const puffs = [[1616, 812, 9, -430, -180], [1602, 806, 7, -455, -165], [1590, 818, 10, -415, -195], [1610, 798, 6, -470, -150]]
      .map(p => `<i class="puff" data-dx="${p[3]}" data-dy="${p[4]}" style="position:absolute;left:${p[0] - p[2]}px;top:${p[1] - p[2]}px;width:${p[2] * 2}px;height:${p[2] * 2}px;border-radius:50%;background:${INK};opacity:0"></i>`).join("");
    return html; // (the seed puffs were removed: they drifted into the words)
  }
  Deck.add({
    n: 7.5, stage: "water", title: "What they kept saying", budget: 30,
    notes: "SAY: \"Before any counting, we read every interview note and every open answer, and coded the repeated ideas into themes: a first pass in R, then AI-assisted coding. These are the words students used most. Taste and price came up most; convenience and location came next; health matters, but less often; and many said a special drink is not a habit yet. Word size shows how often a word appears — this is the exploratory read, so no percentages on this slide.\"\nMethod: open text kept from 72 answers (06_word_freq.csv) plus the interview notes; first-pass keyword coding in R (R/06_text.R), AI-assisted theme coding verified by teammates (AI_PROMPT_qualitative.md), coder agreement checked in 06b. Percentages stay on the Harvest slides.\nThe cloud is the top 16 words, size 30 to 120px by sqrt(count); the four bullets are the plain-word themes. Click 1: the four points. Click 2: the watering — the first true leaves grow (level 3).",
    html: () => `${GROUND}
      <div class="pad" style="color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:8px">
          <span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Technique: thematic analysis</span>
        </div>
        <h2 class="s-title" style="${disp};font-size:96px;line-height:.98;margin:10px 0 0">What they kept saying</h2>
      </div>
      <ul class="points pp" style="position:absolute;left:130px;top:500px;max-width:560px;gap:12px;font-size:30px;color:${INK}">
        <li><span>Taste and price came up most.</span></li>
        <li><span>Convenience and location came next.</span></li>
        <li><span>Health matters, but less often.</span></li>
        <li><span>Some students rarely buy specialty drinks at all.</span></li>
      </ul>
      ${cloudBlock()}
      <div class="source" style="color:${INK}">Sources: 06_word_freq.csv (survey open answers, 72 kept). Word size = how often it appears.</div>
      ${Kit.sprout(2, 3)}`,
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".pp li"), { opacity: 0, x: -30 });
        gsap.set(el.querySelectorAll(".chip"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" });
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }, 0);
        el.querySelectorAll(".chip").forEach((c, i) => {
          tl.fromTo(c, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" }, 0.25 + i * 0.1) // words pop in, largest first
            .add(() => Deck.ctx.sfx("pop"), 0.27 + i * 0.1);
        });
        el.querySelectorAll(".puff").forEach((p, i) => { // seed puffs drift from the plant into the cloud, looped once
          tl.to(p, { keyframes: [
            { opacity: 0.6, scale: 1, duration: 0.1 },
            { x: +p.dataset.dx * 0.55, y: +p.dataset.dy * 0.55, ease: "power1.in", duration: 0.45 },
            { x: +p.dataset.dx, y: +p.dataset.dy, opacity: 0, ease: "power1.out", duration: 0.4 }
          ], repeat: 1, repeatDelay: 0.2 }, 1.6 + i * 0.12);
        });
        return tl;
      },
      (el) => gsap.timeline().to(el.querySelectorAll(".pp li"), { opacity: 1, x: 0, stagger: 0.12, duration: 0.35, ease: "power2.out" }),
      (el) => {
        const tl = gsap.timeline();
        Kit.waterCan(el, tl, 0, { y: 740 });
        Kit.sproutGrow(el, tl, 1.1); // first true leaves: level 3
        return tl;
      }
    ]
  });

  // ---------------- 8.5. How we sampled (Lesson 7: convenience sampling) — plant holds 4 ----------------
  // Sits right after slide 8 ("From interview to survey"): we built the survey, now who did we ask. No
  // list of every CUHK student exists, so there was no sampling frame and a random draw was impossible;
  // the form went to friends and group chats = CONVENIENCE SAMPLING (a nonprobability technique), with a
  // snowball spread because friends forwarded it. 72 replies come from 01_funnel via Kit.nRaw() (which
  // calls Kit.funnelN) — never typed in; never say "usable" or "55" here (that math belongs to slide 9).
  // The plant holds at level 4 (no watering step here): slide 8 grew it to 4, slide 9 grows it on.
  const N_RAW = Kit.nRaw(); // resolves through Kit.funnelN (01_funnel.csv): never typed in
  // Snowball network: 1 (us) -> 5 friends -> 20 forwards -> the rest (group chats) = N_RAW people, on 4 ellipses.
  // N_RAW people, one per reply: a loose crowd (jittered grid). No generations or sub-counts: only the real total is shown.
  const SNOW = (() => {
    const out = [], cols = 12, rows = Math.ceil(N_RAW / cols);
    for (let i = 0; i < N_RAW; i++) {
      const c = i % cols, r = Math.floor(i / cols), j = (k) => Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1;
      out.push({ g: 3, x: 190 + c * 80 + j(1) * 16, y: 360 + r * (400 / Math.max(1, rows - 1)) + j(2) * 14, a: 0, p: -1 });
    }
    return out;
  })();
  const SNOW_COL = [RED, "#D08B2C", "#3E7C59", "#3E7C59"], SNOW_SZ = [[62, 82], [46, 60], [38, 50], [40, 52]];
  const snowPerson = (n, i) => { const [w, h] = SNOW_SZ[n.g], c = SNOW_COL[n.g];
    return `<svg class="sn g${n.g}" data-i="${i}" viewBox="0 0 26 34" style="position:absolute;left:${(n.x - w / 2).toFixed(1)}px;top:${(n.y - h / 2).toFixed(1)}px;width:${w}px;height:${h}px;overflow:visible;opacity:0" aria-hidden="true">
      <circle cx="13" cy="7.5" r="6" fill="${c}" stroke="${INK}" stroke-width="3"/>
      <path d="M4 33 Q4 17.5 13 17.5 Q22 17.5 22 33 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`; };
  const snowEdge = () => "";
    const STEPROWS = [
    ["1", "We messaged friends and asked them to pass it on", SNOW_COL[1]],
    ["2", "Friends asked their friends", SNOW_COL[2]],
    ["3", "Group chats, plus emails to professors and staff (few replied)", SNOW_COL[3]]
  ];
    Deck.add({
    n: 8.5, stage: "water", title: "How we sampled", budget: 35,
    notes: `SAY: "Step two, descriptive: one survey, the same 27 questions for everyone, built from the interviews, with a hidden attention check to keep answers honest. There is no list of every CUHK student, so a random sample was impossible. We picked convenience sampling with a snowball: we sent it to friends, friends forwarded it, and we posted in group chats. Quick and cheap, but not random, so we read our results as direction, not proof."\nClick 1: title and us, the first person.\nClick 2: friends, then friends of friends; the counter climbs.\nClick 3: group chats and the staff emails; the counter reaches ${N_RAW}.\nClick 4: strength and limit (say only "not random" — the method name is on the pill).\nHONEST NOTE: the people drawn here are an illustration of how it spread, NOT a count by route. We did not track how many replies came from friends, group chats or staff emails, so never quote a split. The only real number is ${N_RAW} replies in total (01_funnel.csv; never say 55 here, usable answers come on the next slide).`,
    html: () => `${GROUND}
      <div class="pad" style="inset:auto;left:130px;top:70px;width:1240px;color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:12px"><span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Step 2: descriptive</span><span style="${body};font-size:26px;opacity:.75;white-space:nowrap">One survey, same questions for everyone. Sampled by convenience</span></div>
        <h2 class="s-title" style="${disp};font-size:96px;line-height:.98;margin:10px 0 0">Friends told friends</h2>
      </div>
                        <div class="sncol" style="position:absolute;left:130px;top:330px;width:780px;display:flex;flex-direction:column;gap:0;align-items:stretch;">
        <div class="snsteps" style="display:grid;gap:16px">
          ${STEPROWS.map((r, k) => {
            const col = r[2], last = k === STEPROWS.length - 1;
            const fig = `<svg viewBox="0 0 26 34" style="width:40px;height:52px;flex:none;display:block"><circle cx="13" cy="7.5" r="6" fill="${col}" stroke="${INK}" stroke-width="2.4"/><path d="M4 33 Q4 17.5 13 17.5 Q22 17.5 22 33 Z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
            return `<div class="strow" data-k="${k}" style="${card("display:grid;grid-template-columns:56px minmax(0,1fr);align-items:center;column-gap:18px;padding:14px 22px 14px 18px;border-width:4px;border-radius:18px;box-shadow:0 5px 0 rgba(37,41,43,.18);min-height:96px;opacity:0;")}">
              <div style="display:flex;justify-content:center">${fig}</div>
              <span style="${body};font-size:28px;line-height:1.18;font-weight:600;color:${INK}">${r[1]}</span>

            </div>`;
          }).join('')}
        </div>
        <div class="sncount" style="${card("padding:10px 26px 12px;opacity:0;margin-top:6px;align-self:flex-start;background:#FFF1DD;")}">
          <div style="display:flex;align-items:baseline;gap:14px"><b class="fnum" style="${disp};font-size:96px;line-height:1;color:${RED}">1</b><span style="${body};font-size:32px;color:${INK}">replies came back</span></div>
        </div>
        <div class="snverdict" style="position:absolute;left:0;top:20px;width:800px;opacity:0;display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start">
          <div style="${card("padding:18px 24px;border-radius:18px;background:#E3EFD2;")}"><div style="${disp};font-size:30px;color:${INK}">Strength</div><div style="${body};font-size:30px;line-height:1.2;color:${INK};margin-top:4px">Fast and cheap.</div></div>
          <div style="${card("padding:18px 24px;border-radius:18px;background:#F6DFB2;")}"><div style="${disp};font-size:30px;color:${INK}">Limit</div><div style="${body};font-size:28px;line-height:1.2;color:${INK};margin-top:4px">Not random, and professors and staff barely replied, so it may not represent all CUHK students.</div></div>
        </div>
      </div>
      <div class="dmchat" style="position:absolute;left:1000px;top:330px;width:480px;box-sizing:border-box;display:grid;gap:12px;font-family:var(--font-body);background:#FFF1DD;border:5px solid #25292B;border-radius:22px;padding:14px 18px 20px;box-shadow:0 8px 0 rgba(37,41,43,.22)">
        <div class="dmhead dmb" style="display:flex;align-items:center;gap:12px;padding:6px 10px 4px;color:#25292B;opacity:0;border-bottom:3px solid #25292B;padding-bottom:8px"><span style="width:16px;height:16px;border-radius:50%;background:#3E7C59;border:3px solid ${INK}"></span><b style="${disp};font-size:28px;color:#25292B">What we sent</b></div>
        ${[["me","yo, can you help me out? fill this survey for my class, 5 min 🙏"],["fr","done! sending it to my group chat too"],["fr","my roommate filled it as well, who else needs it?"],["me","thank you!! 🙌 any CUHK student is fine"]].map(m => `<div class="dmb" style="${m[0] === "me" ? "align-self:end;margin-left:50px;background:#F6DFB2;border-radius:22px 22px 4px 22px;" : "align-self:start;margin-right:50px;background:#E3EFD2;border-radius:22px 22px 22px 4px;"}border:3px solid #25292B;padding:10px 16px;font-size:25px;line-height:1.2;font-weight:600;color:${INK};opacity:0">${m[1]}</div>`).join("")}
      </div>
        <div class="takeaway" style="position:absolute;left:130px;top:900px;width:1660px;text-align:center;opacity:0;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:700;font-size:28px;line-height:1.2;color:${CREAM}">So we call our results exploratory, not proof.</div>
      <div class="source" style="color:${INK}">Sources: MKTG3010 Lesson 7 (sampling design) · 01_funnel.csv: ${N_RAW} replies in total. The people drawn are an illustration, not a count by route; the chat wording is illustrative.</div>
      ${Kit.sprout(4, 4)}`,
    printFix: (el) => {
      gsap.set(el.querySelectorAll(".sncount, .strow, .snverdict, .takeaway, .dmb, .starr"), { opacity: 1, scale: 1 });
      gsap.set(el.querySelector(".snverdict"), { opacity: 0, y: 0 });
      gsap.set(el.querySelector(".takeaway"), { opacity: 0 });
      const f = el.querySelector(".fnum"); if (f) f.textContent = String(N_RAW);
    },
    steps: [
      (el) => { // 1: one click: the crowd of replies fills in, the real total counts up, the three ways we reached people appear
        gsap.set(el.querySelectorAll(".sncount, .strow, .snverdict, .takeaway, .dmb, .starr"), { opacity: 0 });
        const cnt = { v: 0 }, f = el.querySelector(".fnum"); if (f) f.textContent = "0";
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .fromTo(el.querySelector(".sncount"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, 2.4)
          .add(() => Deck.ctx.sfx("pour"), 2.5)
          .to(cnt, { v: N_RAW, duration: 1.6, ease: "power1.inOut", onUpdate: () => { if (f) f.textContent = String(Math.round(cnt.v)); } }, 2.5);
        el.querySelectorAll(".strow").forEach((r, k) => tl.fromTo(r, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, 0.7 + k * 0.7).add(() => Deck.ctx.sfx("pop"), 0.7 + k * 0.7));
        el.querySelectorAll(".dmb").forEach((m, k) => tl.fromTo(m, { y: 24, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: "back.out(1.7)" }, 0.5 + k * 0.62).add(() => Deck.ctx.sfx("pop"), 0.5 + k * 0.62));
        tl.to(f, { scale: 1.15, transformOrigin: "0% 100%", duration: 0.2, yoyo: true, repeat: 1 }, 4.1).add(() => Deck.ctx.sfx("sparkle"), 4.1);
        
        return tl;
      },
      (el) => { // 2: the verdict replaces the three steps
        const tl = gsap.timeline();
        tl.to(el.querySelectorAll(".strow, .sncount, .starr"), { opacity: 0, x: 30, duration: 0.25, stagger: 0.05 }, 0)
          .fromTo(el.querySelector(".snverdict"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.25)
          .fromTo(el.querySelector(".takeaway"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "back.out(1.5)" }, 0.4)
          .add(() => Deck.ctx.sfx("thunk"), 0.3);
        return tl;
      }
    ]
  });

  // ---------------- 8.2 What is in the survey (high-level summary of the survey design) — plant holds 4 ----------------
  // Eight sections, 42 numbered questions (survey/questionnaire.txt, Appendix B, "42 numbered questions in 26
  // blocks"). Counts per section are read off that appendix. Each section feeds one decision.
  const SURVEY_PARTS = [
    ["1", "Eligibility", "2 questions", "Are you on campus, and who are you?", "Target", "#E3EFD2"],
    ["2", "Drink habits and spend", "7 questions", "What, when and how much they buy today", "Price", "#F6DFB2"],
    ["3", "What matters", "6 factors, 100 points", "Taste, price, health, convenience, wait, freshness", "Positioning", "#DDE7F0"],
    ["4", "Agreement statements", "13 statements", "Fresh, cup sizes, seats, pre-order app, add-ons", "Positioning", "#DDE7F0"],
    ["5", "Product and place", "6 questions", "Occasions, fruits, greens, add-ons, bases, where to buy", "Menu and place", "#F4D4D0"],
    ["6", "Price and intent", "3 questions", "Would you buy it, and the most you would pay", "Price", "#F6DFB2"],
    ["7", "Free text", "2 questions", "Why, in their own words", "Ideas", "#EADCF0"],
    ["8", "Demographics", "3 questions", "Gender, home region, living on campus", "Target", "#E3EFD2"]
  ];
  Deck.add({
    n: 8.2, stage: "water", title: "What is in our survey", budget: 35,
    notes: "SAY: \"Here is the survey at a glance. One questionnaire, eight sections, 42 numbered questions. Each section answers one decision. Eligibility and demographics tell us WHO answered, so we can find our target. Drink habits and the 100-point trade-off tell us what students buy today and what matters most. The agreement statements test our ideas: fresh, sizes, seats, the pre-order app, add-ons. Product and place choices build the menu and the location. Price and intent give us demand and the price. Free text keeps the unexpected. And one hidden attention check sits inside the agreement statements to keep the data honest.\"\nCounts come from the questionnaire appendix (survey/questionnaire.txt): 2 + 7 + 6 factors (one 100-point question) + 13 statements + 6 + 3 + 2 + 3 = 42 numbered questions. Click 1: the eight sections. Click 2: which decision each section feeds.",
    html: () => `${GROUND}
      <div class="pad" style="inset:auto;left:130px;top:70px;width:1660px;color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:12px"><span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Step 2: descriptive</span><span style="${body};font-size:26px;opacity:.75;white-space:nowrap">One survey, the same questions for everyone, so we can count</span></div>
        <h2 class="s-title" style="${disp};font-size:84px;line-height:.98;margin:6px 0 0">What is in our survey</h2>
        <div class="s-sub" style="font-size:34px;margin-top:10px;max-width:none">One questionnaire, <b>8 sections</b>, <b>42 questions</b>. Every section feeds one decision.</div>
      </div>
      <div class="svgrid" style="position:absolute;left:130px;top:350px;width:1230px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px">
        ${SURVEY_PARTS.map((c, i) => `<div class="svp" data-i="${i}" style="${card("padding:10px 16px 12px;border-width:4px;border-radius:18px;box-shadow:0 5px 0 rgba(37,41,43,.18);opacity:0;background:" + c[5] + ";")}">
          <div style="display:flex;align-items:baseline;gap:8px"><span style="${disp};font-size:42px;line-height:1;color:${RED}">${c[0]}</span><span style="${disp};font-size:24px;line-height:1.04;color:${INK}">${c[1]}</span></div>
          <div style="${body};font-size:20px;font-weight:700;color:${INK};opacity:.7;margin-top:5px">${c[2]}</div>
          <div style="${body};font-size:20px;line-height:1.15;color:${INK};margin-top:3px;min-height:48px">${c[3]}</div>
          <div class="svtag" style="display:inline-block;margin-top:6px;opacity:0;padding:3px 12px;border-radius:999px;border:3px solid ${INK};background:${CREAM};${disp};font-size:20px;color:${INK}">${c[4]}</div>
        </div>`).join("")}
      </div>
      <div class="svnote" style="position:absolute;left:130px;top:920px;width:1230px;opacity:0;${card("padding:10px 20px;border-width:4px;border-radius:16px;background:#FFF1DD;")}${body};font-size:25px;color:${INK}">Hidden inside section 4: <b>one attention-check statement</b>. Anyone who fails it is removed in cleaning.</div>
      <div class="source" style="color:${INK}">survey/questionnaire.txt (Appendix B): 8 sections, 42 numbered questions in 26 blocks. Counts per section read from the appendix.</div>
      ${Kit.sprout(4, 4)}`,
    printFix: (el) => { gsap.set(el.querySelectorAll(".svp, .svtag, .svnote"), { opacity: 1, y: 0, scale: 1 }); },
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".svp, .svtag, .svnote"), { opacity: 0 });
        return gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .fromTo(el.querySelectorAll(".svp"), { y: 40, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, stagger: 0.12, duration: 0.4, ease: "back.out(1.6)" }, 0.35)
          .add(() => Deck.ctx.sfx("pop"), 0.4);
      },
      (el) => gsap.timeline()
        .fromTo(el.querySelectorAll(".svtag"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, stagger: 0.08, duration: 0.3, ease: "back.out(2)" }, 0)
        .add(() => Deck.ctx.sfx("sparkle"), 0.1)
        .fromTo(el.querySelector(".svnote"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.9)
    ]
  });

  // ---------------- 8. From interview to survey (descriptive: one survey for everyone) — plant 3 -> 4 ----------------
  // The bridge: interviews -> what to ask -> one 27-question survey (the coverage table's N counts sub-items,
  // labelled "items") -> numbers. Six compact cards carry one real example question per block.
  const QCARDS = [
    ["Screening", "(Q1)", "How often are you on the CUHK campus in a typical week?", "Why: keep only buyers"],
    ["Habits and price", "(Q3)", "What is the most you would pay for a drink on campus?", "Why: today's price ceiling"],
    ["What matters", "(Q9, 100 points)", "Allocate exactly 100 points across six factors.", "Why: forced trade-off"],
    ["Menu design", "(Q14, Q16, Q19)", "Which fruits would you most want in a smoothie?", "Why: build the menu"],
    ["Intent and price", "(Q20, Q23)", "How likely would you be to purchase the smoothie you created?", "Why: demand and pricing"],
    ["Clean the data", "(Q12)", "one hidden attention-check row", "Why: drop careless answers"]
  ];
  const qcard = (c) => `<div class="qc" style="${card("padding:10px 14px;border-width:4px;border-radius:16px;box-shadow:0 4px 0 rgba(37,41,43,.18);box-sizing:border-box;")}">
      <div style="${disp};font-size:24px;line-height:1.05;color:${INK};white-space:nowrap">${c[0]} <span style="font-family:var(--font-body);font-weight:700;font-size:20px;opacity:.6">${c[1]}</span></div>
      <div style="font-family:var(--font-body);font-style:italic;font-size:24px;line-height:1.12;color:${INK};opacity:.85;margin-top:3px">“${c[2]}”</div>
      <div style="${body};font-size:24px;font-weight:700;color:${RED};margin-top:4px">${c[3]}</div></div>`;
  Deck.add({
    n: 8, stage: "water", title: "From interview to survey", budget: 30, disabled: true,
    notes: "SAY: \"Then descriptive: one survey, the same 27 questions for everyone, so we could count. The bridge: two interviews told us what to ask; the form turned it into numbers. Six blocks: screening, habits and price, a forced 100-point trade-off, menu design, intent and price — plus a hidden attention check to keep the data honest. About 70 responses came back, 72 raw.\"\nThe form (data/survey summary) has 27 numbered questions; the coverage table's N counts its sub-items, labelled \"items\" on the slide. Card questions are quoted from the form and the interview summaries.\nThe QR opens a read-only copy of the form (survey/index.html), planted on a wooden sign post beside the plant.\nOn entry the bridge strip appears left to right, then the six question cards pop in. Click 1: the survey sign pops in (board first feel, post planted in the soil). Click 2: the watering — the second pair of leaves grows (level 4).",
    html: () => {
      const N = (P()["10_question_coverage"] || []).length;
      return `${GROUND}
      <div class="pad" style="color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:6px">
          <span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">STEP 2 · DESCRIPTIVE</span>
          <span style="${body};font-size:26px;opacity:.75;white-space:nowrap">Same questions to everyone, so we can count</span>
        </div>
        <h2 class="s-title" style="${disp};font-size:66px;line-height:.98;margin:6px 0 0">From interview to survey</h2>
      </div>
      <div class="bridge" style="position:absolute;left:130px;top:312px;display:flex;align-items:center;gap:12px;color:${INK}">
        <span class="bchip" style="${card("padding:6px 18px;border-width:4px;border-radius:14px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${body};font-size:26px;font-weight:700">2 interviews</span>
        <span class="bchip" style="${disp};font-size:30px;color:${INK}">→</span>
        <span class="bchip" style="${card("padding:6px 18px;border-width:4px;border-radius:14px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${body};font-size:26px;font-weight:700">what to ask</span>
        <span class="bchip" style="${disp};font-size:30px;color:${INK}">→</span>
        <span class="bchip" style="${card("padding:6px 18px;border-width:4px;border-radius:14px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${body};font-size:26px;font-weight:700;color:${RED};border-color:${RED}">27-question survey</span>
        <span class="bchip" style="${disp};font-size:30px;color:${INK}">→</span>
        <span class="bchip" style="${card("padding:6px 18px;border-width:4px;border-radius:14px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${body};font-size:26px;font-weight:700">numbers</span>
      </div>
      <div class="qgrid" style="position:absolute;left:130px;top:408px;width:1200px;display:grid;grid-template-columns:repeat(3,390px);column-gap:15px;row-gap:12px">
        ${QCARDS.map(qcard).join("")}
      </div>
      <div class="qrbox" style="position:absolute;left:1112px;top:704px;width:256px;color:${INK}">
        <div class="post" style="position:absolute;left:102px;top:150px;width:52px;height:112px">
          <svg viewBox="0 0 52 112" style="width:100%;height:100%;overflow:visible" aria-hidden="true">
            <rect x="3" y="3" width="46" height="106" rx="7" fill="#8A5A2E"/>
            <rect x="3" y="3" width="46" height="106" rx="7" fill="url(#hx-b)" opacity=".25"/>
            <rect x="3" y="3" width="46" height="106" rx="7" fill="none" stroke="${INK}" stroke-width="4"/>
            <path d="M14 24 V92 M38 18 V70 M22 34 V58" stroke="${INK}" stroke-width="2.5" opacity=".3" fill="none"/>
          </svg></div>
        <svg class="qgrass" viewBox="0 0 90 26" style="position:absolute;left:83px;top:246px;width:90px;height:26px;overflow:visible" aria-hidden="true">
          <path d="M14 26 Q6 14 2 6 M22 26 Q20 8 16 2 M72 26 Q80 14 86 6 M64 26 Q66 8 70 2" stroke="#2F6B3F" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        </svg>
        <a href="../survey/index.html" target="_blank" rel="noopener" data-interactive style="position:relative;display:block;box-sizing:border-box;padding:12px 12px 10px;background:${CREAM};border:6px solid ${INK};border-radius:18px;transform:rotate(-3deg);transform-origin:50% 100%;box-shadow:0 8px 0 rgba(37,41,43,.22);text-align:center;text-decoration:none;color:${INK}">${Kit.qrSVG(Kit.siteURL("survey/index.html"), 124, INK)}
          <div style="${body};font-size:22px;font-weight:700;white-space:nowrap;margin-top:6px;color:${INK};text-decoration:none">Read the survey</div>
          <div style="${body};font-size:19px;font-weight:600;white-space:nowrap;margin-top:2px;opacity:.72;color:${INK};text-decoration:none">Scan to read the survey</div></a>
      </div>
      <div class="source" style="color:${INK}">Source: 10_question_coverage.csv — 27 questions, ${N} items</div>
      ${Kit.sprout(3, 4)}`;
    },
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".qc"), { opacity: 0, y: 40, scale: 0.85, transformOrigin: "50% 100%" });
        gsap.set(el.querySelectorAll(".bchip"), { opacity: 0, x: -40 });
        gsap.set(el.querySelector(".qrbox"), { opacity: 0, scale: 0.6 });
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
          .to(el.querySelectorAll(".bchip"), { opacity: 1, x: 0, stagger: 0.09, duration: 0.38, ease: "back.out(1.6)" }, 0.3)
          .add(() => Deck.ctx.sfx("step"), 0.35);
        el.querySelectorAll(".qc").forEach((c, i) => {
          tl.to(c, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.7)" }, 0.6 + i * 0.09)
            .add(() => Deck.ctx.sfx("pop"), 0.64 + i * 0.09);
        });
        return tl;
      },
      (el) => gsap.timeline().to(el.querySelector(".qrbox"), { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)" }).add(() => Deck.ctx.sfx("sparkle"), 0.35),
      (el) => {
        const tl = gsap.timeline();
        Kit.waterCan(el, tl, 0, { y: 650 });
        Kit.sproutGrow(el, tl, 1.1); // second pair: level 4
        return tl;
      }
    ]
  });

  // ---------------- 9. Cleaning the data: the fruit-sorting belt, 72 -> 55 — plant 4 -> 5 ----------------
  const funnel = () => (P()["01_funnel"] || []).filter(r => typeof r.n === "number");
  // The WASH TUNNEL (slide 9): 72 muddy fruit ride the belt left-to-right through three cleaning
  // stations (brushes flick that station's rejects into compost bins underneath); past the last
  // brush the mud pops off and the sparkling survivors settle into the kept-answers crate.
  // Geometry/fates are computed here so the html and the steps (including fast-forwarded print
  // replays) always agree, and every number is derived from the funnel table
  // (72 -> 67 -> 66 -> 55) — never typed in.
  const GX = [470, 760, 1040], BX0 = 250, BTOP = 656, SPEED = 480, EXIT = 1255;
  // Removal-reason chips: a tidy right rail (x 1140..1370, tops 200/282/364) clear of the robustness
  // card (ends x 1120), the crate (from y 640), the plant (x 1390+) and the station signs (y 436+).
  // ZOOMX/ZOOMY is the header slot inside the attention zoom card where the chip flies to.
  const CHIP_TOP = 884, CHIP_W = 250, ZOOMX = 389, ZOOMY = 398;
  const FRUITC = ["#F2B134", "#D8465A", "#8FB85A", "#6B3F7A", "#F2C9A8"];
  const gWord = (step) => /duplicat/i.test(step) ? "Duplicate" : /attention/i.test(step) ? "Failed attention check" : "Screened out";
  function gatesPlan() { // one inspection gate per funnel step that removes answers, in belt order
    const f = funnel(), ex = P()["01_exclusion_log"], out = [];
    f.slice(1).forEach((r, i) => {
      const rmv = (f[i].n || 0) - (r.n || 0);
      if (rmv <= 0) return;
      const label = gWord(r.step || "");
      out.push({ label: label === "Screened out" && ex && ex.length ? "Screened out (rarely/never on campus)" : label, n: rmv, gx: GX[Math.min(out.length, GX.length - 1)] });
    });
    return out;
  }
  function fruitPlan(nRaw) { // each fruit's fate: gate index or -1 = survivor; deterministic shuffle
    const gs = gatesPlan(), bag = [];
    gs.forEach((g, gi) => { for (let k = 0; k < g.n; k++) bag.push(gi); });
    while (bag.length < nRaw) bag.push(-1);
    let s = 20260472;
    for (let i = bag.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
    return bag;
  }
  Deck.add({
    n: 9, stage: "water", title: "Cleaning the data", budget: 40,
    notes: "SAY: \"Then the muddy part: 72 answers came in, and we had to screen some people out — 5 from students rarely on campus, 1 duplicate, and 11 that failed the attention check. That leaves 55 clean answers, and every number in this talk comes from those 55.\"\nThe belt is the 01_funnel.csv chain drawn as fruit (72 raw → 67 eligible → 66 not duplicates → 55 passed the attention check), so the bin counts are the funnel differences (5, 1, 11); the removal-reason chips and crate wording follow 01_exclusion_log.csv / gWord when it is exported. The kept counter above the crate ticks down at every rejection and settles on 55; each removal chip's red count ticks up as its rejects land in the bin below it.\nClick 1 plays the wash: the bins, chips, crate and counters set up, muddy fruit roll in past the answers-in counter and ride the belt; at each station the brush spins and flicks that station's rejects into its compost bin (the chips land on 5, 1, 11) while soap bubbles rise and the belt scrolls; past the last brush each survivor's mud pops off with a sparkle shine and the clean fruit settle into the crate, the kept counter ending on 55.\nClick 2 zooms in on the 'Failed attention check' chip: the other chips dim, that chip flies to the card's header and the card shows the real question — Q12 of the form (one row of the agreement grid): 'As an attention check, please select \"Disagree\" for this statement.' on a 1 to 5 agreement scale, strict rule = only 'Disagree' passes, wrong answer = removed, 11 of 72 replies (wording from survey/questionnaire.txt and survey/index.html).\nClick 3 waters the plant — the bud appears (level 5).\nDETAIL (moved off-screen): Strict rule: only “Disagree” passes — respondents were never told which answer to give outside the statement itself.\nDETAIL (moved off-screen): Wrong answer = removed (the count is on the chip).",
    html: () => {
      const f = funnel(), n0 = f.length ? f[0].n : Kit.nRaw();
      const gs = gatesPlan(), bag = fruitPlan(n0);
      const kept = f.length ? f[f.length - 1].n : n0 - gs.reduce((a, r) => a + r.n, 0);
      const cloud = (x, y, s) => {
        const d = `M${x} ${y} q${-30 * s} 0 ${-30 * s} ${-26 * s} q0 ${-30 * s} ${34 * s} ${-30 * s} q${10 * s} ${-46 * s} ${64 * s} ${-36 * s} q${46 * s} ${-30 * s} ${84 * s} ${6 * s} q${44 * s} ${-4 * s} ${46 * s} ${34 * s} q${28 * s} ${6 * s} ${24 * s} ${34 * s} q${-2 * s} ${22 * s} ${-30 * s} ${22 * s} Z`;
        return `<g class="bd-cloud"><path d="${d}" fill="${CREAM}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
      };
      const rain = [...Array(13)].map((_, i) => { const x = 80 + i * 150 + (i % 3) * 26; return [0, 1, 2, 3, 4, 5, 6, 7].map(j => `<path d="M${x} ${j * 150 - 120 + (i % 4) * 30} l-14 46" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join(""); }).join("");
      const sky = `<div class="sky" style="position:absolute;inset:0;background:#C9E0EB"></div>
      <svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:url(#ink-boil)" aria-hidden="true">${cloud(640, 190, 0.85)}${cloud(1480, 132, 1.05)}
        <g class="bd-rain" style="opacity:.22">${rain}</g></svg>`;
      // The wash tunnel: wooden legs, scrolling conveyor (ink band, white dashes, 6 rollers), an
      // answers-in hopper (rim x 134..354 at y 506, funnel tapering to a collar and a downspout
      // x 246..298 ending y 648 over the belt start) that the fruit pour out of, a rounded cream arch with hatch texture spanning
      // x 330..1180 / y 500..700, one spinning brush per station, and soap bubbles (tweened
      // later, finite repeats only).
      const beltart = `<div class="tunnel" style="position:absolute;inset:0;pointer-events:none">
        <svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;filter:url(#ink-boil)" aria-hidden="true">
          <path d="M320 726 V874 M1150 726 V874" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>
          <path d="M302 872 H338 M1132 872 H1168" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/>
          <rect x="240" y="700" width="1030" height="26" rx="13" fill="${INK}"/>
          <path class="belt-dash" d="M258 713 H1240" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-dasharray="30 22" stroke-linecap="round"/>
          ${[...Array(6)].map((_, i) => `<g class="roller"><circle cx="${340 + i * 164}" cy="748" r="15" fill="#C98A4B" stroke="${INK}" stroke-width="4"/><path d="M${330 + i * 164} 748 H${350 + i * 164}" stroke="${INK}" stroke-width="3" fill="none"/></g>`).join("")}
          <g class="hopper">
              <rect x="134" y="506" width="220" height="26" rx="13" fill="${CREAM}"/>
              <rect x="134" y="506" width="220" height="26" rx="13" fill="url(#hx-b)" opacity=".25"/>
              <rect x="134" y="506" width="220" height="26" rx="13" fill="none" stroke="${INK}" stroke-width="6"/>
              <path d="M150 532 H338 L300 612 H244 Z" fill="${CREAM}"/>
              <path d="M150 532 H338 L300 612 H244 Z" fill="url(#hx-b)" opacity=".3"/>
              <path d="M150 532 H338 L300 612 H244 Z" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
              <rect x="234" y="610" width="76" height="16" rx="8" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>
              <path d="M246 626 H298 V648 H246 Z" fill="${CREAM}"/>
              <path d="M246 626 H298 V648 H246 Z" fill="url(#hx-b)" opacity=".3"/>
              <path d="M246 626 H298 V648 H246 Z" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
              ${[148, 172, 322].map(x => `<circle cx="${x}" cy="519" r="3.5" fill="${INK}" opacity=".8"/>`).join("")}
          </g>
          <path d="M330 700 V576 Q330 500 406 500 H1104 Q1180 500 1180 576 V700" fill="#FFFFFF" opacity=".28"/>
          <path d="M330 700 V576 Q330 500 406 500 H1104 Q1180 500 1180 576 V700" fill="url(#hx-a)" opacity=".18"/>
          <path d="M330 700 V576 Q330 500 406 500 H1104 Q1180 500 1180 576 V700" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M344 700 V582 Q344 514 412 514 H1098 Q1166 514 1166 582 V700" fill="none" stroke="${INK}" stroke-width="3.5" opacity=".45"/>
          ${GX.map((gx, k) => `<g class="brush">
            <path d="M${gx} 500 V540" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
            <rect x="${gx - 46}" y="538" width="92" height="46" rx="23" fill="#7FB2C4" stroke="${INK}" stroke-width="5"/>
            <rect x="${gx - 46}" y="538" width="92" height="46" rx="23" fill="url(#hx-b)" opacity=".3"/>
            ${[-30, -15, 0, 15, 30].map(o => `<path d="M${gx + o} 584 v16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`).join("")}
            <path d="M${gx - 30} 552 H${gx + 30}" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/>
          </g>`).join("")}
          ${GX.map((gx, k) => `<path d="M${gx - 10} 606 q5 12 0 22 M${gx + 8} 610 q5 14 0 26" stroke="#8FB9D9" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`).join("")}
        </svg>
        ${[[470, "1 Screen on campus"], [760, "2 Duplicates"], [1040, "3 Attention check"]].map(s => `<div class="sign" style="position:absolute;left:${s[0]}px;top:436px;transform:translateX(-50%);${card("padding:6px 16px;border-width:4px;border-radius:12px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${body};font-size:24px;line-height:1.1;color:${INK}"><b style="color:${RED}">${s[1][0]}</b>${s[1].slice(1)}</div>`).join("")}
        ${[[380, 664, 7], [468, 650, 10], [560, 662, 8], [660, 652, 12], [756, 666, 7], [858, 656, 10], [958, 664, 8], [1056, 654, 11], [1140, 662, 7]].map(p => `<i class="suds" style="position:absolute;left:${p[0]}px;top:${p[1]}px;width:${p[2] * 2}px;height:${p[2] * 2}px;border-radius:50%;background:#FFFFFF;border:2.5px solid ${INK};opacity:0"></i>`).join("")}
      </div>`;
      // Kept-answers crate at the belt's right end, drawn in TWO layers so fruit that settles
      // inside reads as inside: crateBack (dark interior wall + back rim) sits BEHIND the .fruits
      // layer, crateFront (short slatted front board + its rim) sits IN FRONT of it, so the heap's
      // lower rows hide behind the board while the upper rows show in the opening. Crate box
      // x 1190..1350 / y 640..865; interior x 1202..1338 / y 682..858; heap slots stack upward
      // from the floor (row 0 centre y 848, 6 per row, pitch 14.5).
      const crateBack = `<div class="crate-back" style="position:absolute;left:1190px;top:640px;width:160px;height:225px;pointer-events:none">
        <svg viewBox="0 0 160 225" style="width:100%;height:100%;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
          <rect x="12" y="42" width="136" height="176" rx="6" fill="#8F5E30"/>
          <rect x="12" y="42" width="136" height="176" rx="6" fill="url(#hx-b)" opacity=".35"/>
          <rect x="12" y="42" width="136" height="176" rx="6" fill="none" stroke="${INK}" stroke-width="4"/>
          <rect x="2" y="24" width="156" height="22" rx="9" fill="#B98050" stroke="${INK}" stroke-width="5"/>
        </svg>
      </div>`;
      const crateFront = `<div class="crate-front" style="position:absolute;left:1190px;top:640px;width:160px;height:225px;pointer-events:none">
        <svg viewBox="0 0 160 225" style="width:100%;height:100%;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
          <rect x="16" y="150" width="128" height="70" rx="8" fill="#C98A4B"/>
          <rect x="16" y="150" width="128" height="70" rx="8" fill="url(#hx-a)" opacity=".3"/>
          <rect x="16" y="150" width="128" height="70" rx="8" fill="none" stroke="${INK}" stroke-width="5"/>
          <path d="M46 158 L44 214 M80 158 V216 M114 158 L116 214" stroke="${INK}" stroke-width="3" opacity=".35" fill="none"/>
          <rect x="8" y="140" width="144" height="18" rx="8" fill="#B98050" stroke="${INK}" stroke-width="5"/>
        </svg>
      </div>`;
      // Fruit: radius 20 (44px), five colours; each starts under a mud overlay (irregular brown
      // ink-outlined blob + two flecks) that scales to 0 during the shine; two sparkle stars per fruit.
      const STAR = (s, x, y) => `<svg class="sh" viewBox="0 0 24 24" style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;opacity:0"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/></svg>`;
      const frs = `<div class="fruits" style="position:absolute;inset:0;pointer-events:none;filter:url(#ink-boil)">${bag.map((g, i) => {
        const rot = ((i * 37) % 11 - 5) * 3;
        return `<i class="fruit" style="position:absolute;left:${BX0}px;top:${BTOP}px;width:44px;height:44px;border-radius:50%;background:${FRUITC[i % 5]};border:4px solid ${INK};box-shadow:inset -5px -6px 0 rgba(37,41,43,.16)">
          <span class="mud" style="position:absolute;left:-6px;top:-7px;width:54px;height:50px;background:#6E5233;border:3px solid ${INK};border-radius:52% 48% 44% 56%/58% 46% 54% 42%;transform:rotate(${rot}deg)"><i class="fk" style="position:absolute;left:${6 + (i * 13) % 24}px;top:${3 + (i * 7) % 6}px;width:8px;height:6px;background:#4A3620;border-radius:50%;transform:rotate(${rot * 2}deg)"></i><i class="fk" style="position:absolute;left:${28 - (i * 17) % 20}px;top:${38 + (i * 5) % 5}px;width:7px;height:5px;background:#4A3620;border-radius:50%"></i></span>
          ${STAR(22, -14, -18)}${STAR(16, 32, 28)}
        </i>`;
      }).join("")}</div>`;
      // Compost bins under the stations, also TWO layers so rejects land inside: binsBack (dark
      // interior wall, drawn BEFORE the fruit layer) + binsFront (lid, low front board,
      // drawn AFTER the fruit layer), so the board hides the heap's lower half while the top rows
      // show in the opening. Bin interior x (gx-106)..(gx+106) / y 798..866; heap slots: 6 per
      // row, bottom of the bin (row 0 centre y 838, pitch 15).
      const binDiv = (r, i, cls, inner) => `<div class="bin ${cls}" data-k="${i}" style="position:absolute;left:${r.gx - 130}px;top:780px;width:260px;height:90px;pointer-events:none">${inner}</div>`;
      const binsBack = gs.map((r, i) => binDiv(r, i, "bin-back", `
        <svg viewBox="0 0 260 90" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
          <rect x="24" y="18" width="212" height="68" rx="10" fill="#8F5E30"/>
          <rect x="24" y="18" width="212" height="68" rx="10" fill="url(#hx-b)" opacity=".35"/>
          <rect x="24" y="18" width="212" height="68" rx="10" fill="none" stroke="${INK}" stroke-width="4"/>
        </svg>`)).join("");
      const binsFront = gs.map((r, i) => binDiv(r, i, "bin-front", `
        <svg viewBox="0 0 260 90" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
          <rect x="14" y="2" width="232" height="16" rx="8" fill="#B98050" stroke="${INK}" stroke-width="4" transform="rotate(-1.5 130 10)"/>
          <rect x="24" y="62" width="212" height="24" rx="8" fill="#C98A4B"/>
          <rect x="24" y="62" width="212" height="24" rx="8" fill="url(#hx-b)" opacity=".3"/>
          <rect x="24" y="62" width="212" height="24" rx="8" fill="none" stroke="${INK}" stroke-width="5"/>
          <path d="M56 66 V82 M100 64 V84 M144 66 V82 M188 64 V84" stroke="${INK}" stroke-width="2.5" opacity=".3" fill="none"/>
        </svg>
      </div>`)).join("");
      // Removal-reason chips: equal cream chips in a tidy right-rail column (one per cleaning gate,
      // same order), label + the count as a large red numeral (.ccount). They replace the old
      // in-bin labels so nothing touches the bins, the ground or the fruit heaps any more.
      const chipRow = (r) => `<div class="rchip" data-k="${r.k}" style="position:absolute;left:${r.gx - CHIP_W / 2}px;top:${CHIP_TOP}px;width:${CHIP_W}px;height:76px;display:flex;align-items:center;gap:10px;z-index:10;${card("padding:8px 14px 8px 16px;border-width:4px;border-radius:14px;box-shadow:0 4px 0 rgba(37,41,43,.18);")}${body};font-size:22px;line-height:1.08;color:${INK}">
        <span style="flex:1;min-width:0">${r.label.split(" (")[0].replace("Failed attention check", "Failed attention<br>check")}</span>
        <b class="ccount" style="flex:none;${disp};font-size:38px;line-height:1;text-align:right;color:${RED}">0</b></div>`;
      const chipsHTML = gs.map((r, i) => chipRow({ label: r.label, k: i, gx: r.gx })).join("");
      // Attention-check zoom card (hidden until its step): quote of the real Q22 wording from
      // survey/questionnaire.txt + survey/index.html ("strict rule = only "Disagree" passes").
      const attK = gs.findIndex((g) => /attention/i.test(g.label || ""));
      const attN = attK >= 0 ? gs[attK].n : 0;
      const zopt = (t, ok) => `<span class="zopt" style="${card("display:inline-block;padding:8px 13px;border-width:3px;border-radius:999px;box-shadow:0 3px 0 rgba(37,41,43,.12);" + (ok ? "background:#D9E9CB;border-color:#2F6B3F;box-shadow:0 3px 0 rgba(47,107,63,.35);" : ""))}${body};font-size:20px;line-height:1;color:${ok ? "#2F6B3F" : INK};white-space:nowrap">${t}${ok ? `<b class="ztick" style="display:inline-block;margin-left:6px;color:#2F6B3F;font-size:23px;line-height:1">✓</b>` : ""}</span>`;
      const zoomHTML = `<div class="zoomcard" style="${card("position:absolute;left:365px;top:380px;width:780px;box-sizing:border-box;padding:16px 24px 14px;")}">
        <div style="height:100px"></div>
        <div class="zq" style="background:#FFFFFF;border:4px solid ${INK};border-radius:14px;padding:12px 16px">
          <div style="${body};font-size:20px;letter-spacing:.02em;color:${RED}">Question 12, as shown in the form</div>
          <div style="font-family:var(--font-body);font-style:italic;font-size:25px;line-height:1.2;color:${INK};margin-top:4px">“As an attention check, please select ‘Disagree’ for this statement.”</div>
        </div>
        <div class="zopts" style="display:flex;gap:9px;align-items:center;margin-top:12px">${zopt("Strongly disagree")}${zopt("Disagree", true)}${zopt("Neutral")}${zopt("Agree")}${zopt("Strongly agree")}</div>
                      </div>`;
      return `${sky}
      ${GROUND}
      <div class="pad" style="color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:12px"><span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Step 2: descriptive</span><span style="${body};font-size:26px;opacity:.75;white-space:nowrap">Washing the data before we count</span></div>
        <h2 class="s-title" style="${disp};font-size:96px;line-height:.98;margin:10px 0 0">Cleaning the data</h2>
        <div class="s-sub" style="font-size:28px;max-width:70ch;margin-top:10px">Every answer gets washed before we blend anything.</div>
      </div>
      ${beltart}
      ${crateBack}
      <div class="usable" style="position:absolute;left:1180px;top:448px;${card("padding:6px 18px 8px;border-width:5px;border-radius:18px;box-shadow:0 6px 0 rgba(37,41,43,.2);text-align:center;")}">
        <div class="ucount" style="${disp};font-size:64px;line-height:.95;color:${RED}">${n0}</div>
        <div class="ulab" style="${body};font-size:22px;margin-top:2px;line-height:1.05;white-space:nowrap">answers kept</div></div>
      <div class="rawin" style="position:absolute;left:16px;top:566px;width:124px;display:flex;flex-direction:column;align-items:center;gap:2px;color:${INK}">
        <span class="rawv" style="font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:64px;line-height:1">${n0}</span>
        <span style="${body};font-size:24px;line-height:1.05;text-align:center">answers<br>in</span></div>
      ${binsBack}
      ${frs}
      ${crateFront}
      ${binsFront}
      ${chipsHTML}
      ${zoomHTML}
            ${Kit.sprout(4, 5)}`;
    },
    steps: [
      (el) => {
        // The wash: muddy fruit roll in and ride the belt left-to-right; at each station the brush
        // flicks that station's rejects into the compost bin underneath (5, then 1, then 11) while
        // the kept counter ticks down 72 -> 55; past the last brush the mud pops off with a
        // sparkle shine and the clean fruit settle into the crate. Settle tweens land the counters
        // exactly, so print-mode fast-forward always ends on the funnel numbers.
        const f = funnel(), n0 = f.length ? f[0].n : Kit.nRaw();
        const gs = gatesPlan(), bag = fruitPlan(n0);
        const kept = f.length ? f[f.length - 1].n : n0 - gs.reduce((a, r) => a + r.n, 0);
        const fruits = Array.prototype.slice.call(el.querySelectorAll(".fruit"));
        const usable = { v: n0, out: el.querySelector(".ucount") };
        const cs = gs.map((g, i) => ({ v: 0, out: el.querySelector('.rchip[data-k="' + i + '"] .ccount') }));
        const setOut = (o) => () => { if (o.out) o.out.textContent = Math.round(o.v); };
        gsap.set(fruits, { x: 0, y: -48, opacity: 0, rotation: 0, scale: 1, transformOrigin: "50% 50%" }); // start inside the hopper spout
        gsap.set(el.querySelectorAll(".fruit .mud"), { scale: 1, transformOrigin: "50% 50%" });
        gsap.set(el.querySelectorAll(".fruit .sh"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
        gsap.set(el.querySelectorAll(".bin, .rchip"), { opacity: 0, y: 40 });
        gsap.set(el.querySelector(".usable"), { opacity: 0, y: 26 });
                gsap.set(el.querySelector(".zoomcard"), { opacity: 0 });
        gsap.set(el.querySelector(".tunnel"), { opacity: 1 });
        if (usable.out) usable.out.textContent = String(Math.round(n0));
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".rawin"), { scale: 0.5, opacity: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(1.8)" }, 0.25)
          .to(el.querySelectorAll(".bin, .rchip"), { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.7)", stagger: 0.1 }, 0.15)
          .add(() => Deck.ctx.sfx("thunk"), 0.55)
          .from([el.querySelector(".crate-back"), el.querySelector(".crate-front")], { scale: 0.6, opacity: 0, transformOrigin: "50% 100%", duration: 0.45, ease: "back.out(1.8)" }, 0.4)
          .to(el.querySelector(".usable"), { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, 0.5)
          .fromTo(el.querySelector(".belt-dash"), { strokeDashoffset: 0 }, { strokeDashoffset: -156, duration: 4.2, ease: "none" }, 0.35)
          .to(el.querySelectorAll(".roller"), { rotation: 360, duration: 0.85, ease: "none", repeat: 4, transformOrigin: "50% 50%" }, 0.35)
          .to(el.querySelectorAll(".brush"), { rotation: 5, duration: 0.16, ease: "sine.inOut", yoyo: true, repeat: 17, transformOrigin: "50% 0%" }, 0.35)
          .add(() => Deck.ctx.sfx("water"), 0.35)
          .to(el.querySelector(".hopper"), { x: 4, rotation: 1.4, duration: 0.09, ease: "sine.inOut", yoyo: true, repeat: 11, transformOrigin: "50% 60%" }, 0.55); // the hopper shivers while the answers pour
        el.querySelectorAll(".suds").forEach((b, i) => { // soap bubbles drift up inside the arch, finite repeats
          tl.fromTo(b, { y: 16, opacity: 0, scale: 0.5 }, { y: -92, opacity: 0.85, scale: 1, duration: 1.1, ease: "power1.out", repeat: 1, repeatDelay: 0.2 }, 0.5 + i * 0.17);
        });
        const ev = []; let svI = 0; const rjI = [0, 0, 0];
        const jit = (i) => ((i * 37) % 7) - 3; // +-3px of loose-pile jitter, deterministic per fruit
        const POURX = 60, POURT = 0.28; // pour arc: each fruit drifts 60px forward while falling out of the spout
        fruits.forEach((fr, i) => {
          const g = bag[i], t0 = 0.55 + i * 0.016;
          const mud = fr.querySelector(".mud"), shs = fr.querySelectorAll(".sh");
          const exitX = g != null && g >= 0 && gs[g] ? gs[g].gx : EXIT;
          const ride = (exitX - BX0 - POURX) / SPEED;
          // pour: each fruit starts inside the hopper spout (y -48), falls ~52px onto the belt with
          // a small bounce while drifting 60px forward, so the 72 form a spaced pour stream
          tl.to(fr, { opacity: 1, duration: 0.12, ease: "power1.out" }, t0)
            .to(fr, { y: 4, duration: 0.18, ease: "power2.in" }, t0)
            .to(fr, { y: 0, duration: POURT - 0.18, ease: "power1.out" }, t0 + 0.18)
            .to(fr, { x: POURX, duration: POURT, ease: "none" }, t0)
            .to(fr, { x: exitX - BX0, duration: ride, ease: "none" }, t0 + POURT);
          if (g != null && g >= 0 && gs[g]) {
            // the brush flicks this reject off the belt and it drops INSIDE its compost bin,
            // stacking behind the front board (6 per row, rows up from the bin floor)
            const tA = t0 + POURT + ride, ccw = i % 2;
            const k = rjI[g]++;
            const sx = gs[g].gx + ((k % 6) - 2.5) * 19.5 + jit(i);
            const sy = 838 - Math.floor(k / 6) * 15;
            tl.to(fr, { rotation: ccw ? -70 : 70, y: -22, duration: 0.15, ease: "power2.out" }, tA)
              .to(fr, { rotation: ccw ? -160 : 160, scale: 0.42, x: sx - 272, y: sy - 678, duration: 0.45, ease: "power2.in" }, tA + 0.15);
            ev.push({ t: tA, s: "splat" }, { t: tA, use: 1 }, { t: tA + 0.55, crate: g }, { t: tA + 0.62, s: "drop" });
          } else {
            // survivor: mud pops off with a sparkle just past the last brush, then it tumbles off
            // the belt end in a small arc and drops INTO the crate, stacking in its slot
            const tS = t0 + POURT + (1085 - BX0 - POURX) / SPEED, tA = t0 + POURT + ride;
            tl.to(mud, { scale: 0, duration: 0.22, ease: "power2.in" }, tS)
              .fromTo(shs, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: "back.out(2)", stagger: 0.05 }, tS + 0.05)
              .to(shs, { opacity: 0, scale: 0.3, duration: 0.24, ease: "power1.in" }, tS + 0.52);
            const k = svI++;
            const sx = 1270 + ((k % 6) - 2.5) * 19.5 + jit(i);
            const sy = 848 - Math.floor(k / 6) * 14.5;
            tl.to(fr, { x: EXIT + 42 - BX0, y: -10, duration: 0.18, ease: "power1.out" }, tA) // small arc over the crate rim
              .to(fr, { scale: 0.42, duration: 0.3, ease: "power1.in" }, tA + 0.18)
              .to(fr, { x: sx - 272, duration: 0.3, ease: "power1.out" }, tA + 0.18)
              .to(fr, { y: sy - 678, duration: 0.3, ease: "power1.in" }, tA + 0.18)
              .to(fr, { rotation: ((i * 29) % 11 - 5) * 10, duration: 0.3 }, tA + 0.18); // every survivor stays visible
            ev.push({ t: tA + 0.32, s: "pop" });
          }
        });
        ev.sort((a, b) => a.t - b.t);
        const cK = gs.map(() => 0);
        let uK = 0;
        ev.forEach((e) => {
          if (e.use) { uK++; tl.to(usable, { v: n0 - uK, duration: 0.18, ease: "none", onUpdate: setOut(usable) }, e.t); }
          else if (e.crate != null && cs[e.crate]) { cK[e.crate]++; tl.to(cs[e.crate], { v: cK[e.crate], duration: 0.18, ease: "none", onUpdate: setOut(cs[e.crate]) }, e.t); }
          if (e.s) tl.add(() => Deck.ctx.sfx(e.s), e.t);
        });
        const tEnd = 0.55 + Math.max(0, fruits.length - 1) * 0.016 + POURT + (EXIT - BX0 - POURX) / SPEED + 0.9;
        tl.to(usable, { v: kept, duration: 0.01, onUpdate: setOut(usable) }, tEnd)
          .add(() => Deck.ctx.sfx("tada"), tEnd + 0.05);
        gs.forEach((g, i) => { tl.to(cs[i], { v: g.n, duration: 0.01, onUpdate: setOut(cs[i]) }, tEnd); });
        return tl;
      },
      (el) => {
        // Attention-check zoom: the other removal chips dim, the "Failed attention check" chip flies
        // up to the zoom card's header slot and the card unfolds under it — the real Q22 wording
        // (survey/questionnaire.txt + survey/index.html), the strict pass rule and the 11-of-72 count.
        const gs0 = gatesPlan();
        const attK = gs0.findIndex((g) => /attention/i.test(g.label || ""));
        const attn = el.querySelector('.rchip[data-k="' + attK + '"]');
        const cardEl = el.querySelector(".zoomcard");
        const tl = gsap.timeline();
        if (!attn || !cardEl || attK < 0) return tl; // fail safe: never blank the slide
        tl.to(el.querySelectorAll(".s-sub, .step-row"), { opacity: 0, duration: 0.3 }, 0);
        // the wash machine has done its job: it leaves so the zoom card stands alone
        tl.to(el.querySelectorAll(".tunnel, .hopper, .crate-front, .crate-back, .bin-front, .bin-back, .fruits, .suds, .sign, .rawin"), { opacity: 0, duration: 0.4, ease: "power2.out" }, 0);
        Array.prototype.forEach.call(el.querySelectorAll(".rchip"), (c) => {
          if (c !== attn) tl.to(c, { opacity: 0, duration: 0.3, ease: "power2.out" }, 0);
        });
        tl.to(attn, { x: ZOOMX - (gs0[attK].gx - CHIP_W / 2), y: ZOOMY - CHIP_TOP, scale: 1.05, duration: 0.55, ease: "power3.inOut" }, 0.1)
          .add(() => Deck.ctx.sfx("whoosh"), 0.1)
          .fromTo(cardEl, { opacity: 0, y: 30, scale: 0.96, transformOrigin: "50% 0%" }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }, 0.3)
          .from(cardEl.querySelectorAll(".zq, .zrule, .zverdict"), { opacity: 0, y: 16, stagger: 0.08, duration: 0.3, ease: "power2.out" }, 0.55)
          .from(cardEl.querySelectorAll(".zopt"), { opacity: 0, y: 12, stagger: 0.05, duration: 0.25, ease: "power2.out" }, 0.6)
          .fromTo(cardEl.querySelector(".ztick"), { scale: 0, rotation: -40, transformOrigin: "50% 50%" }, { scale: 1, rotation: 0, duration: 0.3, ease: "back.out(2.5)" }, 1.1)
          .add(() => Deck.ctx.sfx("sparkle"), 0.9)
          .add(() => Deck.ctx.sfx("pop"), 1.15);
        return tl;
      },
      (el) => {
        const tl = gsap.timeline();
        Kit.waterCan(el, tl, 0.9, { y: 520 });
        Kit.sproutGrow(el, tl, 2.0); // the bud appears: level 5
        return tl;
      }
    ]
  });

  // ---------------- 9.5. Who answered (pictograph: 55 persons per row, one person = one answer) — plant holds 5 ----------------
  // Each row is 55 person icons — one icon per respondent, no icon in two categories — grouped into
  // contiguous colour blocks, one per category, in table order. Block sizes are the tables' real n (never a
  // rounded share), from 02_sample_profile / 02_study_year via content/data.js; year's 4 non-answers render
  // as grey "No answer" people. Percentages on the chips are the tables' pct. The legend chips are always
  // visible, so there is no popout card anywhere on this slide.
  const norm = (p) => (p == null ? 0 : p > 1 ? p / 100 : p);
  const prof = (v, l) => { // 02_sample_profile stores percentages (61.8), so normalise to 0..1
    const r = (P()["02_sample_profile"] || []).find(q => q.variable === v && q.level === l) || {};
    return norm(r.pct);
  };
  const GREY = "#A39C90";
  const ROWY = [292, 396, 500, 604]; // row tops; each block: icons y+2..23, legend chips y+34..77
  const ROWS = [
    { key: "Year of study", main: "Year 3", colors: { "Year 1": "#3E7C59", "Year 2": "#2F6FA8", "Year 3": RED, "Year 4": "#D08B2C", "Year 5": "#7B5EA7" },
      cats: (P()["02_study_year"] || []).map(q => ({ label: q.level, n: q.n, share: norm(q.pct) })) },
    { key: "Gender", main: "Male", colors: { "Female": "#37857C", "Male": "#D08B2C" },
      cats: (P()["02_sample_profile"] || []).filter(q => q.variable === "gender").map(q => ({ label: q.level, n: q.n, share: norm(q.pct) })) },
    { key: "Where from", main: "Hong Kong", colors: { "Hong Kong": RED, "International": "#2F6FA8", "Mainland China": "#3E7C59" },
      cats: (P()["02_sample_profile"] || []).filter(q => q.variable === "origin_group").map(q => ({ label: q.level, n: q.n, share: norm(q.pct) })) },
    { key: "On campus every day", main: "Everyday or Almost everyday", colors: { "1 to 2 days": "#2F6FA8", "3 to 4 days": "#D08B2C", "Everyday or Almost everyday": RED },
      cats: (P()["02_sample_profile"] || []).filter(q => q.variable === "campus_freq").map(q => ({ label: q.level, n: q.n, share: norm(q.pct) })) }
  ];
  ROWS.unshift({ key: "Student type", main: "Undergraduate", colors: { "Undergraduate": RED, "Postgraduate": "#2F6FA8", "Staff": "#D08B2C" },
      cats: (P()["02_sample_profile"] || []).filter(q => q.variable === "affil_group").map(q => ({ label: q.level, n: q.n, share: norm(q.pct) })) });
  ROWS.forEach((r) => { // contiguous colour spans; whatever is left of 55 becomes grey "No answer" people
    let used = 0;
    r.spans = r.cats.map(c => { used += Math.round(c.n); return { label: c.label, n: Math.round(c.n), share: c.share, color: r.colors[c.label] || GREY }; });
    if (used < 55) r.spans.push({ label: "No answer", n: 55 - used, color: GREY, noans: true });
  });
  // ---- new UI: ONE crowd of the same 55 people, recoloured by a "lens" tab (student, year, gender, home, campus) ----
  const LENSNAME = ["Student", "Year", "Gender", "From", "On campus"];
  const LENSLINE = ["are undergraduates", "are in Year 3", "are male", "are from Hong Kong", "are on campus daily"];
  const LENSNOTE = ["", "of the 51 who told us their year", "", "", ""];
  // Test verdict per lens (08_course_tests_summary.csv tier C + 12_study_year_stats.csv): does this
  // demographic split change buying, prices or needs? Year/gender/origin: all tests p > .15. Student
  // type: only 3 non-undergraduates, untestable. Campus days: intent ANOVA p = .003 but smallest
  // group n = 3 — a hint, and that hint lives on the next slide, not here.
  const LENSCHK = ["Too few others to test", "No clear difference", "No clear difference", "No clear difference", "One hint only (n = 3)"];
  const PCOL = 11, PW = 66, PH = 78;
  const PERSON_COLORS = ROWS.map(r => { const a = []; r.spans.forEach(s => { for (let i = 0; i < s.n; i++) a.push(s.color); }); while (a.length < 55) a.push(GREY); return a; });
  const crowdPerson = (i) => `<svg class="cp" data-i="${i}" viewBox="0 0 26 34" style="position:absolute;left:${(i % PCOL) * PW + 8}px;top:${Math.floor(i / PCOL) * PH + 4}px;width:50px;height:66px;overflow:visible;opacity:0" aria-hidden="true">
    <circle class="pf" cx="13" cy="7.5" r="6" fill="#E9DDC8" stroke="${INK}" stroke-width="2.6"/>
    <path class="pf" d="M4 33 Q4 17.5 13 17.5 Q22 17.5 22 33 Z" fill="#E9DDC8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  const lensPanel = (r, li) => {
    const m = r.spans.find(s => s.label === r.main) || r.spans[0];
    return `<div class="lens" data-li="${li}" style="position:absolute;inset:0;padding:16px 28px 14px;opacity:0">
      <div style="display:flex;align-items:center;gap:10px;justify-content:space-between;width:100%">
        <div style="${disp};font-size:26px;letter-spacing:.05em;text-transform:uppercase;color:${RED}">${r.key}</div>
        <span style="flex:none;${body};font-size:20px;color:${INK};border:3px solid ${INK};border-radius:999px;padding:2px 14px;background:${CREAM}">${LENSCHK[li]}</span></div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:0;margin-top:2px"><span style="${disp};font-size:92px;line-height:.98;color:${RED}">${Math.round(m.share * 100)}%</span>
        <span style="${body};font-size:27px;line-height:1.15;color:${INK}">${LENSLINE[li]}</span></div>
      <div style="${body};font-size:24px;color:${INK};opacity:.7;height:26px;margin-top:2px">${LENSNOTE[li]}</div>
      <div style="display:grid;gap:3px;margin-top:6px">${r.spans.map(s => `<div style="display:flex;align-items:center;gap:12px;${body};font-size:26px;color:${INK}">
        <span style="flex:none;width:24px;height:24px;border-radius:50%;background:${s.color};border:3px solid ${INK}"></span>
        <span style="flex:1">${s.label.replace("Everyday or Almost everyday", "Every day or almost")}</span><b style="font-family:Georgia,'Times New Roman',serif">${s.n}${s.noans ? "" : " · " + Math.round(s.share * 100) + "%"}</b></div>`).join("")}</div></div>`;
  };
  const SOWHAT = `<div class="lens so" style="position:absolute;inset:0;padding:24px 30px;opacity:0">
      <div style="${disp};font-size:26px;letter-spacing:.05em;text-transform:uppercase;color:${RED}">So what</div>
      <div style="${disp};font-size:38px;line-height:1.1;color:${INK};margin-top:6px">Mostly undergraduates (<span style="color:${RED}">${Math.round(prof("affil_group", "Undergraduate") * 100)}%</span>), on campus daily (<span style="color:${RED}">${Math.round(prof("campus_freq", "Everyday or Almost everyday") * 100)}%</span>).</div>
      <div style="${body};font-size:28px;line-height:1.2;color:${INK};margin-top:12px">Our working customer: a CUHK student on campus most days. 95% of respondents are on campus 3+ days a week (36 + 16 of 55).</div>
      </div>`;
  Deck.add({
    n: 9.5, stage: "water", title: "Who answered", budget: 35,
    notes: `SAY: "Who answered. Every person here is one answer: 55 people. First, who they are: 93% undergraduates. Now the same 55 people by year of study: Year 3 is the biggest group, 45% of the 51 who told us their year; the grey people did not say. By gender: 62% male, 38% female. Where from: 56% Hong Kong, 24% international, 20% Mainland China. And how often they are on campus: 66% every day or almost every day. So: mostly undergraduates, on campus daily. That matches the working customer we defined before the survey, so the sample fits who we are selling to. But it is a young, student-only sample, so we read the results as a strong first read, not the whole market. Who actually buys, we find in the next section."\nDETAIL (moved off-screen): But a young, student-only sample: a strong first read, not the whole market.\nThe chip beside each lens name says whether that demographic split changed how people buy, pay or rate factors (tier C: 08_course_tests_summary.csv; year grid: 12_study_year_stats.csv). Year — WTP rho = .14 (p = .34), intent rho = .19 (p = .17), no factor share moves. Gender — WTP p = .50, intent p = .12, healthier-agreement p = .19; male students read ~HK$21 vs ~HK$11–15 usual spend, but the gap flips between cleaning rules (ns at tier B p = .12, p = .002 at tier C after price-outlier blanking), so we do not show it as a difference. Where from — all three ANOVAs p > .2. Student type — only 3 non-undergraduates, untestable. Campus days — the one difference in the whole section: purchase intent by frequency on campus, ANOVA p = .003 (eta2 = .20), but the 1–2-days group has 3 people, so it stays a hint and is described on slide 11 with the ANOVA chip. Everything on this slide is descriptive anyway — the chips exist so nobody asks the presenter whether the groups differ.\nSo-what lens: same evidence, restated — the sample matches the working customer; no demographic lens separates buyers.\nMethod: the crowd is 55 icons, one per respondent; the colour blocks use each table's real n (02_sample_profile, 02_study_year); year's 4 non-answers are grey. Percentages are the tables' pct. Chips: static text per lens, same cream pill style for all five.\nClick 1: the crowd. Clicks 2-6: one lens each (the same people change colour). Click 7: so-what.`,
    html: () => `${GROUND}
      ${head(88, "Who answered")}
      <div class="psub" style="position:absolute;left:130px;top:330px;${body};font-size:26px;color:${INK};opacity:0">One person = one answer</div>
      <div class="tabs" style="position:absolute;left:130px;top:390px;display:flex;gap:8px;opacity:0">${LENSNAME.map((t, i) => `<span class="tab" data-li="${i}" style="${card("padding:6px 16px;border-width:4px;border-radius:999px;box-shadow:0 4px 0 rgba(37,41,43,.18);")}${disp};font-size:24px;color:${INK};white-space:nowrap">${t}</span>`).join("")}</div>
      <div class="crowd" style="position:absolute;left:130px;top:475px;width:${PCOL * PW}px;height:${5 * PH}px">${[...Array(55)].map((_, i) => crowdPerson(i)).join("")}</div>
      <div class="lenses" style="${card("position:absolute;left:900px;top:396px;width:440px;height:530px;opacity:0;")}">${ROWS.map(lensPanel).join("")}${SOWHAT}</div>
      <div class="source" style="color:${INK}">Source: 02_sample_profile.csv, 02_study_year.csv · n = ${Kit.nUsable()} kept answers · one icon per respondent</div>
      ${Kit.sprout(5, 5)}`,
    printFix: (el) => {
      gsap.set(el.querySelectorAll(".cp, .psub, .tabs, .lenses"), { opacity: 1, scale: 1 });
      el.querySelectorAll(".cp").forEach((c, i) => c.querySelectorAll(".pf").forEach(p => p.setAttribute("fill", PERSON_COLORS[4][i])));
      gsap.set(el.querySelectorAll(".lens"), { opacity: 0 }); gsap.set(el.querySelector(".lens.so"), { opacity: 1 });
    },
    steps: [
      (el) => { // 1: title, the crowd pops in as neutral people
        gsap.set(el.querySelectorAll(".lens"), { opacity: 0 });
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .to(el.querySelector(".psub"), { opacity: 0.85, duration: 0.4 }, 0.3)
          .fromTo(el.querySelectorAll(".cp"), { opacity: 0, scale: 0, transformOrigin: "50% 85%" }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.022, ease: "back.out(2)" }, 0.4)
          .add(() => Deck.ctx.sfx("pop"), 0.5)
          .to(el.querySelector(".tabs"), { opacity: 1, duration: 0.4 }, 1.6);
        return tl;
      }
    ].concat(ROWS.map((r, li) => (el) => { // clicks 2-6: same people, new colours, new panel
      const tl = gsap.timeline();
      const tabs = el.querySelectorAll(".tab");
      tabs.forEach((t, i) => gsap.set(t, { backgroundColor: i === li ? INK : CREAM, color: i === li ? CREAM : INK }));
      gsap.set(el.querySelector(".lenses"), { opacity: 1 });
      gsap.killTweensOf(el.querySelectorAll(".lens"));
      gsap.set(el.querySelectorAll(".lens"), { opacity: 0 });
      el.querySelectorAll(".cp").forEach((c, i) => {
        tl.to(c.querySelectorAll(".pf"), { attr: { fill: PERSON_COLORS[li][i] }, duration: 0.3, ease: "power1.out", overwrite: "auto" }, 0.05 + i * 0.016)
          .fromTo(c, { y: 0 }, { y: -9, duration: 0.14, yoyo: true, repeat: 1, ease: "power1.out" }, 0.05 + i * 0.016);
      });
      tl.fromTo(el.querySelector(`.lens[data-li="${li}"]`), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, 0.1)
        .add(() => Deck.ctx.sfx(li ? "pop" : "sparkle"), 0.15);
      return tl;
    })).concat([
      (el) => { // 7: so what
        const tl = gsap.timeline();
        gsap.killTweensOf(el.querySelectorAll(".lens"));
        gsap.set(el.querySelectorAll(".lens"), { opacity: 0 });
        tl.to(el.querySelectorAll(".tab"), { backgroundColor: CREAM, color: INK, duration: 0.2 }, 0)
          .fromTo(el.querySelector(".lens.so"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.5)" }, 0.1)
          .add(() => Deck.ctx.sfx("step"), 0.15);
        return tl;
      }
    ])
  });
})();
