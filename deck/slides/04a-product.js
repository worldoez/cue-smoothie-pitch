/* 4Ps: Product, row 1 (12.2 "Ten drinks, three collections" — the merged product-menu slide).
   Script source: SCRIPT_4Ps_product_place.md. 12.2 merges the old "Three collections" cards and the
   old 12.3 coverflow into one slide: three cream cards, one per collection (groupings read live
   from content/menu.js sections/drinks, never hardcoded), each card a shelf of its OWN cut-out
   cups (assets/img/cutouts/<kebab name>.png, menu render menu.drinks[].image as fallback) with a
   small cream name label under every cup plus one small survey-share line under the name (shares
   read live from content/menu.js fruits/bases/addons pct, never typed here). Golden Hour cups are
   drawn largest (signature collection).
   Cups rise in one collection per click; the Mix Your Own bar is the last click.
   12.3 below (the autoplay coverflow) is disabled:true — kept for reference, do not delete.
   The fruit-race bars live on slide n:14, not here.
   Hatch/boil: shared/hatch.js — no hatch text or photos; boil only on svg.ink outlines. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", PAPER = "#F8EBDA";
  const DATA = () => (window.CONTENT || {}).data || {};

  // Boil just the outline svgs (never the card contents / photos / text).
  // Cards carry class "ink" too, but only svg.ink and the callout svg get the filter.
  const STYLE = `<style>
    svg.ink { filter: url(#ink-boil); }
  </style>`;

  // Four-point sparkle bullet for the Mix Your Own strip.
  const sparkle = `<svg class="ink" viewBox="0 0 48 48" width="44" height="44" style="flex:none;align-self:center;transform:translateY(-1px)" aria-hidden="true">
    <path d="M24 3 Q27 20 45 24 Q27 27 24 45 Q21 27 3 24 Q21 20 24 3Z" fill="#F6C27A" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;

  const cutout = (name) => "../assets/img/cutouts/" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".png";

  // Survey shares for ONE drink's ingredients, straight from content/menu.js pct (menu.js mirrors
  // 04_fruit / 04_base / 04_addons.csv — the shares the "Base and add-ons" slide carried). An
  // ingredient the survey never gave a share for (pct null, e.g. Watermelon) is dropped, never
  // invented — same rule as PCT() in the retired 12.3 below. Coffee Oat has no fruit, so it shows
  // only its base and add-on shares. Capped at 4 items; one short line per drink.
  const shareLine = (d) => {
    const m = ((window.CONTENT || {}).menu) || {};
    const items = [];
    const push = (list, key) => {
      const x = (list || []).find((y) => y.key === key);
      if (x && x.pct != null) items.push(x.name + " <b>" + Math.round(x.pct * 100) + "%</b>");
    };
    (d.fruits || []).forEach((k) => push(m.fruits, k));
    push(m.bases, d.base);
    (d.addons || []).forEach((k) => push(m.addons, k));
    return items.slice(0, 4).join(" + ");
  };

  // One line per collection: its three strongest survey picks across all its drinks' ingredients
  // (fruits, bases, add-ons with a real survey share), highest first. Read from content/menu.js pct.
  const colPicks = (c) => {
    const m = ((window.CONTENT || {}).menu) || {};
    const seen = {};
    (c.drinks || []).forEach((d) => {
      [[m.fruits, d.fruits || []], [m.bases, d.base ? [d.base] : []], [m.addons, d.addons || []]].forEach(([list, keys]) => {
        keys.forEach((k) => { const x = (list || []).find((y) => y.key === k); if (x && x.pct != null) seen[x.name] = x.pct; });
      });
    });
    return Object.keys(seen).sort((a, b) => seen[b] - seen[a]).slice(0, 3)
      .map((n) => n + " <b>" + Math.round(seen[n] * 100) + "%</b>").join(", ");
  };

  // Shelf of cut-out cups for one collection. Every cup is that drink's OWN transparent cut-out
  // (assets/img/cutouts/<kebab name>.png, falls back to the menu render menu.drinks[].image) —
  // never one photo repeated. Neighbouring cups overlap a little and differ in height and tilt;
  // the offsets are deterministic per position, so replays render identically. Sizes come from
  // SHELF (Golden Hour drawn largest — the signature collection).
  const SHELF = {
    // Golden Hour cup height trimmed (was 352): the share line under every name label and the slim
    // caption above the Mix Your Own bar need the vertical room, so nothing leaves the canvas or
    // overlaps the bar. Golden Hour cups stay the largest (signature collection).
    "Golden Hour": { cupW: 190, h: 300 },
    "Fruit Classics": { cupW: 158, h: 286 },
    "Morning Blends": { cupW: 148, h: 266 }
  };
  function shelf(c, cfg) {
    const k = c.drinks.length;
    const inner = cfg.colW - 52; // inside the card's 26px side padding
    const step = k > 1 ? Math.min((inner - cfg.cupW) / (k - 1), Math.round(cfg.cupW * 0.88)) : 0;
    const left0 = (cfg.colW - (cfg.cupW + (k - 1) * step)) / 2;
    const HS = [1, 0.9, 0.96, 0.87], TILT = [0, -6, 4, -3], LIFT = [0, 6, 2, 8];
    return c.drinks.map((d, i) => {
      const h = Math.round(cfg.h * HS[i % 4]);
      const fallback = d.image ? "../" + d.image : "../assets/img/cue-logo.png";
      const lw = Math.max(Math.round(step) - 8, 112);
      const share = ""; // names only on the cups; the survey shares sit once per collection (colPicks)
      return `<div class="cupu" data-i="${i}" style="position:absolute;bottom:${LIFT[i % 4]}px;left:${Math.round(left0 + i * step)}px;width:${cfg.cupW}px;height:${h}px;z-index:${i + 1}">
        <img class="cup" src="${cutout(d.name)}" alt="${d.name} cut-out"
          onerror="this.onerror=null;this.src='${fallback}'"
          style="position:absolute;left:50%;bottom:0;transform:translateX(-50%) rotate(${TILT[i % 4]}deg);height:${h}px;width:auto;max-width:120%;object-fit:contain;mix-blend-mode:multiply">
        <div style="position:absolute;top:calc(100% + 5px);left:50%;transform:translateX(-50%);box-sizing:border-box;width:${lw}px;background:${CREAM};border:3px solid ${INK};border-radius:10px;padding:4px 6px;font-size:24px;line-height:1.1;font-weight:700;text-align:center;color:${INK}">${d.name}${share ? `<div class="share" style="margin-top:3px;font-size:22px;line-height:1.18;font-weight:600;opacity:.78">${share}</div>` : ""}</div>
      </div>`;
    }).join("");
  }

  // ---------------- 12.2 Ten drinks, three collections ----------------
  // Collections and their drinks come straight from content/menu.js sections/drinks (do NOT
  // hardcode the groupings here). The one-line "what it is" copy is the slide's own (menu sections
  // carry no description field). Cup sizes per collection are the layout constants in SHELF above.
  const WHAT = {
    "Golden Hour": "Signature layered drinks: purée, cream and slush.",
    "Fruit Classics": "Familiar fruit blends — an easy first order, a safe repeat.",
    "Morning Blends": "Matcha, coffee and oats for the late-morning break."
  };
  const COLLECTIONS = () => {
    const m = ((window.CONTENT || {}).menu) || {};
    return (m.sections || []).map((s) => ({
      name: s.title,
      what: WHAT[s.title] || "",
      drinks: (m.drinks || []).filter((d) => d.section === s.title)
    }));
  };

  Deck.add({
    n: 12.2, stage: "blend", title: "Ten drinks, three collections", budget: 50,
    notes: "Ten drinks, three collections. Golden Hour is the one you photograph: layered, colourful cups you shoot for the feed. Fruit Classics is the safe first order — familiar blends everyone knows. Morning Blends is the late-morning break: matcha, coffee or oats at the 10:00 opening, before the lunch rush. None of them you? Mix Your Own — one or two fruits, a base, an add-on.",
    html: () => `<div style="position:absolute;inset:0;color:${INK}">${STYLE}
      <div class="pad" style="top:92px;bottom:56px;left:110px;right:110px;display:flex;flex-direction:column">
        <div class="s-kicker" style="color:${STRAW};font-family:var(--font-body);font-weight:600;font-size:30px">Product: the menu</div>
        <h2 class="s-title" style="font-size:96px;margin:8px 0 14px;color:${INK}">Ten drinks, three collections</h2>
        <div class="cols" style="flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:34px">
          ${COLLECTIONS().map((c, i) => {
            const cfg = SHELF[c.name] || { cupW: 150, h: 260 };
            return `<div class="col" data-i="${i}" style="position:relative;background:${CREAM};border:4px solid ${INK};border-radius:22px;padding:18px 26px 26px;display:flex;flex-direction:column;height:100%;box-sizing:border-box;box-shadow:0 10px 0 rgba(37,41,43,.16)">
              <div class="chead" style="flex:none">
                <div style="font-family:var(--font-display),Georgia,serif;font-weight:800;font-size:40px;line-height:1.05;color:${INK}">${c.name}</div>
                <div style="min-height:76px;margin-top:6px;font-size:30px;line-height:1.25;font-weight:600;color:${INK};opacity:.85">${c.what}</div>
                <div class="picks" style="margin-top:8px;font-size:28px;line-height:1.2;font-weight:600;color:${STRAW}">Survey picks: ${colPicks(c)}</div>
              </div>
              <div class="cups" style="flex:1;min-height:0;position:relative;margin-bottom:84px">
                <div style="position:absolute;left:50%;bottom:0;width:86%;height:20px;transform:translateX(-50%);border-radius:50%;background:rgba(37,41,43,.2);filter:blur(6px)"></div>
                ${shelf(c, Object.assign({ colW: 544 }, cfg))}
              </div>
            </div>`;
          }).join("")}
        </div>
        <div class="mixwrap" style="flex:none;margin-top:14px">
          <div style="display:flex;align-items:center;justify-content:center;gap:18px;background:${PAPER};border:4px solid ${INK};border-radius:14px;padding:6px 22px">
            ${sparkle}
            <span style="font-family:var(--font-display);font-weight:800;font-size:30px;color:${INK}">Mix Your Own:</span>
            <span style="padding-left:12px;font-size:30px;color:${INK}">one or two fruits + a base + an add-on</span>
          </div>
        </div>
      </div></div>`,
    steps: [
      // Step 0 (entry): the title only. Everything later is reset hidden FIRST, so a revisit after
      // a full run starts clean (replay safety). ?print runs every step to its end, so the final
      // frame is still the complete slide.
      (el) => {
        gsap.set(el.querySelectorAll(".col"), { opacity: 0, y: 0 });
        gsap.set(el.querySelectorAll(".cupu"), { opacity: 1, y: 0 });
        gsap.set(el.querySelector(".mixwrap"), { opacity: 0, y: 0 });
        const tl = gsap.timeline();
        tl.from(el.querySelector(".s-kicker"), { y: 40, opacity: 0, duration: 0.4, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".s-title"), { y: 50, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.08)
          .add(() => Deck.ctx.sfx("swoosh"), 0.12);
        return tl;
      },
      // Clicks 1-3: one collection at a time — its header pops (thunk) at 0, its own cups rise
      // in staggered 0.1 s with a pop per cup.
      ...[0, 1, 2].map((ci) => (el) => {
        const col = el.querySelector('.col[data-i="' + ci + '"]');
        const cups = col.querySelectorAll(".cupu");
        const tl = gsap.timeline();
        tl.set(col, { opacity: 1 }, 0)
          .from(col.querySelector(".chead"), { y: 24, opacity: 0, duration: 0.4, ease: "back.out(1.6)" }, 0)
          .add(() => Deck.ctx.sfx("thunk"), 0.02)
          .from(cups, { y: 110, opacity: 0, duration: 0.55, ease: "back.out(1.7)", stagger: 0.1 }, 0.12);
        cups.forEach((_, j) => tl.add(() => Deck.ctx.sfx("pop"), 0.16 + j * 0.1));
        return tl;
      }),
      // Click 4: the Mix Your Own bar rises. Final step — the slide ends fully visible.
      (el) => {
        const tl = gsap.timeline();
        tl.add(() => Deck.ctx.sfx("sparkle"), 0)
          .fromTo(el.querySelector(".mixwrap"), { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.05)
          .add(() => Deck.ctx.sfx("tada"), 0.6);
        return tl;
      }
    ]
  });

  // ---------------- 12.3 10 drinks designed (disabled — retired coverflow) ----------------
  // Switched off: the merged slide 12.2 now shows every drink once, so the coverflow repeated it.
  // Kept for reference; Deck.add skips disabled slides (engine.js), so it never renders.
  // Autoplay coverflow carousel over ALL named drinks (content/menu.js), grouped by collection in
  // menu order: Golden Hour 3, Fruit Classics 4, Morning Blends 3. Every "why it works" chip reads
  // its share straight from the survey tables in content/data.js (04_fruit / 04_base) through PCT():
  // nothing is hardcoded; a fruit or base with no share is dropped, never invented. Cut-out art:
  // assets/img/cutouts/<kebab>.png, falls back to the menu render (menu.drinks[].image).
  const MENU = () => (window.CONTENT || {}).menu || {};
  const PCT = (tbl, key) => {
    const r = (DATA()[tbl] || []).find((x) => x.key === key) || {};
    return r.pct == null ? null : Math.round(r.pct * 100);
  };
  // All named drinks in menu order, collection by collection ("Mix your own" is not a named drink).
  const ALL = () => (MENU().sections || []).flatMap((s) =>
    (MENU().drinks || []).filter((d) => d.section === s.title));
  const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // Light tint of each fruit colour, so the active card's cream stays readable under INK text.
  const PALE = { "#FFB020": "#FFE9BF", "#E8364F": "#F8DDE1", "#FF9E7A": "#FFE4D8", "#4F5BD5": "#DEDEF8", "#E8C26A": "#F7EBD2" };
  // Coverflow slots: centre, right neighbour (+500px, 0.72), left neighbour (-500px, 0.72).
  const SLOT = [
    { x: 0, sc: 1, op: 1, z: 3 },
    { x: 500, sc: 0.72, op: 0.4, z: 2 },
    { x: -500, sc: 0.72, op: 0.4, z: 2 }
  ];
  // Where card j sits while drink i is centred: rel 1 = right neighbour, rel n-1 = left neighbour,
  // every other card parks off-stage at opacity 0 — only the two immediate neighbours ever show.
  function slotFor(j, i, n) {
    const rel = ((j - i) % n + n) % n;
    if (rel === 0) return SLOT[0];
    if (rel === 1) return SLOT[1];
    if (rel === n - 1) return SLOT[2];
    return { x: rel <= n / 2 ? 940 : -940, sc: 0.5, op: 0, z: 1 };
  }
  function drinkMeta(d) {
    const frs = MENU().fruits || [], bss = MENU().bases || [];
    const fr = (d.fruits || []).map((k) => frs.find((f) => f.key === k)).filter(Boolean)
      .map((f) => ({ name: f.name, color: f.color, pct: PCT("04_fruit", f.key) }))
      .sort((a, b) => (b.pct || 0) - (a.pct || 0));
    const base = bss.find((b) => b.key === d.base) || null;
    const head = fr[0] || { name: d.name, color: "#FFB020", pct: null };
    // Chips: the drink's OWN main fruit and base with their real shares (PCT). A fruit or base the
    // survey never had a share for is dropped — no invented numbers. Coffee Oat has no fruit, so
    // it carries just its base chip.
    const chips = [];
    if (fr[0] && fr[0].pct != null) chips.push([fr[0].name, fr[0].pct]);
    if (base && PCT("04_base", base.key) != null) chips.push([base.name, PCT("04_base", base.key)]);
    return {
      drink: d,
      section: d.section,
      tint: head.color || "#FFB020",
      pale: PALE[head.color] || "#FFE9BF",
      chips
    };
  }
  function drinkCard(m, i, n) {
    const d = m.drink;
    const s = slotFor(i, 0, n); // html renders in "drink 1 active" state
    const fallback = d.image ? `../${d.image}` : "../assets/img/cue-logo.png";
    const sz = (MENU().sizes || [])[0] || { name: "Regular", oz: 16, price: 25 };
    const chips = m.chips
      .map(([label, p]) => `${label} <b>${p}%</b>`)
      .map((t) => `<span style="background:${PAPER};border:3px solid ${INK};border-radius:999px;padding:5px 20px;font-size:25px;font-weight:700;color:${INK}">${t}</span>`)
      .join("");
    return `<div class="dcard" data-i="${i}" style="position:absolute;left:680px;top:330px;width:560px;height:620px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;text-align:center;padding:22px 26px 18px;gap:10px;background:${i === 0 ? m.pale : CREAM};border:5px solid ${INK};border-radius:18px;box-shadow:0 10px 0 rgba(37,41,43,.16);transform:translateX(${s.x}px) scale(${s.sc});opacity:${s.op};z-index:${s.z}">
      <div style="flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center">
        <img src="../assets/img/cutouts/${kebab(d.name)}.png" alt="${d.name} cut-out"
          onerror="this.onerror=null;this.src='${fallback}'"
          style="max-height:100%;max-width:100%;object-fit:contain">
      </div>
      <div style="height:12px;width:120px;border-radius:999px;background:${m.tint};flex:none"></div>
      <div style="font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:56px;line-height:1;color:${INK}">${d.name}</div>
      <div style="font-size:26px;line-height:1.25;color:${INK};opacity:.85">${d.desc}</div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:8px;flex:none">
        <div style="font-size:22px;font-weight:600;color:${INK};opacity:.75">why it works</div>
        <div style="display:flex;gap:12px;justify-content:center">${chips}</div>
      </div>
      <div style="flex:none;background:${PAPER};border:3px solid ${INK};border-radius:12px;padding:8px 22px;font-size:27px;font-weight:700;color:${INK}"><b>HK$${sz.price}</b> ${sz.name} ${sz.oz} oz</div>
    </div>`;
  }
  // Tab bar state: the cream highlight slides behind the active collection's tab, the other tabs
  // dim to .45. One call drives tab + highlight off the same carousel state that drives the cards
  // and the bottom dot strip.
  function setTab(el, sec, anim) {
    const tab = el.querySelector('.tab[data-sec="' + sec + '"]');
    const hl = el.querySelector(".tabhl");
    if (!tab || !hl) return;
    el.querySelectorAll(".tab").forEach((t) =>
      gsap.to(t, { opacity: t === tab ? 1 : 0.45, duration: 0.3, ease: "power2.out" }));
    const g = { x: tab.offsetLeft + 3, width: tab.offsetWidth - 6 }; // 3px inset inside the tab border
    if (anim) gsap.to(hl, Object.assign({ duration: 0.45, ease: "power3.out" }, g));
    else gsap.set(hl, g);
  }
  // One carousel step to drink i: neighbours slide, rescale and tint (the active card takes its own
  // main-fruit pale), the glow, the tab highlight and the dot strip all follow the same state. ~0.7 s.
  function slideTo(el, i, n, metas) {
    const m = metas[i] || metas[0] || {};
    const tl = gsap.timeline();
    tl.add(() => Deck.ctx.sfx("swoosh"), 0);
    el.querySelectorAll(".dcard").forEach((c) => {
      const j = Number(c.dataset.i);
      const s = slotFor(j, i, n);
      tl.to(c, { x: s.x, scale: s.sc, opacity: s.op, duration: 0.7, ease: "power3.out" }, 0)
        .to(c, { backgroundColor: j === i ? m.pale || CREAM : CREAM, duration: 0.7, ease: "power2.out" }, 0)
        .set(c, { zIndex: s.z }, 0);
    });
    tl.to(el.querySelector(".glow"), { backgroundColor: m.tint || "#FFB020", duration: 0.7, ease: "power2.out" }, 0);
    // The tab bar follows the drink's collection: the highlight slides to that tab (a pop marks a
    // collection change), and the "drink N of 10" counter ticks.
    tl.add(() => {
      const want = (m.drink || {}).section || "";
      const bar = el.querySelector(".tabs");
      if (bar && bar.dataset.act !== want) {
        bar.dataset.act = want;
        setTab(el, want, true);
        Deck.ctx.sfx("pop");
      }
    }, 0);
    tl.add(() => {
      const c = el.querySelector(".dpct");
      if (c) c.textContent = "drink " + (i + 1) + " of " + n;
    }, 0.15);
    el.querySelectorAll(".dot").forEach((dot) => {
      const on = Number(dot.dataset.i) === i;
      tl.to(dot, { backgroundColor: on ? m.tint || INK : "transparent", scale: on ? 1.6 : 1, duration: 0.3, ease: "back.out(2)" }, 0.1);
    });
    return tl;
  }

  Deck.add({
    disabled: true, n: 12.3, stage: "blend", budget: 40,
    // The count never drifts: it is menu.drinks.length, read live (menu.js loads before the slides).
    get title() { return (MENU().drinks || []).length + " drinks designed"; },
    notes: "Ten drinks, three collections, and every named one of them is on this slide. Step 1 autoplays the coverflow through all ten, about twelve seconds; a click fast-forwards it, the next click opens the filmstrip. SAY Golden Hour: Mango Sunrise, Berry Dusk, Peach Cloud — layered cups built on mango (73%) and strawberry (60%) over yogurt (53%) or coconut milk (29%). SAY Fruit Classics: Berry Blush, Banana Boost, Peach Breeze, Blue Moon — the familiar blends over fresh milk (45%) or juice (53%). SAY Morning Blends: Matcha Banana, Coffee Oat, Berry Oat — matcha, coffee and oats for the late-morning break. Every chip on every card is a real survey share; Coffee Oat shows just its base chip because it has no fruit.",
    html: () => {
      const drinks = ALL();
      const metas = drinks.map(drinkMeta);
      const n = drinks.length;
      const bySec = (s) => drinks.map((d, i) => ({ d, i })).filter((x) => x.d.section === s);
      const tint0 = (metas[0] || {}).tint || "#FFB020"; // glow starts on drink 1
      const nAns = ((DATA()["04_fruit"] || [])[0] || {}).n_answered || Kit.nUsable();
      return `<div class="deck-12-3" style="position:absolute;inset:0;color:${INK}">${STYLE}
      <div class="pad">
        <div class="s-kicker" style="color:${STRAW}">Product: the menu</div>
        <h2 class="s-title" style="font-size:84px;margin:12px 0 0;color:${INK}">${n} drinks designed</h2>
      </div>
      <div class="glow" style="position:absolute;left:560px;top:250px;width:800px;height:720px;border-radius:200px;background:${tint0};opacity:.38;filter:blur(70px)"></div>
      <div class="tabswrap" style="position:absolute;left:0;right:0;top:244px;display:flex;justify-content:center;pointer-events:none;z-index:4">
        <div class="tabs" data-act="${drinks[0].section}" style="position:relative;display:flex;gap:26px">
          <div class="tabhl" style="position:absolute;left:0;top:3px;bottom:3px;width:0;background:${CREAM};border-radius:999px;box-shadow:0 4px 0 rgba(37,41,43,.12)"></div>
          ${(MENU().sections || []).map((s) => { const g = bySec(s.title); const dot = g.length ? drinkMeta(g[0].d).tint : "#FFB020"; return `<div class="tab" data-sec="${s.title}" style="position:relative;z-index:1;display:flex;align-items:center;gap:12px;border:4px solid ${INK};border-radius:999px;padding:12px 26px;font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:30px;line-height:1;color:${INK};background:transparent;opacity:${s.title === drinks[0].section ? 1 : 0.45}">
            <span style="width:18px;height:18px;border-radius:999px;background:${dot};border:2px solid ${INK};flex:none"></span>${s.title}
          </div>`; }).join("")}
        </div>
      </div>
      <div class="car" style="position:absolute;inset:0">${drinks.map((d, i) => drinkCard(metas[i], i, n)).join("")}</div>
      <div class="dots" style="position:absolute;left:0;right:0;top:962px;display:flex;justify-content:center;align-items:center;z-index:4">
        <div style="display:flex;align-items:center;gap:64px">
          ${(MENU().sections || []).map((s) => { const g = bySec(s.title); return `<div style="display:flex;gap:14px">${g.map((x) => `<span class="dot" data-i="${x.i}" style="width:20px;height:20px;border-radius:999px;border:3px solid ${INK};background:${x.i === 0 ? tint0 : "transparent"}"></span>`).join("")}</div>`; }).join("")}
        </div>
        <div class="dpct" style="position:absolute;left:130px;font-size:28px;font-weight:700;color:${INK}">drink 1 of ${n}</div>
      </div>
      <div class="strip" style="position:absolute;left:40px;right:40px;top:400px;display:flex;justify-content:center;gap:40px;opacity:0;pointer-events:none">
        ${(MENU().sections || []).map((s) => { const g = bySec(s.title); return `<div style="display:flex;flex-direction:column;align-items:center;gap:16px">
          <span style="background:${PAPER};border:4px solid ${INK};border-radius:999px;padding:8px 26px;font-family:Georgia,'Times New Roman',serif;font-weight:700;font-size:28px;color:${INK}">${s.title}</span>
          <div style="display:flex;gap:16px">${g.map((x) => { const fb = x.d.image ? `../${x.d.image}` : "../assets/img/cue-logo.png"; return `<div class="stile" style="display:flex;flex-direction:column;align-items:center;gap:8px;width:128px">
            <img src="../assets/img/cutouts/${kebab(x.d.name)}.png" alt="${x.d.name} cut-out" onerror="this.onerror=null;this.src='${fb}'" style="height:170px;max-width:100%;object-fit:contain">
            <div style="font-size:24px;font-weight:700;line-height:1.15;text-align:center;color:${INK}">${x.d.name}</div>
          </div>`; }).join("")}</div>
        </div>`; }).join("")}
      </div>
      <div class="source" style="color:${INK};opacity:.75">04_fruit.csv and 04_base.csv: share of ${nAns} students who picked each</div>
      </div>`;
    },
    steps: [
      (el) => {
        const drinks = ALL(), n = drinks.length, metas = drinks.map(drinkMeta);
        const tl = gsap.timeline({ repeat: 0 }); // finite run: entry + 9 glides, no repeat -1
        tl.from(el.querySelector(".s-kicker"), { y: 40, opacity: 0, duration: 0.4, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".s-title"), { y: 50, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.08)
          .from(el.querySelector(".tabswrap"), { opacity: 0, duration: 0.3, ease: "power2.out" }, 0.2)
          .add(() => setTab(el, drinks[0].section, false), 0.25)
          .from(el.querySelector(".car"), { opacity: 0, duration: 0.35, ease: "power2.out" }, 0.2)
          .from(el.querySelector(".dots"), { opacity: 0, duration: 0.3, ease: "power2.out" }, 0.3)
          .fromTo(el.querySelector('.dcard[data-i="0"]'), { y: 70 }, { y: 0, duration: 0.6, ease: "power3.out" }, 0.3)
          .add(() => Deck.ctx.sfx("pop"), 0.35);
        // Autoplay: glide drink to drink every ~1.2 s, starting after the entry beat
        // (1.0 + 8 x 1.2 + 0.7 = ~11.3 s of carouselling, ~12 s with the entry — finite, no loop).
        for (let i = 1; i < n; i++) tl.add(slideTo(el, i, n, metas), 1 + (i - 1) * 1.2);
        return tl;
      },
      // Final overview: the filmstrip is the print state, the big card fades out.
      (el) => {
        const tl = gsap.timeline();
        tl.add(() => Deck.ctx.sfx("whoosh"), 0)
          .to(el.querySelector(".car"), { opacity: 0, y: 40, duration: 0.5, ease: "power2.in" }, 0)
          .to(el.querySelector(".tabhl"), { opacity: 0, duration: 0.4, ease: "power2.in" }, 0)
          .to(el.querySelectorAll(".tab"), { opacity: 1, duration: 0.4, ease: "power2.out" }, 0)
          .to(el.querySelector(".dots"), { opacity: 0, duration: 0.4, ease: "power2.in" }, 0)
          .to(el.querySelector(".glow"), { opacity: 0, duration: 0.5, ease: "power2.in" }, 0)
          .set(el.querySelector(".car"), { visibility: "hidden" }, 0.5)
          .to(el.querySelector(".strip"), { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.55)
          .fromTo(el.querySelectorAll(".stile"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.6)", stagger: 0.05 }, 0.6)
          .add(() => Deck.ctx.sfx("tada"), 1.1);
        return tl;
      }
    ]
  });
})();
