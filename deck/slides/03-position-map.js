/* Slide 12.01 — a qualitative perceptual map that extends the CUE positioning statement. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", RED = "#B83A32", GREEN = "#9CC77F";
  const D = () => (window.CONTENT || {}).data || {};
  const share = (table, key, field) => {
    const r = (D()[table] || []).find(x => x.key === key || x.item === key);
    if (!r) return null;
    const v = r[field];
    return typeof v === "number" ? Math.round(v * 100) : null;
  };
  const fresh = share("02_likert_summary", "Would pay more for fresh", "pct_agree");
  const yia = share("04_where", "yia", "pct");
  const preorder = share("02_likert_summary", "Would use pre-order app", "pct_agree");
  const P = v => v == null ? "—" : v + "%";

  // Coordinates communicate a strategic read only. The survey did not rate rivals on these axes.
  const points = [
    { label: "Specialty cafés", x: 365, y: 112, tx: 388, ty: 98, anchor: "start" },
    { label: "Bubble tea", x: 430, y: 230, tx: 270, ty: 220, anchor: "end" },
    { label: "Canteens", x: 810, y: 286, tx: 850, ty: 292, anchor: "start" },
    { label: "Vending machines", x: 1010, y: 365, tx: 820, ty: 405, anchor: "end" }
  ];
  const competitors = points.map(p => `<g class="pm-point" style="opacity:0">
    <circle cx="${p.x}" cy="${p.y}" r="12" fill="#6D706B" stroke="${INK}" stroke-width="3"/>
    <text x="${p.tx}" y="${p.ty}" text-anchor="${p.anchor}" class="pm-label">${p.label}</text>
  </g>`).join("");

  Deck.add({
    n: 12.01, stage: "harvest", title: "Where CUE can stand out", budget: 24,
    notes: "SAY: \"This is our perceptual map: a strategic read of the options, not scores measured in the survey. We see an opening where freshness and customisation meet easy campus pickup. Canteens and vending are familiar, easy-to-reach choices; specialty cafés and bubble tea offer a different kind of choice. CUE can bring a fresh, customisable smoothie to the YIA ground floor. The evidence supports that direction: " + P(fresh) + " would pay more for freshness, " + P(yia) + " chose YIA, and " + P(preorder) + " would use pre-order. The market positions are qualitative, so we need a real pilot to test the idea.\"\nThe survey did not ask respondents to score competitors on freshness or accessibility; points are a strategic interpretation, not empirical coordinates.",
    html: () => `<div class="pm-slide" style="position:absolute;inset:0;background:#EFC94C;color:${INK}">
      <style>
        .pm-slide .pm-head { position:absolute;left:110px;top:62px;right:100px }
        .pm-slide .pm-kicker { font-size:28px;color:${RED};font-weight:700 }
        .pm-slide .pm-title { margin:8px 0 0;font:800 84px/1 var(--font-display) }
        .pm-slide .pm-caption { font:600 22px/1.3 var(--font-body);color:rgba(37,41,43,.7);margin-top:8px }
        .pm-slide .pm-chart { position:absolute;left:105px;top:222px;width:1340px;height:660px }
        .pm-slide .pm-chart svg { width:100%;height:100%;overflow:visible }
        .pm-slide .pm-label { font:600 25px var(--font-body);fill:${INK} }
        .pm-slide .pm-axis { font:700 24px var(--font-body);fill:${INK} }
        .pm-slide .pm-tick { font:500 21px var(--font-body);fill:rgba(37,41,43,.72) }
        .pm-slide .pm-note { position:absolute;left:120px;top:926px;font-size:19px;line-height:1.3;color:rgba(37,41,43,.76) }
        .pm-slide .pm-evidence { position:absolute;right:104px;top:272px;width:330px;padding:22px 24px;background:${CREAM};border:4px solid ${INK};border-radius:18px;box-shadow:0 8px 0 rgba(37,41,43,.16);box-sizing:border-box }
        .pm-slide .pm-evidence h3 { margin:0 0 16px;font:800 29px/1.12 var(--font-display) }
        .pm-slide .pm-stat { padding:12px 0;border-top:2px solid rgba(37,41,43,.18) }
        .pm-slide .pm-stat b { display:block;color:${RED};font:800 50px/.98 var(--font-display) }
        .pm-slide .pm-stat span { display:block;margin-top:4px;font:600 19px/1.28 var(--font-body) }
        .pm-slide .pm-promise { margin-top:16px;padding-top:14px;border-top:2px solid rgba(37,41,43,.18);font:800 25px/1.2 var(--font-display) }
        .pm-slide .pm-promise small { display:block;margin-top:6px;font:500 17px/1.35 var(--font-body);opacity:.72 }
      </style>
      <div class="pm-head">
        <div class="pm-kicker s-kicker">Harvest: positioning</div>
        <h2 class="pm-title s-title">Where CUE can stand out</h2>
        <div class="pm-caption">A qualitative map of the campus drink landscape</div>
      </div>
      <div class="pm-chart">
        <svg viewBox="0 0 1340 660" role="img" aria-label="Qualitative perceptual map comparing drink options by freshness and customisation, and by convenience and accessibility">
          <rect class="pm-field" x="94" y="48" width="1122" height="474" rx="16" fill="${CREAM}"/>
          <rect x="655" y="48" width="561" height="237" rx="0" fill="${GREEN}" opacity=".26"/>
          <line class="pm-grid" x1="655" y1="48" x2="655" y2="522" stroke="${INK}" stroke-width="3" stroke-dasharray="12 12" opacity=".3"/>
          <line class="pm-grid" x1="94" y1="285" x2="1216" y2="285" stroke="${INK}" stroke-width="3" stroke-dasharray="12 12" opacity=".3"/>
          <path class="pm-axes" d="M94 48 V522 H1216" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
          <text class="pm-axis" x="655" y="604" text-anchor="middle">Convenience and accessibility</text>
          <text class="pm-tick" x="94" y="554">Lower</text><text class="pm-tick" x="1216" y="554" text-anchor="end">Higher</text>
          <text class="pm-axis" x="42" y="285" text-anchor="middle" transform="rotate(-90 42 285)">Freshness and customisation</text>
          <text class="pm-tick" x="78" y="64" text-anchor="end">Higher</text><text class="pm-tick" x="78" y="518" text-anchor="end">Lower</text>
          ${competitors}
          <g class="pm-cue" style="opacity:0">
            <circle cx="888" cy="126" r="74" fill="${RED}" opacity=".11"/>
            <circle cx="888" cy="126" r="43" fill="${RED}" stroke="${INK}" stroke-width="4"/>
            <text x="888" y="135" text-anchor="middle" font-family="var(--font-display)" font-size="24" font-weight="800" fill="${CREAM}">CUE</text>
            <text x="888" y="194" text-anchor="middle" class="pm-label" fill="${RED}" style="font-weight:800">Our opening</text>
          </g>
        </svg>
      </div>
      <aside class="pm-evidence" style="opacity:0" aria-label="Survey evidence supporting the positioning">
        <h3>What supports the idea</h3>
        <div class="pm-stat"><b>${P(fresh)}</b><span>would pay more for freshness</span></div>
        <div class="pm-stat"><b>${P(yia)}</b><span>chose the YIA Building as a place to buy or pick up</span></div>
        <div class="pm-stat"><b>${P(preorder)}</b><span>would use pre-order</span></div>
        <div class="pm-promise">Freshly blended. Easy to pick up.<small>Our intended position; test it with real orders.</small></div>
      </aside>
      <div class="pm-note" style="opacity:0">Illustrative relative placements, based on strategic judgement—not measured competitor scores. Survey: n = ${Kit.nUsable()} usable answers.</div>
      <div class="source" style="color:${INK};opacity:.72">Sources: 02_likert_summary.csv, 04_where.csv; competitor placements are qualitative</div>
    </div>`,
    steps: [
      el => gsap.timeline()
        .from(el.querySelectorAll(".pm-kicker,.pm-title,.pm-caption"), { y: 28, opacity: 0, stagger: .08, duration: .42, ease: "power3.out" })
        .from(el.querySelector(".pm-field"), { opacity: 0, duration: .35 }, .2)
        .from(el.querySelectorAll(".pm-axes,.pm-grid"), { opacity: 0, duration: .35, stagger: .08 }, .3)
        .from(el.querySelectorAll(".pm-axis,.pm-tick"), { opacity: 0, y: 8, duration: .3, stagger: .035 }, .4),
      el => {   // dots stay hidden until this click: set the hidden state right away, then pop in
        const tl = gsap.timeline();
        tl.set(el.querySelectorAll(".pm-point"), { opacity: 0, scale: 0, transformOrigin: "center" })
          .to(el.querySelectorAll(".pm-point"), { opacity: 1, scale: 1, stagger: .16, duration: .42, ease: "back.out(1.8)" });
        return tl;
      },
      el => {   // CUE bubble + evidence card land on the final click
        const tl = gsap.timeline();
        tl.set(el.querySelector(".pm-cue"), { opacity: 0, scale: .55, transformOrigin: "center" })
          .set(el.querySelector(".pm-evidence"), { opacity: 0, x: 36 })
          .set(el.querySelector(".pm-note"), { opacity: 0, y: 10 })
          .to(el.querySelector(".pm-cue"), { opacity: 1, scale: 1, duration: .5, ease: "back.out(2)" }, 0)
          .to(el.querySelector(".pm-evidence"), { opacity: 1, x: 0, duration: .4, ease: "power3.out" }, .1)
          .to(el.querySelector(".pm-note"), { opacity: 1, y: 0, duration: .3, ease: "power2.out" }, .2);
        return tl;
      }
    ]
  });
})();
