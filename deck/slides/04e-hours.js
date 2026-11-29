/* Slide 13.6 (Blend, Role 4): WHEN WE OPEN — the Q7 daypart table picks our opening hours.
   Five daypart cup-levels from 08:00 to evening; slots used by at least 4 in 10 students get
   the straw colour, the rest stay cream; the open window starts one lead-in slot before the
   first kept slot (pre-orders ready before the lunch peak) and ends with the last kept slot.

   Click 1 (entry): kicker + title, the five cup levels fill, lunch pops as the peak.
   Click 2: the open-window bracket draws across the kept slots (Hatch), the hours card pops.

   Numbers: content/data.js "04_when_buy" only (Q7, stated habits; n_answered = who answered Q7).
   No number is hard-coded here — the table drives bars, highlights and the opening hours.
   Art: inline SVG, hatch only on the window bracket sides and the card edge (never on text). */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", PAPER = "#F8EBDA";

  // Dayparts in clock order. "to" is our proposed close for the open-ended evening slot.
  const SLOTS = [
    { key: "early", label: "Before class", clock: "8-10", from: 8, to: 10 },
    { key: "late_morning", label: "Late morning", clock: "10-12", from: 10, to: 12 },
    { key: "lunch", label: "Lunchtime", clock: "12-2", from: 12, to: 14 },
    { key: "afternoon", label: "Afternoon cls", clock: "2-5", from: 14, to: 17 },
    { key: "evening", label: "Evening", clock: "after 5", from: 17, to: 18, openEnd: true }
  ];

  function tableRows() {
    const rows = ((window.CONTENT || {}).data || {})["04_when_buy"] || [];
    const n = rows.length ? (rows[0].n_answered || 0) : 0;
    const byKey = {};
    rows.forEach(r => { byKey[r.key] = r; });
    const slots = SLOTS.map(s => {
      const r = byKey[s.key] || {};
      return { key: s.key, label: s.label, clock: s.clock, from: s.from, to: s.to, openEnd: !!s.openEnd,
               count: r.count || 0, pct: r.pct || 0, n };
    }).filter(s => s.n > 0);
    return { slots, n };
  }

  // Rule: we open for every daypart used by at least 4 in 10 students, plus one lead-in slot
  // before the lunch peak (so pre-orders are ready); the window ends with the last kept slot.
  function plan(slots) {
    const TH = 0.4;
    const keep = slots.filter(s => s.pct >= TH);
    const peak = slots.reduce((a, b) => (b.pct > a.pct ? b : a), slots[0]);
    if (!keep.length) return { keep, peak, leadIn: null, hours: "", from: null, to: null, closed: true };
    const first = keep[0], last = keep[keep.length - 1];
    const firstIdx = slots.indexOf(first);
    const leadIn = firstIdx > 0 ? slots[firstIdx - 1] : null;
    const start = leadIn || first;
    return { keep, peak, leadIn,
      from: start.from, to: last.to,
      hours: fmt(start.from) + " - " + fmt(last.to) };
  }
  const fmt = h => (h < 10 ? "0" : "") + h + ":00";

  const X0 = 118, CW = 138, GAP = 42, BASE = 474, HMAX = 300, SCALE = 0.8;
  const slotX = i => X0 + i * (CW + GAP);

  function clockSVG(slots, plan) {
    const parts = [];
    // sun (left) and moon (right) bracket the day
    parts.push(`<g class="sun"><circle cx="52" cy="96" r="24" fill="#E8C26A" stroke="${INK}" stroke-width="4"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M52 ${54} V${40}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 52 96)"/>`).join("")}</g>`);
    parts.push(`<g class="moon"><g transform="translate(0,-46)"><path d="M948 70 a30 30 0 1 0 26 44 a24 24 0 0 1 -26 -44 Z" fill="${CREAM}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g></g>`);
    parts.push(`<path d="M84 474 H956" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`);
    slots.forEach((s, i) => {
      const x = slotX(i), w = CW;
      const fh = Math.max(6, Math.min(1, s.pct / SCALE) * HMAX);
      const top = BASE - fh;
      const kept = plan.keep.some(k => k.key === s.key);
      const fill = kept ? STRAW : CREAM;
      parts.push(`<g class="slot" data-key="${s.key}">
        <path class="cup" d="M${x} ${BASE} V${BASE - HMAX} H${x + w} V${BASE} Z" fill="${CREAM}" fill-opacity=".45"/>
        <g class="lvlwrap"><path class="lvl" d="M${x} ${BASE} V${top} H${x + w} V${BASE} Z" fill="${fill}"/>
        ${kept ? Hatch.shade(`M${x} ${BASE} V${top} H${x + w} V${BASE} Z`, { kind: "b", op: 0.3 }) : ""}</g>
        <path class="cupline" d="M${x} ${BASE} V${BASE - HMAX} H${x + w} V${BASE} Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <text x="${x + w / 2}" y="${top - 46}" text-anchor="middle" style="font-family:var(--font-display);font-weight:800;font-size:44px" fill="${INK}">${Math.round(s.pct * 100)}%</text>
        <text x="${x + w / 2}" y="${top - 12}" text-anchor="middle" style="font-family:var(--font-body);font-weight:600;font-size:26px" fill="${INK}">${s.count} of ${s.n}</text>
        <text x="${x + w / 2}" y="${BASE + 44}" text-anchor="middle" style="font-family:var(--font-body);font-weight:700;font-size:28px" fill="${INK}">${s.clock}</text>
        <text x="${x + w / 2}" y="${BASE + 78}" text-anchor="middle" style="font-family:var(--font-body);font-weight:600;font-size:27px" fill="${INK}" opacity=".75">${s.label}</text>
        </g>`);
    });
    // peak medal on the biggest slot
    const p = plan.peak;
    const pi = slots.indexOf(p);
    if (p) parts.push(`<g class="peak" style="opacity:0"><rect x="${slotX(pi) + CW / 2 - 78}" y="24" width="156" height="52" rx="26" fill="${STRAW}" stroke="${INK}" stroke-width="4"/>
      <text x="${slotX(pi) + CW / 2}" y="60" text-anchor="middle" style="font-family:var(--font-display);font-weight:800;font-size:30px" fill="#FFF6E5">peak</text></g>`);
    if (!plan.closed) {
      // open-window bracket spanning the kept slots, extended back over the lead-in slot
      const li = plan.leadIn ? slots.findIndex(s => s.key === plan.leadIn.key) : -1;
      const a = (li >= 0 ? slotX(li) : slotX(slots.findIndex(s => s.key === plan.keep[0].key))) - 14;
      const b = slotX(slots.findIndex(s => s.key === plan.keep[plan.keep.length - 1].key)) + CW + 14;
      const kx = slotX(slots.findIndex(s => s.key === plan.keep[0].key)) - 14;
      parts.push(`<g class="window" style="opacity:0">
        ${Hatch.shade(`M${a} 92 H${b} V106 H${a} Z`, { kind: "a", op: 0.35 })}
        ${li >= 0 ? `<path class="lead" d="M${a} 92 H${kx}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 9" opacity=".55"/>
          <text x="${slotX(li) + CW / 2}" y="150" text-anchor="middle" style="font-family:var(--font-body);font-weight:700;font-size:22px" fill="${STRAW}">lead-in: set up</text>
          <text x="${slotX(li) + CW / 2}" y="182" text-anchor="middle" style="font-family:var(--font-body);font-weight:700;font-size:22px" fill="${STRAW}">and pre-orders</text>` : ""}
        <path class="ss" d="M${kx} 92 H${b}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <path class="ss" d="M${a} 92 V106" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <path class="ss" d="M${b} 92 V106" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        </g>`);
    }
    return `<svg class="ink" viewBox="0 0 1010 600" style="width:100%;height:auto;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">${parts.join("")}</svg>`;
  }

  Deck.add({
    disabled: true, n: 13.6, stage: "blend", title: "When we open", budget: 30,
    notes: "Three dayparts beat the rest: lunchtime 75%, evening 47%, afternoon classes 43%. We open for those, plus the late-morning slot as a lead-in so pre-orders are ready before lunch. Weekdays 10:00 to 18:00. These are stated habits, so we verify with a field count at YIA.\nNext: how the spot looks.\nDETAIL (moved off-screen): We open for every slot that at least 4 in 10 students use, plus one lead-in slot before the lunch peak.",
    html: () => {
      const { slots, n } = tableRows();
      const pl = plan(slots);
      const closed = pl.closed;
      return `<div style="position:absolute;inset:0;color:${INK}">
      <style>
        .hours-card { background: ${CREAM}; border: 4px solid ${INK}; border-radius: 16px; padding: 26px 34px;
                      color: ${INK}; font-weight: 600; }
        .hours-card .rule { font-size: 30px; line-height: 1.35; }
        .hours-card .bighours { font-family: var(--font-display); font-weight: 800; font-size: 64px;
                                letter-spacing: 1px; margin: 10px 0 14px; color: ${STRAW}; }
        .hours-card .note { font-size: 26px; font-weight: 500; opacity: .8; line-height: 1.35; }
      </style>
      <div class="pad">
        <div class="s-kicker" style="color:${STRAW}">Place: when we open</div>
        <h2 class="s-title" style="font-size:84px;margin:12px 0 30px;color:${INK}">When we open</h2>
        <div style="display:grid;grid-template-columns:980px 700px;gap:110px;align-items:start">
          <div class="clockwrap">${slots.length ? clockSVG(slots, pl)
            : `<div style="font-size:30px;opacity:.7">Table 04_when_buy not loaded - run sync_data.py.</div>`}</div>
          <div>
            <div class="hours-card" style="opacity:0">
              <div class="rule">We open for slots <b>4 in 10</b> students use.</div>
              <div class="bighours">${closed ? "closed, no slot qualifies" : "Weekdays " + pl.hours}</div>
              <div class="note">Stated habits, n = ${n}; we will check with a field count at YIA.</div>
            </div>
          </div>
        </div>
      </div>
      <div class="source" style="color:${INK};opacity:.75">04_when_buy.csv: when students would buy a drink on campus (select all, n = ${n})</div>
      </div>`;
    },
    steps: [
      // 1. Title + sun and moon pop in, the five cup levels fill, the peak medal stamps down.
      (el) => {
        const tl = gsap.timeline();
        tl.from(el.querySelectorAll(".s-kicker, .s-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        tl.from(el.querySelectorAll(".sun, .moon"), { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(2)", stagger: 0.12 }, 0.2);
        el.querySelectorAll(".slot").forEach((s, i) => {
          tl.from(s.querySelector(".lvlwrap"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.55, ease: "power3.out" }, 0.35 + i * 0.14);
          tl.from(s.querySelectorAll("text"), { opacity: 0, y: 14, duration: 0.3, ease: "power2.out" }, 0.5 + i * 0.14);
        });
        const peak = el.querySelector(".peak");
        if (peak) {
          gsap.set(peak, { transformOrigin: "50% 50%" });
          tl.fromTo(peak, { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 1.35)
            .add(() => Deck.ctx.sfx("pop"), 1.35);
        }
        return tl;
      },
      // 2. Window bracket draws across the kept slots (Hatch), hours card pops in with a thunk.
      (el) => {
        const tl = gsap.timeline();
        const win = el.querySelector(".window");
        if (win) {
          const lines = win.querySelectorAll(".ss");
          Hatch.prep(lines);
          tl.set(win, { opacity: 1 }, 0.05);
          Hatch.draw(tl, lines, 0.1, 0.55, 0.08);
        }
        const card = el.querySelector(".hours-card");
        gsap.set(card, { y: 26, scale: 0.88 });
        tl.to(card, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(2)" }, 0.5)
          .add(() => Deck.ctx.sfx("thunk"), 0.5);
        return tl;
      }
    ]
  });
})();
