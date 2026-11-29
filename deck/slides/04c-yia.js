/* Slide 13.5 (Blend, Role 4): A SPOT AT YIA — the survey bars pick the place, then the CUE
   pickup counter rolls in and the location decision lands.

   Click 1 (entry): kicker + title, the 04_where bars grow, YIA highlighted.
   Click 2: counter rolls in from the right, THUNK, location card pops.

   Numbers: content/data.js "04_where" only (n = 55 answered, pick any). Art: inline SVG,
   hatch only on the counter side panel (never on text, charts or photos). */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", PAPER = "#F8EBDA";
  const NAMES = {
    yia: "YIA Building", cc: "Central Campus", colleges: "Residential colleges",
    lsk: "LSK Building", univ_station: "University Station"
  };

  function whereRows() {
    const rows = ((window.CONTENT || {}).data || {})["04_where"] || [];
    return rows.filter(r => NAMES[r.key])
      .sort((a, b) => b.pct - a.pct).slice(0, 5)
      .map(r => ({ key: r.key, label: NAMES[r.key], value: r.pct, hl: r.key === "yia" }));
  }
  const nWhere = () => (((window.CONTENT || {}).data || {})["04_where"] || [])[0];

  function cartSVG() {
    // awning: 6 stripes, each ending in a downward scallop (sweep 1 bulges down in y-down coords)
    const AW_Y = 118, stripe = (i) => {
      const x = 70 + 60 * i, col = i % 2 ? CREAM : STRAW;
      return `<path d="M${x} ${AW_Y} H${x + 60} V158 a30 30 0 0 1 -60 0 Z" fill="${col}"/>`;
    };
    const awningOutline = "M70 118 H430 V158 " + Array(6).fill("a30 30 0 0 1 -60 0").join(" ") + " Z";
    return `<g class="cart-g" style="opacity:0">
      <path d="M14 470 H480" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M105 282 V172" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M395 282 V172" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      ${[0, 1, 2, 3, 4, 5].map(stripe).join("")}
      <path d="${awningOutline}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M60 300 H440 V416 H60 Z" fill="${CREAM}"/>
      ${Hatch.shade("M60 300 H440 V416 H60 Z", { kind: "a", op: 0.32 })}
      <path d="M60 300 H440 V416 H60 Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="250" cy="358" rx="74" ry="44" fill="${INK}"/>
      <ellipse cx="250" cy="358" rx="62" ry="34" fill="none" stroke="${CREAM}" stroke-width="3"/>
      <text x="250" y="371" text-anchor="middle" style="font-family:var(--font-display);font-weight:800;font-size:38px;letter-spacing:2px" fill="${CREAM}">CUE</text>
      <rect x="48" y="282" width="404" height="26" rx="9" fill="${INK}"/>
      <path d="M396 234 H448 L440 282 H404 Z" fill="rgba(255,255,255,.55)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M402 258 H442 L440 282 H404 Z" fill="#E3B23C" fill-opacity=".9"/>
      <path d="M436 242 L450 186" fill="none" stroke="${STRAW}" stroke-width="5" stroke-linecap="round"/>
      <g class="wheel"><circle cx="140" cy="438" r="32" fill="${INK}"/><circle cx="140" cy="438" r="12" fill="${CREAM}"/><circle cx="140" cy="438" r="4" fill="${INK}"/></g>
      <g class="wheel"><circle cx="360" cy="438" r="32" fill="${INK}"/><circle cx="360" cy="438" r="12" fill="${CREAM}"/><circle cx="360" cy="438" r="4" fill="${INK}"/></g>
    </g>`;
  }

  const artSVG = `<svg class="ink" viewBox="0 0 500 560" style="width:100%;height:auto;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
    ${cartSVG()}
  </svg>`;

  Deck.add({
    n: 13.5, stage: "blend", title: "A store at YIA", budget: 30,
    notes: "YIA got 47% and Central Campus 45%: nearly tied. We start with one counter on the YIA ground floor, on the route from University Station. That gives us a clear place to test demand before considering a second location. Order-ahead and grab-and-go come later, in the promotion section.\nNext: opening hours and what each size costs.",
    html: () => {
      const w = nWhere() || {};
      const n = w.n_answered != null ? w.n_answered : "";
      const wr = whereRows(), yiaP = Math.round((((wr.find(r => r.key === "yia") || {}).value) || 0) * 100), cenP = Math.round((((wr.find(r => r.key === "central") || wr[1] || {}).value) || 0) * 100);
      return `<div style="position:absolute;inset:0;color:${INK}">
      <style>
        .yia-bars .bar { grid-template-columns: 300px 1fr 100px; gap: 16px; font-size: 34px; margin-bottom: 8px; }
        .yia-bars .bar .track { height: 48px; border-radius: 24px; background: rgba(255,248,235,.22); }
        .yia-bars .bar .fill { background: ${CREAM}; }
        .yia-bars .bar.hl .fill { background: ${STRAW}; }
        .yia-bars .bar .lab { color: ${INK}; font-weight: 600; }
        .yia-bars .bar .val { color: ${INK}; }
        .yia-bars .bar.hl .val { color: ${STRAW}; }
        .rule-card { background: ${CREAM}; border: 4px solid ${INK}; border-radius: 16px; padding: 18px 24px;
                     font-size: 29px; line-height: 1.25; color: ${INK}; font-weight: 600; box-shadow: 0 8px 0 rgba(37,41,43,.16); }
      </style>
      <div class="s-kicker" style="position:absolute;left:130px;top:96px;color:${STRAW}">Place: where to buy</div>
      <h2 class="s-title" style="position:absolute;left:130px;top:132px;margin:0;font-size:88px;color:${INK}">A store at YIA</h2>
      <div class="yia-bars" style="position:absolute;left:130px;top:330px;width:760px">${Kit.barsHTML(whereRows(), 0.6)}</div>
      <div class="art" style="position:absolute;left:1040px;top:252px;width:590px">${artSVG}</div>
      <div class="rule-card pick-card" style="opacity:0;position:absolute;left:130px;top:752px;width:760px;min-height:142px;box-sizing:border-box">
        <div style="display:flex;align-items:center;gap:18px">
          <span style="flex:none;background:${STRAW};color:${CREAM};font-family:var(--font-display);font-weight:800;font-size:24px;text-align:center;padding:8px 20px;border-radius:999px">Our pick</span>
          <span>Start with YIA: <b>${yiaP}%</b> chose it, versus ${cenP}% for Central Campus.</span>
        </div>
      </div>
      <div class="art-caption" style="position:absolute;left:1080px;top:865px;width:520px;text-align:center;font-family:var(--font-display);font-weight:700;font-size:28px;color:${INK};opacity:0">YIA Building · ground floor</div>
      <div class="source" style="color:${INK};opacity:.75">04_where.csv · n = ${n} answers, pick any. The order-ahead test comes later.</div>
      </div>`;
    },
    steps: [
      // 1. Title + bars grow in; the YIA bar carries the hl colour and its value pops.
      (el) => {
        const tl = gsap.timeline();
        tl.from(el.querySelectorAll(".s-kicker, .s-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        Kit.animateBars(el.querySelector(".yia-bars"), tl, 0.25);
        const yia = el.querySelector('.bar[data-key="yia"] .val');
        if (yia) tl.to(yia, { scale: 1.22, transformOrigin: "right center", duration: 0.28, yoyo: true, repeat: 1, ease: "power2.inOut" }, 1.35);
        return tl;
      },
      // 2. Cart rolls in beside the location ranking; the chosen location lands beneath it.
      (el) => {
        const tl = gsap.timeline();
        const cart = el.querySelector(".cart-g");
        gsap.set(cart, { x: 560, opacity: 1 });
        tl.to(cart, { x: 0, duration: 1.05, ease: "power3.out" }, 0);
        el.querySelectorAll(".wheel").forEach(w => tl.to(w, { rotation: -880, svgOrigin: `${w.querySelector("circle").getAttribute("cx")} 438`, duration: 1.05, ease: "power3.out" }, 0));
        tl.to(cart, { y: 6, duration: 0.09, yoyo: true, repeat: 1, ease: "power2.in" }, 1.05)
          .add(() => Deck.ctx.sfx("thunk"), 1.08);
        const card = el.querySelector(".pick-card");
        gsap.set(card, { y: 26, scale: 0.85 });
        tl.to(card, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 1.15)
          .add(() => Deck.ctx.sfx("thunk"), 1.18); // the pick card lands with the spot beat
        tl.fromTo(el.querySelector(".art-caption"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 1.55);
        return tl;
      }
    ]
  });
})();
