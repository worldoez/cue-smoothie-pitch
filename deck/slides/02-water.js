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
    <h2 class="s-title" style="${disp};font-size:${size}px;line-height:.98;margin:10px 0 0">${title}</h2>
    ${sub ? `<div class="s-sub" style="font-size:32px;max-width:30ch;margin-top:12px">${sub}</div>` : ""}</div>`;

  // ---------------- 7. Who we asked first (exploratory: two interviews) — plant 1 -> 2 ----------------
  const cupSVG = `style="width:132px;height:173px;overflow:visible;filter:url(#ink-boil)" aria-hidden="true"`;
  const bub = (x, y, rot, txt) => `<div class="bub" data-rot="${rot}" style="position:absolute;left:${x}px;top:${y}px">
    <svg viewBox="0 0 24 14" style="position:absolute;left:22px;bottom:-16px;width:24px;height:14px;z-index:2" aria-hidden="true"><path d="M3 0 L11 12 L19 0" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>
    <span style="${card("display:inline-block;padding:8px 22px;border-width:3.5px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;font-size:27px;font-weight:700;font-family:var(--font-body);color:" + INK)}">${txt}</span></div>`;
  const cup = (x) => `<div class="cup" style="position:absolute;left:${x}px;top:455px;width:132px;height:173px">
    <svg viewBox="0 0 160 210" ${cupSVG}>
      <path d="M84 46 L106 -8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M30 50 H130 L120 196 Q80 206 40 196Z" fill="#F6E4C8"/>
      <path d="M30 50 H130 L120 196 Q80 206 40 196Z" fill="url(#hx-b)" opacity=".22"/>
      <path d="M30 50 H130 L120 196 Q80 206 40 196Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M26 50 H134" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></svg></div>`;
  Deck.add({
    n: 7, stage: "water", title: "Who we asked first", budget: 30, dry: true,
    notes: "SAY: \"So far you have heard two of the three Cs: the company, our idea, and the competitors, canteens and vending machines. The third C is the customer. Before we could count anyone we had to decide who we mean. Our working customer is a CUHK student who is on campus most days, because we sell on campus and only people who walk past can buy. The interviews told us that is where the drink decision happens. We started exploratory: two interviews, open questions. Then descriptive: one survey, the same 27 questions for everyone, so we could count. First, the exploratory part. Interview 1 was in depth, semi-structured, with a Year 2 CUHK student who buys a drink on campus every day — fruit tea, nothing sugary. We asked what factors matter most when choosing: habits, priorities, pain points, then smoothies. Interview 2 was with a Year 3 exchange student: health, fresh versus vending machines, smoothies.\"\nThe team text mentions one interview; the repo has two transcripts (data/interviews), so the slide shows both, leading with the daily buyer. Neither interview is part of the 55 survey answers — their words became the survey's answer options. Each card shows one real question from that interview and why it was asked.\nClick 1: the three points. Click 2: the watering can — the plant grows its first seed leaves (level 2).\nWHY WE DEFINE THE CUSTOMER BEFORE THE SURVEY (methodology, Lesson 7): the first design step is the target population, then the sampling frame, then the method. Population = CUHK students on campus. That is why the form's first question (Q1, days on campus) screens out 'rarely or never' and why slide 9 removes 5 such answers. WHO ACTUALLY BUYS comes AFTER the survey: slides 10.5 to 11.2 segment the 55 answers and pick the target. So: define the population before, discover the target after. 3C mapping: Company = slide 5.8, Competitors = slides 6 to 6.6, Customer = this section (who they are: 9.5; what they want: 10; how they buy: shops, occasions, times, price in the later slides).",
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
      ${cup(480)}${cup(1120)}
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
        <div class="s-sub" style="font-size:28px;max-width:1220px;margin-top:10px">We read the interview notes and open answers, coded repeated ideas into themes (with AI help), and counted the words.</div>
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
  const SNOW = (() => {
    const cx = 600, cy = 560;
    const rings = [{ n: 1, rx: 0, ry: 0 }, { n: 5, rx: 150, ry: 88 }, { n: 20, rx: 300, ry: 172 }, { n: Math.max(0, N_RAW - 26), rx: 450, ry: 248 }];
    const out = [];
    rings.forEach((rg, g) => { for (let i = 0; i < rg.n; i++) {
      const a = (i / rg.n) * Math.PI * 2 - Math.PI / 2 + (g === 2 ? 0.1 : 0);
      out.push({ g, x: cx + rg.rx * Math.cos(a), y: cy + rg.ry * Math.sin(a), a, p: -1 }); } });
    out.forEach((o) => { if (!o.g) return; let bd = 9;
      out.forEach((q, qi) => { if (q.g !== o.g - 1) return;
        const d = Math.abs(Math.atan2(Math.sin(o.a - q.a), Math.cos(o.a - q.a))); if (d < bd) { bd = d; o.p = qi; } }); });
    return out;
  })();
  const SNOW_COL = [RED, "#D08B2C", "#3E7C59", "#2F6FA8"], SNOW_SZ = [[62, 82], [46, 60], [38, 50], [30, 39]];
  const snowPerson = (n, i) => { const [w, h] = SNOW_SZ[n.g], c = SNOW_COL[n.g];
    return `<svg class="sn g${n.g}" data-i="${i}" viewBox="0 0 26 34" style="position:absolute;left:${(n.x - w / 2).toFixed(1)}px;top:${(n.y - h / 2).toFixed(1)}px;width:${w}px;height:${h}px;overflow:visible;opacity:0" aria-hidden="true">
      <circle cx="13" cy="7.5" r="6" fill="${c}" stroke="${INK}" stroke-width="3"/>
      <path d="M4 33 Q4 17.5 13 17.5 Q22 17.5 22 33 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`; };
  const snowEdge = (n, i) => { if (n.p < 0) return ""; const p = SNOW[n.p];
    return `<path class="se g${n.g}" d="M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${n.x.toFixed(1)} ${n.y.toFixed(1)}" fill="none" stroke="${INK}" stroke-opacity=".38" stroke-width="2.5" stroke-linecap="round"/>`; };
  const STEPROWS = [
    ["1", "We messaged friends and asked them to pass it on", SNOW_COL[1]],
    ["2", "Friends asked their friends", SNOW_COL[2]],
    ["3", "Group chats, plus emails to professors and staff (few replied)", SNOW_COL[3]]
  ];
  Deck.add({
    n: 8.5, stage: "water", title: "How we sampled", budget: 35,
    notes: `SAY: "We built the survey. Now, who did we actually ask? We could not draw a random sample of every CUHK student, because no list like that exists. So we did what students do: we messaged friends and asked them to pass it on, friends asked their friends, and we posted in group chats. We also emailed professors and administrative staff for help, but few of them replied. Friends bringing in friends is a snowball, and in Lesson 7 terms the whole thing is convenience sampling, a nonprobability technique. It is fast and cheap, but it is not random, so it may not represent all CUHK students. We call our results exploratory, not proof."\nClick 1: title and us, the first person.\nClick 2: friends, then friends of friends; the counter climbs.\nClick 3: group chats and the staff emails; the counter reaches ${N_RAW}.\nClick 4: strength and limit.\nHONEST NOTE: the people drawn here are an illustration of how it spread, NOT a count by route. We did not track how many replies came from friends, group chats or staff emails, so never quote a split. The only real number is ${N_RAW} replies in total (01_funnel.csv; never say 55 here, usable answers come on the next slide).`,
    html: () => `${GROUND}
      <div class="pad" style="inset:auto;left:130px;top:70px;width:1240px;color:${INK}">
        <div class="s-kicker">${KICKER}</div>
        <div class="step-row" style="display:flex;align-items:center;gap:16px;margin-top:12px">
          <span class="step-pill" style="${card("display:inline-block;padding:7px 20px;border-radius:999px;border-width:4px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${disp};font-size:26px;letter-spacing:.04em;color:${RED}">Convenience sampling (nonprobability), Lesson 7</span>
        </div>
        <h2 class="s-title" style="${disp};font-size:96px;line-height:.98;margin:10px 0 0">Friends told friends</h2>
      </div>
      <svg class="snedges" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">${SNOW.map(snowEdge).join("")}</svg>
      <div class="snpeople" style="position:absolute;inset:0;pointer-events:none">${SNOW.map(snowPerson).join("")}</div>
      <div class="snyou" style="position:absolute;left:${SNOW[0].x - 70}px;top:${SNOW[0].y + 50}px;width:140px;text-align:center;${disp};font-size:28px;color:${RED};opacity:0">Us</div>
      <div class="sncol" style="position:absolute;left:1090px;top:318px;width:350px">
        <div class="sncount" style="${card("padding:16px 26px 18px;opacity:0;")}">
          <div style="display:flex;align-items:baseline;gap:14px"><b class="fnum" style="${disp};font-size:96px;line-height:1;color:${RED}">1</b><span style="${body};font-size:32px;color:${INK}">replies</span></div>
        </div>
        <div class="snsteps" style="margin-top:20px;display:grid;gap:14px">
          ${STEPROWS.map((r, k) => `<div class="strow" data-k="${k}" style="${card("display:flex;align-items:center;gap:16px;padding:12px 18px;border-width:4px;border-radius:16px;box-shadow:0 4px 0 rgba(37,41,43,.18);opacity:0;")}">
            <span style="flex:none;width:44px;height:44px;border-radius:50%;background:${r[2]};border:3px solid ${INK};display:flex;align-items:center;justify-content:center;${disp};font-size:26px;color:${CREAM}">${r[0]}</span>
            <span style="${body};font-size:26px;line-height:1.15;color:${INK}">${r[1]}</span></div>`).join("")}
        </div>
        <div class="snverdict" style="position:absolute;left:0;top:0;width:350px;opacity:0;display:grid;gap:16px">
          <div style="${card("padding:18px 24px;border-radius:18px;background:#E3EFD2;")}"><div style="${disp};font-size:30px;color:${INK}">Strength</div><div style="${body};font-size:30px;line-height:1.2;color:${INK};margin-top:4px">Fast and cheap.</div></div>
          <div style="${card("padding:18px 24px;border-radius:18px;background:#F6DFB2;")}"><div style="${disp};font-size:30px;color:${INK}">Limit</div><div style="${body};font-size:28px;line-height:1.2;color:${INK};margin-top:4px">Not random, and professors and staff barely replied, so it may not represent all CUHK students.</div></div>
          <div style="${card("padding:16px 24px;border-radius:18px;background:" + INK + ";border-color:" + INK + ";")}"><div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:700;font-size:28px;line-height:1.2;color:${CREAM}">So we call our results exploratory, not proof.</div></div>
        </div>
      </div>
      <div class="source" style="color:${INK}">Sources: MKTG3010 Lesson 7 (sampling design) · 01_funnel.csv: ${N_RAW} replies in total. The people drawn are an illustration, not a count by route.</div>
      ${Kit.sprout(4, 4)}`,
    printFix: (el) => {
      gsap.set(el.querySelectorAll(".sn, .snyou, .sncount"), { opacity: 1, scale: 1 });
      gsap.set(el.querySelectorAll(".se"), { strokeDasharray: "none", strokeDashoffset: 0 });
      gsap.set(el.querySelectorAll(".strow"), { opacity: 0 });
      gsap.set(el.querySelector(".snverdict"), { opacity: 1, y: 0 });
      const f = el.querySelector(".fnum"); if (f) f.textContent = String(N_RAW);
    },
    steps: [
      (el) => { // 1: title; the first person (us) appears
        gsap.set(el.querySelectorAll(".sn, .snyou, .sncount, .strow, .snverdict"), { opacity: 0 });
        gsap.set(el.querySelectorAll(".se"), { opacity: 0 });
        const f = el.querySelector(".fnum"); if (f) f.textContent = "1";
        const tl = gsap.timeline()
          .from(el.querySelectorAll(".pad > *"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .fromTo(el.querySelector(".sn.g0"), { scale: 0, opacity: 0, transformOrigin: "50% 85%" }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2.4)" }, 0.35)
          .to(el.querySelector(".snyou"), { opacity: 1, duration: 0.3 }, 0.6)
          .fromTo(el.querySelector(".sncount"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, 0.5)
          .add(() => Deck.ctx.sfx("pop"), 0.4);
        return tl;
      },
      (el) => { // 2: friends, then their forwards: edges draw, people pop ring by ring, the counter climbs
        const tl = gsap.timeline(), cnt = { v: 1 }, f = el.querySelector(".fnum");
        const seq = (g, at, gap) => {
          el.querySelectorAll(`.sn.g${g}`).forEach((n, i) => tl.fromTo(n, { scale: 0, opacity: 0, transformOrigin: "50% 85%" }, { scale: 1, opacity: 1, duration: 0.34, ease: "back.out(2.2)" }, at + i * gap));
          el.querySelectorAll(`.se.g${g}`).forEach((e, i) => { const len = e.getTotalLength();
            tl.fromTo(e, { opacity: 1, strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.35, ease: "power1.out" }, at + i * gap - 0.08); });
        };
        seq(1, 0.1, 0.14); seq(2, 0.95, 0.05);
        tl.to(cnt, { v: 26, duration: 1.9, ease: "power1.inOut", onUpdate: () => { if (f) f.textContent = String(Math.round(cnt.v)); } }, 0.1)
          .add(() => Deck.ctx.sfx("pour"), 0.1)
          .fromTo(el.querySelectorAll(".strow")[0], { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, 0.2)
          .fromTo(el.querySelectorAll(".strow")[1], { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, 1.0)
          .add(() => Deck.ctx.sfx("pop"), 1.0);
        return tl;
      },
      (el) => { // 3: group chats: the outer ring floods in and the counter reaches the real total
        const tl = gsap.timeline(), cnt = { v: 26 }, f = el.querySelector(".fnum");
        el.querySelectorAll(".sn.g3").forEach((n, i) => tl.fromTo(n, { scale: 0, opacity: 0, transformOrigin: "50% 85%" }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, 0.1 + i * 0.03));
        el.querySelectorAll(".se.g3").forEach((e, i) => { const len = e.getTotalLength();
          tl.fromTo(e, { opacity: 1, strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.3, ease: "power1.out" }, 0.05 + i * 0.03); });
        tl.to(cnt, { v: N_RAW, duration: 0.1 + (N_RAW - 26) * 0.03, ease: "none", onUpdate: () => { if (f) f.textContent = String(Math.round(cnt.v)); } }, 0.1)
          .add(() => Deck.ctx.sfx("pour"), 0.1)
          .fromTo(el.querySelectorAll(".strow")[2], { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, 0.2)
          .to(f, { scale: 1.15, transformOrigin: "0% 100%", duration: 0.2, yoyo: true, repeat: 1 }, 0.1 + (N_RAW - 26) * 0.03)
          .add(() => Deck.ctx.sfx("sparkle"), 0.15 + (N_RAW - 26) * 0.03);
        return tl;
      },
      (el) => { // 4: the verdict replaces the three steps
        const tl = gsap.timeline();
        tl.to(el.querySelectorAll(".strow"), { opacity: 0, x: 30, duration: 0.25, stagger: 0.05 }, 0)
          .fromTo(el.querySelector(".snverdict"), { opacity: 0, y: 40, top: 0 }, { opacity: 1, y: 0, top: 150, duration: 0.5, ease: "back.out(1.5)" }, 0.25)
          .add(() => Deck.ctx.sfx("thunk"), 0.3);
        return tl;
      }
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
  const stab = () => (P()["08_tier_stability"] || []).filter(r => r && r.conclusion_changes != null);
  function robustCard() {
    // Robustness as a DOT CHART (final click): one shared 0-100% would-buy axis, three dots that
    // slide to their value with a count-up counter each, and a soft green band over the small
    // 67-69% wobble. Every number derives from 11_robustness_by_cleaning_tier (n, intent_top2,
    // median_wtp) — never typed in; if the tier table is missing, fall back to 08_tier_stability.
    const tiers = P()["11_robustness_by_cleaning_tier"];
    const pick = tiers && tiers.length ? tiers.filter(r => !/^C/.test(r.tier || "")).slice(0, 3) : [];
    const okData = pick.length === 3 && pick.every(r => r.n > 0 && typeof r.intent_top2 === "number");
    const LAB = 410, TRK = 384, GAP = 8, PX = TRK / 100;
    if (okData) {
      const rows = pick.map((r, i) => ({
        label: i === 0 ? "Keep everyone" : (/lenient/i.test(r.tier || "") ? "Lenient attention check" : "Our cleaning"),
        n: r.n, p: r.intent_top2 * 100
      }));
      const lo = Math.min.apply(null, rows.map(r => r.p)), hi = Math.max.apply(null, rows.map(r => r.p));
      const buyers = rows.map(r => Math.round(r.n * r.p / 100)); // buyers per tier, from n x intent_top2
      const extra = rows[1].n - rows[2].n; // people the lenient check keeps that our cleaning drops
      const verified = buyers[1] === buyers[2] && extra > 0; // same buyer count, +2 non-buyers -> "both said no"
      const dip = Math.round(rows[1].p);
      const tenth = Math.round(((lo + hi) / 2) / 10);
      const take = verified
        ? `The dip to ${dip}% is just ${extra} extra people (the lenient check keeps ${rows[1].n}, not ${rows[2].n}): both said no. The answer stays about ${tenth} in 10.`
        : `Cleaning choices move the would-buy number by about ${Math.round(hi - lo)} points: the answer stays about ${tenth} in 10.`;
      const meds = pick.map(r => r.median_wtp).filter(v => v != null);
      const priceLine = meds.length === 3 && meds.every(v => v === meds[0]) ? `typical price they would pay: HK$${meds[0]} in all three` : "";
      const rowHtml = (r, i) => {
        const hot = i === 2, d = hot ? 34 : 26;
        const lab = i === 0 ? `${r.label} (${r.n} answers)` : `${r.label} (${r.n})`;
        return `<div class="rrow" style="position:relative;height:50px">
          <div style="position:absolute;left:0;top:0;height:50px;display:flex;align-items:center;width:${LAB}px;${body};font-size:28px;line-height:1.05;color:${hot ? RED : INK};white-space:nowrap">${lab}</div>
          <div style="position:absolute;left:${LAB + GAP}px;top:0;width:${TRK}px;height:50px">
            <span style="position:absolute;left:0;top:23px;width:100%;height:3px;border-radius:2px;background:rgba(37,41,43,.16)"></span>
            <span class="dmover" data-x="${Math.round(r.p * PX)}" style="position:absolute;left:0;top:${(50 - d) / 2}px;display:flex;align-items:center;gap:8px;will-change:transform">
              <i style="width:${d}px;height:${d}px;border-radius:50%;background:${hot ? RED : INK};border:3px solid ${CREAM};box-shadow:0 0 0 2.5px ${hot ? RED : INK};flex:none"></i>
              <b class="rpct" data-pct="${Math.round(r.p)}" style="${disp};font-size:36px;line-height:1;color:${hot ? RED : INK};white-space:nowrap">0%</b>
            </span>
          </div></div>`;
      };
      const tick = (t) => `<i class="rtick" style="position:absolute;left:${t * TRK / 100}px;top:6px;width:4px;height:10px;border-radius:2px;background:${INK};transform:translateX(-2px)"></i>
        <b class="rtick" style="position:absolute;left:${t === 100 ? "auto" : t * TRK / 100 + "px"};${t === 100 ? "right:0" : "transform:translateX(-50%)"};top:20px;${body};font-size:28px;line-height:1;color:${INK};opacity:.8">${t}</b>`;
      const bandC = (lo + hi) / 2; // centre of the wobble band on the 0-100 scale
      return `<div class="rob" style="${card("position:absolute;left:285px;top:280px;width:850px;padding:16px 24px 14px;box-sizing:border-box;")}">
        <div class="rtitle" style="${disp};font-size:34px;line-height:1.06;color:${INK}">If we had cleaned differently, would the answer change?</div>
        <div class="rplot" style="position:relative;margin-top:5px;height:${rows.length * 50}px">
          <i class="wband" style="position:absolute;left:${Math.round(LAB + GAP + lo * PX)}px;top:-2px;height:calc(100% + 4px);width:${Math.round((hi - lo) * PX)}px;background:rgba(47,107,63,.17);border-radius:6px"></i>
          ${rows.map(rowHtml).join("")}
        </div>
        <div style="position:relative;height:52px">
          <b class="raxlab" style="position:absolute;left:0;top:22px;${body};font-style:italic;font-size:28px;line-height:1;color:${INK};opacity:.75">would buy (%)</b>
          <span style="position:absolute;left:${LAB + GAP}px;top:8px;width:${TRK}px;height:4px;border-radius:2px;background:${INK}"></span>
          <div style="position:absolute;left:${LAB + GAP}px;top:0;width:${TRK}px;height:52px">${[0, 25, 50, 75, 100].map(tick).join("")}</div>
        </div>
        <div class="wlab" style="position:relative;height:30px">
          <span style="position:absolute;left:${Math.round(LAB + GAP + bandC * PX - 140)}px;top:0;width:280px;text-align:center;${body};font-size:28px;line-height:1.1;color:#2F6B3F">2-point wobble</span>
        </div>
        ${priceLine ? `<div class="rprice" style="${body};font-size:28px;line-height:1.15;color:${INK};opacity:.8;margin-top:5px">${priceLine}</div>` : ""}
        <div class="rtake" style="margin-top:7px;${body};font-weight:700;font-size:28px;line-height:1.2;color:${INK}">${take}</div>
      </div>`;
    }
    const s = stab();
    const same = s.filter(r => r.conclusion_changes === "FALSE").length;
    const it = s.filter(r => (r.question || "").indexOf("intent") >= 0);
    const moved = it.filter(r => r.conclusion_changes !== "FALSE").length;
    return `<div class="rob" style="${card("position:absolute;left:285px;top:280px;width:850px;padding:16px 24px 14px;box-sizing:border-box;")}">
      <div class="rtitle" style="${disp};font-size:34px;line-height:1.06;color:${INK}">If we had cleaned differently, would the answer change?</div>
      <div class="rtake" style="margin-top:12px;${body};font-size:28px;line-height:1.25;color:${INK}">We re-ran every check at each cleaning level: ${same} of ${s.length} checks land on the same conclusion, and ${moved === 0 ? "none of the " + it.length + " buy-intent checks moves" : moved + " of " + it.length + " buy-intent checks move"}.</div>
    </div>`;
  }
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
  const CHIP_LEFT = 1140, CHIP_TOP = 200, CHIP_PITCH = 82, CHIP_W = 230, ZOOMX = 354, ZOOMY = 336;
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
    notes: "SAY: \"Every answer here is a piece of fruit, and it arrives muddy. We wash it before we blend anything. The 72 answers roll in at the answers-in counter and ride the belt through three wash stations. Station 1 brushes off the 5 answers from students who are rarely on campus. Station 2 knocks off the 1 duplicate. Station 3 showers off the 11 that failed the attention check. Seventeen answers drop into the compost bins — 5, 1 and 11 — and the kept counter over the crate falls from 72 to 55. Past the last brush the mud pops off and the fruit sparkle: only clean answers reach the kept-answers crate, and every number in this talk comes from those 55.\"\nThe belt is the 01_funnel.csv chain drawn as fruit (72 raw → 67 eligible → 66 not duplicates → 55 passed the attention check), so the bin counts are the funnel differences (5, 1, 11); the removal-reason chips and crate wording follow 01_exclusion_log.csv / gWord when it is exported. The kept counter above the crate ticks down at every rejection and settles on 55; each removal chip's red count ticks up as its rejects land in the bin below it.\nClick 1 plays the wash: the bins, chips, crate and counters set up, muddy fruit roll in past the answers-in counter and ride the belt; at each station the brush spins and flicks that station's rejects into its compost bin (the chips land on 5, 1, 11) while soap bubbles rise and the belt scrolls; past the last brush each survivor's mud pops off with a sparkle shine and the clean fruit settle into the crate, the kept counter ending on 55.\nClick 2 zooms in on the 'Failed attention check' chip: the other chips dim, that chip flies to the card's header and the card shows the real question — Q22 of the form: 'As an attention check, please select \"Disagree\" for this statement.' on a 1 to 5 agreement scale, strict rule = only 'Disagree' passes, wrong answer = removed, 11 of 72 replies (wording from survey/questionnaire.txt and survey/index.html).\nClick 3: \"If we had cleaned differently, would the answer change?\" The zoom card fades, the chips fly home, the station signs fade out, the tunnel dims to 25% and the robustness dot chart takes the sign row: one 0-100% 'would buy' axis (ticks at 0/25/50/75/100) and three dots that slide in one after another, about half a second apart, each counting up beside the dot — Keep everyone (67 answers) 69%, Lenient attention check (57) 67%, Our cleaning (55) 69% in red with a bigger dot. A soft green band marks the 2-point wobble between 67% and 69%, and all three tiers share the same HK$30 median would-pay. Under the chart: the dip to 67% is just 2 extra people (the lenient check keeps 57, not 55), both said no — the answer stays about 7 in 10 (buyers derived as n x intent_top2: 38 in both the lenient and the cleaned tier). If 11_robustness_by_cleaning_tier.csv were missing, the card falls back to the 08_tier_stability.csv check counts.\nIf asked about the importance rule: 01_q9_rule_sensitivity.csv compares only-rows-summing-to-100 with all rows — taste moves from 28% to 30%.\nClick 4 waters the plant — the bud appears (level 5).",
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
      // answers-in hopper (mouth x 150..330 at y 520, spout x 252..292 down to y 668 over the
      // belt start) that the fruit pour out of, a rounded cream arch with hatch texture spanning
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
            <path d="M150 520 H330 L296 634 L292 668 H252 L248 634 Z" fill="${CREAM}"/>
            <path d="M150 520 H330 L296 634 L292 668 H252 L248 634 Z" fill="url(#hx-b)" opacity=".3"/>
            <path d="M150 520 H330 L296 634 L292 668 H252 L248 634 Z" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
            <path d="M142 520 H338" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
            <path d="M248 668 H296" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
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
        ${[[470, "1 Screen: on campus?"], [760, "2 Duplicates"], [1040, "3 Attention check"]].map(s => `<div class="sign" style="position:absolute;left:${s[0]}px;top:436px;transform:translateX(-50%);${card("padding:6px 16px;border-width:4px;border-radius:12px;box-shadow:0 4px 0 rgba(37,41,43,.18);white-space:nowrap;")}${body};font-size:24px;line-height:1.1;color:${INK}"><b style="color:${RED}">${s[1][0]}</b>${s[1].slice(1)}</div>`).join("")}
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
      const chipRow = (r) => `<div class="rchip" data-k="${r.k}" style="position:absolute;left:${CHIP_LEFT}px;top:${CHIP_TOP + r.k * CHIP_PITCH}px;width:${CHIP_W}px;height:64px;display:flex;align-items:center;gap:10px;z-index:10;${card("padding:8px 14px 8px 16px;border-width:4px;border-radius:14px;box-shadow:0 4px 0 rgba(37,41,43,.18);")}${body};font-size:22px;line-height:1.04;color:${INK}">
        <span style="flex:1;min-width:0">${r.label.split(" (")[0].replace("Failed attention check", "Failed attention<br>check")}</span>
        <b class="ccount" style="flex:none;${disp};font-size:38px;line-height:1;text-align:right;color:${RED}">0</b></div>`;
      const chipsHTML = gs.map((r, i) => chipRow({ label: r.label, k: i })).join("");
      // Attention-check zoom card (hidden until its step): quote of the real Q22 wording from
      // survey/questionnaire.txt + survey/index.html ("strict rule = only "Disagree" passes").
      const attK = gs.findIndex((g) => /attention/i.test(g.label || ""));
      const attN = attK >= 0 ? gs[attK].n : 0;
      const zopt = (t, ok) => `<span class="zopt" style="${card("display:inline-block;padding:8px 13px;border-width:3px;border-radius:999px;box-shadow:0 3px 0 rgba(37,41,43,.12);" + (ok ? "background:#D9E9CB;border-color:#2F6B3F;box-shadow:0 3px 0 rgba(47,107,63,.35);" : ""))}${body};font-size:20px;line-height:1;color:${ok ? "#2F6B3F" : INK};white-space:nowrap">${t}${ok ? `<b class="ztick" style="display:inline-block;margin-left:6px;color:#2F6B3F;font-size:23px;line-height:1">✓</b>` : ""}</span>`;
      const zoomHTML = `<div class="zoomcard" style="${card("position:absolute;left:330px;top:318px;width:780px;box-sizing:border-box;padding:16px 24px 14px;")}">
        <div style="height:74px"></div>
        <div class="zq" style="background:#FFFFFF;border:4px solid ${INK};border-radius:14px;padding:12px 16px">
          <div style="${body};font-size:20px;letter-spacing:.02em;color:${RED}">Q22 · as shown in the form</div>
          <div style="font-family:var(--font-body);font-style:italic;font-size:25px;line-height:1.2;color:${INK};margin-top:4px">“As an attention check, please select ‘Disagree’ for this statement.”</div>
        </div>
        <div class="zopts" style="display:flex;gap:9px;align-items:center;margin-top:12px">${zopt("Strongly disagree")}${zopt("Disagree", true)}${zopt("Neutral")}${zopt("Agree")}${zopt("Strongly agree")}</div>
        <div class="zrule" style="${body};font-size:23px;line-height:1.1;color:${INK};opacity:.85;margin-top:10px">Strict rule: only “Disagree” passes — respondents were never told which answer to give outside the statement itself.</div>
        <div class="zverdict" style="margin-top:8px;${disp};font-size:29px;line-height:1.05;color:${INK}">Wrong answer = removed: <b style="color:${RED}">${attN}</b> of <b>${n0}</b> replies</div>
      </div>`;
      return `${sky}
      ${GROUND}
      <div class="pad" style="color:${INK}">
        <div class="s-kicker">${KICKER}</div>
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
      ${robustCard()}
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
        gsap.set(el.querySelector(".rob"), { opacity: 0, y: 40 });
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
        Array.prototype.forEach.call(el.querySelectorAll(".rchip"), (c) => {
          if (c !== attn) tl.to(c, { opacity: 0.18, duration: 0.3, ease: "power2.out" }, 0);
        });
        tl.to(attn, { x: ZOOMX - CHIP_LEFT, y: ZOOMY - (CHIP_TOP + attK * CHIP_PITCH), scale: 1.05, duration: 0.55, ease: "power3.inOut" }, 0.1)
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
        // The tunnel dims and the robustness dot chart takes over the sign row above it. The zoom of
        // the previous step tidies itself away first (chips fly home, card fades, station signs out)
        // so ?print's final frame — after this step — shows the chart unobstructed. Then the chart
        // beats: axis ticks in, the green wobble band up, and the three dots slide one after another
        // (~0.5 s apart) with a counter counting up beside each; a short call pins every counter so
        // fast-forwarded print replays always land on the true percentages.
        const tl = gsap.timeline()
          .to(el.querySelector(".zoomcard"), { opacity: 0, duration: 0.25, ease: "power1.in" }, 0)
          .to(el.querySelectorAll(".rchip"), { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.35, ease: "power2.inOut" }, 0)
          .to(el.querySelectorAll(".sign"), { opacity: 0, duration: 0.25, ease: "power1.in" }, 0)
          .to(el.querySelector(".tunnel"), { opacity: 0.25, duration: 0.35, ease: "power2.out" }, 0.2)
          .fromTo(el.querySelector(".rob"), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, 0.35)
          .add(() => Deck.ctx.sfx("sparkle"), 0.5);
        const movers = Array.prototype.slice.call(el.querySelectorAll(".dmover"));
        if (!movers.length) { // tier table missing: the fallback card just fades its lines in
          tl.from(el.querySelectorAll(".rob .rtitle, .rob .rtake"), { opacity: 0, y: 14, stagger: 0.1, duration: 0.35, ease: "power2.out" }, 0.5);
          return tl;
        }
        tl.from(el.querySelectorAll(".rtick"), { opacity: 0, y: 10, stagger: 0.05, duration: 0.25, ease: "power2.out" }, 0.6)
          .from(el.querySelector(".raxlab"), { opacity: 0, duration: 0.25, ease: "power2.out" }, 0.65)
          .from(el.querySelector(".wband"), { scaleY: 0, opacity: 0, transformOrigin: "50% 100%", duration: 0.35, ease: "power3.out" }, 0.7);
        movers.forEach((m, i) => {
          const out = m.querySelector(".rpct"), cnt = { v: 0 };
          if (out) out.textContent = "0%";
          tl.fromTo(m, { x: 0, opacity: 0 }, { x: +m.dataset.x, opacity: 1, duration: 0.75, ease: "back.out(1.4)" }, 1.05 + i * 0.5)
            .add(() => Deck.ctx.sfx("swoosh"), 1.08 + i * 0.5);
          if (out) tl.to(cnt, { v: +out.dataset.pct, duration: 0.7, ease: "power1.out", onUpdate: () => { out.textContent = Math.round(cnt.v) + "%"; } }, 1.05 + i * 0.5);
        });
        const tEnd = 1.05 + movers.length * 0.5 + 0.55;
        tl.from(el.querySelector(".wlab"), { opacity: 0, y: 10, duration: 0.3, ease: "power2.out" }, tEnd)
          .add(() => Deck.ctx.sfx("pop"), tEnd + 0.05);
        const tail = el.querySelectorAll(".rprice, .rtake");
        if (tail.length) tl.from(tail, { opacity: 0, y: 14, stagger: 0.1, duration: 0.3, ease: "power2.out" }, tEnd + 0.12)
          .add(() => Deck.ctx.sfx("sparkle"), tEnd + 0.3);
        movers.forEach((m) => { // pin the counters to their final value for fast-forwarded replays
          const out = m.querySelector(".rpct");
          if (out) tl.call(() => { out.textContent = out.dataset.pct + "%"; }, [], tEnd + 0.45);
        });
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
  const PCOL = 11, PW = 66, PH = 78;
  const PERSON_COLORS = ROWS.map(r => { const a = []; r.spans.forEach(s => { for (let i = 0; i < s.n; i++) a.push(s.color); }); while (a.length < 55) a.push(GREY); return a; });
  const crowdPerson = (i) => `<svg class="cp" data-i="${i}" viewBox="0 0 26 34" style="position:absolute;left:${(i % PCOL) * PW + 8}px;top:${Math.floor(i / PCOL) * PH + 4}px;width:50px;height:66px;overflow:visible;opacity:0" aria-hidden="true">
    <circle class="pf" cx="13" cy="7.5" r="6" fill="#E9DDC8" stroke="${INK}" stroke-width="2.6"/>
    <path class="pf" d="M4 33 Q4 17.5 13 17.5 Q22 17.5 22 33 Z" fill="#E9DDC8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
  const lensPanel = (r, li) => {
    const m = r.spans.find(s => s.label === r.main) || r.spans[0];
    return `<div class="lens" data-li="${li}" style="position:absolute;inset:0;padding:22px 30px;opacity:0">
      <div style="${disp};font-size:26px;letter-spacing:.05em;text-transform:uppercase;color:${RED}">${r.key}</div>
      <div style="display:flex;align-items:baseline;gap:18px;margin-top:2px"><span style="${disp};font-size:104px;line-height:1.05;color:${RED}">${Math.round(m.share * 100)}%</span>
        <span style="${body};font-size:32px;line-height:1.15;color:${INK};max-width:250px">${LENSLINE[li]}</span></div>
      <div style="${body};font-size:24px;color:${INK};opacity:.7;height:30px;margin-top:2px">${LENSNOTE[li]}</div>
      <div style="display:grid;gap:7px;margin-top:8px">${r.spans.map(s => `<div style="display:flex;align-items:center;gap:14px;${body};font-size:28px;color:${INK}">
        <span style="flex:none;width:28px;height:28px;border-radius:50%;background:${s.color};border:3px solid ${INK}"></span>
        <span style="flex:1">${s.label.replace("Everyday or Almost everyday", "Every day or almost")}</span><b style="font-family:Georgia,'Times New Roman',serif">${s.n}${s.noans ? "" : " · " + Math.round(s.share * 100) + "%"}</b></div>`).join("")}</div></div>`;
  };
  const SOWHAT = `<div class="lens so" style="position:absolute;inset:0;padding:24px 30px;opacity:0">
      <div style="${disp};font-size:26px;letter-spacing:.05em;text-transform:uppercase;color:${RED}">So what</div>
      <div style="${disp};font-size:38px;line-height:1.1;color:${INK};margin-top:6px">Mostly undergraduates (<span style="color:${RED}">${Math.round(prof("affil_group", "Undergraduate") * 100)}%</span>), on campus daily (<span style="color:${RED}">${Math.round(prof("campus_freq", "Everyday or Almost everyday") * 100)}%</span>).</div>
      <div style="${body};font-size:28px;line-height:1.2;color:${INK};margin-top:12px">A match for the working customer we defined before the survey.</div>
      <div style="${body};font-size:26px;line-height:1.2;color:${INK};opacity:.85;margin-top:10px">But a young, student-only sample: a strong first read, not the whole market.</div></div>`;
  Deck.add({
    n: 9.5, stage: "water", title: "Who answered", budget: 35,
    notes: `SAY: "Who answered. Every person here is one answer: 55 people. First, who they are: 93% undergraduates. Now the same 55 people by year of study: Year 3 is the biggest group, 45% of the 51 who told us their year; the grey people did not say. By gender: 62% male, 38% female. Where from: 56% Hong Kong, 24% international, 20% Mainland China. And how often they are on campus: 66% every day or almost every day. So: mostly undergraduates, on campus daily. That matches the working customer we defined before the survey, so the sample fits who we are selling to. But it is a young, student-only sample, so we read the results as a strong first read, not the whole market. Who actually buys, we find in the next section."\nMethod: the crowd is 55 icons, one per respondent; the colour blocks use each table's real n (02_sample_profile, 02_study_year); year's 4 non-answers are grey. Percentages are the tables' pct.\nClick 1: the crowd. Clicks 2-6: one lens each (the same people change colour). Click 7: so-what.`,
    html: () => `${GROUND}
      ${head(96, "Who answered")}
      <div class="psub" style="position:absolute;left:130px;top:262px;${body};font-size:30px;color:${INK};opacity:0">One person = one answer. Same 55 people, five ways to look at them.</div>
      <div class="tabs" style="position:absolute;left:130px;top:326px;display:flex;gap:12px;opacity:0">${LENSNAME.map((t, i) => `<span class="tab" data-li="${i}" style="${card("padding:8px 22px;border-width:4px;border-radius:999px;box-shadow:0 4px 0 rgba(37,41,43,.18);")}${disp};font-size:28px;color:${INK};white-space:nowrap">${t}</span>`).join("")}</div>
      <div class="crowd" style="position:absolute;left:130px;top:410px;width:${PCOL * PW}px;height:${5 * PH}px">${[...Array(55)].map((_, i) => crowdPerson(i)).join("")}</div>
      <div class="lenses" style="${card("position:absolute;left:900px;top:396px;width:560px;height:480px;opacity:0;")}">${ROWS.map(lensPanel).join("")}${SOWHAT}</div>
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
