/* Section transitions ("SectionFX"): one hand-drawn 1.6-3.1 s motion graphic per stage change, in the
 * crosshatch ink look, ending on a chapter card. API used by deck/engine.js enter():
 *   SectionFX.has(from, to, fn, tn)  bool — a custom scene exists for that stage pair (stages) or
 *                                    within-stage chapter break (slide numbers fn > tn, e.g. plant n:4 > n:5);
 *                                    reversed pairs (back navigation) never match
 *                                    (false for unlisted pairs and under prefers-reduced-motion / ?print)
 *   SectionFX.play(from, to, swap, ctx, fn, tn)  Promise — runs the scene; calls swap() EXACTLY ONCE while the old
 *                                    slide is fully covered, resolves once the new slide is revealed
 *   SectionFX.finish()               skip: jump the running timeline to its end (swap still fires once)
 *
 * Every scene lives in #sfx-stage: a fixed overlay whose inner box mirrors the scaled #stage (the same
 * ensure()/syncBox() approach as deck/transitions.js), so all coordinates are authored in 1920x1080 slide
 * units. Layer order inside the scene: svgBack (sun behind the hill, z1) < Kit.earth ground band (z2) <
 * Kit.sprout plant (z3) < svgFront (clouds, blender, fruit, liquid, awning, cups, z5) <
 * Kit.waterCan art (z20, appended by Kit) < chapter card (z50). All strokes boil through filter:url(#ink-boil),
 * fills are hatched through the shared #hx-* patterns. Timelines are pure GSAP; the overlay is wiped in
 * onComplete of every run.
 */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const W = 1920, H = 1080, INK = "#25292B", CREAM = "#FFF1DD";
  const CARD_IN = 0.3, HOLD = 0.18, FADE = 0.3; // chapter-card entrance / wait / reveal

  const gsap = () => window.gsap;
  const STAGE = (k) => (window.Deck && window.Deck.STAGES && window.Deck.STAGES[k]) || {};
  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) ||
    /[?&]print/.test(location.search);
  const sfx = (n) => { try { DECK_SFX && DECK_SFX(n); } catch (e) {} };
  let DECK_SFX = null; // set from ctx in play()

  // ---------- overlay (mirrors the scaled #stage, like deck/transitions.js) ----------
  let fx = null, box = null, scene = null;
  let cur = null, doSwap = null;

  function ensure() {
    if (fx) return;
    fx = document.createElement("div");
    fx.id = "sfx-stage";
    fx.style.cssText = "position:fixed;inset:0;z-index:40;pointer-events:none;display:none";
    box = document.createElement("div");
    box.style.cssText = "position:absolute;width:1920px;height:1080px;overflow:hidden;transform-origin:50% 50%;border-radius:8px";
    scene = document.createElement("div");
    scene.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden";
    box.appendChild(scene);
    fx.appendChild(box);
    document.body.appendChild(fx);
  }
  function syncBox() {
    const st = document.getElementById("stage");
    if (!st) return;
    box.style.left = "50%";
    box.style.top = st.style.top || "50%";
    box.style.transform = st.style.transform || "translate(-50%,-50%)";
  }
  function clearScene() {
    if (!scene || !gsap()) return;
    gsap().killTweensOf(scene.querySelectorAll("*"));
    gsap().killTweensOf(scene);
    scene.innerHTML = "";
    scene.removeAttribute("style");
    scene.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden";
  }
  function makeSvg(z) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));
    svg.style.cssText = `position:absolute;left:0;top:0;overflow:visible;z-index:${z};filter:url(#ink-boil)`;
    scene.appendChild(svg);
    return svg;
  }
  function ground(h, fill, z) {
    const s = window.Kit ? Kit.earth(h, fill) : "";
    if (!s) return null;
    scene.insertAdjacentHTML("beforeend", s);
    const e = scene.lastElementChild;
    e.style.zIndex = String(z);
    return e;
  }
  function plant(from, to) {
    const s = window.Kit ? Kit.sprout(from, to) : "";
    if (!s) return null;
    scene.insertAdjacentHTML("beforeend", s);
    const e = scene.lastElementChild;
    e.style.zIndex = "3";
    return e;
  }

  // ---------- small ink helpers (crosshatch look, see deck/backdrop.js) ----------
  const shade = (d, kind, op) => (window.Hatch ? Hatch.shade(d, { kind: kind || "a", op: op == null ? 0.3 : op }) : "");
  const ln = (d, w, op) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w || 4}" stroke-linejoin="round" stroke-linecap="round"${op != null ? ` opacity="${op}"` : ""}/>`;
  const rays = (cx, cy, r1, r2, n, w) => [...Array(n)].map((_, i) => {
    const a = i / n * Math.PI * 2;
    return `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}`;
  }).map(d => ln(d, w || 5, 0.55)).join("");
  const cloudPath = (x, y, s) => `M${x} ${y} q${-30 * s} 0 ${-30 * s} ${-26 * s} q0 ${-30 * s} ${34 * s} ${-30 * s} q${10 * s} ${-46 * s} ${64 * s} ${-36 * s} q${46 * s} ${-30 * s} ${84 * s} ${6 * s} q${44 * s} ${-4 * s} ${46 * s} ${34 * s} q${28 * s} ${6 * s} ${24 * s} ${34 * s} q${-2 * s} ${22 * s} ${-30 * s} ${22 * s} Z`;
  const cloud = (x, y, s, fill) => {
    const d = cloudPath(x, y, s);
    return `<g><g class="sfx-cl"><path d="${d}" fill="${fill || CREAM}"/>${shade(d, "b", 0.2)}<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g></g>`;
  };
  const sunHTML = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FBEB9A"/>${shade(`M${cx} ${cy - r} a${r} ${r} 0 1 0 0.1 0Z`, "b", 0.18)}${rays(cx, cy, r + 26, r + 74, 12)}`;

  // ---------- chapter card + shared ending (card fully shows, swap, hold, fade to the new slide) ----------
  function card(tl, at, title, line, toKey) {
    const c = document.createElement("div");
    c.id = "sfx-card";
    c.style.setProperty("--ac", STAGE(toKey).accent || "#B83A32");
    c.innerHTML = `<div class="sfx-card-in"><h2>${title}</h2><p>${line}</p></div>`;
    scene.appendChild(c);
    tl.fromTo(c, { y: 80, opacity: 0, scale: 0.93, rotation: -1.4 },
      { y: 0, opacity: 1, scale: 1, rotation: 0, duration: CARD_IN, ease: "back.out(1.6)" }, at)
      .call(() => sfx("pop"), null, at + 0.2);
    return c;
  }
  function endWithCard(tl, at, o) {
    card(tl, at, o.title, o.line, o.to);
    tl.call(doSwap, null, at + CARD_IN);                 // old slide fully covered -> reveal the new one behind the card
    tl.to(scene, { opacity: 0, duration: FADE, ease: "power2.in" }, at + CARD_IN + HOLD);
  }

  // ---------- the six scenes ----------
  const SCENES = {};

  // 1) plant -> water: the watering can waters the waiting seed; clouds roll in (no rain), the shoot answers.
  SCENES["plant>water"] = (tl) => {
    const front = makeSvg(5);
    ground(200, "#9A6A3E", 2);
    plant(0, 1);
    front.innerHTML = `${cloud(330, 170, 1.05)}${cloud(1170, 120, 1.25)}`;
    const cls = front.querySelectorAll(".sfx-cl");
    tl.add(() => sfx("whoosh"), 0.05);
    window.Kit && Kit.waterCan(scene, tl, 0.05, { y: 760 });
    window.Kit && Kit.sproutGrow(scene, tl, 0.7, true, 2);
    tl.fromTo(cls, { y: -400 }, { y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, 0.1)
      .to(scene, { backgroundColor: STAGE("water").bg, duration: 0.6, ease: "power1.inOut" }, 0.3);
    endWithCard(tl, 1.05, { title: "Grow", line: "Who we asked, and how", to: "water" });
  };

  // 2) water -> harvest: the big bucket; the bud BLOOMS; clouds part, a sun rises over the hill, everything turns gold.
  SCENES["water>harvest"] = (tl) => {
    const back = makeSvg(1);
    ground(200, "#9C6B45", 2);
    plant(5, 6);
    const hill = "M0 830 Q240 730 560 800 T1180 780 T1920 800 V1080 H0Z";
    back.innerHTML = `<g class="sfx-sun">${sunHTML(300, 150, 88)}</g>${shade(hill, "a", 0.25)}<path d="${hill}" fill="#A8D67A"/>${ln(hill, 4)}`;
    const front = makeSvg(5);
    front.innerHTML = `${cloud(1500, 150, 1.1)}${cloud(1790, 200, 1.3)}${cloud(230, 130, 0.85)}`;
    const cls = front.querySelectorAll(".sfx-cl");
    const sun = back.querySelector(".sfx-sun");
    gsap().set(sun, { y: 840 });
    tl.add(() => sfx("whoosh"), 0.05);
    window.Kit && Kit.waterCan(scene, tl, 0.1, { y: 330, big: true });
    window.Kit && Kit.sproutGrow(scene, tl, 1.35, true, 6);
    tl.fromTo(sun, { y: 840 }, { y: 0, duration: 1.1, ease: "power2.out" }, 1.15)
      .to(cls, { x: (i) => [420, 520, -320][i], duration: 0.9, ease: "power2.in" }, 1.0)
      .to(scene, { backgroundColor: STAGE("harvest").bg, duration: 1.0, ease: "power1.inOut" }, 1.4)
      .add(() => sfx("sparkle"), 1.9);
    endWithCard(tl, 2.35, { title: "Harvest", line: "What we picked", to: "harvest" });
  };

  // 3) harvest -> blend: ink fruit falls into the blender while everything turns coral in a swirl.
  SCENES["harvest>blend"] = (tl) => {
    const front = makeSvg(5);
    const jar = "M770 480 H1150 L1112 838 Q960 866 808 838Z";
    const lid = "M768 444 H1152 V476 H768Z";
    const base = "M846 846 H1074 L1098 904 Q960 922 822 904Z";
    const FRUITS = [
      { x: 900, y: 720, art: fruit.mango }, { x: 990, y: 640, art: fruit.straw },
      { x: 860, y: 590, art: fruit.banana }, { x: 1030, y: 545, art: fruit.blue }
    ];
    const drops = FRUITS.map((f, i) =>
      `<g transform="translate(${f.x} -210)"><g class="sfx-fruit">${f.art()}</g></g>`).join("");
    front.innerHTML = `
      <g class="sfx-swirl">${[420, 520, 620].map(r => `<circle cx="960" cy="540" r="${r}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="70 90" opacity=".16"/>`).join("")}</g>
      <g class="sfx-blender"><path d="${base}" fill="${INK}"/><path d="${base}" fill="url(#hx-dot)" opacity=".5"/>
        <path d="${jar}" fill="${CREAM}" opacity=".45"/><path d="${jar}" fill="url(#hx-b)" opacity=".22"/>${ln(jar, 5)}</g>
      ${drops}
      <g class="sfx-lid"><path d="${lid}" fill="#F3D9C2"/>${shade(lid, "a", 0.25)}${ln(lid, 5)}</g>`;
    const fruits = front.querySelectorAll(".sfx-fruit");
    const bl = front.querySelector(".sfx-blender");
    const sw = front.querySelector(".sfx-swirl");
    tl.add(() => sfx("whoosh"), 0.05);
    tl.to(scene, { backgroundColor: STAGE("blend").bg, duration: 0.9, ease: "power1.inOut" }, 0.1);
    tl.to(sw, { rotation: 160, duration: 1.4, ease: "power1.out", svgOrigin: "960 540" }, 0);
    FRUITS.forEach((f, i) => {
      const t = 0.2 + i * 0.18;
      tl.fromTo(fruits[i], { y: 0 }, { y: f.y + 210, duration: 0.55, ease: "power2.in" }, t)
        .to(fruits[i], { scaleY: 0.72, scaleX: 1.15, svgOrigin: "0 0", duration: 0.08, yoyo: true, repeat: 1 }, t + 0.55)
        .call(() => sfx("thunk"), null, t + 0.55);
    });
    tl.to(bl, { rotation: 2, svgOrigin: "960 900", duration: 0.07, yoyo: true, repeat: 3 }, 1.35);
    endWithCard(tl, 1.1, { title: "Blend", line: "Four Ps, in a cup", to: "blend" });
  };

  // 4) blend -> serve: the plum pour liquid rises and fills the screen (the old blend>pour scene,
  //    kept even though the pour stage is gone), then it drains away, the leaf-green field appears
  //    and the shop awning unrolls; we end on the Serve chapter card.
  const PLUM = "#6C4F9B"; // the old pour ground colour, still used for this one liquid
  SCENES["blend>serve"] = (tl) => {
    const front = makeSvg(5);
    const d = waveD();
    front.innerHTML = `<g class="sfx-liq"><path d="${d}" fill="${PLUM}"/><path d="${d}" fill="url(#hx-x)" opacity=".3"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></g>`;
    const liq = front.querySelector(".sfx-liq");
    // The awning layer sits above the liquid so the unroll reads over whatever is on screen.
    const front2 = makeSvg(6);
    front2.innerHTML = `<defs><clipPath id="sfx-awn-clip"><rect id="sfx-awn-r" x="0" y="0" width="1920" height="0"/></clipPath></defs><g clip-path="url(#sfx-awn-clip)">${awning()}</g>`;
    const rect = front2.querySelector("#sfx-awn-r");
    gsap().set(liq, { scaleY: 0, svgOrigin: "960 1080" });
    tl.add(() => sfx("whoosh"), 0.05);
    tl.to(liq, { scaleY: 1, duration: 0.95, ease: "power2.inOut" }, 0.15)
      .to(liq, { x: -80, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0.5)
      .to(scene, { backgroundColor: STAGE("serve").bg, duration: 0.55, ease: "power1.inOut" }, 1.15)
      .to(liq, { y: 1300, duration: 0.7, ease: "power2.in" }, 1.2); // the pour drains away: shop appears
    tl.to(rect, { attr: { height: 242 }, duration: 0.9, ease: "power3.out" }, 1.35);
    endWithCard(tl, 2.15, { title: "Serve", line: "Price, place, promotion", to: "serve" });
  };

  // 5) serve -> cheers: two cups swing in and clink; confetti, tada, card.
  SCENES["serve>cheers"] = (tl) => {
    const front = makeSvg(5);
    front.innerHTML = `<g class="sfx-cup">${cup("l")}</g><g class="sfx-cup">${cup("r")}</g><g class="sfx-spark">${sparkleMarkup()}</g>`;
    const cups = front.querySelectorAll(".sfx-cup");
    const sp = front.querySelector(".sfx-spark");
    tl.add(() => sfx("whoosh"), 0.02);
    tl.to(scene, { backgroundColor: STAGE("cheers").bg, duration: 0.7, ease: "power1.inOut" }, 0.05);
    tl.fromTo(cups[0], { x: -420, y: 40 }, { x: 800, y: 0, duration: 0.5, ease: "power3.out" }, 0.3)
      .fromTo(cups[1], { x: 2340, y: 40 }, { x: 1120, y: 0, duration: 0.5, ease: "power3.out" }, 0.3)
      .to(cups[0], { rotation: 22, svgOrigin: "800 700", duration: 0.16, ease: "power2.out" }, 0.95)
      .to(cups[1], { rotation: -22, svgOrigin: "1120 700", duration: 0.16, ease: "power2.out" }, 0.95)
      .call(() => sfx("thunk"), null, 1.06)
      .call(confettiBurst, null, 1.1)
      .add(() => sfx("tada"), 1.14)
      .fromTo(sp, { scale: 0, svgOrigin: "960 560", opacity: 1 }, { scale: 1, duration: 0.4, ease: "back.out(2)" }, 1.08)
      .to(sp, { opacity: 0, duration: 0.35 }, 1.5)
      .to(cups[0], { rotation: -4, y: -18, duration: 0.34, ease: "power2.inOut" }, 1.16)
      .to(cups[1], { rotation: 4, y: -18, duration: 0.34, ease: "power2.inOut" }, 1.16);
    endWithCard(tl, 1.3, { title: "Cheers", line: "What we learned", to: "cheers" });
  };

  // 6) plant:4 > 5 — within-stage chapter break ("What should we make?" -> "Why a drink?"): the meadow
  //    drops away like a curtain, a trowel of soil sweeps across digging a furrow, a seed drops in,
  //    the soil closes over it, then the "Plant the seed" chapter card. Same stage on both sides, so
  //    the backdrop stays plant-lime (no bg tween — that belongs to stage changes only).
  SCENES["plant:4>5"] = (tl) => {
    const front = makeSvg(5);
    ground(320, "#9A6A3E", 2);                       // tilled soil the furrow lives in
    const FURROW = "M420 926 Q960 966 1500 926";
    front.innerHTML = `
      <g class="sfx-fur"><path d="${FURROW}" fill="#6E4526"/>${shade(FURROW, "b", 0.45)}<path d="${FURROW}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-dasharray="12 10"/></g>
      <g class="sfx-trw" transform="translate(-380 930)">${trowel()}</g>
      <g class="sfx-seed" transform="translate(950 -150)">
        <ellipse rx="24" ry="36" fill="#8A5A2B"/><ellipse rx="24" ry="36" fill="url(#hx-a)" opacity=".35"/>
        <ellipse cx="-6" cy="-12" rx="6" ry="12" fill="#F8EBDA" opacity=".6"/>
        <ellipse rx="24" ry="36" fill="none" stroke="${INK}" stroke-width="5"/>
      </g>
      <g class="sfx-puff" opacity="0">${[[-46, -20], [38, -34], [-8, -48], [60, -6], [-64, 4]].map(p =>
        `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#8A5A2B"/>${ln(`M${p[0] - 6} ${p[1]} h12`, 3, 0.5)}`).join("")}</g>
      <g class="sfx-mnd">${lump()}</g><g class="sfx-mnd">${lump(1)}</g>`;

    // full-screen meadow in its own top layer; it falls away downward like a curtain
    const MEADOW = "M-40 640 Q300 500 660 580 T1280 560 T1980 640 V1160 H-40Z";
    let tufts = "";
    for (let i = 0; i < 27; i++) {
      const x = 50 + i * 72, y = 660 + Math.sin(i * 1.9) * 30 - Math.sin(i * 0.55) * 12; // inside the green, below the crest
      tufts += `<path d="M${x} ${y} q-9 -36 -3 -54 M${x} ${y} q11 -30 24 -40 M${x} ${y} q-22 -20 -32 -26" fill="none" stroke="#5E7A3A" stroke-width="5" stroke-linecap="round"/>`;
    }
    const meadow = makeSvg(8);
    meadow.innerHTML = `<g class="sfx-mdw"><path d="${MEADOW}" fill="#A8D67A"/>${shade(MEADOW, "a", 0.22)}<path d="${MEADOW}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${tufts}</g>`;

    const mdw = meadow.querySelector(".sfx-mdw");
    const fur = front.querySelector(".sfx-fur");
    const trw = front.querySelector(".sfx-trw");
    const seed = front.querySelector(".sfx-seed");
    const puff = front.querySelector(".sfx-puff");
    const mnds = front.querySelectorAll(".sfx-mnd");
    gsap().set(fur, { scaleX: 0, svgOrigin: "960 946" });
    gsap().set(puff, { x: 950, y: 950 });
    gsap().set(mnds[0], { x: 440, y: 948 });   // starts left of the seed
    gsap().set(mnds[1], { x: 1460, y: 948 });  // starts right of it

    tl.add(() => sfx("whoosh"), 0.05);
    tl.fromTo(mdw, { y: 0 }, { y: 1300, duration: 0.8, ease: "power3.in" }, 0.05)
      .fromTo(trw, { x: -380, rotation: -6 }, { x: 2280, rotation: 5, duration: 0.6, ease: "power1.inOut" }, 0.75)
      .fromTo(fur, { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "power2.inOut" }, 0.8)
      .fromTo(seed, { y: -150 }, { y: 940, duration: 0.42, ease: "power2.in" }, 1.25)
      .to(seed, { scaleY: 0.74, scaleX: 1.16, transformOrigin: "50% 100%", duration: 0.08, yoyo: true, repeat: 1 }, 1.67)
      .call(() => sfx("seed"), null, 1.67)
      .fromTo(puff, { opacity: 1, scale: 0.4, transformOrigin: "50% 50%" }, { scale: 1.5, duration: 0.3, ease: "power2.out" }, 1.67)
      .to(puff, { opacity: 0, duration: 0.25 }, 1.85)
      .to(mnds[0], { x: 780, duration: 0.26, ease: "power2.out" }, 1.9)
      .to(mnds[1], { x: 1120, duration: 0.26, ease: "power2.out" }, 1.9)
      .call(() => sfx("drop"), null, 2.1);
    endWithCard(tl, 2.05, { title: "Plant the seed", line: "Why a drink, why CUHK", to: "plant" });
  };

  // ---------- art: blender fruit, liquid wave, awning, cups, confetti ----------
  const fruit = {
    mango: () => {
      const d = '<g transform="rotate(-18)"><ellipse rx="56" ry="42" fill="#F29A3A"/><ellipse rx="56" ry="42" fill="url(#hx-a)" opacity=".28"/><ellipse rx="56" ry="42" fill="none" stroke="' + INK + '" stroke-width="5"/></g>' +
        '<ellipse cx="-14" cy="-10" rx="16" ry="9" fill="#F8EBDA" opacity=".55"/>' +
        '<path d="M26 -46 q16 -16 34 -12 q-12 16 -34 12Z" fill="#7F8F6A" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
      return d;
    },
    straw: () => {
      const d = "M0 -52 C44 -46 56 -10 38 28 C22 60 -22 60 -38 28 C-56 -10 -44 -46 0 -52Z";
      return `<path d="${d}" fill="#E8576B"/>${shade(d, "b", 0.25)}` +
        `<path d="M-22 -26 C-30 -10 -28 10 -18 24" fill="none" stroke="#F8EBDA" stroke-width="7" stroke-linecap="round" opacity=".5"/>` +
        [-14, 14, -4, 12, 2].map((sx, i) => `<circle cx="${sx}" cy="${[-20, -12, 8, 4, 30][i]}" r="3" fill="#F8EBDA" opacity=".85"/>`).join("") +
        `<path d="M-26 -44 Q0 -64 26 -44 L13 -28 Q0 -40 -13 -28Z" fill="#7F8F6A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
        ln(d, 5);
    },
    banana: () => {
      const d = "M-54 -4 C-40 44 40 44 54 -4 C58 6 46 56 0 56 C-46 56 -58 6 -54 -4Z";
      return `<path d="${d}" fill="#F6D45A"/>${shade(d, "a", 0.28)}` +
        `<circle cx="-52" cy="0" r="6" fill="#7A4E24"/><circle cx="52" cy="0" r="6" fill="#7A4E24"/>` +
        ln(d, 5);
    },
    blue: () => {
      return `<circle r="40" fill="#4E5F94"/><circle r="40" fill="url(#hx-a)" opacity=".3"/><circle r="40" fill="none" stroke="${INK}" stroke-width="5"/>` +
        `<path d="M-11 -6 L11 -6 M0 -17 L0 5 M-9 5 L9 -17" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".5" fill="none"/>` +
        `<circle cx="-13" cy="-15" r="7" fill="#F8EBDA" opacity=".35"/>`;
    }
  };
  function waveD() {
    const top = -14, amp = 30;
    let d = `M-260 ${(top + amp * Math.sin(-260 / 150)).toFixed(1)}`;
    for (let x = -200; x <= 2180; x += 60) d += ` L${x} ${(top + amp * Math.sin(x / 150)).toFixed(1)}`;
    d += ` L2180 ${H + 60} L-260 ${H + 60} Z`;
    return d;
  }
  function awning() {
    let stripes = "", scalls = "";
    for (let i = 0; i < 15; i++) {
      const x = i * 132;
      stripes += `<path d="M${x} 0 h132 v186 q-66 50 -132 0Z" fill="${i % 2 ? CREAM : "#B83A32"}"/>`;
      stripes += i % 2 ? shade(`M${x} 0 h132 v186 q-66 50 -132 0Z`, "b", 0.12) : shade(`M${x} 0 h132 v186 q-66 50 -132 0Z`, "a", 0.1);
      scalls += `M${x} 186 q66 50 132 0 `;
    }
    return stripes + ln("M0 2 H1920", 5) + ln(scalls, 5);
  }
  function cup(dir) {
    const d = dir === "l" ? 1 : -1;
    const body = "M-70 566 L70 566 L52 706 Q0 722 -52 706Z";
    const juice = "M-61 596 L61 596 L52 706 Q0 722 -52 706Z";
    const straw = `M${40 * d} 568 L${66 * d} 470 L${84 * d} 475 L${58 * d} 570Z`;
    return `<path d="${straw}" fill="#F6C27A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="${body}" fill="${CREAM}"/>` +
      `<path d="${juice}" fill="${dir === "l" ? "#E8576B" : "#F29A3A"}"/>` +
      `<path d="${juice}" fill="url(#hx-b)" opacity=".25"/>` +
      `<path d="${body}" fill="url(#hx-a)" opacity=".12"/>` +
      `<ellipse cx="0" cy="598" rx="60" ry="10" fill="#F8EBDA"/>` +
      `<path d="${body}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      ln("M-70 566 H70", 5);
  }
  // trowel pointing right with a scoop of soil on the blade; authored around (0,0)
  function trowel() {
    const blade = "M-30 -12 Q10 -86 150 -60 Q238 -42 232 6 Q222 44 118 44 Q28 40 -30 12Z";
    const soil = "M6 -62 Q92 -122 216 -18 Q150 8 60 2Z";
    const wood = "M-158 -18 H-56 Q-44 -18 -44 -6 V16 Q-44 28 -56 28 H-158Z";
    const ferr = "M-56 -14 H-24 V24 H-56Z";
    return `<path d="${ferr}" fill="${INK}"/>` +
      `<path d="${wood}" fill="#C98850"/>${shade(wood, "a", 0.25)}${ln(wood, 4.5)}` +
      `<path d="${blade}" fill="${CREAM}"/>${shade(blade, "b", 0.2)}${ln(blade, 5)}` +
      `<path d="${soil}" fill="#8A5A2B"/>${shade(soil, "b", 0.45)}${ln(soil, 4.5)}`;
  }
  // mound of soil that slides in to close over the seed; authored around (0,0) on the soil line
  function lump(flip) {
    const d = `M-176 6 Q-96 -${flip ? 84 : 74} -8 -${flip ? 66 : 58} Q84 -${flip ? 54 : 64} 162 10 L176 40 H-176Z`;
    const top = d.slice(0, d.indexOf(" L176"));
    return `<g${flip ? ` transform="scale(-1 1)"` : ""}><path d="${d}" fill="#9A6A3E"/>${shade(d, "b", 0.4)}${ln(top, 5)}</g>`;
  }
  function sparkleMarkup() {
    let d = "";
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      d += `M${(960 + Math.cos(a) * 26).toFixed(1)} ${(560 + Math.sin(a) * 26).toFixed(1)} L${(960 + Math.cos(a) * 56).toFixed(1)} ${(560 + Math.sin(a) * 56).toFixed(1)} `;
    }
    return `<path d="${d}" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/>` + ln(d, 4, 0.9);
  }
  function confettiBurst() {
    const c = window.confetti;
    if (!c) return; // silent fallback when canvas-confetti failed to load
    try {
      c({ particleCount: 150, spread: 80, startVelocity: 42, gravity: 0.9, ticks: 220, shapes: ["circle"],
        origin: { x: 0.5, y: 0.44 },
        colors: ["#F6C27A", "#9EC9D3", "#FFF1DD", "#9CC77F", "#EFC94C", "#25292B"] });
    } catch (e) {}
  }

  // ---------- public API ----------
  // Keys are "stageFrom>stageTo" (stage changes) or "stage:n>m" (within-stage chapter breaks,
  // forward slide order only — n>m must hold, so back navigation falls through).
  const HAS = {
    "plant>water": 1, "water>harvest": 1, "harvest>blend": 1,
    "blend>serve": 1, "serve>cheers": 1, "plant:4>5": 1
  };

  function keyOf(from, to, fn, tn) {
    if (HAS[from + ">" + to]) return from + ">" + to;
    if (fn != null && tn != null && HAS[from + ":" + fn + ">" + tn]) return from + ":" + fn + ">" + tn;
    return null;
  }

  function play(from, to, swap, ctx, fn, tn) {
    const key = keyOf(from, to, fn, tn);
    if (reduced() || !window.gsap || !key || !SCENES[key]) return Promise.resolve();
    DECK_SFX = (ctx && ctx.sfx) || null;
    ensure(); syncBox(); clearScene();
    scene.style.backgroundColor = STAGE(from).bg || "#D4EC9A";
    fx.style.display = "block";
    return new Promise(resolve => {
      let finished = false, swapped = false;
      doSwap = () => { if (swapped) return; swapped = true; try { swap && swap(); } catch (e) { console.error(e); } };
      const done = () => {
        if (finished) return;
        finished = true;
        cur = null; doSwap = null;
        clearScene();               // never leave DOM behind
        fx.style.display = "none";
        resolve();
      };
      const tl = gsap().timeline({ onComplete: done });
      cur = tl;
      try { SCENES[key](tl); }
      catch (e) { console.error(e); try { tl.progress(1, false); } catch (e2) { done(); } }
    });
  }

  function finish() {
    const tl = cur;
    if (!tl) return;
    try { tl.progress(1, false); }  // fires every .call, including swap() and onComplete -> done()
    catch (e) {}
  }

  window.SectionFX = {
    has: (from, to, fn, tn) => !!keyOf(from, to, fn, tn) && !reduced(),
    play,
    finish
  };
})();
