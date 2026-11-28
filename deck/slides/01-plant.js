/* Stage 1: PLANT THE SEED (Role 1) — slides 1–6 */
(function () {
  const B = () => CONTENT.brand;

  // Load the cel-line boil filter if the deck hasn't already. Idempotent.
  if (!document.getElementById("cue-boil-defs") && !window.__boilRequested) {
    window.__boilRequested = true;
    const s = document.createElement("script");
    s.src = "../shared/boil.js";
    document.head.appendChild(s);
  }

  // Seeded random so the splat looks identical every time (and in the PDF).
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  function blobPath(cx, cy, r, pts, seed, wob = 0.35) {
    const rand = rng(seed), p = [];
    for (let i = 0; i < pts; i++) { const a = (i / pts) * Math.PI * 2, rr = r * (1 - wob / 2 + rand() * wob); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    let d = `M${(p[0][0] + p[pts - 1][0]) / 2} ${(p[0][1] + p[pts - 1][1]) / 2}`;
    for (let i = 0; i < pts; i++) { const a = p[i], b = p[(i + 1) % pts]; d += ` Q${a[0]} ${a[1]} ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; }
    return d + "Z";
  }
  function splatSVG() {
    const rand = rng(7);
    let drops = "";
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2, d = 380 + rand() * 520, r = 14 + rand() * 46;
      drops += `<circle class="sp-drop" cx="${960 + Math.cos(a) * d}" cy="${540 + Math.sin(a) * d * 0.7}" r="${r}" fill="${i % 3 ? "#E3B23C" : "#B5506A"}"/>`;
    }
    let drips = "";
    for (let i = 0; i < 9; i++) { const x = 640 + i * 80 + rand() * 30, w = 26 + rand() * 26; drips += `<rect class="sp-drip" x="${x}" y="560" width="${w}" height="${180 + rand() * 300}" rx="${w / 2}" fill="#E3B23C"/>`; }
    return `<svg class="splat" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true">
      <g class="sp-main" style="transform-origin:960px 540px">
        ${drips}
        <path d="${blobPath(960, 520, 470, 22, 3, 0.6)}" fill="#E3B23C"/>
        <path d="${blobPath(930, 520, 330, 16, 11, 0.5)}" fill="#EBCDB1"/>
        <path d="${blobPath(1010, 470, 190, 12, 5, 0.5)}" fill="#B5506A" opacity=".9"/>
        <ellipse cx="840" cy="400" rx="70" ry="30" fill="#F8EBDA" opacity=".7" transform="rotate(-25 840 400)"/>
      </g>
      ${drops}
    </svg>`;
  }

  // Walk cycle: legs swing, body bobs. Returns a repeating timeline (kill when done).
  function walkCycle(mo, cycles = 6) {
    return gsap.timeline({ repeat: cycles - 1 })
      .to(mo.querySelector(".mo-leg-l"), { rotate: 22, duration: 0.18, ease: "sine.inOut" }, 0)
      .to(mo.querySelector(".mo-leg-r"), { rotate: -22, duration: 0.18, ease: "sine.inOut" }, 0)
      .to(mo.querySelector(".mo-body"), { y: -8, duration: 0.18, ease: "sine.out" }, 0)
      .to(mo.querySelector(".mo-leg-l"), { rotate: -22, duration: 0.18, ease: "sine.inOut" }, 0.18)
      .to(mo.querySelector(".mo-leg-r"), { rotate: 22, duration: 0.18, ease: "sine.inOut" }, 0.18)
      .to(mo.querySelector(".mo-body"), { y: 0, duration: 0.18, ease: "sine.in" }, 0.18)
      .add(() => Deck.ctx.sfx("step"), 0.1);
  }
  // Ambient idle: barely-there breathing, one slow cycle every 8 s.
  const idle = (mo) => gsap.timeline({ repeat: -1, yoyo: true })
    .to(mo.querySelector(".mo-body"), { y: -4, duration: 4, ease: "sine.inOut" }, 0)
    .to(mo.querySelector(".mo-leaf"), { rotate: 4, duration: 4, ease: "sine.inOut" }, 0);

  const sceneBG = `<div style="position:absolute;inset:0;background:#F8EBDA"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:190px;background:#EBCDB1"></div>
    <div class="sun" style="position:absolute;right:180px;top:120px;width:170px;height:170px;border-radius:50%;background:transparent;border:2px solid #25292B"></div>
    <svg style="position:absolute;left:0;bottom:190px;width:100%" viewBox="0 0 1920 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 Q240 30 480 90 T960 70 T1440 90 T1920 50 V120Z" fill="#F2D9C2" stroke="#25292B" stroke-width="2"/></svg>`;

  Object.assign(Kit, { splatSVG, walkCycle, idle, sceneBG, blobPath });

  // Slides 1-3 (brand opener, Cuethie, the spill) now live in 00-opener.js (one scene, crosshatch).

  // ---------------- 4. Let's grow something new + professor's order ----------------
  Deck.add({
    n: 4, stage: "plant", title: "Let's grow something new", budget: 40, usesOrder: true,
    notes: "Hand the phone to the professor (order app already open).\n\"Professor, you're our first customer. Build your smoothie as we go: we'll reveal it at the end of Blend.\"\nPress R any time to pull in the newest order.",
    html: (ctx) => `
      <div class="pad" style="inset:80px 130px 90px">
        <h2 class="s-title big" style="font-size:150px;color:#25292B;line-height:.92">${Kit.splitLetters("Let's grow", "w")}<br>${Kit.splitLetters("something new.", "w")}</h2>
        <div style="position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 440px 600px;gap:70px;align-items:end">
          <p class="s-sub ask" style="color:#25292B;opacity:1;font-size:44px;max-width:15ch;margin:0">What should we make? <b style="color:#B83A32">You decide.</b> Scan to place Order #1.</p>
          <div class="qrbox" style="text-align:center;color:#25292B"><a href="../order/index.html?room=${CueOrders.room()}" target="_blank" rel="noopener" data-interactive style="display:block;padding:14px;background:#FFF1DD;border:5px solid #25292B;border-radius:22px;transform:rotate(-2deg)">${Kit.qrSVG(Kit.siteURL("order/index.html?room=" + CueOrders.room()), 380)}</a><div style="font-weight:700;font-size:30px;margin-top:14px">Scan to order</div></div>
          <div class="order-card oc" style="position:relative;width:600px">${Kit.orderCardHTML(null, ctx)}</div>
        </div>
      </div>`,
    onOrder: (el, o, ctx) => { const c = el.querySelector(".oc"); if (c) c.innerHTML = o.source === "example" ? `<div class="who">Order #1</div><h4>Waiting for the next order…</h4><div class="src">It appears here the moment it's placed</div>` : Kit.orderCardHTML(o, ctx); },
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".qrbox, .oc, .ask"), { opacity: 0, y: 40 });
        return gsap.timeline()
          .add(() => Deck.ctx.sfx("pop"))
          .from(el.querySelectorAll(".big .w"), { y: 110, opacity: 0, rotate: 6, duration: 0.55, ease: "back.out(1.7)", stagger: 0.035 });
      },
      (el) => gsap.timeline()
        .to(el.querySelector(".ask"), { opacity: 1, y: 0, duration: 0.4 })
        .to(el.querySelector(".qrbox"), { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.15)
        .to(el.querySelector(".oc"), { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.3)
    ]
  });

  // ---------------- 5. The seed: our idea + Booster Juice ----------------
  Deck.add({
    n: 5, stage: "plant", title: "The seed: our idea", budget: 45,
    notes: "Role 1: who we are and the idea.\nThe inspiration: Booster Juice, a Canadian chain built on fresh smoothies with optional \"boosters\" — the add-a-shot idea CUE keeps.",
    html: () => `
      <div style="position:absolute;inset:0;color:#25292B">
      ${Kit.earth(200, "#B98050")}
      <svg class="plant boil" viewBox="0 0 400 600" style="position:absolute;right:300px;bottom:130px;width:400px;height:600px;overflow:visible" aria-hidden="true">
        <ellipse class="hole" cx="200" cy="520" rx="70" ry="16" fill="#25292B" opacity=".18"/>
        <path class="stem" d="M200 520 C200 430 190 380 205 300" stroke="#25292B" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path class="leaf1" d="M203 340 C150 300 120 320 110 350 C150 370 180 360 203 340Z" fill="#F2D9C2" stroke="#25292B" stroke-width="2" stroke-linejoin="round"/>
        <path class="leaf2" d="M205 300 C250 240 300 250 310 280 C270 310 235 315 205 300Z" fill="#EBCDB1" stroke="#25292B" stroke-width="2" stroke-linejoin="round"/>
        <ellipse class="seed" cx="200" cy="510" rx="22" ry="30" fill="#25292B"/>
      </svg>
      <div class="pad">
        <div class="s-kicker">Plant the seed</div>
        <h2 class="s-title tt" style="font-size:96px;margin:8px 0 28px;max-width:14ch">It started with one idea.</h2>
        <ul class="points pp" style="max-width:26ch">
          <li><span>Campus drinks are <b>canteen tea and vending cans</b>. Fresh fruit is hard to find.</span></li>
          <li><span>Inspired by <b>Booster Juice</b>, Canada's fresh-smoothie-and-boosters chain.</span></li>
          <li><span>Our question: would CUHK students buy one, and <b>which one</b>?</span></li>
        </ul>
      </div>
      </div>`,
    steps: [
      (el) => {
        gsap.set(el.querySelectorAll(".pp li"), { opacity: 0, x: -30 });
        gsap.set(el.querySelector(".stem"), { strokeDasharray: 260, strokeDashoffset: 260 });
        gsap.set(el.querySelectorAll(".leaf1, .leaf2"), { scale: 0, transformOrigin: "100% 100%" });
        return gsap.timeline()
          .from(el.querySelector(".tt"), { y: 40, opacity: 0, duration: 0.5, ease: "power2.out" })
          .from(el.querySelector(".seed"), { y: -900, duration: 0.7, ease: "power2.in" }, 0.1)
          .add(() => Deck.ctx.sfx("seed"), 0.5)
          .to(el.querySelector(".seed"), { scaleY: 0.4, y: 14, duration: 0.3 }, 0.95)
          .to(el.querySelector(".stem"), { strokeDashoffset: 0, duration: 1.0, ease: "power2.out" }, 1.05)
          .to(el.querySelector(".leaf1"), { scale: 1, duration: 0.5, ease: "power2.out" }, 1.55)
          .to(el.querySelector(".leaf2"), { scale: 1, duration: 0.5, ease: "power2.out" }, 1.75)
          .add(() => Deck.ctx.sfx("pop"), 1.7);
      },
      (el) => gsap.timeline().to(el.querySelectorAll(".pp li"), { opacity: 1, x: 0, stagger: 0.15, duration: 0.35, ease: "power2.out" })
    ]
  });

  // ---------------- 5.5. Why CUHK, why now (external facts, no survey numbers) ----------------
  Kit.content({
    n: 5.5, stage: "plant", title: "Why CUHK, why now", kicker: "Background", budget: 40,
    visual: { stat: "~25,000", label: "people on campus every day" },
    points: [
      "The old YIA café sold smoothies at <b>HK$25</b> — it closed.",
      "CC Kunkle is tea-led: <b>0</b> smoothie stalls on campus now.",
      "Health drinks grow <b>4.9%</b> a year across Hong Kong and the GBA."
    ],
    source: "CUHK Facts & Figures (factsfigures.cuhk.edu.hk); CUHK Finance Office outlet list (fno.cuhk.edu.hk) + our interviews; CRI report (4.9%/yr to 2028); Euromonitor; C&SD 2025",
    notes: "Role 1. CUHK counts 18,438 undergraduates, 4,650 postgraduates and 8,990 staff — roughly 25,000–32,000 people on campus daily, and none of them can buy a fresh smoothie today. The old YIA café sold them at about HK$25 and closed (CUHK Finance Office outlet list + our interviews); CC Kunkle (A Nice Gift), the only branded hand-shake chain on campus, is tea-led. The cold-pressed juice / health-drink market in the GBA + Hong Kong grows about 4.9% a year to 2028 (CRI), and HK shoppers pay a premium for perceived health benefits (Euromonitor). Sha Tin is HK's most populous district — 687,300 people — but only 7.7% are aged 15–24 (C&SD 2025): the youth market is the campus itself, not the district."
  });

  // ---------------- 6. Competition on campus ----------------
  const shopNames = { canteens: "Canteens", vending: "Vending machines", uc_boba: "UC bubble tea", tuck_shop: "Tuck shops", cafe_tolo: "Café Tolo", cc_kunkle: "Kunkle (CC)" };
  const shopPct = (key) => Kit.pct(((CONTENT.data["02_shops_used"] || []).find(r => r.shop === key) || { share: 0 }).share);
  const shops = () => (CONTENT.data["02_shops_used"] || []).filter(r => shopNames[r.shop]).slice(0, 6)
    .map((r, i) => ({ label: shopNames[r.shop], value: r.share, hl: i === 0 }));
  Kit.content({
    n: 6, stage: "plant", title: "Where students drink now", kicker: "Competition", budget: 60,
    visual: { bars: shops() },
    points: [
      `<b>${shopPct("canteens")}</b> use canteens and <b>${shopPct("vending")}</b> vending machines.`,
      "Usual spend today is only <b>HK$10</b>: cheap, not fresh.",
      "No smoothie stand since the old <b>YIA café</b> closed."
    ],
    source: `02_shops_used.csv, 03_price_summary.csv (n = ${Kit.nUsable()})`,
    notes: "Role 1. Shares are the share of respondents who used each shop. No outlet on campus sells smoothies or fresh fruit today: the old YIA café sold them at about HK$25 and closed (our interviews + CUHK Finance Office outlet list). CC Kunkle (A Nice Gift), the only branded hand-shake drink chain on campus, is tea-led — no smoothies."
  });
})();
