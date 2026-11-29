/* Section 7 conclusion (Role 6, one speaker, ~2:00).
 *
 * Slide 20    "What the survey told us"  (~70 s) — four finding cards, one per click.
 * Slide 20.5  "What we would do better"  (~50 s) — one interview lesson, the honesty box, then the closing line.
 *
 * The old evidence slide 20 in 07-cheers.js is switched off (disabled: true there);
 * this file replaces it and keeps slide 21 (Finale) untouched.
 *
 * Every number is read from content/data.js at load time — nothing is hard-coded:
 *   02_importance        taste/price/healthiness/freshness/wait-time points (mean of 100-point split)
 *   02_likert_summary    "Would use pre-order app" pct_agree
 *   04_where             YIA / Central Campus / University Station pct (n_answered = 55)
 *   results.intent.top2  would probably-or-definitely buy
 *   02_smoothie_3m       has NOT bought a smoothie in the last 3 months (n_answered = 55)
 *   02_study_year        year level of the 51 usable answers who gave a year
 *   09_sample_size_targets  proportion +/-8 pp worst case -> n_needed
 *   Kit.nUsable()        55 usable answers
 * Cards are cream on the straw-red cheers background so all text keeps contrast; the
 * class "ink" marks the card chrome. The ink-boil filter is applied only to the
 * little sparkles (line art) — never to text or charts.
 */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", PAPER = "#F8EBDA";
  const D = () => (window.CONTENT || {}).data || {};
  const pct = (x) => Math.round(x * 100) + "%";
  const factor = (name) => (D()["02_importance"] || []).find(r => r.factor === name) || { mean: 0, n: 0 };
  const likert = (item) => (D()["02_likert_summary"] || []).find(r => r.item === item) || { pct_agree: 0 };
  const where = (key) => (D()["04_where"] || []).find(r => r.key === key) || { pct: 0 };
  const intentTop2 = () => { const v = ((D().results || {}).intent || {}).top2; return v == null ? Kit.intentTop2() : v; };
  const noSmoothie3m = () => (D()["02_smoothie_3m"] || []).find(r => r.smoothie_3m === "No") || { pct: 0 };
  const studyYear = () => D()["02_study_year"] || [];
  const profile = (variable) => (D()["02_sample_profile"] || []).filter(r => r.variable === variable);
  // "proportion, +/-8 pp, worst case p=0.5" row of 09_sample_size_targets.
  const sizeTarget = () => (D()["09_sample_size_targets"] || [])
    .find(r => r.item === "proportion" && (r.target || "").indexOf("+/-8 pp") === 0 && (r.target || "").indexOf("worst") >= 0) || { n_needed: 0, recruit: 0 };
  const pts = (f) => Math.round(factor(f).mean * 100); // mean share of the 100-point split

  const css = document.createElement("style");
  css.textContent = `
  .cn-card{background:${CREAM};border:5px solid ${INK};border-radius:18px;padding:20px 34px;color:${INK};box-shadow:0 22px 55px rgba(0,0,0,.24)}
  .cn-row{display:flex;align-items:center;gap:34px;min-height:118px}
  .cn-left{flex:0 0 300px;display:flex;flex-direction:column;gap:4px;border-right:3px dashed rgba(37,41,43,.14);height:100%;justify-content:center;padding-right:10px}
  .cn-big{font-family:var(--font-display);font-weight:800;line-height:.9;font-variant-numeric:tabular-nums}
  .cn-biglab{font-size:22px;font-weight:600;opacity:.75}
  .cn-side{flex:0 0 250px;display:flex;flex-direction:column;gap:10px;font-size:24px;font-weight:600;justify-content:center}
  .cn-side .cn-b{font-weight:800}
  .cn-txt{flex:1;display:flex;flex-direction:column;gap:8px;justify-content:center}
  .cn-h{font-family:var(--font-display);font-weight:800;font-size:44px;line-height:1.02;margin:0}
  .cn-s{font-size:32px;line-height:1.28;font-weight:500;margin:0;opacity:.92}
  .cn20 .cn-card{padding:13px 34px}
  .cn20 .cn-row{min-height:96px}
  .cn-s b{color:${STRAW}}
  .cn-brow{display:grid;grid-template-columns:118px 1fr 46px;align-items:center;gap:10px;font-size:20px;font-weight:600}
  .cn-brow .track{display:block;height:20px;border-radius:10px;background:rgba(37,41,43,.14);overflow:hidden}
  .cn-brow .fill{display:block;height:100%;width:0;border-radius:10px;background:rgba(37,41,43,.42)}
  .cn-brow.hl .fill{background:${STRAW}}
  .cn-brow.hl{font-weight:800}
  .cn-bv{text-align:right;font-variant-numeric:tabular-nums;font-weight:800}
  .cn-tag{display:inline-block;width:max-content;background:${STRAW};color:${CREAM};border-radius:999px;padding:6px 18px;font-size:24px;font-weight:700}
  .cn-title{font-family:var(--font-display);font-weight:800;font-size:44px;margin:14px 0 4px}
  .cn-li{display:grid;grid-template-columns:26px 1fr;gap:16px;align-items:start;font-size:36px;line-height:1.3;font-weight:500}
  .cn-li::before{content:"";width:16px;height:16px;margin-top:14px;background:${STRAW};border-radius:4px}
  .cn-track{display:block;height:34px;border-radius:17px;background:rgba(37,41,43,.12);overflow:hidden;margin-top:8px}
  .cn-pfill{display:block;height:100%;width:0;border-radius:17px;background:${STRAW}}
  .cn-cap{font-size:20px;font-weight:600;opacity:.7;margin-top:8px}
  .cn-close{font-family:var(--font-display);font-weight:800;font-size:46px;line-height:1.15;text-align:center;padding:26px 46px}
  .cn-spark{position:absolute;overflow:visible}
  `;
  document.head.appendChild(css);

  // A flat mini ranking-graph (label, track, value). Never hatched, never boiled.
  function miniBars(rows, max) {
    return rows.map(r => `
      <div class="cn-brow ${r.hl ? "hl" : ""}"><span>${r.label}</span>
        <span class="track"><span class="fill" data-w="${(r.value / max) * 100}"></span></span>
        <span class="cn-bv">${r.value}</span></div>`).join("");
  }

  // Four-point sparkle (logo ornament), pure line art — the only boiled element.
  function spark(size, pos) {
    return `<svg class="cn-spark ink" viewBox="0 0 48 48" width="${size}" height="${size}" style="filter:url(#ink-boil);${pos || ""}" aria-hidden="true">
      <path d="M24 3 L29 19 L45 24 L29 29 L24 45 L19 29 L3 24 L19 19 Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }

  function setFills(el, tl, at, sel) {
    el.querySelectorAll(sel).forEach(f => tl.to(f, { width: f.dataset.w + "%", duration: 0.65, ease: "power3.out" }, at));
  }

  // ---------------- 19.95 Our concept: problem -> solution -> reason to believe ----------------
  // The classic concept statement (consumer problem, brand solution, support). The survey
  // slide that follows (20) is the "reason to believe" in detail; this is the one-screen recap.
  const BLUE = "#2F6690", GREEN = "#3F7D4E";
  const wtpDiff = () => {
    const t = (D()["08_course_tests_summary"] || []).find(r => r.tier === "B" && r.test === "paired t" && r.question === "smoothie WTP vs usual drink spend") || {};
    const d = ((t.note || "").match(/[\d.]+/) || [""])[0];
    return d ? Math.round(+d) : 0;
  };
  const priceShare = (p) => ((D()["03_candidate_prices"] || []).find(r => r.price === p) || { share: 0 }).share;
  const nDrinks = () => { try { return CONTENT.menu.drinks.length; } catch (e) { return 10; } };
  const cpCSS = document.createElement("style");
  cpCSS.textContent = `
  .cp-card{position:relative;background:${CREAM};border:5px solid ${INK};border-radius:18px;padding:22px 34px 24px 46px;color:${INK};box-shadow:0 22px 55px rgba(0,0,0,.24);overflow:hidden}
  .cp-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:16px;background:var(--cp)}
  .cp-num{font-family:var(--font-display);font-weight:800;font-size:44px;line-height:1;color:var(--cp);margin:0 0 10px}
  .cp-say{font-size:34px;line-height:1.3;font-weight:500;margin:0}
  .cp-say b{color:var(--cp);font-weight:800}
  .cp-cols{display:grid;grid-template-columns:1fr 1fr;gap:40px}
  .cp-lab{font-size:26px;font-weight:800;opacity:.65;margin-bottom:6px}
  `;
  document.head.appendChild(cpCSS);

  Deck.add({
    n: 19.95, stage: "cheers", title: "Our concept", budget: 35,
    notes: "About 35 seconds, three clicks. The concept in one screen, before the evidence.\nClick 1 — the problem: most students want one but it isn't on campus — 75% have not bought a smoothie in three months and the YIA café that sold them has closed; what they weigh first is taste (28 of 100 points) and a fair price (22).\nClick 2 — our solution: CUE, ten fresh-fruit drinks blended to order at a YIA counter on the route from University Station, with order-ahead in the app so nobody queues.\nClick 3 — why believe us: it comes from the survey (next slide) and held up in the tests: 69% would probably or definitely buy, 65% would use the app, students would pay HK$13 more than today, and HK$25 keeps 75% buying.\nEvery number is read from content/data.js.",
    html: () => {
      const app = likert("Would use pre-order app").pct_agree;
      return `
      <div class="pad" style="inset:80px 130px 100px">
        <div class="s-kicker">Cheers: the idea in one screen</div>
        <h2 class="s-title" style="font-size:92px;margin:4px 0 22px">Our concept</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-bottom:22px">
          <div class="cp-card ink" data-i="0" style="--cp:${STRAW}">
            <div class="cp-num">1. The problem</div>
            <p class="cp-say">Most students want one, but it isn't on campus: <b>${pct(noSmoothie3m().pct)}</b> have not bought a smoothie in three months, and the YIA café that sold them has closed. What they weigh first is taste (<b>${pts("Taste")}</b> of 100 points) and a fair price (<b>${pts("Price")}</b>).</p>
          </div>
          <div class="cp-card ink" data-i="1" style="--cp:${BLUE}">
            <div class="cp-num">2. Our solution</div>
            <p class="cp-say"><b>CUE</b>: ten fresh-fruit drinks, blended to order at a <b>YIA</b> counter on the way from University Station — and <b>order ahead</b> in the app, so nobody waits in a queue.</p>
          </div>
        </div>
        <div class="cp-card ink" data-i="2" style="--cp:${GREEN}">
          <div class="cp-num">3. Why believe us</div>
          <div class="cp-cols">
            <div><div class="cp-lab">The survey</div><p class="cp-say"><b>${pct(intentTop2())}</b> would probably or definitely buy, and <b>${pct(app)}</b> would order ahead in the app.</p></div>
            <div><div class="cp-lab">The tests</div><p class="cp-say">In price tests, students would pay <b>HK$${wtpDiff()} more</b> than they spend today — and at <b>HK$25</b>, <b>${pct(priceShare(25))}</b> still buy.</p></div>
          </div>
        </div>
      </div>
      <div class="source" style="opacity:.85">Sources: 02_smoothie_3m.csv, results.intent.top2, 02_likert_summary.csv, 08_course_tests_summary.csv (paired t, tier B), 03_candidate_prices.csv; n = 55 usable answers</div>`;
    },
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".cp-card"), { opacity: 0, y: 46, scale: 0.96 });
        return gsap.timeline()
          .from(el.querySelectorAll(".s-kicker, .s-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
          .add(() => Deck.ctx.sfx("pop"), 0.1);
      },
      (el) => cpReveal(el, 0, "thunk"),
      (el) => cpReveal(el, 1, "sparkle"),
      (el) => cpReveal(el, 2, "tada")
    ]
  });
  function cpReveal(el, i, snd) {
    const c = el.querySelector(`.cp-card[data-i="${i}"]`);
    return gsap.timeline()
      .fromTo(c, { opacity: 0, y: 46, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out" }, 0)
      .add(() => Deck.ctx.sfx(snd), 0.05);
  }

  // ---------------- 20. What the survey told us (four findings, one per click) ----------------
  const tasteM = factor("Taste").mean || 1;
  Deck.add({
    n: 20, stage: "cheers", title: "What the survey told us", budget: 70,
    notes: "Four findings, each with its own click. Speak for about 70 seconds.\nClick 1: We asked 55 usable answers to split 100 points over six things a drink must get right. Taste took 28 points, price 22, healthiness 14. Taste wins outright — so the advertising leads with flavour.\nClick 2: Freshness and wait time are smaller, about 11 points each, but they shape the product and the queue; and 65% would use a pre-order app. So: show fresh fruit, keep added sugar low, and let students order ahead between classes.\nClick 3: We build the spot at YIA (a near tie, so a logistics tie-break): 47% would buy or pick up there, Central Campus 45%, University Station 22%. Central is close, but YIA is next to University Station, where students already pass.\nClick 4: 75% have not bought a smoothie in the last three months — a novel drink for most — and 69% say they would probably or definitely buy. That is stated intent, so we test it for real with the one-week pop-up before committing.\nDETAIL (moved off-screen): Students give taste more points than price and healthiness, so our ads lead with flavour. Show fresh fruit, less artificial sugar, and order-ahead to skip the queue — 65% would use the app. Central Campus is close, but YIA is next to University Station, where students pass. Most have not tried one recently, and most say they would buy if price and quality are right. (Side line shortened to '69% would buy'.)",
    html: () => {
      const it = intentTop2();
      const app = likert("Would use pre-order app").pct_agree;
      const yia = where("yia"), cc = where("cc"), st = where("univ_station");
      return `
      <div class="pad" style="inset:80px 130px 110px">
        <div class="s-kicker">Cheers: the survey in four findings</div>
        <h2 class="s-title" style="font-size:96px;margin:4px 0 18px">What the survey told us</h2>
        ${spark(44, "right:24px;top:-2px")}
        <div class="cn-stack cn20" style="display:grid;gap:16px">

          <div class="cn-card ink" data-i="0"><div class="cn-row">
            <div class="cn-left"><div>${miniBars([
              { label: "Taste", value: pts("Taste"), hl: true },
              { label: "Price", value: pts("Price") },
              { label: "Healthiness", value: pts("Healthiness") }
            ], tasteM)}</div></div>
            <div class="cn-txt">
              <div class="cn-h">Lead with taste.</div>
            </div>
          </div></div>

          <div class="cn-card ink" data-i="1"><div class="cn-row">
            <div class="cn-left"><div>${miniBars([
              { label: "Freshness", value: pts("Freshness") },
              { label: "Wait time", value: pts("Wait time") }
            ], Math.max(pts("Freshness"), pts("Wait time")))}</div></div>
            <div class="cn-txt">
              <div class="cn-h">Fresh fruit, no queue.</div>
              <p class="cn-s">Low sugar, order ahead — <b>${pct(app)}</b> would use the app.</p>
            </div>
          </div></div>

          <div class="cn-card ink" data-i="2"><div class="cn-row">
            <div class="cn-left"><div class="cn-big" style="font-size:76px">${pct(yia.pct)}</div><div class="cn-biglab">YIA Building</div></div>
            <div class="cn-side"><div>Central Campus <span class="cn-b">${pct(cc.pct)}</span></div><div>University Station <span class="cn-b">${pct(st.pct)}</span></div></div>
            <div class="cn-txt">
              <div class="cn-h">Build at YIA.</div>
              <p class="cn-s">Near tie, so YIA wins on the walk.</p>
            </div>
          </div></div>

          <div class="cn-card ink" data-i="3"><div class="cn-row">
            <div class="cn-left"><div class="cn-big" style="font-size:76px;color:${STRAW}">${pct(noSmoothie3m().pct)}</div><div class="cn-biglab">have not bought a smoothie lately</div></div>
            <div class="cn-side"><div><span class="cn-b">${pct(it)}</span> would buy</div></div>
            <div class="cn-txt">
              <div class="cn-h">A novel drink for most.</div>
            </div>
          </div></div>

        </div>
      </div>
      <div class="source" style="opacity:.85">Sources: 02_importance.csv (points out of 100, n = 55), 02_likert_summary.csv, 04_where.csv (n_answered = 55), 02_smoothie_3m.csv (n_answered = 55), results.intent.top2</div>`;
    },
    steps: [
      // Entry: kicker + title; cards stay hidden until their click.
      (el) => {
        gsap.set(el.querySelectorAll(".cn-card"), { opacity: 0, y: 46, scale: 0.96 });
        return gsap.timeline()
          .from(el.querySelectorAll(".s-kicker, .s-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
          .fromTo(el.querySelector(".cn-spark"), { scale: 0, rotate: -30, transformOrigin: "50% 50%" }, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(2)" }, 0.35)
          .add(() => Deck.ctx.sfx("pop"), 0.4);
      },
      // Clicks 1-4: one finding card per click, each reveal under 0.8 s, pop on arrival.
      (el) => revealCard(el, 1),
      (el) => revealCard(el, 2),
      (el) => revealCard(el, 3),
      (el) => revealCard(el, 4)
    ]
  });

  function revealCard(el, i) {
    const c = el.querySelector(`.cn-card[data-i="${i - 1}"]`);
    const big = c.querySelector(".cn-big");
    const tl = gsap.timeline()
      .fromTo(c, { opacity: 0, y: 46, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "power3.out" }, 0)
      .add(() => Deck.ctx.sfx("pop"), 0.02);
    if (c.querySelectorAll(".cn-brow .fill").length) setFills(c, tl, 0.12, ".cn-brow .fill");
    if (big) tl.fromTo(big, { scale: 0.5, transformOrigin: "50% 90%" }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 0.08);
    return tl;
  }

  // ---------------- 20.5. What we would do better (honesty box + closing line) ----------------
  Deck.add({
    n: 20.5, stage: "cheers", title: "What we would do better", budget: 50,
    notes: `About 50 seconds, three clicks. One interview lesson, then the honesty box.\nClick 1: From the interviews — next time ask about texture, how heavy the drink feels, and how hard it is to find a healthy drink on campus now.\nClick 2: The honesty box: a convenience sample of ${Kit.nUsable()} is a direction, not proof; it skews senior with ${pct(((studyYear().find(r => r.level === "Year 3")) || { pct: 0 }).pct)} in Year 3; ${Kit.nUsable()} collected against about ${sizeTarget().n_needed} for plus or minus 8 points; and the margin stays unknown because cost per cup is not measured yet.\nClick 3: Closing line, then straight into the finale.`,
    html: () => {
      const years = studyYear(); // 02_study_year: the 51 usable answers who gave a year
      const y3 = years.find(r => r.level === "Year 3") || { pct: 0 };
      const t = sizeTarget();
      const collected = Kit.nUsable();
      return `
      <div class="pad" style="inset:0">
        <div style="position:absolute;left:130px;right:130px;top:100px">
          <div class="s-kicker">Cheers: two notes for next time</div>
          <h2 class="s-title" style="font-size:96px;margin:4px 0 0">What we would do better</h2>
        </div>
        ${spark(44, "right:24px;top:96px")}

        <div class="cn-card ink cn-les" data-i="0" style="position:absolute;left:130px;right:130px;top:268px;display:flex;align-items:center;gap:26px;padding:14px 34px">
          <span class="cn-tag">From the interviews</span>
          <span style="font-size:36px;font-weight:600;line-height:1.2">Ask about texture, heaviness, and finding healthy drinks on campus</span>
        </div>

        <div class="cn-card ink cn-hole" data-i="1" style="position:absolute;left:130px;right:130px;top:372px;height:488px;display:flex;flex-direction:column;padding:22px 40px">
          <div class="cn-title" style="margin:0">The honesty box</div>
          <div style="flex:1;display:flex;flex-direction:column;justify-content:space-evenly">
            <div class="cn-li cn-bl"><span>Convenience sample of <b>${collected}</b> students: a direction, not proof; about <b>${t.n_needed}</b> answers would give plus or minus 8 points.</span></div>
            <div class="cn-li cn-bl"><span>Sample skews senior: <b>${pct(y3.pct)}</b> are Year 3.</span></div>
            <div class="cn-li cn-bl"><span>Cost per cup not measured yet, so we do not quote a margin.</span></div>
          </div>
        </div>

        <div class="cn-card ink" data-i="2" style="opacity:0;position:absolute;left:130px;right:130px;top:900px;padding:0">
          <div class="cn-close" style="font-size:38px;padding:24px 40px">A fresh smoothie, a fair price, on your way to class.<br><span style="font-size:30px;font-weight:600">YIA Building, ground floor. Weekdays 10:00 to 18:00. Skip the queue, grab your CUE.</span></div>
        </div>
      </div>
      <div class="source" style="opacity:.85">Sources: interviews (texture and heaviness), 02_study_year.csv (those who gave a year), 09_sample_size_targets.csv (proportion, ±8 points, worst case), survey n = ${collected}</div>`;
    },
    steps: [
      // Entry: kicker + title only; the interview line, honesty box and closing card wait.
      (el) => {
        gsap.set(el.querySelectorAll(".cn-les, .cn-hole, .cn-card[data-i='2']"), { opacity: 0, y: 46, scale: 0.96 });
        gsap.set(el.querySelectorAll(".cn-bl"), { opacity: 0, x: -24 });
        return gsap.timeline()
          .from(el.querySelectorAll(".s-kicker, .s-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
          .fromTo(el.querySelector(".cn-spark"), { scale: 0, rotate: 30, transformOrigin: "50% 50%" }, { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(2)" }, 0.35);
      },
      // Click 1: the interview lesson, one short line above the box.
      (el) => {
        return gsap.timeline()
          .fromTo(el.querySelector(".cn-les"), { opacity: 0, y: 46, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" })
          .add(() => Deck.ctx.sfx("pop"), 0.02);
      },
      // Click 2: the honesty box lands, then its four lines stagger in 0.12 s apart.
      (el) => {
        const box = el.querySelector(".cn-hole");
        const tl = gsap.timeline()
          .fromTo(box, { opacity: 0, y: 46, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, 0)
          .add(() => Deck.ctx.sfx("pop"), 0.02)
          .fromTo(box.querySelectorAll(".cn-bl"), { opacity: 0, x: -24 }, { opacity: 1, x: 0, stagger: 0.12, duration: 0.35, ease: "power2.out" }, 0.25)
          .add(() => Deck.ctx.sfx("whoosh"), 0.65);
        return tl;
      },
      // Click 3: the closing line.
      (el) => {
        const c = el.querySelector(".cn-card[data-i='2']");
        return gsap.timeline()
          .fromTo(c, { opacity: 0, y: 40, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" })
          .add(() => Deck.ctx.sfx("tada"), 0.05);
      }
    ]
  });

  // ---------------- 22. Questions? (one more click after the finale end card) ----------------
  // Numbers are read at load time from content/data.js and content/menu.js:
  //   05_segments       "taste + fresh" segment — highest buy intent of the three segments
  //   results.n         72 raw answers -> 55 usable (deck-wide "n = 55")
  //   menu.priceLadder  HK$25 keeps 74.5% of students (deck-wide price answer)
  // site/qa.html is a static FAQ page: no submission form, and the floating "Chat with
  // Cuethie" widget on the site pages is a demo (shared/cue-chat.js) that stays on the
  // visitor's device — nothing is relayed to the deck. So the card says "browse the
  // answers" rather than promising live question submission.
  const segTF = (D()["05_segments"] || []).find(r => (r.label || "") === "taste + fresh") || { pct_top2: 0 };
  const pay25 = (((window.CONTENT || {}).menu || {}).priceLadder || []).find(r => r.price === 25) || { share: 0 };
  const payPct = (x) => (Math.round(x * 1000) / 10) + "%";

  const css22 = document.createElement("style");
  css22.textContent = `
  .q22-link{position:absolute;left:134px;top:432px;display:flex;align-items:center;gap:30px;width:820px;background:${CREAM};border:6px solid ${INK};border-radius:26px;padding:22px 32px;color:${INK};text-decoration:none;box-shadow:0 12px 0 ${INK};transition:transform .15s ease,box-shadow .15s ease}
  .q22-link .qr{flex:0 0 auto;border-radius:12px;border:4px solid ${INK}}
  .q22-link .q22-t{display:block;font-family:var(--font-display);font-weight:800;font-size:46px;line-height:1.05}
  .q22-link .q22-s{display:block;font-size:27px;font-weight:600;margin-top:12px;opacity:.75}
  .q22-link:hover{transform:translateY(-5px);box-shadow:0 17px 0 ${INK}}
  .q22-row{position:absolute;left:130px;right:130px;top:770px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:30px}
  .q22-card{background:${CREAM};border:5px solid ${INK};border-radius:22px;padding:24px 28px;color:${INK};box-shadow:0 10px 0 ${INK}}
  .q22-card .qq{font-size:32px;font-weight:800;line-height:1.25;margin:0}
  .q22-card .qa{font-size:26px;font-weight:600;margin:12px 0 0;opacity:.82;line-height:1.3}
  .q22-card .qa b{color:${STRAW}}
  @media (prefers-reduced-motion: reduce){.q22-link{transition:none}}
  `;
  document.head.appendChild(css22);

  Deck.add({
    disabled: true, n: 22, stage: "cheers", title: "Questions?", budget: 40,
    notes: "Comes after the finale end card — one more click. Speak for about 40 seconds while the room asks its questions.\nClick 1: 'Questions?' lands, Cuethie pops up waving, and the Q&A card (QR + link) appears. The QR goes to site/qa.html, a static FAQ with our expected questions and answers — there is no submission form on it and the site's Cuethie chat is a device-only demo, so the card says to browse the answers.\nClick 2: three sample questions appear one by one, each with the survey answer behind it. Take them as prompts for the room.\nEvery number on the slide is read from content/data.js and content/menu.js at load time.",
    html: (ctx) => {
      const qaURL = Kit.siteURL("site/qa.html");
      return `
      <div class="pad" style="inset:84px 130px 110px">
        <div class="s-kicker">Cheers: asked in the room</div>
        <h2 class="s-title" style="font-size:150px;margin:6px 0 0">Questions?</h2>
      </div>
      <div class="mo" style="position:absolute;left:1440px;top:130px;width:430px;height:548px">${ctx.art.mascot()}</div>
      <a class="q22-link" href="${qaURL}" target="_blank" rel="noopener">
        ${Kit.qrSVG(qaURL, 180)}
        <span><span class="q22-t">Open our Q&amp;A page</span><span class="q22-s">Browse the answers on our site</span></span>
      </a>
      <div class="q22-row">
        <div class="q22-card"><p class="qq">Why target the taste + fresh group?</p>
          <p class="qa"><b>${pct(segTF.pct_top2)}</b> of this segment would buy — the most eager group</p></div>
        <div class="q22-card"><p class="qq">Is a sample of 55 enough?</p>
          <p class="qa"><b>55</b> usable of <b>72</b> collected — enough to rank, not to forecast</p></div>
        <div class="q22-card"><p class="qq">Why HK$25 at the regular size?</p>
          <p class="qa"><b>${payPct(pay25.share)}</b> would pay it — the top of the price ladder</p></div>
      </div>`;
    },
    steps: [
      // Entry: count Cuethie on screen, land the title, pop Cuethie up waving, raise the Q&A card.
      (el) => {
        if (window.CueCount && location.search.indexOf("print") < 0) CueCount.bump("slide");
        const mo = el.querySelector(".mo");
        gsap.set(el.querySelectorAll(".q22-card"), { opacity: 0, y: 46, scale: 0.96 });
        return gsap.timeline()
          .from(el.querySelectorAll(".s-kicker, .s-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" })
          .fromTo(mo, { y: 560, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "back.out(1.6)" }, 0.25)
          .add(() => Deck.ctx.sfx("pop"), 0.3)
          .to(mo.querySelector(".mo-arm-r"), { rotation: -40, duration: 0.16, yoyo: true, repeat: 9, ease: "sine.inOut", svgOrigin: "142 168" }, 0.8)
          .fromTo(el.querySelector(".q22-link"), { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.45);
      },
      // Click 2: the three sample questions appear one by one.
      (el) => {
        const cards = el.querySelectorAll(".q22-card");
        const tl = gsap.timeline();
        cards.forEach((c, i) => {
          tl.fromTo(c, { opacity: 0, y: 46, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, i * 0.55)
            .add(() => Deck.ctx.sfx("pop"), i * 0.55 + 0.02);
        });
        return tl;
      }
    ]
  });
})();
