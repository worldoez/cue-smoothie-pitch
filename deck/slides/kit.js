/* Slide kit: helpers + a reusable "content slide" so most slides are just data.
 *
 * Kit.content({ n, stage, title, kicker, points, visual, source, notes, budget, steps })
 *   visual: one of
 *     { figure: "04_fruit.png" }                          image from assets/figures
 *     { bars: [{label, value(0-1), hl?}], max? }           animated bar chart
 *     { stat: "69%", label: "would probably or definitely buy" }
 *     { html: "<div>…</div>", animate(el, tl) }             anything custom
 *   Click 1: title + visual animate in. Click 2: the text points appear.
 */
(function () {
  const pct = (x) => Math.round(x * 100) + "%";

  function splitLetters(text, cls = "ch") {
    return [...text].map(c => c === " " ? " " : `<span class="${cls}" style="display:inline-block">${c}</span>`).join("");
  }

  function barsHTML(rows, max) {
    const m = max || Math.max(...rows.map(r => r.value));
    return `<div class="bars">${rows.map(r => `
      <div class="bar ${r.hl ? "hl" : ""}" data-key="${r.key || ""}"><span class="lab">${r.label}</span>
        <span class="track"><span class="fill" data-w="${(r.value / m) * 100}"></span></span>
        <span class="val" data-v="${r.value}">${r.text || pct(r.value)}</span></div>`).join("")}</div>`;
  }
  function animateBars(el, tl, at = 0) {
    const fills = el.querySelectorAll(".bar .fill");
    tl.from(el.querySelectorAll(".bar"), { opacity: 0, x: -40, stagger: 0.06, duration: 0.3 }, at);
    fills.forEach((f, i) => tl.to(f, { width: f.dataset.w + "%", duration: 0.8, ease: "power3.out" }, at + 0.15 + i * 0.06));
    return tl;
  }

  function qrSVG(url, px = 360, dark = "#25292B") {
    if (!window.qrcode) return `<div style="width:${px}px;height:${px}px;display:grid;place-items:center;background:#fff;color:#25292B;font-size:22px;border-radius:20px">QR needs internet</div>`;
    const q = qrcode(0, "M"); q.addData(url); q.make();
    const n = q.getModuleCount(), c = px / (n + 4);
    let d = "";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) d += `M${(k + 2) * c} ${(r + 2) * c}h${c}v${c}h-${c}z`;
    return `<svg class="qr" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}"><rect width="${px}" height="${px}" rx="${px * 0.06}" fill="#F8EBDA"/><path d="${d}" fill="${dark}"/></svg>`;
  }
  // Absolute URL to a page in this site (works on GitHub Pages and localhost).
  const siteURL = (path) => new URL("../" + path, location.href).href;

  // Survey sample numbers, all read from content/data.js (the single source of truth).
  // kit.js loads after content/data.js, so call sites (titles computed at module load too) see real data.
  const survey = () => (window.CONTENT || {}).data || {};
  const funnelN = (name) => {
    const rows = ((survey().results || {}).n || {}).funnel || survey()["01_funnel"] || [];
    const hit = rows.find(r => (r.step || "").indexOf(name) >= 0);
    return hit ? hit.n : 0;
  };
  const nRaw = () => { const n = (survey().results || {}).n || {}; return n.raw || funnelN("Raw responses"); };
  const nUsable = () => { const n = (survey().results || {}).n || {}; return n.usable || funnelN("Passed attention"); };
  // Top-2-box purchase intent (results.intent.top2, about 69%). 0.691 is only a last-resort fallback.
  const intentTop2 = () => (((survey().results || {}).intent || {}).top2) || 0.691;

  function orderCardHTML(o, ctx) {
    if (!o) return `<div class="who">Waiting for Order #1…</div>`;
    const f = (o.fruits || []).map(k => ctx.fruit(k)).filter(Boolean);
    const b = ctx.base(o.base), sz = ctx.size(o.size);
    const adds = (o.addons || []).map(k => ctx.addon(k)).filter(Boolean);
    const src = { github: "live from the order app", local: "saved in this browser", manual: "entered by hand", example: "example order (no live order yet)" }[o.source] || "";
    return `
      <div class="who">Order #1, ${o.name || "Guest"}</div>
      <h4>${o.drinkName || CONTENT.drinkName(o.fruits, o.base)}</h4>
      ${f.map(x => `<div class="line"><span>${x.emoji} ${x.name}<small>fruit</small></span><span class="ev">${x.pct == null ? "" : pct(x.pct) + " picked it"}</span></div>`).join("")}
      ${b ? `<div class="line"><span>${b.name}<small>base</small></span><span class="ev">${pct(b.pct)}</span></div>` : ""}
      ${adds.map(a => `<div class="line"><span>${a.fancy}<small>${a.name}</small></span><span class="ev">${a.pct == null ? "" : pct(a.pct)}</span></div>`).join("")}
      ${sz ? `<div class="line"><span>${sz.name + ", " + sz.oz + " oz"}<small>size</small></span><span class="ev">HK$${o.price || sz.price}</span></div>` : ""}
      <div class="src">${src}</div>`;
  }

  function content(cfg) {
    const v = cfg.visual || {};
    let visual = "";
    if (v.figure) visual = `<div class="figure k-vis" style="width:820px;height:640px"><img src="../assets/figures/${v.figure}" alt="${cfg.title}"></div>`;
    else if (v.bars) visual = `<div class="k-vis" style="width:900px">${barsHTML(v.bars, v.max)}</div>`;
    else if (v.stat) visual = `<div class="k-vis" style="text-align:right"><div class="stat">${v.stat}</div><div class="s-sub" style="margin-left:auto">${v.label || ""}</div></div>`;
    else if (v.html) visual = `<div class="k-vis">${v.html}</div>`;

    Deck.add({
      n: cfg.n, stage: cfg.stage, title: cfg.title, budget: cfg.budget, notes: cfg.notes,
      usesOrder: cfg.usesOrder, onOrder: cfg.onOrder, music: cfg.music, musicVol: cfg.musicVol, ambient: cfg.ambient,
      html: () => `
        <div class="pad" style="display:grid;grid-template-columns:1fr auto;gap:70px;align-items:center">
          <div class="k-text">
            ${cfg.kicker ? `<div class="s-kicker k-kick">${cfg.kicker}</div>` : ""}
            <h2 class="s-title k-title" style="font-size:${cfg.titleSize || 96}px;margin:12px 0 44px">${cfg.title}</h2>
            <ul class="points k-points" style="${cfg.pointsStyle || ""}">${(cfg.points || []).map(p => `<li><span>${p}</span></li>`).join("")}</ul>
          </div>
          ${visual}
        </div>
        ${cfg.source ? `<div class="source">Source: ${cfg.source}</div>` : ""}
        ${cfg.extraHTML || ""}`,
      steps: [
        (el) => {
          const tl = gsap.timeline();
          tl.from(el.querySelectorAll(".k-kick, .k-title"), { y: 50, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
          gsap.set(el.querySelectorAll(".k-points li"), { opacity: 0, x: -30 });
          const vis = el.querySelector(".k-vis");
          if (vis) {
            if (v.bars) animateBars(vis, tl, 0.2);
            else if (v.stat) tl.from(vis.querySelector(".stat"), { scale: 0.3, opacity: 0, duration: 0.6, ease: "back.out(2)" }, 0.2);
            else tl.from(vis, { y: 60, opacity: 0, rotate: 2, duration: 0.6, ease: "power3.out" }, 0.15);
            if (v.animate) v.animate(vis, tl);
          }
          if (cfg.onEnter) cfg.onEnter(el, tl);
          return tl;
        },
        ...(cfg.points && cfg.points.length ? [(el) => { const tl = gsap.timeline().to(el.querySelectorAll(".k-points li"), { opacity: 1, x: 0, stagger: 0.12, duration: 0.35, ease: "power2.out" }); if (cfg.onPoints) cfg.onPoints(el, tl); return tl; }] : []),
        ...(cfg.steps || [])
      ]
    });
  }

  // Hatched earth band with a dashed ink horizon (replaces the old flat soil strips). h = band height in px.
  function earth(h, fill = "#B98050") {
    return `<svg class="earth" viewBox="0 0 1920 ${h}" preserveAspectRatio="none" style="position:absolute;left:0;right:0;bottom:0;width:100%;height:${h}px;filter:url(#ink-boil)" aria-hidden="true">
      <rect width="1920" height="${h}" fill="${fill}"/><rect width="1920" height="${h}" fill="url(#hx-a)" opacity=".32"/><rect y="${h * 0.45}" width="1920" height="${h * 0.55}" fill="url(#hx-b)" opacity=".3"/>
      <path d="M0 4 H1920" stroke="#25292B" stroke-width="5" stroke-dasharray="30 18" fill="none"/></svg>`;
  }

  // ---------- The growing plant (one plant for the whole Plant section) ----------
  // Kit.sprout(from, to): svg string drawn at a FIXED spot (centre x 1600, ground y 890) on every slide.
  // Pieces up to level `from` are fully drawn; pieces above `from` up to `to` start hidden, and
  // Kit.sproutGrow(el, tl, at) grows them in. Levels: 0 seed, 1 root + shoot, 2 seed leaves, 3 first true leaves,
  // 4 second pair, 5 rose bud, 6 full rose (3 concentric petal rings, tagged data-ring in/mid/out, + spiral core).
  // lv 6 also carries a sp-glow glow ring (behind the bloom) and 6 sp-spark sparkles; both rest at opacity 0 and
  // only appear during the sproutGrow bloom. Pure GSAP, so step-back rebuilds and ?print land on the final state.
  const SP = { INK: "#25292B", L1: "#79BD52", L2: "#4E9A45", BUD: "#E8576B" };
  const xs = (y) => 210 + 9 * Math.sin((652 - y) * 2 * Math.PI / 394); // the stem's gentle S-curve
  // A pointed leaf attached to the stem at height y. dir +1 right / -1 left; ang = how steeply it leans up.
  function spLeaf(lv, y, dir, ang, L, W, fill) {
    const x = xs(y), rot = dir > 0 ? -ang : 180 + ang;
    const d = `M0 0 C${L * 0.2} ${-W} ${L * 0.7} ${-W * 0.85} ${L} 0 C${L * 0.7} ${W * 0.8} ${L * 0.25} ${W * 0.95} 0 0Z`;
    const rib = `M0 0 Q${L * 0.5} ${-W * 0.06} ${L * 0.9} 0`, v1 = `M${L * 0.35} ${-W * 0.02} L${L * 0.5} ${-W * 0.5}`, v2 = `M${L * 0.35} ${W * 0.02} L${L * 0.5} ${W * 0.5}`;
    return { lv, html: (hid) => `<g class="sp-p sp-leaf" data-lv="${lv}" data-o="${x.toFixed(1)} ${y}" style="${hid ? "opacity:0" : ""}"><g transform="translate(${x.toFixed(1)} ${y}) rotate(${rot})">
      <path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#hx-b)" opacity=".26"/>
      <path d="${rib} ${v1} ${v2}" fill="none" stroke="${SP.INK}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>
      <path d="${d}" fill="none" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/></g></g>` };
  }
  const stemD = (y0, y1) => { let d = ""; const n = Math.max(2, Math.round(Math.abs(y0 - y1) / 12)); for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; d += (i ? "L" : "M") + xs(y).toFixed(1) + " " + y.toFixed(1); } return d; };
  // A tiny 4-point sparkle star for the bloom, centred at (x, y) with tip radius s. Purely deterministic.
  function spSpark(x, y, s) {
    const P = (a, b) => `${(x + a).toFixed(1)} ${(y + b).toFixed(1)}`, q = +(s * 0.25).toFixed(2);
    return `<path class="sp-spark" data-lv="6" data-o="${x} ${y}" style="opacity:0" d="M${P(0, -s)} L${P(q, -q)} L${P(s, 0)} L${P(q, q)} L${P(0, s)} L${P(-q, q)} L${P(-s, 0)} L${P(-q, -q)}Z" fill="#F5C64F" stroke="${SP.INK}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  let spId = 0;
  // A stem is two paths: a fat ink outline (drawn in place) and a green core (drawn on top of everything, same start time).
  function spStem(lv, d, w = 7, cls = "sp-stem", inner = SP.L1) {
    const id = ++spId, ow = w + 5, iw = Math.max(w - 1.5, 2);
    return { lv, inner: (hid) => `<path class="sp-p ${cls} sp-in" data-lv="${lv}" data-id="${id}" d="${d}" pathLength="1" fill="none" stroke="${inner}" stroke-width="${iw}" stroke-linecap="round" style="stroke-dasharray:1;stroke-dashoffset:${hid ? 1 : 0}"/>`,
      html: (hid) => `<path class="sp-p ${cls}" data-lv="${lv}" data-id="${id}" d="${d}" pathLength="1" fill="none" stroke="${SP.INK}" stroke-width="${ow}" stroke-linecap="round" style="stroke-dasharray:1;stroke-dashoffset:${hid ? 1 : 0}"/>` };
  }
  const SPROUT_PIECES = [
    { lv: 0, html: (hid) => `<g class="sp-p sp-seed" data-lv="0" data-o="210 667" style="${hid ? "opacity:0" : ""}"><ellipse cx="210" cy="652" rx="24" ry="15" fill="#3A2A1C" stroke="${SP.INK}" stroke-width="4"/><path d="M196 648 q8 -6 18 -4" stroke="#C9A16A" stroke-width="3" fill="none" stroke-linecap="round"/></g>` },
    { lv: 1, html: (hid) => `<g class="sp-p sp-mound" data-lv="1" data-o="210 664" style="${hid ? "opacity:0" : ""}"><path d="M150 664 Q168 636 210 634 Q252 636 270 664Z" fill="#8A5A2E"/>${Hatch.shade("M150 664 Q168 636 210 634 Q252 636 270 664Z", { kind: "a", op: 0.3 })}<path d="M150 664 Q168 636 210 634 Q252 636 270 664" fill="none" stroke="${SP.INK}" stroke-width="4" stroke-linecap="round"/></g>` },
    spStem(1, "M200 690 Q176 712 150 716", 5, "sp-root", "#F3E3C7"), spStem(1, "M210 672 Q216 706 236 726", 5, "sp-root", "#F3E3C7"), spStem(1, "M222 686 Q248 696 272 694", 4, "sp-root", "#F3E3C7"), spStem(1, "M206 690 Q198 716 186 736", 4, "sp-root", "#F3E3C7"),
    spStem(1, stemD(652, 588), 11),
    { lv: 1, html: (hid) => `<g class="sp-p sp-tipbud" data-lv="1" data-o="${xs(588).toFixed(1)} 590" style="${hid ? "opacity:0" : ""}"><g transform="translate(${(xs(588) - 210).toFixed(1)} 0)"><path d="M210 592 C196 580 196 558 210 540 C224 558 224 580 210 592Z" fill="${SP.L1}" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>${Hatch.shade("M210 592 C196 580 196 558 210 540 C224 558 224 580 210 592Z", { kind: "b", op: 0.3 })}<path d="M210 586 V554" stroke="${SP.INK}" stroke-width="2.5" opacity=".5" stroke-linecap="round" fill="none"/></g></g>` },
    spLeaf(2, 592, 1, 18, 78, 34, SP.L1), spLeaf(2, 592, -1, 18, 78, 34, SP.L1),
    spStem(3, stemD(592, 452), 10),
    spLeaf(3, 530, 1, 38, 118, 44, SP.L2), spLeaf(3, 478, -1, 38, 118, 44, SP.L2),
    spStem(4, stemD(452, 332), 9),
    spLeaf(4, 414, 1, 46, 126, 48, SP.L1), spLeaf(4, 364, -1, 46, 126, 48, SP.L1),
    spStem(5, stemD(332, 262), 8),
    spLeaf(5, 304, 1, 58, 80, 30, SP.L2), spLeaf(5, 292, -1, 58, 80, 30, SP.L2),
    // Warm glow ring behind the bloom (drawn before the bud/rose so it sits behind it). Always hidden at rest,
    // animated up to opacity .5 and back to 0 by sproutGrow. Not a .sp-p, so the grow loop never touches it.
    { lv: 6, html: () => `<g class="sp-glow" data-lv="6" data-o="210 206" style="opacity:0"><defs><radialGradient id="spGlowG" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFF6CF" stop-opacity=".95"/><stop offset="55%" stop-color="#FCE7A0" stop-opacity=".45"/><stop offset="100%" stop-color="#FCE7A0" stop-opacity="0"/></radialGradient></defs><circle cx="210" cy="206" r="170" fill="url(#spGlowG)"/></g>` },
    { lv: 5, html: (hid) => `<g class="sp-p sp-bud" data-lv="5" data-o="210 262" style="${hid ? "opacity:0" : ""}">
      <path d="M210 244 C204 252 203 262 206 276 C212 262 214 252 211 244Z" fill="${SP.L2}" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M210 246 C176 228 174 182 210 158 C246 182 244 228 210 246Z" fill="#D8465A"/><path d="M210 246 C176 228 174 182 210 158 C246 182 244 228 210 246Z" fill="url(#hx-b)" opacity=".25"/>
      <path d="M210 246 C176 228 174 182 210 158 C246 182 244 228 210 246Z" fill="none" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M210 246 C180 236 164 206 184 176 C206 190 216 220 210 246Z" fill="#F28DA0"/><path d="M210 246 C180 236 164 206 184 176 C206 190 216 220 210 246Z" fill="url(#hx-a)" opacity=".2"/>
      <path d="M210 246 C180 236 164 206 184 176 C206 190 216 220 210 246Z" fill="none" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M210 246 C240 236 256 206 236 176 C214 190 204 220 210 246Z" fill="#F6A0B1"/><path d="M210 246 C240 236 256 206 236 176 C214 190 204 220 210 246Z" fill="url(#hx-a)" opacity=".2"/>
      <path d="M210 246 C240 236 256 206 236 176 C214 190 204 220 210 246Z" fill="none" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M210 242 C204 216 202 188 210 166" stroke="${SP.INK}" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/>
      <path class="sp-sepal" data-side="l" d="M200 242 C185 246 173 256 167 270 C181 262 195 258 208 254Z" fill="${SP.L2}" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>
      <path class="sp-sepal" data-side="c" d="M210 248 C207 257 207 266 211 277 C216 266 216 257 213 248Z" fill="${SP.L2}" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/>
      <path class="sp-sepal" data-side="r" d="M220 242 C235 246 247 256 253 270 C239 262 225 258 212 254Z" fill="${SP.L2}" stroke="${SP.INK}" stroke-width="4" stroke-linejoin="round"/></g>` },
    ...[{ key: "out", n: 5, o: 0, l: 118, w: 36, f: "#F6A0B1", mid: false },
      { key: "mid", n: 5, o: 36, l: 86, w: 27, f: "#F28DA0", mid: true },
      { key: "in", n: 3, o: 60, l: 48, w: 16, f: "#E8576B", mid: true }].flatMap(r =>
      Array.from({ length: r.n }, (_, i) => {
        const rot = (r.o + i * 360 / r.n).toFixed(1);
        const d = `M0 0 C${-r.w} ${(-r.l / 4).toFixed(1)} ${-r.w} ${(-r.l * 0.75).toFixed(1)} 0 ${-r.l} C${r.w} ${(-r.l * 0.75).toFixed(1)} ${r.w} ${(-r.l / 4).toFixed(1)} 0 0Z`;
        return { lv: 6, html: (hid) => `<g class="sp-p sp-petal" data-lv="6" data-ring="${r.key}" data-o="210 206" style="${hid ? "opacity:0" : ""}"><g transform="translate(210 206) rotate(${rot})">
      <path d="${d}" fill="${r.f}"/><path d="${d}" fill="url(#hx-a)" opacity=".22"/>
      ${r.mid ? `<path d="M0 ${(-r.l * 0.15).toFixed(1)} Q2 ${(-r.l * 0.55).toFixed(1)} 0 ${(-r.l * 0.85).toFixed(1)}" stroke="${SP.INK}" stroke-width="2.2" fill="none" opacity=".35" stroke-linecap="round"/>` : ""}
      <path d="${d}" fill="none" stroke="${SP.INK}" stroke-width="3.5" stroke-linejoin="round"/></g></g>` };
      })),
    { lv: 6, html: (hid) => `<g class="sp-p sp-core" data-lv="6" data-o="210 206" style="${hid ? "opacity:0" : ""}"><circle cx="210" cy="206" r="8" fill="#C94B5F" stroke="${SP.INK}" stroke-width="3"/><path d="M210 206 a3.5 3.5 0 1 1 7 0 a7 7 0 1 1 -14 0 a10.5 10.5 0 1 1 21 0" fill="none" stroke="${SP.INK}" stroke-width="2.8" stroke-linecap="round"/></g>` },
    // Six 4-point sparkles scattered around the rose (radius 160-180 from 210,206, deterministic positions).
    // Always hidden at rest, popped and drifted upward by sproutGrow, ending at opacity 0.
    { lv: 6, html: () => `<g class="sp-sparks">${spSpark(75, 111, 8)}${spSpark(152, 46, 6.5)}${spSpark(272, 37, 7.5)}${spSpark(360, 151, 7)}${spSpark(300, 362, 6.5)}${spSpark(125, 353, 8)}</g>` }
  ];
  function sprout(from, to) {
    if (to == null) to = from;
    const ps = SPROUT_PIECES.filter(p => p.lv <= to);
    const body = ps.map(p => p.html(p.lv > from)).join("") + ps.filter(p => p.inner).map(p => p.inner(p.lv > from)).join("");
    return `<svg class="sprout" viewBox="0 0 420 740" style="position:absolute;left:1390px;top:230px;width:420px;height:740px;overflow:visible;pointer-events:none;filter:url(#ink-boil)" aria-hidden="true"><g class="sp-all">${body}</g></svg>`;
  }
  // Grow every hidden piece of the plant on timeline tl, starting at time `at`.
  // Foliage (seed, roots, stems, leaves) grows as before. The lv 5 bud then swells and, when the lv 6 rose
  // is due, the bloom plays: bud swell (+ sepals flick open) -> glow ring -> core + petals unfurl inner,
  // middle, outer ring, each petal scaling from the rose centre (its base) -> sparkles pop and drift up
  // -> one gentle plant sway. Bloom sequence ~1.3 s. All gsap timelines, no timers, no randomness:
  // fast-forward and ?print land exactly on the final state (glow and sparks end at opacity 0).
  function sproutGrow(el, tl, at = 0, sfx = true, maxLv = 9) {
    const isHid = (e) => e.style.opacity === "0" || e.style.strokeDashoffset === "1";
    const hid = [...el.querySelectorAll(".sprout .sp-p")].filter(e => isHid(e) && +e.dataset.lv <= maxLv);
    const budEl = el.querySelector(".sprout .sp-bud");
    const petals = [...el.querySelectorAll(".sprout .sp-petal")].filter(isHid);
    const glow = el.querySelector(".sprout .sp-glow"), sparks = [...el.querySelectorAll(".sprout .sp-spark")];
    const bloom = maxLv >= 6 && petals.length > 0; // the full rose opens
    const doBud = !!budEl && isHid(budEl) && +budEl.dataset.lv <= maxLv; // the bud still has to appear
    let t = at, tB = null; const starts = {};
    if (sfx && hid.length) tl.add(() => Deck.ctx.sfx("pop"), at);
    hid.forEach(e => {
      if (e.classList.contains("sp-bud")) { if (tB == null) tB = t + 0.25; return; } // handled in the bloom section below
      if (e.classList.contains("sp-petal") || e.classList.contains("sp-core")) return; // unfurl ring by ring below
      if (e.classList.contains("sp-seed")) {
        tl.fromTo(e, { opacity: 1, y: -820, scaleY: 1, svgOrigin: e.dataset.o }, { y: 0, duration: 0.7, ease: "power2.in" }, t)
          .add(() => Deck.ctx.sfx("seed"), t + 0.62)
          .to(e, { scaleY: 0.7, duration: 0.1, yoyo: true, repeat: 1 }, t + 0.7);
        t += 0.9;
      } else if (e.tagName === "path") {
        const root = e.classList.contains("sp-root"), id = e.dataset.id;
        if (e.classList.contains("sp-in")) { tl.to(e, { strokeDashoffset: 0, duration: root ? 0.45 : 0.6, ease: "power1.out" }, starts[id]); return; }
        starts[id] = root ? at + 0.1 : t;
        tl.to(e, { strokeDashoffset: 0, duration: root ? 0.45 : 0.6, ease: "power1.out" }, starts[id]);
        if (!root) t += 0.45;
      } else {
        tl.fromTo(e, { opacity: 0, scale: 0, rotation: e.classList.contains("sp-leaf") ? -28 : 0, svgOrigin: e.dataset.o }, { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(1.8)" }, t);
        t += 0.2;
      }
    });
    if (tB == null && bloom) tB = t + 0.1; // bud already stands (grown in an earlier step): swell it as the rose opens
    if (doBud || bloom) {
      const BO = (budEl && budEl.dataset.o) || "210 262";
      // 1) bud reveal + swell to 1.12 over 0.25 s, then settle back to 1 by tB + 0.45.
      if (doBud) tl.fromTo(budEl, { opacity: 0, scale: 0.4, svgOrigin: BO }, { opacity: 1, scale: 1.12, duration: 0.25, ease: "power2.out" }, tB)
        .to(budEl, { scale: 1, duration: 0.2, ease: "power2.inOut" }, tB + 0.25);
      else tl.fromTo(budEl, { scale: 1, svgOrigin: BO }, { scale: 1.12, duration: 0.25, ease: "power2.out" }, tB)
        .to(budEl, { scale: 1, duration: 0.2, ease: "power2.inOut" }, tB + 0.25);
      if (bloom) {
        // 2) sepals flick open and down around the bud base (left drops left-down, right right-down, centre stretches down).
        (budEl ? [...budEl.querySelectorAll(".sp-sepal")] : []).forEach(s => {
          const side = s.dataset.side, end = { duration: 0.28, ease: "back.out(1.7)" };
          if (side === "l") end.rotation = -32; else if (side === "r") end.rotation = 32; else end.scaleY = 1.35;
          tl.fromTo(s, { rotation: 0, scaleX: 1, scaleY: 1, svgOrigin: BO }, end, tB + 0.2);
        });
        // 3) warm glow ring expands behind the bloom and fades away (markup rests at opacity 0).
        if (glow) tl.fromTo(glow, { opacity: 0, scale: 0.35, svgOrigin: "210 206" }, { opacity: 0.5, scale: 1, duration: 0.45, ease: "power2.out" }, tB + 0.35)
          .to(glow, { opacity: 0, scale: 1.15, duration: 0.45, ease: "power1.in" }, tB + 0.8);
        // 4) core first, then the rings unfurl centre-outward; every petal scales from its base with a small overshoot.
        const core = el.querySelector(".sprout .sp-core");
        if (core && isHid(core)) tl.fromTo(core, { opacity: 0, scale: 0, svgOrigin: "210 206" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.4)" }, tB + 0.4);
        const ringAt = { in: tB + 0.4, mid: tB + 0.52, out: tB + 0.64 };
        ["in", "mid", "out"].forEach(rk => petals.filter(p => p.dataset.ring === rk).forEach((p, i) => {
          tl.fromTo(p, { opacity: 0, scale: 0, rotation: -26, svgOrigin: p.dataset.o || "210 206" },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.3, ease: "back.out(1.4)" }, ringAt[rk] + i * 0.03);
        }));
        // 5) sparkles pop around the bloom and drift up, then fade to 0 (final state stays clean).
        sparks.forEach((s, i) => {
          const s0 = tB + 0.55 + i * 0.04;
          tl.fromTo(s, { opacity: 0, scale: 0, svgOrigin: s.dataset.o || "210 206" }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, s0)
            .to(s, { y: -34, opacity: 0, duration: 0.3, ease: "power1.out" }, s0 + 0.24);
        });
      }
    }
    // 6) one gentle sway around the stem base at the end (foliage-only growths keep the old wiggle).
    const all = el.querySelector(".sp-all");
    if (all && (bloom || doBud)) {
      const sAt = bloom ? tB + 1.0 : tB + 0.45;
      tl.fromTo(all, { rotate: 0, svgOrigin: "210 660" }, { rotate: 1.8, duration: 0.15, ease: "sine.inOut", yoyo: true, repeat: 1 }, sAt);
    } else if (all && hid.length) {
      tl.fromTo(all, { rotate: 0, svgOrigin: "210 660" }, { rotate: 2.2, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 3 }, t);
    }
    return tl;
  }

  
  // Kit.waterCan(el, tl, at, { y, x }): a watering can swings in at the plant, tips and pours drops onto y (slide px),
  // then leaves. Call BEFORE Kit.sproutGrow on the same timeline (grow at at+0.7 or later: the first drop lands at
  // at+0.7, the can is gone at at+1.2). Use opts.big for the bucket. Timing: in 0.3, tilt 0.2, pour 0.35/drop, out 0.3.
  function waterCan(el, tl, at = 0, o = {}) {
    const tx = o.x || 1600, ty = o.y || 700, big = !!o.big, sc = big ? 1.5 : 1, topY = Math.max(24, ty - 470 * sc);
    // Pour geometry, viewBox units (the box is 320x240 * sc px). The pivot is the tween's transformOrigin
    // (60%/70% -> 192,168); TIP is the spout mouth untilted (small can: rose face on its RIGHT at 305,56; bucket:
    // left pouring lip at 40,90) and must stay in sync with the drawn art below. Rotation uses screen coords
    // (y down), where GSAP rotation +a = clockwise on screen: the small can stands LEFT of the plant so it tips
    // clockwise (+34) to dip its right-side spout down; the bucket stands RIGHT of the plant and tips
    // counter-clockwise (-30) so its left lip pours onto it.
    const PV = { x: 0.6 * 320, y: 0.7 * 240 }, TIP = big ? { x: 40, y: 90 } : { x: 305, y: 56 }, tilt = big ? -30 : 34;
    const rad = tilt * Math.PI / 180, ca = Math.cos(rad), sa = Math.sin(rad), dx = TIP.x - PV.x, dy = TIP.y - PV.y;
    const tipX = PV.x + dx * ca - dy * sa, tipY = PV.y + dx * sa + dy * ca; // spout tip AFTER the tilt, in viewBox units
    const left = tx - tipX * sc; // position the can so the rotated pour point sits exactly above the plant (x = tx)
    const w = document.createElement("div");
    w.className = "wcan"; w.style.cssText = `position:absolute;left:${left}px;top:${topY}px;width:${320 * sc}px;height:${240 * sc}px;z-index:20;pointer-events:none;opacity:0`;
    const body = big ? `<path d="M80 84 Q54 84 38 94 Q56 104 82 104Z" fill="#C98A4B" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="72" cy="76" rx="10" ry="12" fill="#C9CED6" stroke="#25292B" stroke-width="4"/><ellipse cx="248" cy="76" rx="10" ry="12" fill="#C9CED6" stroke="#25292B" stroke-width="4"/><path d="M74 76 C 90 20 230 20 246 76" stroke="#25292B" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M74 76 C 90 20 230 20 246 76" stroke="#C9CED6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M70 74 L250 74 L224 196 Q220 206 208 206 L112 206 Q100 206 96 196Z" fill="#CF9558"/><path d="M70 74 L250 74 L224 196 Q220 206 208 206 L112 206 Q100 206 96 196Z" fill="url(#hx-a)" opacity=".28"/>
      <path d="M106.0 76 L122.8 204" stroke="#25292B" stroke-width="3" fill="none" opacity=".4"/><path d="M142.0 76 L147.6 204" stroke="#25292B" stroke-width="3" fill="none" opacity=".4"/><path d="M178.0 76 L172.4 204" stroke="#25292B" stroke-width="3" fill="none" opacity=".4"/><path d="M214.0 76 L197.2 204" stroke="#25292B" stroke-width="3" fill="none" opacity=".4"/>
      <path d="M75.1 98 L244.9 98 L241.5 114 L78.5 114Z" fill="#5A4636" stroke="#25292B" stroke-width="4" stroke-linejoin="round"/><path d="M81.1 102 L238.9 102" stroke="#9A8470" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M88.3 160 L231.7 160 L228.3 176 L91.7 176Z" fill="#5A4636" stroke="#25292B" stroke-width="4" stroke-linejoin="round"/><path d="M94.3 164 L225.7 164" stroke="#9A8470" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <path d="M70 74 L250 74 L224 196 Q220 206 208 206 L112 206 Q100 206 96 196Z" fill="none" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="160" cy="74" rx="90" ry="12" fill="#5BA7C7" stroke="#25292B" stroke-width="5"/><path d="M104 74 Q130 70 156 74 T212 74" stroke="#CFEAF4" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="72" cy="76" r="7" fill="#9A9A90" stroke="#25292B" stroke-width="3.5"/><circle cx="248" cy="76" r="7" fill="#9A9A90" stroke="#25292B" stroke-width="3.5"/>
      `
      : `<path d="M84 70 L204 70 L196 190 Q194 202 182 202 L106 202 Q94 202 92 190Z" fill="#7FB2C4"/>
      <path d="M84 70 L204 70 L196 190 Q194 202 182 202 L106 202 Q94 202 92 190Z" fill="url(#hx-a)" opacity=".3"/>
      <path d="M96 84 Q144 20 192 84 Q144 40 96 84Z" fill="#7FB2C4" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <path d="M86 100 C48 92 34 120 40 140 C44 154 66 160 88 156 L92 142 C72 142 60 130 62 118 C64 108 72 106 90 106Z" fill="#7FB2C4" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <path d="M199 136 L298 48 L312 62 L196 168Z" fill="#7FB2C4"/><path d="M199 136 L298 48 L312 62 L196 168Z" fill="url(#hx-b)" opacity=".28"/>
      <path d="M199 136 L298 48 L312 62 L196 168Z" fill="none" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="144" cy="70" rx="60" ry="8" fill="#93C3D2" stroke="#25292B" stroke-width="5"/>
      <g transform="rotate(-42 305 56)"><ellipse cx="305" cy="56" rx="14" ry="9" fill="#A9CFDC" stroke="#25292B" stroke-width="4"/>
      <g fill="#25292B"><circle cx="296" cy="53" r="1.8"/><circle cx="303" cy="51" r="1.8"/><circle cx="310" cy="53" r="1.8"/><circle cx="299" cy="59" r="1.8"/><circle cx="307" cy="59" r="1.8"/></g></g>
      <path d="M84 70 L204 70 L196 190 Q194 202 182 202 L106 202 Q94 202 92 190Z" fill="none" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <path d="M101 86 Q102 140 108 186" stroke="#B8DCE8" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>
      <path d="M86 96 H201" stroke="#25292B" stroke-width="3" opacity=".45"/>`;
    w.innerHTML = `<svg viewBox="0 0 320 240" style="width:100%;height:100%;overflow:visible;filter:url(#ink-boil)">${body}</svg>`;
    el.appendChild(w);
    const spoutX = left + tipX * sc, spoutY = topY + tipY * sc; // == (tx, topY + tipY * sc) in slide px
    const drops = [], nD = big ? 18 : 10, stag = big ? 0.022 : 0.035; // pour lasts ~0.37s; first drop lands at at+0.7
    for (let i = 0; i < nD; i++) {
      const d = document.createElement("i");
      d.style.cssText = `position:absolute;left:${spoutX + (Math.random() * 30 - 15)}px;top:${spoutY}px;width:12px;height:19px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#6FB6D8;border:2.5px solid #25292B;opacity:0;z-index:19;pointer-events:none`;
      el.appendChild(d); drops.push(d);
    }
    tl.set(w, { opacity: 1 }, at)
      .fromTo(w, { x: big ? 360 : -360, y: -160, rotation: big ? 12 : -12 }, { x: 0, y: 0, rotation: 0, duration: 0.3, ease: "power3.out" }, at) // enter from the can's own side (small from left, bucket from right)
      .to(w, { rotation: tilt, transformOrigin: "60% 70%", duration: 0.2, ease: "power2.inOut" }, at + 0.3)
      .add(() => Deck.ctx.sfx("water"), at + 0.4);
    drops.forEach((d, i) => {
      const s = at + 0.35 + i * stag; // first drop spawns at at+0.35, lands (falls 0.35s) at at+0.7
      tl.set(d, { opacity: 0, x: 0, y: 0 }, 0) // hidden until its own moment (a fromTo would render opacity 1 at the spout on build)
        .set(d, { opacity: 1 }, s)
        .fromTo(d, { y: 0, x: 0 }, { y: ty - spoutY + 10, x: (Math.random() * 40 - 20), opacity: 0.9, duration: 0.35, ease: "power1.in", immediateRender: false }, s)
        .set(d, { opacity: 0 }, s + 0.45);
    });
    tl.to(w, { rotation: 0, duration: 0.15, ease: "power2.inOut" }, at + 0.9)
      .to(w, { x: big ? 420 : -420, y: -120, opacity: 0, duration: 0.15, ease: "power2.in" }, at + 1.05)
      .add(() => { w.remove(); drops.forEach(d => d.remove()); }, at + 1.2);
    return tl;
  }

  window.Kit = { sprout, sproutGrow, waterCan, earth, content, barsHTML, animateBars, splitLetters, qrSVG, siteURL, orderCardHTML, pct,
    nRaw, nUsable, funnelN, intentTop2 };
})();
