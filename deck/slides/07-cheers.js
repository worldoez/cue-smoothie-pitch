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

  // Thrown-smoothie splat on the glass, in the deck's flat vintage ink style, kept clean
  // and readable: ONE rounded strawberry blob (a smooth lobed closed bezier) with a
  // lighter inner highlight and two white glints, 8 round ink-ringed droplets around it,
  // and 4 short gravity drips (thin wavy trail .fs-drail behind a fat sliding bulb head
  // .fs-dhead). No shards, no light beams, no bubble clutter.
  // Contract kept for the impact timeline, the ambient step and FinaleEnd.step:
  // .fs-main, .fs-drop (data-cx/cy), .fs-drip (data-ox/oy), .fs-glass paths,
  // all inside .fs-slide. finDripMeta exports each drip's anchor {x0,y0,w,L,...}
  // so the impact timeline can animate heads vs trails.
  let finDripMeta = [];
  function frontSplashSVG() {
    const INKC = "#25292B", MAIN = "#D8445A", LIGHT = "#E8708A";
    const CX = 960, CY = 520;
    const fx = (v) => (Math.round(v * 10) / 10).toFixed(1);
    const D2R = Math.PI / 180;
    let t = 91; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    // one rounded liquid blob: gentle 3- and 5-armed waves make the lobes; base(a)
    // is the deterministic edge radius so droplets and drips anchor to the outline.
    const N = 11, R = 330;
    const base = (a) => R * (0.89 + 0.22 * (0.5 + 0.3 * Math.sin(a * 3 + 1.2) + 0.12 * Math.sin(a * 5 + 4)));
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.283;
      const rr = base(a) + (r() - 0.5) * 18;
      pts.push([CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]);
    }
    let d = "M" + fx((pts[0][0] + pts[N - 1][0]) / 2) + " " + fx((pts[0][1] + pts[N - 1][1]) / 2);
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[(i + 1) % N];
      d += " Q" + fx(a[0]) + " " + fx(a[1]) + " " + fx((a[0] + b[0]) / 2) + " " + fx((a[1] + b[1]) / 2);
    }
    d += "Z";
    // body: solid strawberry, ink outline, one smooth lighter inner highlight + glints
    const body = `<g class="fs-main">
      <path d="${d}" fill="${MAIN}"/>
      <path d="${d}" fill="none" stroke="${INKC}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M${fx(CX - 170)} ${fx(CY - 110)} Q${fx(CX - 50)} ${fx(CY - 215)} ${fx(CX + 130)} ${fx(CY - 130)}" fill="none" stroke="${LIGHT}" stroke-width="28" stroke-linecap="round" opacity=".85"/>
      <circle cx="${fx(CX - 120)}" cy="${fx(CY - 55)}" r="${fx(9)}" fill="#FFF" opacity=".85"/>
      <circle cx="${fx(CX + 15)}" cy="${fx(CY - 95)}" r="${fx(6)}" fill="#FFF" opacity=".85"/>
    </g>`;
    // round droplets around the blob, each with an ink ring + white glint
    let drops = "";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + (r() - 0.5) * 0.6;
      const dist = base(a) + 100 + r() * 210;
      const cx = CX + Math.cos(a) * dist * 1.1, cy = CY + Math.sin(a) * dist * 0.92;
      if (cx < 30 || cx > 1890 || cy < 40 || cy > 1030) { i--; continue; }
      const DR = 10 + r() * 22;
      drops += `<g class="fs-drop" data-cx="${fx(cx)}" data-cy="${fx(cy)}"><circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(DR)}" fill="${MAIN}" stroke="${INKC}" stroke-width="4.5"/><circle cx="${fx(cx - DR * 0.3)}" cy="${fx(cy - DR * 0.35)}" r="${fx(DR * 0.26)}" fill="#FFF" opacity=".8"/></g>`;
    }
    // gravity drips: 4 rivulets off the blob's lower edge — thin wavy trail behind a
    // fat bulb head; drip 2 stalls mid-wall and slowly oozes (meta.stall).
    finDripMeta = [];
    let drips = "";
    [32, 68, 104, 142].forEach((deg, i) => {
      const a = deg * D2R;
      const e = base(a) - 8;
      const x0 = CX + Math.cos(a) * e, y0 = CY + Math.sin(a) * e;
      const L = Math.min(230 + r() * 190, Math.max(80, 1000 - y0));
      const m = { x0, y0, w: 11 + r() * 9, L, dx: (r() - 0.5) * 40, dl: 0.04 + i * 0.09, stall: i === 1 ? 0.5 : 0 };
      finDripMeta.push(m);
      const TW = Math.max(3.5, m.w * 0.5);
      const pd = `M${fx(m.x0)} ${fx(m.y0)}Q${fx(m.x0 + m.dx * 0.5)} ${fx(m.y0 + m.L * 0.5)} ${fx(m.x0 + m.dx)} ${fx(m.y0 + m.L)}`;
      drips += `<g class="fs-drip" data-ox="${fx(m.x0)}" data-oy="${fx(m.y0)}">`
        + `<g class="fs-drail">`
        + `<path d="${pd}" fill="none" stroke="${INKC}" stroke-width="${fx(TW + 5)}" stroke-linecap="round"/>`
        + `<path d="${pd}" fill="none" stroke="${MAIN}" stroke-width="${fx(TW)}" stroke-linecap="round"/>`
        + `<path d="${pd}" fill="none" stroke="#FFF" stroke-width="${fx(Math.max(1.6, TW * 0.3))}" stroke-linecap="round" opacity=".4" transform="translate(${fx(-TW * 0.24)} 0)"/></g>`
        + `<g class="fs-dhead"><ellipse cx="${fx(m.x0)}" cy="${fx(m.y0 + 18)}" rx="${fx(m.w * 0.62 + 4)}" ry="${fx(m.w * 0.85 + 5)}" fill="${MAIN}" stroke="${INKC}" stroke-width="3"/>`
        + `<circle cx="${fx(m.x0 - m.w * 0.22 - 2)}" cy="${fx(m.y0 + 6)}" r="${fx(Math.max(2.5, m.w * 0.16))}" fill="#FFF" opacity=".8"/></g>`
        + `</g>`;
    });
    return `<svg class="fsplash" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
      <g class="fs-slide">
        <g class="fs-drips" style="filter:url(#ink-boil)">${drips}</g>
        ${body}
        ${drops}
      </g>
      <g class="fs-glass">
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
    // Where a step tween owns the same element/property (the entrance bounce + spin), that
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
      // free arm waves; legs shuffle in opposite phase
      if (armL) tl.to(armL, { rotation: 16, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "78 168" }, 0);
      if (legL) tl.to(legL, { rotation: 5, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "96 222" }, 0);
      if (legR) tl.to(legR, { rotation: -5, duration: 0.25, yoyo: true, repeat: -1, ease: "sine.inOut", svgOrigin: "124 222" }, 0);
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
        gsap.set(el.querySelectorAll(".fs-main, .fs-drop"), { scale: 0, transformOrigin: "50% 50%", opacity: 0 });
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
          .to(mo, { y: -120, duration: 0.3, yoyo: true, repeat: 5, ease: "power2.out" }, 0)
          .to(mo, { rotate: 360, duration: 0.6, ease: "power2.inOut" }, 0.6)
          .to(mo.querySelector(".mo-arm-l"), { rotate: 120, duration: 0.15, yoyo: true, repeat: 9 }, 0)
          // the cup arm (arm-r) does NOT rotate here — the .held overlay doesn't ride a
          // group pivot, so spinning the arm would separate it from the overlay hand
          .to(mo.querySelector(".mo-body"), { scaleY: 0.94, scaleX: 1.04, duration: 0.15, yoyo: true, repeat: 11, ease: "sine.inOut" }, 0)
          .add(() => {}, 0.4);
      },
      (el) => {
        const mo = el.querySelector(".mo"), hand = mo.querySelector(".held"), arm = mo.querySelector(".mo-arm-r");
        const glove = mo.querySelector(".mo-hand"); // the arm's own open glove, hidden until release
        const wrap = el.querySelector(".fin-wrap");
        const flies = [...el.querySelectorAll(".fly")];
        const main = el.querySelector(".fs-main"), drops = el.querySelectorAll(".fs-drop");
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
        gsap.set(main, { opacity: 0, scale: 0.12, y: 0, svgOrigin: "960 520" });
        gsap.set(drops, { opacity: 0, scale: 0, x: 0, y: 0, transformOrigin: "50% 50%" });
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
        // ---- anticipation: squash low, wind the arm back behind the head, weight shifts.
        // The overlay .held is swept through the SAME arc the arm rotates through (measured
        // about the arm pivot at svg 142,168), so arm + glove + cup read as one limb.
        tl.to(mo.querySelector(".mo-body"), { rotate: -12, scaleY: 0.9, scaleX: 1.07, duration: 0.32, ease: "power2.out" }, 0)
          .to(arm, { rotate: 55, duration: 0.32, ease: "power2.out" }, 0)
          .to(hand, { x: 40, y: 128, rotate: 55, duration: 0.32, ease: "power2.out" }, 0)
          .to(mo.querySelector(".mo-leg-l"), { rotate: -14, duration: 0.32 }, 0)
          .to(mo.querySelector(".mo-leg-r"), { rotate: 9, duration: 0.32 }, 0)
          .to(el.querySelector(".thanks"), { opacity: 0, y: -40, duration: 0.25 }, 0)
          // ---- the throw: a snap through with stretch on the way out
          .to(mo.querySelector(".mo-body"), { rotate: 10, scaleY: 1.06, scaleX: 0.96, duration: 0.16, ease: "power4.out" }, 0.38)
          .to(arm, { rotate: -72, duration: 0.16, ease: "power4.out" }, 0.38)
          .to(hand, { x: -168, y: -28, rotate: -72, duration: 0.16, ease: "power4.out" }, 0.38)
          .to(mo.querySelector(".mo-leg-l"), { rotate: 10, duration: 0.16 }, 0.38)
          .add(() => Deck.ctx.sfx("whoosh"), 0.42)
          // release: the cup overlay is gone and the open glove of the throwing arm
          // swings back down to the dance pose, empty-handed
          .set(hand, { opacity: 0 }, T)
          .set(glove, { opacity: 1 }, T)
          .to(arm, { rotate: 0, duration: 0.5, ease: "power2.inOut" }, T + 0.05);
        // ---- the flight: the cup recedes on the toss, then dives at the camera with
        // power3.in growth, a tumble that unwinds, blur, a camera push — and the last
        // frames fill the screen before the hit-stop freezes it.
        flies.forEach((f, i) => {
          const o = +f.dataset.o, lag = (flies.length - 1 - i) * 0.035;
          const t0 = T + lag, tA = t0 + 0.16, tB = t0 + 0.44;
          tl.set(f, { opacity: o, ...at(C0), scale: 1, rotate: 30, rotationX: 0, rotationY: 0, transformPerspective: 850, transformOrigin: "50% 50%", filter: "blur(0px)" }, T)
            // toss to the apex: the cup sails away and recedes, top tipping back
            .to(f, { ...at(C1), scale: 0.34, rotate: 12, rotationX: -18, rotationY: -30, duration: 0.16, ease: "power2.out" }, t0)
            // dive at the camera: power3.in growth, pose carried through the dive
            .to(f, { ...at(C2), scale: 8.8, duration: tB - tA, ease: "power3.in" }, tA)
            .to(f, { rotate: -7, rotationX: 6, rotationY: 15, duration: (tB - tA) * 0.55, ease: "power2.in" }, tA)
            // settle square to the glass through the last frames, then squash into it
            .to(f, { rotate: 0, rotationX: 0, rotationY: 0, duration: 0.05, ease: "power1.out" }, tB)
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
        // white flash, a gentle damped shake, and the splat: 0.12 s overshoot to 1.16,
        // elastic settle, slow sag
        tl.set(el.querySelector(".fin-flash"), { opacity: 0.6 }, HIT)
          .to(el.querySelector(".fin-flash"), { opacity: 0, duration: 0.12, ease: "power1.out" }, HIT)
          .add(() => { Deck.ctx.sfx("splash"); Deck.ctx.sfx("splat"); }, HIT);
        const shake = [[-8, 5], [7, -6], [-4, 3], [2, -2], [0, 0]];
        shake.forEach((p, i) => tl.to(wrap, { x: p[0], y: p[1], duration: 0.05, ease: "none" }, HIT + 0.02 + i * 0.05));
        tl.set(main, { opacity: 1 }, HIT)
          .fromTo(main, { scale: 0.14 }, { scale: 1.16, duration: 0.12, ease: "power3.out" }, HIT)
          .to(main, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.55)" }, HIT + 0.12)
          .to(main, { y: 40, duration: 3.2, ease: "power1.in" }, HIT + 0.7);
        // satellite droplets fly out ballistically: x decelerating, y pulling down
        // with gravity for drops that end below the impact point
        tl.set(drops, { opacity: 1 }, HIT + 0.02);
        drops.forEach((d, i) => {
          const cx = +d.dataset.cx, cy = +d.dataset.cy;
          const dur = 0.3 + (i % 5) * 0.035, fy = (540 - cy) * 0.8;
          tl.fromTo(d, { x: (960 - cx) * 0.92, scale: 0.12 }, { x: 0, scale: 1, duration: dur, ease: "power2.out", transformOrigin: "50% 50%" }, HIT + 0.02)
            .fromTo(d, { y: fy }, { y: 0, duration: dur, ease: cy > 540 ? "power1.in" : "power2.out" }, HIT + 0.02);
        });
        // gravity drips: hidden at the tuck point under the body edge, then each
        // rivulet starts slow (surface tension: power1.in), accelerates, and runs at
        // near-constant speed (ease none) to the bottom; the trail stays behind the
        // sliding bulb. Drip 2 stalls mid-wall and slowly oozes.
        el.querySelectorAll(".fs-drip").forEach((g, i) => {
          const m = finDripMeta[i];
          if (!m) return;
          const dr = g.querySelector(".fs-drail"), hd = g.querySelector(".fs-dhead");
          const t0 = HIT + 0.12 + m.dl, d1 = 0.42 + (i % 4) * 0.08, frac = m.stall || 0.3;
          tl.set(g, { opacity: 1, scaleY: 1 }, HIT + 0.05)
            .set(dr, { scaleY: 0.001, svgOrigin: `${m.x0} ${m.y0}` }, HIT + 0.05)
            .set(hd, { y: 0 }, HIT + 0.05);
          tl.to(dr, { scaleY: frac, duration: d1, ease: "power1.in" }, t0)
            .to(hd, { y: m.L * frac, duration: d1, ease: "power1.in" }, t0);
          if (m.stall) {
            // stalled bead keeps creeping for a couple more seconds
            tl.to(dr, { scaleY: frac + 0.04, duration: 2.4, ease: "none" }, t0 + d1 + 0.05)
              .to(hd, { y: m.L * (frac + 0.04), duration: 2.4, ease: "none" }, t0 + d1 + 0.05);
          } else {
            const d2 = 1.3 + (m.L / 480) * 1.9;
            tl.to(dr, { scaleY: 1, duration: d2, ease: "none" }, t0 + d1)
              .to(hd, { y: m.L, duration: d2, ease: "none" }, t0 + d1);
          }
        });
        // wet glass: a faint sheen appears on the "screen"
        tl.to(el.querySelectorAll(".fs-glass path"), { opacity: 1, duration: 0.5 }, HIT + 0.2)
          // Cuethie steps out of frame, empty-handed, behind the splat
          .set(mo, { opacity: 0 }, HIT + 0.12);
        return tl;
      },
      (el) => FinaleEnd.step(el, Deck.ctx)
    ]
  });
})();
