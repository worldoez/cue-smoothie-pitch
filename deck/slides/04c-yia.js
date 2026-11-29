/* Slide 13.5 (Blend, Role 4): A SPOT AT YIA — the survey bars pick the place, then the CUE
   pickup counter rolls in next to a study and relax corner, and the "pick up, stay, study" card lands.

   Click 1 (entry): kicker + title, the 04_where bars grow, YIA highlighted.
   Click 2: counter rolls in from the right, study corner draws on (Hatch), THUNK, card pops.

   Numbers: content/data.js "04_where" only (n = 55 answered, pick any). Art: inline SVG,
   hatch only on the counter side panel and the table (never on text, charts or photos). */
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

  // Study and relax corner: a table with a laptop, two stools and a music note. Outline paths carry
  // class "ss" so Hatch.prep / Hatch.draw can write them on in step 2.
  const TABLE_D = "M590 400 H810 V418 H590 Z";
  const LEG_D = ["M610 418 V470", "M790 418 V470"];
  const STOOL_D = ["M560 440 H626 V454 H560 Z", "M774 440 H840 V454 H774 Z"];
  const STOOL_LEG = ["M575 454 V470", "M611 454 V470", "M789 454 V470", "M825 454 V470"];

  function stairSVG() {
    return `<g class="stair-g" style="opacity:0">
      <path d="${TABLE_D}" fill="${CREAM}"/>${Hatch.shade(TABLE_D, { kind: "b", op: 0.35 })}
      <path class="ss" d="${TABLE_D}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${LEG_D.concat(STOOL_LEG).map(d => `<path class="ss" d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`).join("")}
      ${STOOL_D.map(d => `<path class="ss" d="${d}" fill="${STRAW}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`).join("")}
      <path class="ss" d="M650 400 L662 340 H744 L756 400 Z" fill="${CREAM}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path class="ss" d="M672 358 H734" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path class="ss" d="M672 374 H716" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <text x="800" y="330" style="font-family:var(--font-display);font-weight:800;font-size:54px" fill="${STRAW}">&#9834;</text>
      <rect x="455" y="196" width="380" height="56" rx="28" fill="${CREAM}" stroke="${INK}" stroke-width="4"/>
      <text x="645" y="234" text-anchor="middle" style="font-family:var(--font-body);font-weight:700;font-size:27px" fill="${INK}">Study seating: 2-week test</text>
    </g>`;
  }

  function cartSVG() {
    // awning: 6 stripes, each ending in a downward scallop (sweep 1 bulges down in y-down coords)
    const AW_Y = 118, stripe = (i) => {
      const x = 70 + 60 * i, col = i % 2 ? CREAM : STRAW;
      return `<path d="M${x} ${AW_Y} H${x + 60} V158 a30 30 0 0 1 -60 0 Z" fill="${col}"/>`;
    };
    const awningOutline = "M70 118 H430 V158 " + Array(6).fill("a30 30 0 0 1 -60 0").join(" ") + " Z";
    return `<g class="cart-g" style="opacity:0">
      <path d="M14 470 H836" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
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
      <rect x="60" y="496" width="400" height="56" rx="28" fill="${CREAM}" stroke="${INK}" stroke-width="4"/>
      <text x="260" y="533" text-anchor="middle" style="font-family:var(--font-body);font-weight:700;font-size:26px" fill="${INK}">YIA Building, ground floor</text>
    </g>`;
  }

  const artSVG = `<svg class="ink" viewBox="0 0 844 560" style="width:100%;height:auto;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
    ${stairSVG()}
    ${cartSVG()}
  </svg>`;

  Deck.add({
    n: 13.5, stage: "blend", title: "A spot at YIA", budget: 30,
    notes: "YIA got 47% and Central Campus 45%: nearly tied. We start with one pickup counter on the YIA ground floor. Grab and go is the business; the small seating corner beside it is a cheap add-on we test, because only 47% say seating matters. Students pick up, sit down and stay. YIA is also next to University Station, where students pass. Central Campus is the natural next place once we see how the spot is used.\nNext: what each size costs.",
    html: () => {
      const w = nWhere() || {};
      const n = w.n_answered != null ? w.n_answered : "";
      return `<div style="position:absolute;inset:0;color:${INK}">
      <style>
        .yia-bars .bar { grid-template-columns: 280px 1fr 92px; gap: 14px; font-size: 30px; }
        .yia-bars .bar .track { height: 42px; border-radius: 21px; background: rgba(255,248,235,.22); }
        .yia-bars .bar .fill { background: ${CREAM}; }
        .yia-bars .bar.hl .fill { background: ${STRAW}; }
        .yia-bars .bar .lab { color: ${INK}; font-weight: 600; }
        .yia-bars .bar .val { color: ${INK}; }
        .yia-bars .bar.hl .val { color: ${STRAW}; }
        .rule-card { background: ${CREAM}; border: 4px solid ${INK}; border-radius: 16px; padding: 18px 26px;
                     font-size: 32px; line-height: 1.3; color: ${INK}; font-weight: 600; box-shadow: 0 8px 0 rgba(37,41,43,.16); }
      </style>
      <div class="pad">
        <div class="s-kicker" style="color:${STRAW}">Place: where to buy</div>
        <h2 class="s-title" style="font-size:84px;margin:12px 0 36px;color:${INK}">A pickup counter at YIA</h2>
        <div style="display:grid;grid-template-columns:820px 700px;gap:70px;align-items:center">
          <div class="yia-bars">${Kit.barsHTML(whereRows(), 0.6)}</div>
          <div>
            <div class="art">${artSVG}</div>
            <div class="rule-card" style="opacity:0;margin-top:16px"><b style="color:${STRAW}">YIA Building, ground floor</b> — right by University Station.<br>Weekdays 10:00 to 18:00. Pick up and go.</div>
          </div>
        </div>
      </div>
      <div class="source" style="color:${INK};opacity:.75">04_where.csv: where students would buy or pick up (n = ${n}, pick any)</div>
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
      // 2. Cart rolls in from the right (wheels spinning), stairwell draws on, THUNK, rule card pops.
      (el) => {
        const tl = gsap.timeline();
        const cart = el.querySelector(".cart-g");
        gsap.set(cart, { x: 560, opacity: 1 });
        tl.to(cart, { x: 0, duration: 1.05, ease: "power3.out" }, 0);
        el.querySelectorAll(".wheel").forEach(w => tl.to(w, { rotation: -880, svgOrigin: `${w.querySelector("circle").getAttribute("cx")} 438`, duration: 1.05, ease: "power3.out" }, 0));
        tl.to(cart, { y: 6, duration: 0.09, yoyo: true, repeat: 1, ease: "power2.in" }, 1.05)
          .add(() => Deck.ctx.sfx("thunk"), 1.08);
        const stair = el.querySelector(".stair-g");
        const lines = stair.querySelectorAll(".ss");
        Hatch.prep(lines);
        tl.set(stair, { opacity: 1 }, 0.15);
        Hatch.draw(tl, lines, 0.15, 0.7, 0.07);
        const card = el.querySelector(".rule-card");
        gsap.set(card, { y: 26, scale: 0.85 });
        tl.to(card, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(2)" }, 1.7)
          .add(() => Deck.ctx.sfx("pop"), 1.7);
        return tl;
      }
    ]
  });
})();
