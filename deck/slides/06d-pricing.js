/* Deck n 17 + 17.5 — Price and the real menu (4Ps: price & promotion).
   Script source: SCRIPT_4Ps_price_promo.md. Demand-curve geometry adapted from the
   old slide 17 in deck/slides/06-serve.js (that file stays untouched and disabled).
   Every survey number comes from content/data.js; menu prices are the menu v16
   image's own facts. No hatch on text/charts/photos; ink-boil only on svg.ink. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", PAPER = "#F8EBDA", YELLOW = "#E3B23C";
  const D = () => (window.CONTENT || {}).data || {};
  const pct = (x) => Math.round(x * 100) + "%";
  const priceSum = (name) => (D()["03_price_summary"] || []).find(r => r.variable === name) || {};
  const cand = () => D()["03_candidate_prices"] || [];
  const candRow = (p) => cand().find(r => r.price === p) || { price: p, share: 0, revenue_index: 0 };
  const demandRows = () => (D()["03_demand_curve"] || []).filter(r => r.price >= 10 && r.price <= 40);
  const likert = (item) => (D()["02_likert_summary"] || []).find(r => r.item === item) || {};

  /* ---- 17.5: highlight boxes ON the menu image, as fractions of image width/height
     (image is 1403x1984). Edit these numbers to nudge the boxes after eyeballing a render. ---- */
  const BOXES = [
    { x: 0.32, y: 0.15, w: 0.17, h: 0.085 },   // Regular "CUHK students" 25 (incl. "Regular 16 oz" header)
    { x: 0.545, y: 0.15, w: 0.17, h: 0.085 },  // Large column, CUHK 30 (header + price)
    { x: 0.775, y: 0.15, w: 0.17, h: 0.085 },  // XL column, CUHK 34
    { x: 0.055, y: 0.228, w: 0.89, h: 0.035 }, // "Everyone else" row 28 / 33 / 37
    { x: 0.525, y: 0.3, w: 0.42, h: 0.035 }    // Extras header "First one free, then HK$5 each"
  ];
  const CLICK_BOXES = [[0], [1, 2], [3], [4], []]; // which BOXES each click lights up

  /* ---- slide 17: demand curve geometry (viewBox units; the svg is drawn at ~778px wide) ---- */
  const CH = { VW: 790, VH: 432, X0: 96, Y0: 16, W: 674, H: 330, P0: 10, P1: 40 };
  const CARD = { top: 330, h: 640 }; // both cards share top and height
  function chartGeom() {
    const rows = demandRows();
    const px = (p) => CH.X0 + ((p - CH.P0) / (CH.P1 - CH.P0)) * CH.W;
    const py = (s) => CH.Y0 + (1 - s) * CH.H;
    return { rows, px, py };
  }
  // Monotone cubic (Fritsch-Carlson) through the points: smooth, never overshoots the data.
  function smoothPath(pts) {
    const n = pts.length; if (n < 2) return "";
    const dx = [], d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1].x - pts[i].x; d[i] = (pts[i + 1].y - pts[i].y) / dx[i]; }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    let out = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i] / 3;
      out += `C${(pts[i].x + h).toFixed(1)} ${(pts[i].y + m[i] * h).toFixed(1)} ${(pts[i + 1].x - h).toFixed(1)} ${(pts[i + 1].y - m[i + 1] * h).toFixed(1)} ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
    }
    return out;
  }
  function chartSVG() {
    const g = chartGeom();
    const pts = g.rows.map(r => ({ x: g.px(r.price), y: g.py(r.share) }));
    const path = smoothPath(pts);
    const area = `${path}L${pts[pts.length - 1].x.toFixed(1)} ${CH.Y0 + CH.H}L${pts[0].x.toFixed(1)} ${CH.Y0 + CH.H}Z`;
    const base = CH.Y0 + CH.H;
    let grid = "", ylab = "", xlab = "";
    [0.25, 0.5, 0.75, 1].forEach(s => {
      grid += `<line x1="${CH.X0}" y1="${g.py(s).toFixed(1)}" x2="${CH.X0 + CH.W}" y2="${g.py(s).toFixed(1)}" stroke="${INK}" stroke-opacity=".12" stroke-width="2"/>`;
    });
    [0, 0.25, 0.5, 0.75, 1].forEach(s => {
      ylab += `<text x="${CH.X0 - 16}" y="${(g.py(s) + 9).toFixed(1)}" text-anchor="end" font-size="26" fill="${INK}" fill-opacity=".8">${Math.round(s * 100)}%</text>`;
    });
    [10, 15, 20, 25, 30, 35, 40].forEach(p => {
      const hi = p === 25;
      xlab += `<text x="${g.px(p).toFixed(1)}" y="${base + 40}" text-anchor="middle" font-size="26" font-weight="${hi ? 800 : 500}" fill="${hi ? STRAW : INK}" fill-opacity="${hi ? 1 : 0.8}">${p}</text>`;
    });
    // smaller muted markers for the other candidate prices (labels live in the legend line)
    const mk = (p) => {
      const r = candRow(p);
      return `<g class="dc-mk" style="opacity:0"><circle cx="${g.px(p).toFixed(1)}" cy="${g.py(r.share).toFixed(1)}" r="9" fill="${CREAM}" stroke="${INK}" stroke-opacity=".6" stroke-width="3"/></g>`;
    };
    const r25 = candRow(25);
    const fx = g.px(25), fy = g.py(r25.share);
    const startX = g.px(CH.P0), startY = g.py(g.rows.length ? g.rows[0].share : 1);
    return `<svg class="dc-svg" viewBox="0 0 ${CH.VW} ${CH.VH}" style="display:block;width:100%;height:auto;overflow:visible">
      ${grid}${ylab}${xlab}
      <text x="${(CH.X0 + CH.W / 2).toFixed(1)}" y="${CH.VH - 2}" text-anchor="middle" font-size="24" fill="${INK}" fill-opacity=".8">Price (HK$)</text>
      <path class="dc-area" d="${area}" fill="${STRAW}" fill-opacity=".15" stroke="none" style="opacity:0"/>
      <line x1="${CH.X0}" y1="${CH.Y0}" x2="${CH.X0}" y2="${base}" stroke="${INK}" stroke-width="3"/>
      <line x1="${CH.X0}" y1="${base}" x2="${CH.X0 + CH.W}" y2="${base}" stroke="${INK}" stroke-width="3"/>
      <path class="dc-path" d="${path}" fill="none" stroke="${STRAW}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" style="opacity:0"/>
      <line class="dc-drop" x1="${fx.toFixed(1)}" y1="${(fy + 16).toFixed(1)}" x2="${fx.toFixed(1)}" y2="${base}" stroke="${INK}" stroke-opacity=".6" stroke-width="3" stroke-dasharray="8 8" style="opacity:0"/>
      ${mk(28)}${mk(30)}
      <circle class="dc-dot" style="opacity:0" cx="${startX.toFixed(1)}" cy="${startY.toFixed(1)}" r="13" fill="${STRAW}" stroke="${INK}" stroke-width="4"/>
      <g class="dc-flag" style="opacity:0">
        <line x1="${(fx + 14).toFixed(1)}" y1="${(fy - 8).toFixed(1)}" x2="${(fx + 44).toFixed(1)}" y2="${(CH.Y0 + 42).toFixed(1)}" stroke="${INK}" stroke-width="3"/>
        <rect x="${(fx + 44).toFixed(1)}" y="${(CH.Y0 + 0).toFixed(1)}" width="300" height="84" rx="16" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
        <text x="${(fx + 194).toFixed(1)}" y="${(CH.Y0 + 37).toFixed(1)}" text-anchor="middle" font-size="30" font-weight="800" fill="${INK}">HK$25: ${pct(r25.share)}</text>
        <text x="${(fx + 194).toFixed(1)}" y="${(CH.Y0 + 67).toFixed(1)}" text-anchor="middle" font-size="26" font-weight="600" fill="${INK}">would still buy</text>
      </g>
    </svg>`;
  }

  // ============ deck n 17 ============
  Deck.add({
    n: 17, stage: "serve", title: "Room to price above the canteen", budget: 40,
    notes: "Today students spend a median HK$10 on a canteen drink. Ask what they would pay for a smoothie with one add-on and the median is HK$30. We priced in between. Click 2: at HK$25, 75% would still buy and the revenue index peaks. Push to HK$28 and it drops to 58%.\nThe paired t-test chip sits under the bars: same person, two prices — students say they would pay about HK$12.67 more than they spend today (significant), which is why HK$25 has room. Tap the (i) button for the plain-words explainer of all the tests (Esc or Close dismisses; it does not advance the slide).\nDETAIL (moved off-screen): Survey medians, HK$. Room to price above the canteen. Chart caption: share who would still buy, by price (HK$).",
    html: () => {
      const u = priceSum("Usual spend today (Q5)");
      const w = priceSum("Max for smoothie+1 add-on (Q23)");
      const uMed = Math.round(u.median_clean) || 0;
      const wMed = Math.round(w.median_clean) || 0;
      const gap = wMed - uMed;
      const maxV = Math.max(uMed, wMed) || 1;
      const BAR_W = 712; // inner width of the left card
      const uW = Math.round((uMed / maxV) * BAR_W), wW = Math.round((wMed / maxV) * BAR_W);
      const isRevTop = cand().length > 0 && cand().every(r => (r.revenue_index || 0) <= (candRow(25).revenue_index || 0));
      const others = [28, 30].map(p => `HK$${p} = ${pct(candRow(p).share)}`).join(" · ");
      return `<div style="position:absolute;inset:0;color:${INK}">
      <style>
        .p17 .plabrow { display: flex; justify-content: space-between; align-items: center; gap: 16px; height: 84px; }
        .p17 .plab { font-size: 28px; font-weight: 600; color: ${INK}; white-space: nowrap; }
        .p17 .pval { font-family: var(--font-display); font-weight: 800; font-size: 64px; line-height: 1; color: ${INK}; }
        .p17 .pbar { height: 64px; border-radius: 12px; border: 4px solid ${INK}; transform-origin: 0% 50%; box-sizing: border-box; }
      </style>
      <div class="p17">
        <div style="position:absolute;left:120px;top:104px">
          <div class="s-kicker" style="color:${INK};opacity:.8">Serve: price</div>
          <h2 class="s-title" style="font-size:88px;margin:10px 0 0;color:${INK};white-space:nowrap">Room to price above the canteen</h2>
        </div>
        <div class="pcard" style="position:absolute;left:120px;top:${CARD.top}px;width:800px;height:${CARD.h}px;box-sizing:border-box;background:${CREAM};border:5px solid ${INK};border-radius:22px;padding:40px 44px;box-shadow:0 24px 50px rgba(0,0,0,.18)">
          <div style="font-family:var(--font-display);font-weight:800;font-size:32px;color:${INK};opacity:.75;height:44px">Median HK$ per student</div>
          <div class="plabrow" style="margin-top:20px">
            <div class="plab">Usual spend on a campus drink</div>
            <div class="pval">HK$<span class="pnum" data-v="${uMed}">0</span></div>
          </div>
          <div style="position:relative;width:${BAR_W}px;height:64px;margin-top:6px">
            <div class="pbar pbarA" style="position:absolute;left:0;top:0;width:${uW}px;background:${INK}"></div>
            <div class="pgap" style="position:absolute;left:${uW}px;top:0;width:${BAR_W - uW}px;height:64px;box-sizing:border-box;border:4px dashed ${STRAW};border-radius:12px;opacity:0;display:flex;align-items:center;justify-content:center">
              <div style="background:${YELLOW};border:4px solid ${INK};border-radius:999px;padding:0 20px;font-family:var(--font-display);font-weight:800;font-size:34px;line-height:1.35;color:${INK};white-space:nowrap">+HK$${gap} gap</div>
            </div>
          </div>
          <div class="plabrow" style="margin-top:30px">
            <div class="plab">Would pay for a smoothie + 1 add-on</div>
            <div class="pval" style="color:${STRAW}">HK$<span class="pnum" data-v="${wMed}">0</span></div>
          </div>
          <div style="position:relative;width:${BAR_W}px;height:64px;margin-top:6px">
            <div class="pbar pbarB" style="position:absolute;left:0;top:0;width:${wW}px;background:${STRAW}"></div>
          </div>
          <div class="tsig" style="opacity:0;width:${BAR_W}px;margin-top:40px">${Evidence.chip("paired", {style:"font-size:26px;width:100%;box-sizing:border-box;border-radius:22px;align-items:flex-start"})}</div>
        </div>
        <div class="chartcard" style="position:absolute;left:980px;top:${CARD.top}px;width:860px;height:${CARD.h}px;box-sizing:border-box;background:${CREAM};border:5px solid ${INK};border-radius:22px;padding:30px 36px;box-shadow:0 26px 60px rgba(0,0,0,.2);opacity:0">
          <div style="font-family:var(--font-display);font-weight:800;font-size:36px;line-height:1.1;color:${INK}">Share who would still buy</div>
          ${isRevTop ? `<div class="dc-rev" style="display:inline-block;margin-top:10px;font-size:24px;font-weight:700;color:${INK};background:${PAPER};border:3px solid ${INK};border-radius:999px;padding:4px 16px;opacity:0">Revenue index peaks at HK$25</div>` : ""}
          <div style="margin-top:14px">${chartSVG()}</div>
          <div class="dc-leg" style="margin-top:6px;font-size:24px;color:${INK};opacity:0">Smaller dots: ${others}</div>
        </div>
        <div class="source" style="color:${INK}">Source: 03_price_summary.csv (usual spend n = ${u.n_clean}, would pay n = ${w.n_clean}); curve 03_demand_curve.csv</div>
      </div></div>`;
    },
    printFix: (el) => {
      gsap.set(el.querySelector(".chartcard"), { opacity: 1, x: 0 });
      gsap.set(el.querySelector(".pcard"), { opacity: 1, x: 0 });
      gsap.set(el.querySelectorAll(".pbar"), { scaleX: 1 });
      gsap.set(el.querySelectorAll(".pgap, .tsig"), { opacity: 1 });
      gsap.set(el.querySelectorAll(".dc-mk, .dc-flag, .dc-dot, .dc-drop, .dc-leg"), { opacity: 1, scale: 1 });
      gsap.set(el.querySelectorAll(".dc-path, .dc-area"), { opacity: 1 });
      const rev = el.querySelector(".dc-rev"); if (rev) gsap.set(rev, { opacity: 1, y: 0 });
    },
    steps: [
      (el, ctx) => { // click 1: show numbers with count-up, bars grow, gap bracket appears
        const tl = gsap.timeline();
        tl.from(el.querySelector(".s-kicker"), { y: 36, opacity: 0, duration: 0.4, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".s-title"), { y: 44, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.06)
          .fromTo(el.querySelector(".pcard"), { x: -80, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, 0.14)
          .add(() => ctx.sfx("thunk"), 0.2);
        el.querySelectorAll(".pval .pnum").forEach((num, i) => {
          const target = +num.dataset.v;
          const prox = { v: 0 };
          const at = 0.5 + i * 0.32;
          tl.to(prox, { v: target, duration: 0.7, ease: "power3.out", onUpdate: () => { num.textContent = Math.round(prox.v); } }, at)
            .add(() => ctx.sfx("pop"), at);
        });
        tl.fromTo(el.querySelectorAll(".pbar"), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power3.out" }, 0.5)
          .fromTo(el.querySelector(".pgap"), { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, 1.1)
          .to(el.querySelector(".tsig"), { opacity: 1, duration: 0.35, ease: "power2.out" }, 1.45)
          .add(() => ctx.sfx("sparkle"), 1.5);
        // the demand chart card is on screen from entry (title + axes only — the empty
        // right half read as a hole); click 2 still gets the curve-drawing beat
        tl.fromTo(el.querySelector(".chartcard"), { x: 90, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, 0.55);
        return tl;
      },
      (el, ctx) => { // click 2: the demand curve draws itself, dot finds HK$25, callout lands
        const tl = gsap.timeline();
        const g = chartGeom(), path = el.querySelector(".dc-path"), dot = el.querySelector(".dc-dot");
        Hatch.prep([path]);
        gsap.set(path, { opacity: 1 }); // entry shows the card with axes only; the curve appears with the draw
        tl.add(() => ctx.sfx("whoosh"), 0)
          .add(() => ctx.sfx("pop"), 0.1);
        Hatch.draw(tl, path, 0.3, 0.75);
        tl.fromTo(el.querySelector(".dc-area"), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.6);
        el.querySelectorAll(".dc-mk").forEach((m, i) => {
          tl.fromTo(m, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)", transformOrigin: "50% 50%" }, 0.95 + i * 0.12)
            .add(() => ctx.sfx("pop"), 0.95 + i * 0.12);
        });
        tl.set(dot, { opacity: 1 }, 1.1);
        const walk = g.rows.filter(r => r.price > 10 && r.price <= 25);
        walk.forEach((r, i) => {
          tl.to(dot, { attr: { cx: g.px(r.price), cy: g.py(r.share) }, duration: 0.04, ease: "none" }, 1.1 + i * 0.04);
        });
        const tFlag = 1.1 + walk.length * 0.04 + 0.05;
        tl.fromTo(el.querySelector(".dc-drop"), { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" }, tFlag)
          .fromTo(el.querySelector(".dc-flag"), { opacity: 0, scale: 0.55 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)", transformOrigin: "50% 50%" }, tFlag)
          .add(() => ctx.sfx("sparkle"), tFlag)
          .fromTo(el.querySelector(".dc-leg"), { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, tFlag + 0.3);
        const rev = el.querySelector(".dc-rev");
        if (rev) tl.fromTo(rev, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, tFlag + 0.3);
        return tl;
      }
    ]
  });

  // ============ deck n 17.5: the real menu ============
  function menuStep(i) {
    return (el, ctx) => {
      const tl = gsap.timeline();
      const prev = el.querySelector(`.tk[data-i="${i - 1}"]`);
      const cur = el.querySelector(`.tk[data-i="${i}"]`);
      const his = CLICK_BOXES[i].map(k => el.querySelector(`.hi[data-i="${k}"]`));
      el.querySelectorAll(".hi").forEach(h => {
        if (his.indexOf(h) < 0) { gsap.killTweensOf(h); gsap.set(h, { scale: 1 }); }
      });
      if (prev) tl.to(prev, { opacity: 0, y: -14, duration: 0.2, ease: "power2.in" }, 0);
      his.forEach((h, j) => {
        const at = 0.12 + j * 0.3;
        tl.fromTo(h, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.32, ease: "back.out(2.2)", transformOrigin: "50% 50%" }, at)
          .add(() => ctx.sfx("pop"), at);
      });
      tl.fromTo(cur, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.3);
      // the pulse runs OUTSIDE the step timeline so fast-forward and ?print stay safe
      tl.call(() => {
        his.forEach(h => {
          gsap.killTweensOf(h); gsap.set(h, { scale: 1 });
          gsap.to(h, { scale: 1.06, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
        });
      });
      return tl;
    };
  }

  Deck.add({
    n: 17.5, stage: "serve", title: "The menu", budget: 60,
    notes: "CUHK students show their student ID: HK$25 for Regular 16 oz, HK$30 Large, HK$34 XL. Everyone else pays HK$28, 33, 37. First extra is free; each one after is HK$5, which matches the median students said they would add. Highlight each price as you say it.",
    html: () => {
      const sizeAgree = Math.round((likert("Want cup-size choice").pct_agree || 0) * 100);
      const extra = priceSum("Extra per add-on (Q18)");
      const sizes = priceSum("Usual spend today (Q5)");
      const cards = [
        { num: "HK$25", numSize: 130, text: "Regular 16 oz with a student ID: our lowest entry price." },
        { num: "HK$30 and HK$34", numSize: 88, text: `Large 20 oz and XL 24 oz. ${sizeAgree}% wanted a choice of sizes.` },
        { num: "HK$28, 33, 37", numSize: 96, text: "Everyone else pays a little more; the student ID unlocks the lowest price." },
        { num: "First extra free", numSize: 88, text: `Then HK$${Math.round(extra.median_clean) || 0} each: the median students said they would add.` },
        { num: "+HK$2", numSize: 120, text: "Optional takeaway bag. Tick it in the app or ask at the counter.", img: "../assets/img/packaging/bag-front-cut.png",
          imgW: 232, imgTop: -96 }
      ];
      const tk = (c, i) => `<div class="tk" data-i="${i}" style="position:absolute;left:920px;top:290px;width:900px;opacity:0">
        <div style="background:${CREAM};border:5px solid ${INK};border-radius:22px;padding:44px 50px;box-shadow:0 26px 60px rgba(0,0,0,.22);min-height:420px;display:flex;flex-direction:column;justify-content:center">
          ${c.img ? `<img src="${c.img}" alt="" style="position:absolute;right:44px;top:${c.imgTop || -70}px;width:${c.imgW || 250}px;transform:rotate(6deg);filter:drop-shadow(0 14px 14px rgba(0,0,0,.22))">` : ""}
          <div style="font-family:var(--font-display);font-weight:800;font-size:${c.numSize}px;line-height:1;color:${STRAW}">${c.num}</div>
          <div style="margin-top:22px;font-size:38px;line-height:1.3;color:${INK}">${c.text}</div>
        </div></div>`;
      const hi = (b, i) => `<div class="hi" data-i="${i}" style="left:${(b.x * 100).toFixed(2)}%;top:${(b.y * 100).toFixed(2)}%;width:${(b.w * 100).toFixed(2)}%;height:${(b.h * 100).toFixed(2)}%">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect x="3" y="3" width="94" height="94" rx="12" fill="none" stroke="${STRAW}" stroke-width="6" style="vector-effect:non-scaling-stroke"/>
        </svg></div>`;
      return `<div style="position:absolute;inset:0;color:${INK}">
      <style>
        .p17b .hi { position: absolute; border-radius: 18px; box-shadow: 0 0 22px rgba(184,58,50,.5); pointer-events: none; opacity: 0; will-change: transform; }
        .p17b .hi svg { display: block; width: 100%; height: 100%; overflow: visible; filter: url(#ink-boil); }
      </style>
      <div class="p17b">
        <h2 class="s-title" style="position:absolute;left:920px;top:96px;margin:0;font-size:96px;color:${INK}">The menu</h2>
        <div class="menu-wrap" style="position:absolute;left:120px;top:84px">
          <div class="menu-frame" style="position:relative;transform:rotate(-1deg);background:${CREAM};border:5px solid ${INK};border-radius:18px;padding:12px;box-shadow:0 30px 60px rgba(0,0,0,.28)">
            <img src="../assets/img/menu/menu-v16.png" alt="CUE menu v16" width="620" height="877" style="display:block;border-radius:8px">
            <div class="menu-his" style="position:absolute;left:12px;top:12px;width:620px;height:877px">
              ${BOXES.map(hi).join("")}
            </div>
          </div>
          <div class="menu-cap" style="display:none;position:absolute;left:20px;top:1048px;font-size:20px;font-weight:600;color:${INK}">Menu v16</div>
        </div>
        ${cards.map(tk).join("")}
        <div class="source" style="color:${INK}">Sources: menu v16; 02_likert_summary.csv (n = ${likert("Want cup-size choice").n || sizes.n_clean || Kit.nUsable()}); 03_price_summary.csv (extras n = ${extra.n_clean})</div>
      </div></div>`;
    },
    printFix: (el) => {
      el.querySelectorAll(".hi").forEach(h => { gsap.killTweensOf(h); gsap.set(h, { opacity: 1, scale: 1 }); });
      el.querySelectorAll(".tk").forEach((c, i) => gsap.set(c, { opacity: i === 4 ? 1 : 0, y: 0 }));
      gsap.set(el.querySelector(".menu-wrap"), { opacity: 1, y: 0 });
    },
    steps: [
      (el, ctx) => { // entry: the menu drops in
        const tl = gsap.timeline();
        tl.from(el.querySelector(".s-title"), { y: 50, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .add(() => ctx.sfx("whoosh"), 0)
          .fromTo(el.querySelector(".menu-wrap"), { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 0.05)
          .fromTo(el.querySelector(".menu-cap"), { opacity: 0 }, { opacity: 0.7, duration: 0.3, ease: "power2.out" }, 0.65);
        return tl;
      },
      menuStep(0), menuStep(1), menuStep(2), menuStep(3), menuStep(4)
    ]
  });
})();
