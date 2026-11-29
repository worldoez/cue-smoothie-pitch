/* Stage 7: CHEERS (Role 6) — slides 20–21: evidence + risks, then the finale. */
(function () {
  // ---- slide 20 scene styles ----
  const css20 = document.createElement("style");
  css20.textContent = `
  .ck-card{width:980px;background:#F8EBDA;border-radius:30px;padding:26px 40px;color:#25292B;box-shadow:0 24px 60px rgba(0,0,0,.22)}
  .ck-row{display:flex;align-items:center;gap:26px;min-height:70px;padding:8px 0;border-bottom:3px dashed rgba(37, 41, 43,.12);font-size:34px;font-weight:600;line-height:1.15}
  .ck-row:last-child{border-bottom:0}
  .ck-row b{color:#9A3E4B}
  .stamp{margin-left:auto;flex:0 0 auto;width:66px;height:66px;border-radius:50%;display:grid;place-items:center;font-family:var(--font-display);font-weight:900;font-size:38px;color:#F8EBDA;box-shadow:0 8px 0 rgba(0,0,0,.15);transform:rotate(-8deg)}
  .stamp.ok{background:#6A9467}
  .stamp.warn{background:#E8C26A;color:#25292B}
  .ck-pp b{color:#5E2431}
  `;
  document.head.appendChild(css20);

  // Evidence numbers, all read from content/data.js at load time.
  const D20 = () => CONTENT.data;
  const pct20 = (x) => Math.round(x * 100) + "%";
  const intent = () => (D20().results && D20().results.intent) || { top2: 0, calibrated: 0 };
  const fruitPct = (key) => pct20(((D20()["04_fruit"] || []).find(r => r.key === key) || { pct: 0 }).pct);
  const basePct = (key) => pct20(((D20()["04_base"] || []).find(r => r.key === key) || { pct: 0 }).pct);
  const candShare = (p) => pct20(((D20()["03_candidate_prices"] || []).find(r => r.price === p) || { share: 0 }).share);
  const stability = () => {
    const rows = D20()["08_tier_stability"] || [];
    return { changes: rows.filter(r => r.conclusion_changes === "TRUE").length, total: rows.length };
  };
  const nUsable = () => (D20().results && D20().results.n && D20().results.n.usable) || Kit.nUsable();

  function storeSVG() {
    const tabs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i =>
      `<path class="k-tab" d="M${110 + i * 50} 182 h50 v54 a25 22 0 0 1 -50 0 z" fill="${i % 2 ? "#9A3E4B" : "#F2D9C2"}" stroke="#25292B" stroke-width="5"/>`).join("");
    return `<svg class="kiosk" viewBox="0 0 820 640" style="width:720px;height:561px;overflow:visible">
      <ellipse cx="400" cy="608" rx="330" ry="24" fill="#25292B" opacity=".12"/>
      <rect x="130" y="170" width="20" height="432" fill="#8A6A4A" stroke="#25292B" stroke-width="5"/>
      <rect x="670" y="170" width="20" height="432" fill="#8A6A4A" stroke="#25292B" stroke-width="5"/>
      <g class="k-sign">
        <rect x="150" y="34" width="520" height="128" rx="26" fill="#E08A45" stroke="#25292B" stroke-width="8"/>
        <text x="410" y="126" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="92" fill="#F2D9C2">CUE</text>
      </g>
      <g class="k-awn">${tabs}</g>
      <rect x="150" y="300" width="520" height="300" rx="18" fill="#F2D9C2" stroke="#25292B" stroke-width="8"/>
      <rect x="190" y="332" width="300" height="158" rx="12" fill="#9EC4C0" stroke="#25292B" stroke-width="6"/>
      <g class="k-blender">
        <path d="M262 372 H338 L328 462 H272 Z" fill="#FFF" fill-opacity=".55" stroke="#25292B" stroke-width="5"/>
        <path d="M270 410 H330 L328 462 H272 Z" fill="#FFB020"/>
        <rect x="252" y="358" width="96" height="18" rx="8" fill="#25292B"/>
      </g>
      <circle cx="382" cy="440" r="22" fill="#FFB020" stroke="#25292B" stroke-width="4"/>
      <circle cx="428" cy="450" r="16" fill="#E8364F" stroke="#25292B" stroke-width="4"/>
      <rect x="520" y="332" width="120" height="112" rx="10" fill="#1E2A1F" stroke="#8A6A4A" stroke-width="6"/>
      <line x1="540" y1="362" x2="620" y2="362" stroke="#F2D9C2" stroke-width="6" stroke-linecap="round" opacity=".8"/>
      <line x1="540" y1="390" x2="604" y2="390" stroke="#F2D9C2" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <line x1="540" y1="418" x2="614" y2="418" stroke="#F2D9C2" stroke-width="6" stroke-linecap="round" opacity=".45"/>
      <rect x="170" y="500" width="480" height="26" rx="12" fill="#8A6A4A" stroke="#25292B" stroke-width="5"/>
    </svg>`;
  }

  Deck.add({
    disabled: true, n: 20, stage: "cheers", title: "The evidence", budget: 90,
    notes: "Role 6.\nClick 1: the pop-up store builds itself and Cuethie steps up with the cup.\nClick 2: every evidence line gets stamped — green where it holds, amber for the caveats (thunk).\nClick 3: risks and the next step.\nStore art is a placeholder; swap in assets/img/store.png later (see comment in 07-cheers.js).",
    html: (ctx) => {
      const st = stability();
      const it = intent();
      const rows = [
        [`<b>${pct20(it.top2)}</b> would buy (calibrated <b>~${pct20(it.calibrated)}</b>)`, "ok"],
        [`<b>HK$25</b> keeps <b>${candShare(25)}</b>`, "ok"],
        [`<b>Mango ${fruitPct("mango")}</b> and <b>yogurt ${basePct("yogurt")}</b> lead`, "ok"],
        [`<b>${st.changes} of ${st.total}</b> tests change with cleaning`, "warn"],
        [`<b>${nUsable()} answers</b> is a small sample`, "warn"]
      ];
      return `
      <div class="pad" style="right:auto;width:1020px">
        <div class="s-kicker">Cheers: why it works</div>
        <h2 class="s-title tt" style="font-size:100px;margin:10px 0 24px">The evidence</h2>
        <div class="ck-card">
          ${rows.map(([t, kind]) => `<div class="ck-row"><span class="ck-t">${t}</span><span class="stamp ${kind}">${kind === "ok" ? "✓" : "!"}</span></div>`).join("")}
        </div>
        <ul class="points pp ck-pp" style="max-width:1000px;margin-top:22px;font-size:32px;gap:14px">
          <li><span>Risks: real buying is lower than stated; cost per cup not yet measured.</span></li>
          <li><span>Next step: a <b>one-week pop-up at YIA</b> to test demand and price.</span></li>
        </ul>
      </div>
      <div class="kiosk-zone" style="position:absolute;left:1160px;top:250px">
        <!-- PLACEHOLDER store illustration. When the AI render exists, replace storeSVG() with:
             <img src="../assets/img/store.png" style="width:720px"> -->
        ${storeSVG()}
      </div>
      <div class="k-mo" style="position:absolute;left:1530px;top:368px;width:330px;height:420px">${ctx.art.mascot({ cup: true })}</div>
      <div class="source">Source: 08_tier_stability.csv, 09_sample_size_targets.csv, Role 6 checklist</div>`;
    },
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".pp li"), { opacity: 0, x: -30 });
        gsap.set(el.querySelectorAll(".ck-row"), { opacity: 0, x: 50 });
        gsap.set(el.querySelectorAll(".stamp"), { scale: 0, transformOrigin: "50% 50%" });
        return gsap.timeline()
          .from(el.querySelector(".tt"), { y: 50, opacity: 0, duration: 0.5, ease: "back.out(1.6)" })
          .from(el.querySelector(".kiosk"), { y: 240, opacity: 0, duration: 0.7, ease: "power3.out" }, 0.1)
          .from(el.querySelector(".k-sign"), { y: -140, rotate: -8, opacity: 0, duration: 0.5, ease: "bounce.out" }, 0.5)
          .add(() => Deck.ctx.sfx("thunk"), 0.85)
          .from(el.querySelectorAll(".k-tab"), { scaleY: 0, transformOrigin: "50% 0%", stagger: 0.03, duration: 0.3, ease: "back.out(2)" }, 0.7)
          .from(el.querySelector(".ck-card"), { y: 60, opacity: 0, duration: 0.5, ease: "power3.out" }, 0.6)
          .from(el.querySelector(".k-mo"), { scale: 0, rotate: -20, opacity: 0, duration: 0.5, ease: "back.out(2)" }, 0.9)
          .add(() => Deck.ctx.sfx("pop"), 1.1);
      },
      (el) => {
        const tl = gsap.timeline();
        el.querySelectorAll(".ck-row").forEach((row, i) => {
          const at = i * 0.42;
          tl.to(row, { opacity: 1, x: 0, duration: 0.22, ease: "power2.out" }, at)
            .to(row.querySelector(".stamp"), { scale: 1, duration: 0.18, ease: "power3.in" }, at + 0.14)
            .to(row.querySelector(".stamp"), { rotate: -8, scale: 1.06, duration: 0.1, yoyo: true, repeat: 1 }, at + 0.32)
            .add(() => Deck.ctx.sfx("thunk"), at + 0.3);
        });
        return tl;
      },
      (el) => gsap.timeline().to(el.querySelectorAll(".pp li"), { opacity: 1, x: 0, stagger: 0.14, duration: 0.35, ease: "power2.out" })
    ]
  });

  // ---------------- 21. Finale: Cuethie throws the cup at the screen, then the end card ----------------
  const INK21 = "#25292B";
  const fin = document.createElement("style");
  fin.textContent = `
  .fin-tile{position:absolute;top:330px;width:500px;height:410px;background:#F8EBDA;border:6px solid ${INK21};border-radius:34px;box-shadow:0 12px 0 ${INK21};display:flex;flex-direction:column;align-items:center;padding-top:30px;color:${INK21};text-decoration:none}
  .fin-tile .qr{border-radius:16px;border:4px solid ${INK21}}
  .fin-tile h3{font-family:var(--font-display);font-weight:900;font-size:46px;line-height:1.05;margin:24px 0 6px;text-align:center}
  .fin-tile p{font-size:28px;font-weight:600;margin:0;opacity:.75}
  a.fin-tile{cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
  a.fin-tile:hover{transform:translateY(-6px);box-shadow:0 18px 0 ${INK21}}
  .fin-q{position:absolute;left:160px;top:842px;display:block;font-family:var(--font-display);font-weight:900;font-size:60px;line-height:1.05;color:${INK21};text-decoration:none}
  .fin-q span{display:block;font-family:var(--font-body,inherit);font-weight:700;font-size:28px;margin-top:6px;border-bottom:3px solid ${INK21};width:max-content}
  .fin-q:hover span{background:${INK21};color:#F8EBDA}
  .fly{will-change:transform}
  .fly-cup{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
  .fly-cup svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;overflow:visible}
  `;
  document.head.appendChild(fin);

  // The thrown cup reuses the real held cup art (ctx.art.cup()) so it looks like the
  // one Cuethie is holding. cup() may declare element ids (clip paths etc.); suffix
  // those ids and their url(#…)/href="#…" references so the one flying copy on
  // this slide never shares element ids with the held cup.
  let finFlyUid = 0;
  function withUniqueIds(svg, tag) {
    const uid = tag + "-" + (++finFlyUid);
    const map = {};
    let out = svg.replace(/id="([^"]+)"/g, (m, name) => `id="${(map[name] = name + "-" + uid)}"`);
    out = out.replace(/url\(#([^)'"]+)\)/g, (m, name) => `url(#${map[name] || name})`);
    out = out.replace(/((?:xlink:)?href)="#([^"]+)"/g, (m, attr, name) => `${attr}="#${map[name] || name}"`);
    return out;
  }

  // Thrown-smoothie splat on the glass, in the deck's flat vintage sticker style. Layers,
  // all anchored to one impact point:
  //   .fs-main   — one irregular puddle: a broad pool with uneven liquid fingers (Gaussian
  //                radius bumps, no repeated lobe rhythm, no radial symmetry), a darker
  //                offset underlay, flat pink body with a 3 px ink outline, soft marbling
  //                clipped inside, a thin specular crescent, plus three DETACHED satellite
  //                islands (own ink outline, clear gap) so the burst reads as flung liquid.
  //   .fs-streak — 10 thin spatter comets outside the rim (round head, tapered tail), each
  //                growing outward from its tail on impact.
  //   .fs-drop   — ~60 droplets: a rim ring of bigger round-headed drops, a mid band and a
  //                far field of specks. Anything above 6.5 px gets a tapered tail pointing
  //                back at the impact; only the large ones carry a highlight. Clear gaps.
  //   .fs-drip   — 5 short, fat gravity drips (.fs-drail trail + round .fs-dhead bulb);
  //                drip 4 stalls mid-wall and oozes.
  //   .fs-glass  — faint cream fog ring + two light wipes (no cracks) around the splat.
  // Contract kept for the impact timeline, the ambient step and FinaleEnd.step:
  // .fs-main, .fs-drop (data-cx/cy), .fs-drip (data-ox/oy), .fs-glass paths,
  // all inside .fs-slide. finDripMeta exports each drip's anchor {x0,y0,w,L,...}
  // so the impact timeline can animate heads vs trails.
  // One seeded PRNG (t = 91) drives every random choice, so each replay is identical.
  let finDripMeta = [];
  function frontSplashSVG() {
    const INKC = "#25292B", PINK = "#D4506A", CREAM = "#F5ECD8", BERRY = "#5E3470", SEED = "#9C3050";
    const CX = 960, CY = 540;
    const fx = (v) => (Math.round(v * 10) / 10).toFixed(1);
    const D2R = Math.PI / 180;
    let t = 91; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    const rr = (a, b) => a + r() * (b - a);
    // closed Catmull-Rom spline through the points, written as cubic Beziers
    const smoothPath = (P) => {
      const n = P.length;
      let d = `M${fx(P[0][0])} ${fx(P[0][1])}`;
      for (let i = 0; i < n; i++) {
        const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
        d += `C${fx(p1[0] + (p2[0] - p0[0]) / 6)} ${fx(p1[1] + (p2[1] - p0[1]) / 6)} `
          + `${fx(p2[0] - (p3[0] - p1[0]) / 6)} ${fx(p2[1] - (p3[1] - p1[1]) / 6)} ${fx(p2[0])} ${fx(p2[1])}`;
      }
      return d + "Z";
    };
    // rounded marbling blob: a smooth closed wobble around (cx, cy)
    const blobPath = (cx, cy, rad, lobes, amp) => {
      const ph = rr(0, 6.283), n = 14, P = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283, k = 1 + amp * Math.sin(lobes * a + ph);
        P.push([cx + Math.cos(a) * rad * k, cy + Math.sin(a) * rad * k]);
      }
      return smoothPath(P);
    };
    // ---- the impact outline: a broad pool plus a handful of liquid fingers. The old version
    // spaced 11 equal lobes around the circle, which read as a cartoon star; real splats have
    // fingers of different widths at uneven angles, with shallow (not deep) valleys.
    const R0 = 254;
    const lo1 = rr(0, 6.283), lo2 = rr(0, 6.283), lo3 = rr(0, 6.283), lo4 = rr(0, 6.283);
    const wrapA = (d) => Math.atan2(Math.sin(d), Math.cos(d));
    const base = (a) => R0 + 24 * Math.sin(2 * a + lo1) + 10 * Math.sin(3 * a + lo2)
      + 4 * Math.sin(5 * a + lo3) + 2.5 * Math.sin(11 * a + lo4);
    // one side of the burst carries more liquid (the cup hit at an angle), so the mass is
    // asymmetric instead of a centred star
    const dirA = rr(0, 6.283);
    const bias = (a) => 54 * Math.pow(0.5 + 0.5 * Math.cos(wrapA(a - dirA)), 3);
    // arms of clearly different reach: a couple of narrow fast runnels (long), some medium
    // tendrils, two rounded lobes and small bumps — mixed widths, never one lobe rhythm
    const AMP = [rr(150, 190), rr(110, 150), rr(120, 170), rr(70, 100), rr(40, 60), rr(90, 130), rr(25, 45), rr(60, 95), rr(30, 50)];
    const WID = [0.052, 0.038, 0.072, 0.046, 0.058, 0.1, 0.05, 0.078, 0.042];
    const fingers = [];
    for (let i = 0; i < AMP.length; i++) {
      const a = (i / AMP.length) * 6.283 + rr(-0.24, 0.24) + 0.21;
      fingers.push({ a, w: WID[i] * rr(0.9, 1.1), amp: AMP[i] });
    }
    const radiusAt = (a) => {
      let rad = base(a) + bias(a);
      for (const f of fingers) {
        const d = wrapA(a - f.a);
        rad += f.amp * Math.exp(-(d * d) / (2 * f.w * f.w));
      }
      return rad;
    };
    // sample the outline finely, then spline through it
    const NN = 180, pts = [], polar = [];
    const a0 = rr(0, 6.283);
    for (let i = 0; i < NN; i++) {
      const a = a0 + (i / NN) * 6.283, rad = radiusAt(a);
      pts.push([CX + Math.cos(a) * rad, CY + Math.sin(a) * rad]);
      polar.push([((a % 6.283) + 6.283) % 6.283, rad]);
    }
    // radius of the outline near angle a (nearest sampled point)
    const edgeR = (a) => { const q = ((a % 6.283) + 6.283) % 6.283; let best = polar[0], bd = 9; polar.forEach((pp) => { const dd = Math.min(Math.abs(pp[0] - q), 6.283 - Math.abs(pp[0] - q)); if (dd < bd) { bd = dd; best = pp; } }); return best[1]; };
    const d0 = smoothPath(pts);
    // ---- inside the clip: 4 soft, low-contrast marbling blobs (a blended-smoothie swirl)
    // darker meniscus just inside the rim (liquid depth) + two broad, low-opacity sheen
    // patches; hard white arcs read as scratches, so nothing here has a crisp edge
    let inner = `<path d="${d0}" fill="none" stroke="${SEED}" stroke-width="26" opacity=".16"/>`;
    // ---- 3 detached satellite islands: irregular oblong puddles, not scaled copies of each
    // other. Each is stretched a little along the direction it flew, with its own ink edge.
    // teardrop island: round head, short thick tail pointing back at the impact
    // teardrop: round head plus a tail whose sides meet the head exactly on the tangent, so
    // the silhouette never notches into a comma. +x is the direction of travel (outward).
    const tearPath = (rad, L) => {
      const D = rad + Math.max(L, rad * 0.35);
      const a = Math.acos(Math.max(-0.985, Math.min(0.985, -rad / D)));
      const tx = rad * Math.cos(a), ty = rad * Math.sin(a);
      return `M${fx(tx)} ${fx(-ty)}A${fx(rad)} ${fx(rad)} 0 1 1 ${fx(tx)} ${fx(ty)}L${fx(-D)} 0Z`;
    };
    const satPath = tearPath;
    let satEls = "", sats = [];
    for (let i = 0; i < 2; i++) {
      // keep the islands in the upper half: the lower edge belongs to the gravity drips
      const a = i === 0 ? rr(3.6, 4.4) : rr(4.8, 5.8);
      const rad = i === 0 ? rr(24, 32) : rr(13, 18);
      const L = rad * rr(1.05, 1.45);
      const dist = radiusAt(a) + rad + L + rr(22, 52);
      const cx = CX + Math.cos(a) * dist, cy = CY + Math.sin(a) * dist;
      if (cx < 80 || cx > 1840 || cy < 80 || cy > 1000) continue;
      sats.push({ x: cx, y: cy, r: rad });
      satEls += `<g transform="translate(${fx(cx)} ${fx(cy)}) rotate(${fx(a / D2R)})">`
        + `<path d="${satPath(rad, L)}" transform="translate(5 6)" fill="${SEED}" stroke="${INKC}" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="${satPath(rad, L)}" fill="${PINK}" stroke="${INKC}" stroke-width="3" stroke-linejoin="round"/>`
        + `<circle cx="${fx(-rad * 0.3)}" cy="${fx(-rad * 0.32)}" r="${fx(Math.max(2.6, rad * 0.16))}" fill="#FFF" opacity=".6"/></g>`;
    }
    const bodyMain = `<g class="fs-main">
      ${satEls}
      <path d="${d0}" transform="translate(7 8)" fill="${SEED}" stroke="${INKC}" stroke-width="3" stroke-linejoin="round"/>
      <path d="${d0}" fill="${PINK}"/>
      <g clip-path="url(#fs-splat-clip)">${inner}</g>
      <path d="${d0}" fill="none" stroke="${INKC}" stroke-width="3" stroke-linejoin="round"/>
    </g>`;
    // ---- no separate comet streaks: at this size they read as scratches. The tailed rim
    // drops carry the directional spatter instead.
    const stks = "";
    // ---- droplets: a rim ring of bigger drops, a mid band and a far field of specks. Each
    // stays clear of the puddle (sampled outline), the satellites and its neighbours, so the
    // splat reads as separate flung liquid instead of beads stuck to the mass.
    const placed = sats.slice();
    const clear = (x, y, rad) => x > 24 && x < 1896 && y > 28 && y < 1052
      && pts.every((p) => Math.hypot(x - p[0], y - p[1]) > rad + 10)
      && placed.every((c) => Math.hypot(x - c.x, y - c.y) > c.r + rad + 9);
    let dropEls = "";
    const addDrop = (a, gap, RD) => {
      const cx = CX + Math.cos(a) * (edgeR(a) + gap + RD), cy = CY + Math.sin(a) * (edgeR(a) + gap + RD);
      if (!clear(cx, cy, RD)) return false;
      placed.push({ x: cx, y: cy, r: RD });
      const pod = r();
      const fill = pod < 0.68 ? PINK : pod < 0.88 ? CREAM : BERRY;
      const sw = RD > 16 ? 3.5 : RD > 8 ? 2.6 : 1.8;
      // short, thick tails only on the bigger drops; small specks stay round or slightly
      // stretched along their flight line
      const tailRoom = gap + RD - 15;
      const L = RD >= 10 && tailRoom > RD * 0.55 ? Math.min(RD * rr(0.9, 1.55), tailRoom) : 0;
      const body = L
        ? `<path d="${tearPath(RD, L)}" fill="${fill}" stroke="${INKC}" stroke-width="${fx(sw)}" stroke-linejoin="round"/>`
        : `<ellipse rx="${fx(RD * 1.18)}" ry="${fx(RD * 0.86)}" fill="${fill}" stroke="${INKC}" stroke-width="${fx(sw)}"/>`;
      const glint = RD >= 15 ? `<circle cx="${fx(cx - RD * 0.3)}" cy="${fx(cy - RD * 0.34)}" r="${fx(Math.max(2, RD * 0.17))}" fill="#FFF" opacity=".7"/>` : "";
      dropEls += `<g class="fs-drop" data-cx="${fx(cx)}" data-cy="${fx(cy)}"><g transform="translate(${fx(cx)} ${fx(cy)}) rotate(${fx(a / D2R)})">${body}</g>${glint}</g>`;
      return true;
    };
    // rim ring: a few big round-headed drops in the gaps between fingers, plus medium ones
    for (let i = 0; i < 16; i++) {
      const a = a0 + ((i + 0.5) / 16) * 6.283 + rr(-0.07, 0.07);
      addDrop(a, rr(24, 64), i % 8 === 0 ? rr(17, 23) : rr(9, 16));
    }
    // mid band: medium drops flung further out
    for (let i = 0; i < 30; i++) addDrop(rr(0, 6.283), rr(70, 195), rr(5, 13));
    // far field: fine spatter
    for (let i = 0; i < 36; i++) addDrop(rr(0, 6.283), rr(190, 350), rr(2.4, 6));
    // ---- 5 short, fat gravity drips off the lower edge. The trail (.fs-drail) runs from
    // the rim to the tip at y0 + L; the round head (.fs-dhead) sits at the tip. The head is
    // drawn at the drip origin and the timeline moves it down by L * frac, so it stays on
    // the trail tip. Widths 18-30 px.
    finDripMeta = [];
    let drips = "";
    for (let i = 0; i < 5; i++) {
      const a = (38 + i * 33 + rr(-5, 5)) * D2R;
      const e = edgeR(a) - 10;
      const x0 = CX + Math.cos(a) * e, y0 = CY + Math.sin(a) * e;
      const L = Math.min(rr(70, 130), Math.max(60, 1000 - y0));
      const w = rr(18, 28);
      const m = { x0, y0, w, L, dx: rr(-22, 22), dl: 0.04 + i * 0.09 + rr(0, 0.05), stall: i === 3 ? 0.4 : 0 };
      finDripMeta.push(m);
      const pd = `M${fx(x0)} ${fx(y0)}Q${fx(x0 + m.dx)} ${fx(y0 + L * 0.5)} ${fx(x0)} ${fx(y0 + L)}`;
      drips += `<g class="fs-drip" data-ox="${fx(x0)}" data-oy="${fx(y0)}">`
        + `<g class="fs-drail">`
        + `<path d="${pd}" fill="none" stroke="${INKC}" stroke-width="${fx(w + 5)}" stroke-linecap="round"/>`
        + `<path d="${pd}" fill="none" stroke="${PINK}" stroke-width="${fx(w)}" stroke-linecap="round"/>`
        + `<path d="${pd}" fill="none" stroke="#FFF" stroke-width="${fx(w * 0.22)}" stroke-linecap="round" opacity=".4" transform="translate(${fx(-w * 0.22)} 0)"/></g>`
        + `<g class="fs-dhead"><circle cx="${fx(x0)}" cy="${fx(y0)}" r="${fx(w / 2 + 2)}" fill="${PINK}" stroke="${INKC}" stroke-width="3"/>`
        + `<circle cx="${fx(x0 - w * 0.2)}" cy="${fx(y0 - w * 0.18)}" r="${fx(Math.max(2.2, w * 0.1))}" fill="#FFF" opacity=".8"/></g>`
        + `</g>`;
    }
    // evenodd double-ellipse = the faint wet smear / glass fog ring around the splat
    const ring = `M${fx(CX)} ${fx(CY - 480)}a900 480 0 1 0 0.1 0z M${fx(CX)} ${fx(CY - 318)}a600 318 0 1 0 0.1 0z`;
    return `<svg class="fsplash" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
      <defs><clipPath id="fs-splat-clip"><path d="${d0}"/></clipPath></defs>
      <g class="fs-slide">
        <g class="fs-streaks" style="filter:url(#ink-boil)">${stks}</g>
        <g class="fs-drips" style="filter:url(#ink-boil)">${drips}</g>
        ${bodyMain}
        ${dropEls}
      </g>
      <g class="fs-glass">
        <path d="${ring}" fill="${CREAM}" fill-opacity=".15" fill-rule="evenodd"/>
        <path d="M-40 320 L780 -40 L920 -40 L-40 460 Z" fill="#FFF" fill-opacity=".07"/>
        <path d="M1120 1120 L1920 780 L1920 900 L1280 1120 Z" fill="#FFF" fill-opacity=".06"/>
      </g>
    </svg>`;
  }

  // Airborne bits for the throw: a few teardrop blobs torn off the open cup (spawned
  // along the flight path with their round heads leading, tails trailing) and dashed
  // motion-blur streak lines. Positions/directions are set at step time
  // from the measured release point, so the markup only carries shapes.
  function finAirSVG() {
    let t = 57; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    const COL = ["#D8445A", "#F2A33A", "#FFF1DD", "#7A3E6B"];
    const f = v => (Math.round(v * 10) / 10).toFixed(1);
    let blobs = "";
    for (let i = 0; i < 4; i++) {
      const R = 9 + r() * 16, len = R * (1.5 + r() * 1.4);
      const td = `M0 ${f(-R * 0.95)}A${f(R)} ${f(R)} 0 1 0 0 ${f(R * 0.95)}Q${f(-len * 0.42)} ${f(R * 0.5)} ${f(-len)} 0Q${f(-len * 0.42)} ${f(-R * 0.5)} 0 ${f(-R * 0.95)}Z`;
      blobs += `<g class="tr-blob" style="opacity:0"><path d="${td}" fill="${COL[i % 4]}" stroke="#25292B" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${f(-R * 0.25)}" cy="${f(-R * 0.3)}" r="${f(R * 0.28)}" fill="#FFF" opacity=".7"/></g>`;
    }
    let streaks = "";
    for (let i = 0; i < 3; i++) {
      const L = 90 + r() * 130, W = 5 + r() * 6;
      streaks += `<path class="tr-streak" d="M${f(-L / 2)} 0L${f(L / 2)} 0" fill="none" stroke="#FFF" stroke-width="${f(W)}" stroke-linecap="round" stroke-dasharray="${f(L * 0.34)} ${f(L * 0.2)}" opacity="0"/>`;
    }
    return `<svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none" aria-hidden="true"><g class="fin-streaks">${streaks}</g><g class="fin-blobs">${blobs}</g></svg>`;
  }

  const TILES = [
    { path: "site/index.html", title: "Visit our website", sub: "Menu and the story", x: 160 },
    { path: "order/index.html", title: "Try the order app", sub: "Build your own drink", x: 710 },
    { path: "survey/index.html", title: "See our survey", sub: "What students told us", x: 1260 }
  ];
  const QA_PATH = "site/qa.html";
  const MO_DANCE = { left: 760, top: 330, width: 420, height: 540 };
  const MO_PEEK = { left: 1500, top: 790, width: 300, height: 386 };

  Deck.add({
    n: 21, stage: "cheers", title: "Finale", budget: 30,
    notes: "Role 6. Click 1: \"Enjoy your smoothie!\" — Cuethie dances holding the cup up (and keeps dancing on an ambient loop the whole slide). Click 2: Cuethie throws the cup at the audience; it splats on the glass. Click 3: the smoothie slides away and the end card says thank you with the four QR codes (website, order app, survey, Q&A). Throw the real confetti now!",
    html: (ctx) => `<div class="fin-wrap" style="position:absolute;inset:0">
      ${FinaleEnd.html(ctx)}
      <div class="mo" style="position:absolute;left:${MO_DANCE.left}px;top:${MO_DANCE.top}px;width:${MO_DANCE.width}px;height:${MO_DANCE.height}px">${ctx.art.mascot({ hold: true })}<div class="held" style="position:absolute;left:286px;top:80px;width:176px;height:290px">${ctx.art.cup()}${ctx.art.handOnCup()}</div></div>
      <h2 class="s-title thanks" style="position:absolute;left:0;right:0;top:120px;text-align:center;white-space:nowrap;font-size:138px;color:#FFF1DD;text-shadow:0 5px 0 #25292B">Enjoy your smoothie!</h2>
      <div class="fin-fly" style="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden;opacity:1">
        ${[1].map((o, i) => `<div class="fly" data-o="${o}" style="position:absolute;left:0;top:0;width:176px;height:290px;opacity:0;transform-origin:50% 50%"><div class="fly-cup">${withUniqueIds(ctx.art.cup(), "finfly")}</div></div>`).join("")}
      </div>
      <div class="fin-air" style="position:absolute;inset:0;pointer-events:none;overflow:hidden">${finAirSVG()}</div>
      <div class="fin-flash" style="position:absolute;inset:0;background:#FFF;opacity:0;pointer-events:none"></div>
      <div class="fin-splash" style="position:absolute;inset:0;pointer-events:none">${frontSplashSVG()}</div>
      </div>`,
    // Ambient dance: Cuethie keeps grooving on a ~0.5 s beat for as long as the slide is on
    // screen. Built as repeat:-1 tweens OUTSIDE the step timelines (via the engine's ambient
    // hook), so no step ending can stop it; the engine's killAll() on slide change is the
    // only thing that ends it. Parts are grouped on `.mo` (cup overlay included) so sway and
    // squash never desync the held cup, and on pivot-pointed svg groups from shared/art.js.
    // Where a step tween owns the same element/property (the entrance hop), that
    // later-created tween wins while it plays, then this loop shows through again. Skipped
    // under reduced motion and in ?print — the engine re-creates ambient in those modes.
    ambient: (el) => {
      if (window.Deck && Deck.reduceMotion) return null;
      if (location.search.indexOf("print") >= 0) return null;
      const mo = el.querySelector(".mo");
      if (!mo) return null;
      const armL = mo.querySelector(".mo-arm-l");           // free arm (arm-r grips the cup)
      const legL = mo.querySelector(".mo-leg-l"), legR = mo.querySelector(".mo-leg-r");
      const eyes = mo.querySelector(".mo-eyes");
      const shadow = mo.querySelector(".mo-shadow");
      const tl = gsap.timeline();
      // whole mascot: half-beat bounce + squash, one-beat sway (pivot near the feet)
      tl.to(mo, { y: -12, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut" }, 0)
        .to(mo, { rotation: 4, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", transformOrigin: "50% 90%" }, 0)
        .to(mo, { scaleY: 0.97, scaleX: 1.015, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut", transformOrigin: "50% 90%" }, 0);
      // shadow swells while the body is up
      if (shadow) tl.to(shadow, { scaleX: 1.14, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "110 270" }, 0);
      // free arm waves in a loose arc; the hat nods and the head/shoulders tilt a few
      // degrees on the beat (the head is the top of .mo-body, so the body itself sways —
      // the tail rides inside it, giving the swish); knees alternate, offset half a beat
      // from each other and from the body squash. Small svg pivots from shared/art.js,
      // so the held cup (inside .mo) rides along and nothing over-rotates.
      if (armL) tl.fromTo(armL, { rotation: -22 }, { rotation: 10, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "78 168" }, 0);
      const leaf = mo.querySelector(".mo-leaf"), upper = mo.querySelector(".mo-body");
      if (leaf) tl.to(leaf, { rotation: 5, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "110 62" }, 0);
      if (upper) tl.to(upper, { rotation: 3, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "110 150" }, 0);
      if (eyes) tl.to(eyes, { rotation: -2.5, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "110 100" }, 0);
      if (legL) tl.to(legL, { rotation: 9, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "96 222" }, 0);
      if (legR) tl.to(legR, { rotation: -9, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "124 222" }, 0.25);
      // a blink every ~2.4 s, as a small looping child timeline: close fast, open a
      // touch slower. (A yoyo tween with repeatDelay would wait at BOTH ends, parking
      // the eyes shut as long as they are open.)
      if (eyes) {
        const bl = gsap.timeline({ repeat: -1, repeatDelay: 2.4 });
        bl.to(eyes, { scaleY: 0.1, duration: 0.07, ease: "power2.in", svgOrigin: "110 100" })
          .to(eyes, { scaleY: 1, duration: 0.1, ease: "power2.out", svgOrigin: "110 100" });
        tl.add(bl, 0);
      }
      return tl;
    },
    steps: [
      (el) => {
        // Cuethie is on screen for this whole slide — count one appearance on entry
        // (skipped in print/PDF so a PDF build doesn't inflate the stored total).
        if (window.CueCount && location.search.indexOf("print") < 0) CueCount.bump("slide");
        gsap.set(el.querySelectorAll(".fs-main"), { scale: 0.15, opacity: 0, y: 0, svgOrigin: "960 540" });
        gsap.set(el.querySelectorAll(".fs-drop"), { scale: 0, transformOrigin: "50% 50%", opacity: 0, x: 0, y: 0 });
        gsap.set(el.querySelectorAll(".fs-streak"), { scaleX: 0, opacity: 0, transformOrigin: "0% 50%" });
        gsap.set(el.querySelectorAll(".fs-glass path"), { opacity: 0 });
        el.querySelectorAll(".fs-drip").forEach(d => gsap.set(d, { scaleY: 0.05, opacity: 0, svgOrigin: `${d.dataset.ox} ${d.dataset.oy}` }));
        const mo = el.querySelector(".mo");
        // replay safety for step 2: neutral arm, cup back in the hand, single grip
        gsap.set(mo.querySelector(".mo-arm-r"), { rotate: 0 });
        gsap.set(mo.querySelector(".held"), { opacity: 1, x: 0, y: 0, rotate: 0 });
        // ONE grip on the cup: the arm's own glove (.mo-grip) stays hidden for this
        // whole slide, so the .held overlay hand is the only hold; the long-sleeve
        // open glove (.mo-hand) only appears when the cup is thrown (step 2).
        gsap.set(mo.querySelector(".mo-grip"), { opacity: 0 });
        gsap.set(mo.querySelector(".mo-hand"), { opacity: 0 });
        return gsap.timeline()
          .add(() => Deck.ctx.sfx("cheer"))
          .from(el.querySelector(".thanks"), { scale: 0, rotate: -10, duration: 0.6, ease: "back.out(2)" })
          // one small celebratory hop — crouch, rise, land with a squash, settle. (The old
          // 360 spin and six 120 px bounces threw him upside-down and half off-screen.)
          .to(mo, { scaleY: 0.92, scaleX: 1.05, transformOrigin: "50% 90%", duration: 0.15, ease: "power2.out" }, 0.04)
          .to(mo, { y: -50, scaleY: 1.05, scaleX: 0.97, transformOrigin: "50% 90%", duration: 0.23, ease: "power2.out" }, 0.19)
          .to(mo, { y: 0, scaleY: 0.93, scaleX: 1.04, transformOrigin: "50% 90%", duration: 0.22, ease: "power2.in" }, 0.42)
          .to(mo, { scaleY: 1, scaleX: 1, transformOrigin: "50% 90%", duration: 0.2, ease: "power2.out" }, 0.66)
          .add(() => {}, 0.9);
      },
      (el) => {
        const mo = el.querySelector(".mo"), hand = mo.querySelector(".held"), arm = mo.querySelector(".mo-arm-r");
        const glove = mo.querySelector(".mo-hand"); // the arm's own open glove, hidden until release
        const wrap = el.querySelector(".fin-wrap");
        const flies = [...el.querySelectorAll(".fly")];
        const main = el.querySelector(".fs-main"), drops = el.querySelectorAll(".fs-drop");
        const rays = el.querySelectorAll(".fs-streak");
        const blobs = el.querySelectorAll(".tr-blob"), streaks = el.querySelectorAll(".tr-streak");
        const T = 0.55;      // release time (kept: the hand-measure contract below depends on it)
        const D = 0.5;       // flight time
        const hit = T + D;   // the cup fills the screen and freezes — 80 ms hit-stop
        const HIT = hit + 0.08; // the flash, shake and splat fire after the hit-stop
        const tl = gsap.timeline();
        // replay safety: the held cup starts clean, the slide unshaken and unpushed,
        // the splat hidden at its impact anchor, the single-overlay-grip state reset
        gsap.set(hand, { opacity: 1, x: 0, y: 0, rotate: 0 });
        gsap.set(glove, { opacity: 0 });
        gsap.set(mo.querySelector(".mo-grip"), { opacity: 0 });
        gsap.set(wrap, { x: 0, y: 0, scale: 1, transformOrigin: "50% 50%" });
        gsap.set(main, { opacity: 0, scale: 0.15, y: 0, svgOrigin: "960 540" });
        gsap.set(el.querySelector(".fs-slide"), { scale: 1, y: 0, svgOrigin: "960 540" });
        gsap.set(drops, { opacity: 0, scale: 0, x: 0, y: 0, transformOrigin: "50% 50%" });
        gsap.set(rays, { opacity: 0, scaleX: 0, transformOrigin: "0% 50%" });
        // the flying cup leaves the exact hand position, measured scale-aware:
        // canvas px = (client px - wrap origin) / slide scale, then offset by the
        // same translate the throw tween puts on the held cup (-168, -28)
        const wr = wrap.getBoundingClientRect();
        const hr = hand.getBoundingClientRect();
        const kx = (wr.width ? wr.width / 1920 : 1) || 1, ky = (wr.height ? wr.height / 1080 : kx) || 1;
        const C0 = { x: (hr.left - wr.left) / kx + hr.width / kx / 2 - 168, y: (hr.top - wr.top) / ky + hr.height / ky / 2 - 28 };
        const C1 = { x: C0.x - 85, y: C0.y - 55 };  // up-left arc apex
        const C2 = { x: 960, y: 540 };              // dead centre on the glass at impact
        const at = (c) => ({ x: c.x - 88, y: c.y - 145 }); // x/y so the 176x290 box centre sits on c
        // ---- anticipation: a quick counter-lean, then squash low and wind the arm back
        // behind the head in two beats so the wind-up reads; weight shifts to the back leg.
        // The overlay .held is swept through the SAME arc the arm rotates through (measured
        // about the arm pivot at svg 142,168), so arm + glove + cup read as one limb; the
        // paired hand offsets stay proportional so the cup never leaves that arc.
        tl.to(mo.querySelector(".mo-body"), { rotate: 4, scaleY: 0.97, duration: 0.1, ease: "power2.out" }, 0)
          .to(mo.querySelector(".mo-body"), { rotate: -13, scaleY: 0.89, scaleX: 1.07, duration: 0.24, ease: "power2.out" }, 0.1)
          .to(arm, { rotate: 26, duration: 0.12, ease: "power2.out" }, 0.1)
          .to(hand, { x: 19, y: 62, rotate: 26, duration: 0.12, ease: "power2.out" }, 0.1)
          .to(arm, { rotate: 55, duration: 0.14, ease: "power2.out" }, 0.22)
          .to(hand, { x: 40, y: 128, rotate: 55, duration: 0.14, ease: "power2.out" }, 0.22)
          .to(mo.querySelector(".mo-leg-l"), { rotate: -14, duration: 0.34 }, 0)
          .to(mo.querySelector(".mo-leg-r"), { rotate: 9, duration: 0.34 }, 0)
          .to(el.querySelector(".thanks"), { opacity: 0, y: -40, duration: 0.25 }, 0)
          // ---- the throw: a snap through with stretch on the way out
          .to(mo.querySelector(".mo-body"), { rotate: 10, scaleY: 1.06, scaleX: 0.96, duration: 0.14, ease: "power4.out" }, 0.4)
          .to(arm, { rotate: -72, duration: 0.14, ease: "power4.out" }, 0.4)
          .to(hand, { x: -168, y: -28, rotate: -72, duration: 0.14, ease: "power4.out" }, 0.4)
          .to(mo.querySelector(".mo-leg-l"), { rotate: 10, duration: 0.14 }, 0.4)
          .add(() => Deck.ctx.sfx("whoosh"), 0.44)
          // release: the cup overlay is gone and the open glove of the throwing arm swings
          // back down to the dance pose, empty-handed — with a short follow-through past
          // the release point before the arm recovers
          .set(hand, { opacity: 0 }, T)
          .set(glove, { opacity: 1 }, T)
          .to(arm, { rotate: -86, duration: 0.08, ease: "power3.out" }, T)
          .to(arm, { rotate: 0, duration: 0.45, ease: "power2.inOut" }, T + 0.1);
        // ---- the flight: the cup recedes on the toss while tipping into its tumble, then
        // dives at the camera growing with power3.in perspective, tumbling end over end
        // (~1.5 turns from -30° to 510°), and the last frames square up to the glass
        // (360° ≡ 0°) before the hit-stop freezes it.
        flies.forEach((f, i) => {
          const o = +f.dataset.o, lag = (flies.length - 1 - i) * 0.035;
          const t0 = T + lag, tA = t0 + 0.16, tB = t0 + 0.44;
          tl.set(f, { opacity: o, ...at(C0), scale: 1, rotate: -30, rotationX: 0, rotationY: 0, transformPerspective: 850, transformOrigin: "50% 50%", filter: "blur(0px)" }, T)
            // toss to the apex: the cup sails away, recedes, tips into the tumble
            .to(f, { ...at(C1), scale: 0.34, rotate: 95, rotationX: -12, rotationY: -22, duration: 0.16, ease: "power2.out" }, t0)
            // dive at the camera: power3.in growth, the tumble carries through the dive
            .to(f, { ...at(C2), scale: 8.8, duration: tB - tA, ease: "power3.in" }, tA)
            .to(f, { rotate: 510, rotationX: 6, rotationY: 15, duration: (tB - tA) * 0.8, ease: "power2.in" }, tA)
            // square up to the glass through the last frames, then squash into it
            .to(f, { rotate: 360, rotationX: 0, rotationY: 0, duration: 0.05, ease: "power1.out" }, tB)
            .to(f, { scaleX: 9.6, scaleY: 8.4, duration: 0.06, ease: "power2.in" }, tB)
            .to(f, { filter: i === flies.length - 1 ? "blur(5px)" : "blur(14px)", duration: D, ease: "power2.in" }, t0)
            .set(f, { opacity: 0 }, HIT + 0.01);
        });
        // lid pops off and the straw spins away (sharpest copy only); the open cup
        // is what starts shedding liquid blobs
        const lead = flies[flies.length - 1];
        const straw = lead.querySelector(".cup-straw"), lid = lead.querySelector(".cup-lid");
        if (straw) tl.set(straw, { opacity: 1, x: 0, y: 0, rotation: 0, transformOrigin: "20% 100%" }, T)
          .to(straw, { x: 90, y: -110, rotation: 560, opacity: 0, duration: 0.22, ease: "power1.in" }, T + 0.05);
        if (lid) tl.set(lid, { opacity: 1, x: 0, y: 0, rotation: 0, transformOrigin: "50% 50%" }, T)
          .to(lid, { x: -110, y: -70, rotation: -220, opacity: 0, duration: 0.24, ease: "power1.in" }, T + 0.1);
        // slight camera push during the dive, released before the shake
        tl.to(wrap, { scale: 1.045, duration: 0.28, ease: "power2.in" }, T + 0.16)
          .set(wrap, { scale: 1 }, T + 0.44);
        // liquid torn off the open cup: teardrop blobs spawn along the dive path and
        // lag/fade behind it, round heads leading, tails trailing
        const vdx = C2.x - C1.x, vdy = C2.y - C1.y, vLen = Math.hypot(vdx, vdy) || 1;
        const dir = { x: vdx / vLen, y: vdy / vLen }, ang = Math.atan2(vdy, vdx) / Math.PI * 180;
        blobs.forEach((b, i) => {
          const tfr = 0.04 + (i / blobs.length) * 0.82;
          const px = C1.x + vdx * tfr, py = C1.y + vdy * tfr;
          const sc = 0.4 + tfr * 4.2;
          const st = T + 0.17 + (i / blobs.length) * 0.22;
          tl.set(b, { x: px - dir.x * 30, y: py - dir.y * 30, scale: sc * 0.5, rotation: ang, opacity: 0.9, transformOrigin: "50% 50%" }, st)
            .to(b, { x: px + dir.x * 60, y: py + dir.y * 60, scale: sc * 1.15, opacity: 0, duration: 0.2, ease: "power1.out" }, st + 0.001);
        });
        // dashed motion-blur streaks whip along the same path
        streaks.forEach((k, i) => {
          const st = T + 0.18 + (i / streaks.length) * 0.2;
          const tfr = 0.25 + (i / streaks.length) * 0.7;
          tl.set(k, { x: C1.x + vdx * tfr, y: C1.y + vdy * tfr, rotation: ang, scaleX: 0.4, scaleY: 0.5 + (i % 3) * 0.4, opacity: 0, transformOrigin: "50% 50%" }, T)
            .to(k, { opacity: 0.55, duration: 0.05, ease: "none" }, st)
            .to(k, { scaleX: 1.5, opacity: 0, duration: 0.13, ease: "power2.out" }, st + 0.05);
        });
        // ---- impact: 80 ms freeze (nothing scheduled between hit and HIT), then one short
        // white flash (≤ 0.1 s) and a damped ±6 px shake for 0.25 s
        tl.set(el.querySelector(".fin-flash"), { opacity: 0.55 }, HIT)
          .to(el.querySelector(".fin-flash"), { opacity: 0, duration: 0.1, ease: "power1.out" }, HIT)
          .add(() => { Deck.ctx.sfx("splash"); Deck.ctx.sfx("splat"); }, HIT);
        const shake = [[-6, 4], [6, -4], [-3, 3], [2, -2], [0, 0]];
        shake.forEach((p, i) => tl.to(wrap, { x: p[0], y: p[1], duration: 0.05, ease: "none" }, HIT + 0.02 + i * 0.05));
        // wet glass: the cream fog ring and the light wipes fade in behind the splat
        tl.to(el.querySelectorAll(".fs-glass path"), { opacity: 1, duration: 0.5 }, HIT + 0.2);
        // main burst: 0.15 -> 1 with a fast back.out overshoot, then the whole splat sags
        // about 40 px over 3 s so it reads wet and heavy while the speaker talks
        tl.set(main, { opacity: 1 }, HIT)
          .fromTo(main, { scale: 0.15 }, { scale: 1, duration: 0.28, ease: "back.out(2.2)" }, HIT)
          .to(main, { y: 40, duration: 3, ease: "power1.in" }, HIT + 0.4);
        // bigger splat that keeps slowly slipping down the glass while the speaker talks
        const slide = el.querySelector(".fs-slide");
        if (slide) tl.set(slide, { scale: 1.28, y: 0, svgOrigin: "960 540" }, HIT)
          .to(slide, { y: 300, duration: 12, ease: "power1.inOut" }, HIT + 0.5);
        // splash rays fire outward along their radial axes (their inner tips stay put on
        // the splat edge), staggered one frame apart
        tl.set(rays, { opacity: 1 }, HIT)
          .to(rays, { scaleX: 1, duration: 0.32, ease: "expo.out", stagger: 0.01 }, HIT + 0.01);
        // droplets fly out ballistically: x linear, y with slight gravity for drops that
        // end below the impact point (decelerating for those that rise), a small scale pop
        tl.set(drops, { opacity: 1 }, HIT + 0.01);
        drops.forEach((d, i) => {
          const cx = +d.dataset.cx, cy = +d.dataset.cy;
          const dur = 0.4 + ((i * 7) % 9) * 0.05; // deterministic 0.4–0.8 s spread
          tl.fromTo(d, { scale: 0.15 }, { scale: 1, duration: 0.24, ease: "back.out(1.8)" }, HIT + 0.01)
            .fromTo(d, { x: (960 - cx) * 0.9 }, { x: 0, duration: dur, ease: "none" }, HIT + 0.01)
            .fromTo(d, { y: (540 - cy) * 0.85 }, { y: 0, duration: dur, ease: cy > 540 ? "power1.in" : "power2.out" }, HIT + 0.01);
        });
        // gravity drips: surface tension holds each rivulet for a staggered beat, then it
        // lengthens slowly with gravity (power1.in, ~2–3.2 s) so the splat keeps feeling
        // wet while the speaker talks before click 3. Drip 4 stalls mid-wall and oozes on.
        el.querySelectorAll(".fs-drip").forEach((g, i) => {
          const m = finDripMeta[i];
          if (!m) return;
          const dr = g.querySelector(".fs-drail"), hd = g.querySelector(".fs-dhead");
          const t0 = HIT + 0.12 + m.dl;
          const grow = 2 + (m.L / 460) * 1.2;
          const frac = m.stall || 1;
          tl.set(g, { opacity: 1, scaleY: 1 }, HIT + 0.05)
            .set(dr, { scaleY: 0.001, svgOrigin: `${m.x0} ${m.y0}` }, HIT + 0.05)
            .set(hd, { y: 0 }, HIT + 0.05)
            .to(dr, { scaleY: frac, duration: grow * (m.stall ? 0.6 : 1), ease: "power1.in" }, t0)
            .to(hd, { y: m.L * frac, duration: grow * (m.stall ? 0.6 : 1), ease: "power1.in" }, t0);
          if (m.stall) tl.to(dr, { scaleY: m.stall + 0.05, duration: 1.8, ease: "none" }, t0 + grow * 0.6 + 0.05)
            .to(hd, { y: m.L * (m.stall + 0.05), duration: 1.8, ease: "none" }, t0 + grow * 0.6 + 0.05);
        });
        // Cuethie steps out of frame, empty-handed, behind the splat
        tl.set(mo, { opacity: 0 }, HIT + 0.12);
        return tl;
      },
      (el) => FinaleEnd.step(el, Deck.ctx)
    ]
  });
})();
