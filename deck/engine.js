/* CUE deck engine.
 *
 * A slide is registered with Deck.add({...}):
 *   n        slide number (sort order)
 *   stage    "plant" | "water" | "harvest" | "blend" | "serve" | "cheers"
 *   title    short title (grid, notes, print)
 *   budget   RELATIVE weight of this slide inside its section (timer).
 *            Section totals are planned in the toolbar menu ("Section timing", T).
 *   notes    speaker notes (N key)
 *   html     markup string or function(ctx) -> string, placed inside .slide
 *   steps    array of functions (el, ctx) -> gsap timeline | void.
 *            steps[0] plays on entry; each Next click plays the next one.
 *            If a step is still animating, Next fast-forwards it instead.
 *   ambient  optional (el, ctx) -> timeline that loops while on the slide
 *   usesOrder  true -> the latest order is fetched on entry; onOrder(el, order, ctx) is called
 *   music    loop key for this slide (defaults to its stage); "brand" plays the brand song
 *   interactive  true -> clicks on the slide do NOT advance (e.g. the dart throw)
 *
 * ctx = { $, $$, sfx, order, data, menu, brand, gsap, art }
 */
(function () {
  // Printed-label palette (see base.css tokens): charcoal / peach grounds alternate;
  // accents are straw-red or one muted product colour. Keys and shape are stable — slides read them.
  const STAGES = {
    // v3: each section is its own colour world (the logo stays charcoal + peach).
    // Intro reuses the spring-lime palette on purpose: it is the prologue of the
    // same world, but it gets its own clock and its own stage name.
    intro:   { name: "Intro",          bg: "#D4EC9A", fg: "#25292B", accent: "#B83A32" }, // spring lime, prologue
    plant:   { name: "Plant the seed", bg: "#D4EC9A", fg: "#25292B", accent: "#B83A32" }, // spring lime
    water:   { name: "Water & grow",   bg: "#9EC9D3", fg: "#1F2B33", accent: "#B83A32" }, // rain sky
    harvest: { name: "Harvest",        bg: "#EFC94C", fg: "#25292B", accent: "#B83A32" }, // golden field
    blend:   { name: "Blend",          bg: "#EE8A78", fg: "#25292B", accent: "#B83A32" }, // coral (no transition sfx — the blender sound belongs to the blending slide, not the wipe)
    // "pour" was removed: its reveal slide now lives at the end of serve (blend>serve is one SectionFX scene).
    serve:   { name: "Serve",          bg: "#9CC77F", fg: "#25292B", accent: "#B83A32" }, // leaf green
    cheers:  { name: "Cheers",         bg: "#B83A32", fg: "#FFF1DD", accent: "#F6C27A" }  // straw red party
  };
  // Slides trimmed for time: a quiet pointer to where the detail now lives (the product website).
  const MORE_ON_SITE = {
    9.5: "More on our website: the survey results",
    10: "More on our website: the survey results",
    10.5: "More on our website: the survey results",
    11: "More on our website: the survey results",
    11.2: "More on our website: the survey results",
    11.5: "More on our website: the survey tests",
    12.2: "More on our website: the full menu",
    13.5: "More on our website: opening hours and where to find us",
    17.5: "More on our website: the full menu and prices",
    19.8: "More on our website: how we will test it"
  };
  const W = 1920, H = 1080;
  const slides = [];
  let idx = -1, stepIdx = 0, currentTl = null, ambientTl = null, busy = false;
  let started = null, stageStart = {}, timerHandle = null;
  const params = new URLSearchParams(location.search);
  const PRINT = params.has("print");

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const ctx = {
    $, $$, gsap: window.gsap, art: window.CueArt,
    get data() { return window.CONTENT.data; },
    get menu() { return window.CONTENT.menu; },
    get brand() { return window.CONTENT.brand; },
    order: null,
    sfx: (n) => window.DeckAudio && window.DeckAudio.sfx(n),
    stages: STAGES,
    pct: (x) => Math.round(x * 100) + "%",
    fruit: (k) => window.CONTENT.menu.fruits.find(f => f.key === k),
    base: (k) => window.CONTENT.menu.bases.find(f => f.key === k),
    addon: (k) => window.CONTENT.menu.addons.find(f => f.key === k),
    size: (k) => window.CONTENT.menu.sizes.find(f => f.key === k)
  };

  // ---------- layout ----------
  function fit() {
    const stage = $("#stage"); if (!stage || PRINT) return;
    const bar = document.fullscreenElement ? 0 : $("#toolbar").offsetHeight;
    const s = Math.min(innerWidth / W, (innerHeight - bar) / H);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
    stage.style.top = `${(innerHeight - bar) / 2}px`;
  }

  // ---------- slide lifecycle ----------
  function render(i, slideEl) {
    const s = slides[i], st = STAGES[s.stage] || STAGES.plant;
    slideEl.className = `slide stage-${s.stage}`;
    slideEl.style.setProperty("--bg", st.bg); slideEl.style.setProperty("--fg", st.fg); slideEl.style.setProperty("--accent", st.accent);
    slideEl.dataset.n = s.n;
    slideEl.innerHTML = typeof s.html === "function" ? s.html(ctx) : (s.html || "");
    if (window.Backdrop && s.backdrop !== false) slideEl.insertAdjacentHTML("afterbegin", Backdrop.html(s.stage, { dry: !!s.dry }));
    rig(slideEl);
    // "More on our website" pill for trimmed slides (inside the slide element, so it clears on slide change)
    slideEl.querySelectorAll(".more-pill").forEach(p => p.remove());
    const moreLabel = MORE_ON_SITE[s.n];
    if (moreLabel) {
      const pill = document.createElement("div");
      pill.className = "more-pill";
      pill.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a13.5 13.5 0 0 1 0 18"/><path d="M12 3a13.5 13.5 0 0 0 0 18"/></svg><span>' + moreLabel + '</span>';
      slideEl.appendChild(pill);
    }
    return slideEl;
  }

  // Give every mascot part its pivot point (SVG transform origins).
  const PIVOTS = { ".mo-leg-l": "96 222", ".mo-leg-r": "124 222", ".mo-arm-l": "78 168", ".mo-arm-r": "142 168",
    ".mo-body": "110 150", ".mo-leaf": "110 62", ".mo-eyes": "110 100", ".mo-hand-cup": "197 119" };
  function rig(root) {
    root.querySelectorAll(".mo-root").forEach(mo => {
      for (const [sel, o] of Object.entries(PIVOTS)) mo.querySelectorAll(sel).forEach(p => gsap.set(p, { svgOrigin: o }));
    });
  }

  function killAll() {
    if (currentTl) { currentTl.kill(); currentTl = null; }
    if (ambientTl) { ambientTl.kill(); ambientTl = null; }
    const el = $("#slide"); if (el) gsap.killTweensOf(el.querySelectorAll("*"));
    window.DeckAudio && DeckAudio.killFx && DeckAudio.killFx(); // leaving a slide cuts lingering one-shots
  }

  function playStep(k, instant) {
    const s = slides[idx], el = $("#slide");
    const fn = s.steps && s.steps[k]; if (!fn) return;
    const tl = fn(el, ctx);
    currentTl = tl && tl.progress ? tl : null;
    if (instant && currentTl) currentTl.progress(1);
    stepIdx = k;
    updateUI();
  }

  async function enter(i, { toEnd = false, transition = true } = {}) {
    if (i < 0 || i >= slides.length || busy) return;
    const prevStage = idx >= 0 ? slides[idx].stage : null;
    const prevN = idx >= 0 ? slides[idx].n : null;
    const s = slides[i];
    const stageChange = prevStage !== null && prevStage !== s.stage;
    busy = true;
    let swapped = false;
    const swap = () => {
      if (swapped) return; swapped = true;
      killAll();
      idx = i; stepIdx = 0;
      render(i, $("#slide"));
      // Section clocks FOLLOW the presenter: every arrival in a new section (forward,
      // back, or a toolbar jump) starts that section's clock at this moment, so the
      // chip and drip cup always read the section you are actually standing in.
      if (started && stageChange) {
        stageStart[s.stage] = Date.now();
        warned = {}; // a re-entered section can warn again from its new start time
        toast(`${STAGES[s.stage] ? STAGES[s.stage].name : s.stage}: ${fmt(stageBudget(s.stage))} planned for this section`);
      } else if (!stageStart[s.stage] && started) stageStart[s.stage] = Date.now();
      if (s.ambient && !toEnd) ambientTl = s.ambient($("#slide"), ctx);
      if (s.ambient && toEnd) { ambientTl = s.ambient($("#slide"), ctx); }
      if (toEnd) { // instant replay of every step: silence the blast of all step sounds at once
        window.DeckAudio && DeckAudio.holdFx && DeckAudio.holdFx(true);
        try { for (let k = 0; k < (s.steps || []).length; k++) playStep(k, true); }
        finally { window.DeckAudio && DeckAudio.holdFx && DeckAudio.holdFx(false); }
      }
      else playStep(0);
      if (s.usesOrder) refreshOrder(false);
      if (window.DeckAudio) DeckAudio.loop(s.music || s.stage, s.musicVol, s.musicDuck);
      history.replaceState(null, "", "#" + s.n);
      updateUI();
      if (window.Transitions && !PRINT) Transitions.onEnter(s.n, i);
    };
    try {
      const T = window.Transitions, calm = reduceMotion();
      // SectionFX fires for a stage change, and (via the slide numbers) for a within-stage
      // chapter break such as plant n:4 > n:5; back navigation gives a reversed pair, so it stays off.
      if (transition && prevStage !== null && !calm && window.SectionFX && SectionFX.has(prevStage, s.stage, prevN, s.n)) await SectionFX.play(prevStage, s.stage, swap, ctx, prevN, s.n);
      else if (transition && stageChange && !calm && T && T.has(s.stage)) await T.stage(s.stage, swap);
      else if (transition && stageChange && !calm) await liquidWipe(STAGES[s.stage], swap);
      else if (transition && idx >= 0 && !calm && T) await T.push(swap, toEnd ? -1 : 1);
      else if (transition && idx >= 0) await softSwap(swap, toEnd ? -1 : 1, calm);
      else swap();
    } catch (e) { console.error(e); }
    finally { swap(); busy = false; }
  }
  const reduceMotion = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  // Presenter pressed a key mid-transition: jump it to its end (swap still runs) and release `busy`.
  function skipTransition() { window.DeckAudio && DeckAudio.killFx && DeckAudio.killFx(); if (window.SectionFX && SectionFX.finish) SectionFX.finish(); if (window.Transitions) Transitions.finish(); }

  // Stage change: one hairline sweeps down the screen in 350 ms while the slide swaps under it.
  function liquidWipe(st, mid) {
    return new Promise(res => {
      const w = $("#wipe");
      w.style.background = st.fg;
      ctx.sfx("whoosh"); if (st.sfx) ctx.sfx(st.sfx);
      const tl = gsap.timeline({ onComplete: res });
      tl.set(w, { display: "block", top: 0, opacity: 1 })
        .to(w, { top: "55%", duration: 0.15, ease: "power2.in" })
        .add(mid)
        .to(w, { top: "100%", duration: 0.2, ease: "power2.out" })
        .set(w, { display: "none" });
    });
  }
  function softSwap(mid, dir, calm) {
    return new Promise(res => {
      const el = $("#slide");
      gsap.timeline({ onComplete: res })
        .to(el, { opacity: 0, x: calm ? 0 : -18 * dir, duration: 0.15, ease: "power1.in" })
        .add(mid)
        .fromTo(el, { opacity: 0, x: calm ? 0 : 18 * dir }, { opacity: 1, x: 0, duration: 0.2, ease: "power2.out" });
    });
  }

  function next() {
    if (busy) { skipTransition(); return; }
    window.DeckAudio && DeckAudio.unlock();
    if (!started) startTimer();
    if (currentTl && currentTl.isActive()) { window.DeckAudio && DeckAudio.killFx && DeckAudio.killFx(); currentTl.progress(1); return; }
    const s = slides[idx];
    if (s.steps && stepIdx < s.steps.length - 1) { playStep(stepIdx + 1); return; }
    enter(idx + 1);
  }
  function prev() {
    if (busy) { skipTransition(); return; }
    // Back must never wait out an animation: while the entry step is still
    // playing, a Back click leaves for the previous slide immediately (the
    // symmetric fast-path of Next's fast-forward).
    if (currentTl && currentTl.isActive() && stepIdx === 0) { window.DeckAudio && DeckAudio.killFx && DeckAudio.killFx(); enter(idx - 1, { toEnd: true }); return; }
    if (stepIdx > 0) { // rebuild this slide at the previous step
      const target = stepIdx - 1;
      killAll(); render(idx, $("#slide"));
      const s = slides[idx];
      if (s.ambient) ambientTl = s.ambient($("#slide"), ctx);
      for (let k = 0; k <= target; k++) playStep(k, true);
      if (s.usesOrder && ctx.order && s.onOrder) s.onOrder($("#slide"), ctx.order, ctx);
      return;
    }
    enter(idx - 1, { toEnd: true });
  }
  const go = (i) => { if (busy) { skipTransition(); setTimeout(() => enter(i, { transition: true }), 0); } else enter(i, { transition: true }); };

  // ---------- order ----------
  async function refreshOrder(manual) {
    const btn = $("#btn-order"); btn && btn.classList.add("spin");
    try {
      const o = await window.CueOrders.latest();
      const changed = JSON.stringify(o) !== JSON.stringify(ctx.order);
      ctx.order = o;
      const s = slides[idx];
      if (s && s.onOrder) s.onOrder($("#slide"), o, ctx);
      if (changed) updateUI();
      const ob = $("#btn-order"); if (ob) { ob.querySelector(".olabel").textContent = o.source === "example" ? "#1" : `#1 ${(o.name || "Guest").split(" ")[0].slice(0, 10)}`; ob.title = (o.source === "example" ? "No live order yet" : `Order #1 from ${o.name || "Guest"}`) + ". Click to reload (R)"; ob.classList.toggle("live", o.source !== "example"); }
      if (manual || changed) toast(o.source === "example" ? "No live order yet: showing Example Order #1" : `Order #1 ${o.source === "live" ? "arrived" : "loaded"}: ${o.name}, ${o.drinkName || ""}`);
    } finally { btn && btn.classList.remove("spin"); }
  }

  // ---------- UI ----------
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg;
    gsap.killTweensOf(t);
    gsap.timeline().fromTo(t, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25 }).to(t, { opacity: 0, duration: 0.4, delay: 2.6 });
  }
  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  // ---------- section timing module (PLAN_water_v4.md, "Section timing") ----------
  // Per-slide `budget` values are only RELATIVE weights inside their section.
  // The presenter plans (and edits: toolbar menu → "Section timing", key T) the
  // SECTION totals below. They never have to add up to the 20:00 hard limit —
  // whatever is left over is the buffer, where the live order reveal and any
  // overruns live.
  // Defaults: intro (opener + the spill + the order QR) 0:30; plant (the
  // why/competitor run) 2:00; water (survey design) 2:30; harvest (STP) 2:00;
  // blend (product + place) 3:30; serve (price + promo + order ahead) 3:30;
  // cheers (conclusion) 2:00 → 16:00 planned, 4:00 buffer under 20:00.
  const SECTION_DEFAULTS = { intro: 30, plant: 120, water: 150, harvest: 120, blend: 210, serve: 210, cheers: 120 }; // intro 0:30, plant 2:00, survey 2:30, STP 2:00, product+place 3:30, price+promo 3:30, conclusion 2:00 = 960 s = 16:00, 4:00 buffer
  // v2 key: saved overrides from the older 17:00 defaults live under the old
  // key and are ignored, so the new plan applies without a manual reset.
  const BUDGETS_KEY = "cue_section_budgets_v3"; // JSON {stage: seconds}

  function readBudgets() {
    try {
      const raw = JSON.parse(localStorage.getItem(BUDGETS_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch { return {}; }
  }
  // A section's planned seconds: the saved override, else the default.
  function sectionTotal(stage) {
    const saved = readBudgets();
    return (saved && Number.isFinite(saved[stage]) && saved[stage] > 0) ? Math.round(saved[stage]) : (SECTION_DEFAULTS[stage] || 0);
  }
  // This slide's planned seconds: its section total shared out by budget weight.
  function slideBudget(slide) {
    if (!slide) return 0;
    const peers = slides.filter(x => x.stage === slide.stage);
    const wsum = peers.reduce((a, x) => a + (x.budget || 0), 0);
    return wsum ? sectionTotal(slide.stage) * (slide.budget || 0) / wsum : 0; // seconds
  }
  function stageBudget(stage) { return sectionTotal(stage) * 1000; } // ms, same unit as before
  const plannedTotal = () => Object.keys(STAGES).reduce((a, k) => a + (slides.some(x => x.stage === k) ? sectionTotal(k) : 0), 0) * 1000;
  function startTimer() {
    started = Date.now(); stageStart = { [slides[idx].stage]: started };
    timerHandle = setInterval(updateTimer, 500);
  }
  // Two separate clocks, two separate warnings:
  //  - SECTION (stage) budget: chip "Water 3:21 left" in the toolbar + the drip-cup on the slide ("section 12s").
  //  - WHOLE TALK: chip "Talk 4:10 of 20:00" + an on-slide banner once the plan
  //    runs out (buffer starts) / at 19:30 / at 20:00 (visible in fullscreen).
  const TALK_LIMIT = 20 * 60000, TALK_FINAL = 19.5 * 60000;
  const shortStage = (k) => k.charAt(0).toUpperCase() + k.slice(1);
  let warned = {}, banner = null;
  // The plan does not have to fill the 20:00 limit — the rest is buffer. "Warn"
  // fires where the PLAN ends, so the presenter knows they are in buffer time.
  function talkLevel(total) {
    const planEnd = plannedTotal() || TALK_LIMIT;
    return total >= TALK_LIMIT ? "over" : total >= TALK_FINAL ? "final" : total >= planEnd ? "warn" : "";
  }
  function updateTimer() {
    const el = $("#timer"); if (!el) return;
    const s = slides[idx]; if (!s) return;
    const budget = stageBudget(s.stage), tk = $("#talk"), sc = $("#stagechip");
    const tkb = tk.querySelector("b"), tkof = tk.querySelector(".of"), scn = sc.querySelector(".sn"), scl = sc.querySelector(".sl");
    tkof.textContent = `of ${fmt(TALK_LIMIT)}`;
    scn.textContent = shortStage(s.stage);
    if (!started) {
      tkb.textContent = "0:00"; scl.textContent = `${fmt(budget)} planned`;
      tk.title = `Talk clock: starts at your first Next. Plan ${fmt(plannedTotal())}, buffer ${fmt(Math.max(0, TALK_LIMIT - plannedTotal()))} under the ${fmt(TALK_LIMIT)} hard limit`;
      sc.title = `${STAGES[s.stage].name}: ${fmt(budget)} planned for this section`;
      tk.dataset.lv = ""; sc.dataset.lv = ""; showBanner("");
      return;
    }
    const used = Date.now() - (stageStart[s.stage] || Date.now()), total = Date.now() - started, left = budget - used;
    tkb.textContent = fmt(total);
    scl.textContent = left >= 0 ? `${fmt(left)} left` : `${fmt(-left)} over`;
    const tl = talkLevel(total);
    tk.dataset.lv = tl; tk.title = `Whole talk: ${fmt(total)} of ${fmt(TALK_LIMIT)} (plan ${fmt(plannedTotal())}, buffer ${fmt(Math.max(0, TALK_LIMIT - plannedTotal()))}). ${tl === "over" ? "Out of time" : tl === "warn" ? "In buffer time" : fmt(TALK_LIMIT - total) + " left"}`;
    const sl = used > budget ? "over" : used > budget * 0.8 ? "warn" : "";
    sc.dataset.lv = sl; sc.title = `${STAGES[s.stage].name}: ${left >= 0 ? fmt(left) + " left in this section" : fmt(-left) + " over this section"}`;
    showBanner(tl, total);
    cupTimer(s.stage, used, budget);
  }
  // Whole-talk wrap-up cue, drawn on the slide stage (not the toolbar) so it is visible in fullscreen.
  function showBanner(level, total) {
    if (!banner) banner = $("#talkbanner"); if (!banner) return;
    if (!level || talkHidden) { banner.classList.remove("show"); return; }
    const left = TALK_LIMIT - total;
    const text = level === "over" ? "Time is up. Say thank you."
      : level === "final" ? `Last ${Math.max(1, Math.ceil(left / 1000))} seconds. Finish now.`
      : `Past the plan — buffer: ${fmt(left)} left`;
    banner.querySelector(".tbt").textContent = text;
    banner.dataset.lv = level; banner.classList.add("show");
    if (!warned["talk" + level]) { warned["talk" + level] = true; gsap.fromTo(banner, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }); }
  }
  // Time warning on the slide itself: a small line cup that drains during the last 20% of a section,
  // quietly pulses at 90%, and drips when the section runs over. H hides it.
  let cupHidden = false, talkHidden = false;
  function cupTimer(stage, used, budget) {
    const c = $("#cuptimer"); if (!c) return;
    const frac = used / budget, show = !cupHidden && frac >= 0.8;
    c.classList.toggle("show", show);
    if (!show) return;
    const st = STAGES[stage] || STAGES.plant;
    c.style.setProperty("--ct-fg", st.fg);
    const remain = Math.max(0, Math.min(1, (1 - frac) / 0.2));
    gsap.to(c.querySelector(".ct-fill"), { attr: { y: 30 + (1 - remain) * 76 }, duration: 0.4, overwrite: true });
    c.querySelector(".ct-fill").setAttribute("fill", st.accent);
    const left = budget - used;
    c.querySelector(".ct-label").innerHTML = `<i>section</i>${left > 0 ? Math.ceil(left / 1000) + "s" : "wrap up"}`;
    const key = stage + (frac >= 1 ? "over" : frac >= 0.9 ? "90" : "80");
    if (!warned[key]) {
      warned[key] = true;
      if (frac >= 0.9) gsap.fromTo(c, { opacity: 0.35 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
      if (frac >= 1) gsap.fromTo(c.querySelector(".ct-drip"), { opacity: 1, y: 0 }, { y: 24, opacity: 0, duration: 0.8, repeat: 2, ease: "power1.in" });
    }
  }
  // Section timing panel (toolbar menu → "Section timing", or T): one editable
  // minutes:seconds row per section. Saves instantly to localStorage, refreshes
  // the toolbar chip, the notes meta line and this panel's total line.
  function rowRaw(row) { return (Number(row.querySelector(".t-min").value) || 0) * 60 + (Number(row.querySelector(".t-sec").value) || 0); }
  function setSection(stage, secs, row) {
    if (!SECTION_DEFAULTS[stage]) return;
    secs = Math.max(0, Math.min(9 * 60 + 59, Math.round(Number(secs) || 0)));
    const saved = readBudgets(); saved[stage] = secs;
    try { localStorage.setItem(BUDGETS_KEY, JSON.stringify(saved)); } catch {}
    if (row && rowRaw(row) !== secs) { // normalize what the two inputs show (75 s becomes 1 min 15 s)
      const mins = row.querySelector(".t-min"), secIn = row.querySelector(".t-sec");
      mins.value = Math.floor(secs / 60); secIn.value = secs % 60;
    }
    updateTimingTotal();
    if (idx >= 0 && slides[idx]) updateUI(); else updateTimer();
  }
  function renderTimingPanel() {
    const body = $("#timing-rows"); if (!body) return;
    body.innerHTML = Object.keys(STAGES).map(stage => {
      const st = STAGES[stage], count = slides.filter(x => x.stage === stage).length;
      const secs = sectionTotal(stage), m = Math.floor(secs / 60), s = secs % 60;
      return `<div class="t-row" data-st="${stage}">
        <i class="t-dot" style="background:${st.bg}" aria-hidden="true"></i>
        <span class="t-n">${st.name}<small>${count} slide${count === 1 ? "" : "s"}</small></span>
        <span class="t-set"><input class="t-min" type="number" min="0" max="9" step="1" inputmode="numeric" value="${m}" aria-label="${st.name}: minutes"> min
          <input class="t-sec" type="number" min="0" max="59" step="5" inputmode="numeric" value="${s}" aria-label="${st.name}: seconds"> s</span>
        <span class="t-btns"><button type="button" class="t-adj" data-adj="-15" aria-label="${st.name}: 15 seconds less">−15s</button>
          <button type="button" class="t-adj" data-adj="15" aria-label="${st.name}: 15 seconds more">+15s</button></span>
      </div>`;
    }).join("");
    updateTimingTotal();
  }
  function updateTimingTotal() {
    const el = $("#timing-total"); if (!el) return;
    const planned = plannedTotal(), buffer = TALK_LIMIT - planned;
    el.textContent = `Planned ${fmt(planned)} — ${fmt(buffer)} buffer under the ${fmt(TALK_LIMIT)} hard limit (the order reveal shares the buffer)`;
    el.classList.toggle("over", buffer < 0);
  }
  function resetSectionTiming() {
    try { localStorage.removeItem(BUDGETS_KEY); } catch {}
    renderTimingPanel();
    if (idx >= 0 && slides[idx]) updateUI(); else updateTimer();
    toast("Section timing reset to defaults");
  }

  function updateUI() {
    const s = slides[idx]; if (!s) return;
    const inStage = slides.filter(x => x.stage === s.stage), posInStage = inStage.indexOf(s) + 1;
    $("#counter").innerHTML = `<b>${idx + 1}</b><span> of ${slides.length}</span>`;
    $("#counter").title = `Slide ${idx + 1} of ${slides.length}`;
    $("#stage-name").innerHTML = `${STAGES[s.stage].name}<small>${posInStage} of ${inStage.length}</small>`;
    $("#stage-name").title = `${STAGES[s.stage].name}: slide ${posInStage} of ${inStage.length} in this section`;
    $("#stage-name").style.setProperty("--dot", STAGES[s.stage].accent);
    $("#stage-name").style.setProperty("--dotfg", STAGES[s.stage].fg);
    const steps = (s.steps || []).length;
    $("#steps").innerHTML = steps > 1 ? Array.from({ length: steps }, (_, k) => `<i class="${k <= stepIdx ? "on" : ""}"></i>`).join("") : "";
    $("#notes-body").innerHTML = `<h3>${s.n}. ${s.title}</h3><p>${(s.notes || "No notes yet.").replace(/\n/g, "<br>")}</p><p class="meta">Budget ${fmt(slideBudget(s) * 1000)} · step ${stepIdx + 1} of ${steps || 1}</p>`;
    $("#btn-prev").disabled = idx === 0 && stepIdx === 0;
    $("#btn-next").disabled = idx === slides.length - 1 && stepIdx >= steps - 1;
    // progress: one segment per stage, coloured, filled up to the current step
    const segs = $("#progress-segs");
    if (segs && !segs.childElementCount) segs.innerHTML = Object.keys(STAGES).map(k => { const n = slides.filter(x => x.stage === k).length; return n ? `<i data-st="${k}" style="flex:${n};--c:${STAGES[k].accent}"><b></b></i>` : ""; }).join("");
    if (segs) segs.querySelectorAll("i").forEach(seg => {
      const list = slides.map((x, j) => [x, j]).filter(([x]) => x.stage === seg.dataset.st), first = list[0][1], n = list.length;
      const pos = idx + (steps ? (stepIdx + 1) / steps : 1) - first;
      seg.querySelector("b").style.width = `${Math.max(0, Math.min(1, pos / n)) * 100}%`;
      seg.classList.toggle("cur", s.stage === seg.dataset.st);
    });
    updateTimer(); updatePreflight();
    document.dispatchEvent(new CustomEvent("deck:state", { detail: state() }));
  }
  // Everything a phone remote / presenter view needs to show.
  function state() {
    const s = slides[idx] || {}, nx = slides[idx + 1];
    return {
      now: Date.now(), i: idx, total: slides.length, n: s.n, title: s.title, notes: s.notes || "",
      stage: s.stage, stageName: (STAGES[s.stage] || {}).name, stageColor: (STAGES[s.stage] || {}).bg, stageFg: (STAGES[s.stage] || {}).fg,
      step: stepIdx, steps: (s.steps || []).length, budget: Math.round(slideBudget(s)), interactive: !!s.interactive,
      remoteLocked, talkLimit: TALK_LIMIT / 1000, plannedTotal: plannedTotal() / 1000,
      next: nx ? { n: nx.n, title: nx.title, stageName: STAGES[nx.stage].name } : null,
      started, stageStart: stageStart[s.stage] || null, stageBudget: stageBudget(s.stage) / 1000,
      muted: window.DeckAudio ? DeckAudio.muted : false,
      order: ctx.order ? { name: ctx.order.name, drinkName: ctx.order.drinkName, source: ctx.order.source } : null,
      slides: slides.map(x => ({ n: x.n, title: x.title, stageName: STAGES[x.stage].name }))
    };
  }
  // Commands from a remote: {cmd:"next"|"prev"|"go"|"reload"|"mute"|"start", i}
  function command(c) {
    if (!c || !c.cmd) return;
    // Safety: when the presenter locks the phone, it can only look (state/notes), never drive the deck.
    if (remoteLocked && c.cmd !== "ping") { const t = Date.now(); if (t - lastLockToast > 4000) { lastLockToast = t; toast("Phone remote is locked (press L to unlock)"); } return; }
    if (c.cmd === "next") next();
    else if (c.cmd === "prev") prev();
    else if (c.cmd === "go" && Number.isInteger(c.i)) { if (!started) startTimer(); go(c.i); }
    else if (c.cmd === "reload") refreshOrder(true);
    else if (c.cmd === "mute") $("#btn-mute").click();
    else if (c.cmd === "ping") document.dispatchEvent(new CustomEvent("deck:state", { detail: state() }));
  }
  function buildGrid() {
    const g = $("#grid-list");
    g.innerHTML = slides.map((s, i) => {
      const st = STAGES[s.stage];
      return `<button class="thumb" data-i="${i}" style="--bg:${st.bg};--fg:${st.fg}"><span class="n">${s.n}</span><span class="t">${s.title}</span><span class="st">${st.name}</span></button>`;
    }).join("");
    g.onclick = (e) => { const b = e.target.closest(".thumb"); if (b) { toggle("#grid", false); go(+b.dataset.i); } };
  }
  // ---------- play-bar scrubbing: hover shows the slide you land on, a click jumps there ----------
  function wireScrub() {
    const bar = $("#progress"); if (!bar) return;
    const at = (e) => {
      const r = bar.getBoundingClientRect();
      return Math.max(0, Math.min(slides.length - 1, Math.floor((e.clientX - r.left) / r.width * slides.length)));
    };
    let tip = null;
    bar.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const i = at(e), s = slides[i], st = STAGES[s.stage] || STAGES.plant;
      if (!tip) { tip = document.createElement("div"); tip.id = "progress-tip"; document.body.appendChild(tip); }
      tip.style.setProperty("--c", st.accent);
      tip.innerHTML = `<b>${s.n}</b>${s.title}<i>${st.name}</i>`;
      const r = bar.getBoundingClientRect();
      tip.style.left = `${Math.max(r.left + 70, Math.min(r.right - 70, e.clientX))}px`;
      tip.style.top = `${r.top - 6}px`;
      tip.classList.add("show");
    });
    bar.addEventListener("pointerleave", () => { if (tip) tip.classList.remove("show"); });
    bar.addEventListener("pointerdown", (e) => {
      e.stopPropagation(); e.preventDefault();
      if (tip) tip.classList.remove("show");
      go(at(e));
    });
  }

  function toggle(sel, force) { const el = $(sel); const on = force ?? !el.classList.contains("open"); el.classList.toggle("open", on); return on; }
  function fullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }

  function manualOrderPanel() {
    const m = ctx.menu, o = ctx.order || m.exampleOrder;
    const opts = (arr, sel) => arr.map(x => `<option value="${x.key}" ${[].concat(sel).includes(x.key) ? "selected" : ""}>${x.name}</option>`).join("");
    $("#order-panel-body").innerHTML = `
      <label>Name <input id="mo-name" value="${o.name || "Professor"}"></label>
      <label>Fruit (hold ⌘ for 2) <select id="mo-fruit" multiple size="5">${opts(m.fruits, o.fruits || [])}</select></label>
      <label>Base <select id="mo-base">${opts(m.bases, o.base)}</select></label>
      <label>Add-ons <select id="mo-addons" multiple size="4">${opts(m.addons, o.addons || [])}</select></label>
      <label>Size <select id="mo-size">${opts(m.sizes, o.size)}</select></label>
      <div class="row"><button class="btn leaf" id="mo-save">Use this order</button><button class="btn ghost" id="mo-clear">Clear manual order</button></div>
      <p class="meta">Current source: ${ctx.order ? ctx.order.source : "none"}. A manual order overrides GitHub until cleared.</p>`;
    const sel = (id) => [...$(id).selectedOptions].map(x => x.value);
    $("#mo-save").onclick = () => {
      const fruits = sel("#mo-fruit").slice(0, 2), addons = sel("#mo-addons").slice(0, 2), size = $("#mo-size").value;
      const price = (ctx.size(size).price) + addons.reduce((a, k) => a + ctx.addon(k).price, 0);
      CueOrders.setManual({ name: $("#mo-name").value, fruits, base: $("#mo-base").value, addons, size, price, drinkName: CONTENT.drinkName(fruits, $("#mo-base").value), at: new Date().toISOString() });
      toggle("#order-panel", false); refreshOrder(true);
    };
    $("#mo-clear").onclick = () => { CueOrders.setManual(null); toggle("#order-panel", false); refreshOrder(true); };
  }

  // ---------- safety: lock / unlock the phone remote ----------
  let remoteLocked = false, lastLockToast = 0;
  try { remoteLocked = localStorage.getItem("cue_remote_locked") === "1"; } catch {}
  function setRemoteLock(on, quiet) {
    remoteLocked = !!on;
    try { localStorage.setItem("cue_remote_locked", remoteLocked ? "1" : "0"); } catch {}
    const b = $("#btn-remote"); if (b) { b.classList.toggle("locked", remoteLocked); b.title = remoteLocked ? "Phone remote is LOCKED: it can read notes but cannot change slides (L to unlock)" : "Phone remote: notes + clicker on your phone (L to lock)"; }
    const lm = document.querySelector('#menu [data-act="lock"] span'); if (lm) lm.textContent = remoteLocked ? "Unlock phone control" : "Lock phone control (disable clicker)";
    const pl = $("#pf-lock"); if (pl) { pl.classList.toggle("on", remoteLocked); pl.querySelector("span").textContent = remoteLocked ? "Phone control: locked" : "Phone control: on"; }
    if (!quiet) { toast(remoteLocked ? "Phone control disabled. It still shows notes and the timer." : "Phone control enabled"); window.DeckAudio && DeckAudio.sfx(remoteLocked ? "click" : "pop"); }
    document.dispatchEvent(new CustomEvent("deck:state", { detail: state() }));
  }

  // ---------- start-of-talk sound check ----------
  function testAudio() {
    if (!window.DeckAudio) { toast("Audio engine not loaded"); return; }
    DeckAudio.unlock();
    if (DeckAudio.muted) { toast("Sound is muted. Press M to turn it on, then test again."); const m = $("#btn-mute"); m && gsap.fromTo(m, { scale: 1.2 }, { scale: 1, duration: 0.4, ease: "power2.out" }); return; }
    DeckAudio.sfx("jingle");
    toast("Playing a short jingle. Can the back row hear it? If not, raise the volume or check the output device.");
    const b = $("#pf-test"); if (b) { b.classList.add("played"); gsap.fromTo(b, { scale: 1.08 }, { scale: 1, duration: 0.4, ease: "power2.out" }); }
  }
  // The pre-flight card is only visible until the timer starts (first Next).
  function updatePreflight() {
    const c = $("#preflight"); if (!c) return;
    c.classList.toggle("show", !started && !PRINT && !pfClosed);
  }
  let pfClosed = false;

  function bindUI() {
    $("#pf-test").onclick = (e) => { e.stopPropagation(); testAudio(); };
    $("#pf-lock").onclick = (e) => { e.stopPropagation(); setRemoteLock(!remoteLocked); };
    $("#pf-x").onclick = (e) => { e.stopPropagation(); pfClosed = true; updatePreflight(); };
    setRemoteLock(remoteLocked, true);
    $("#btn-prev").onclick = prev; $("#btn-next").onclick = next;
    $("#btn-grid").onclick = () => toggle("#grid");
    wireScrub();
    $("#btn-full").onclick = fullscreen;
    $("#btn-order").onclick = () => refreshOrder(true);
    // Live orders: the phone sends Order #1 over the relay; it shows up here without pressing anything.
    if (window.CueOrders.listen) CueOrders.listen(() => { refreshOrder(false); window.DeckAudio && DeckAudio.sfx("chime"); });
    // Same-device app orders are persisted in localStorage; the storage event reaches this deck tab.
    window.addEventListener("storage", (e) => {
      if (e.key === "cue_orders_local" || e.key === "cue_order_live" || e.key === "cue_order_manual") refreshOrder(false);
    });
    $("#btn-mute").onclick = () => { const m = DeckAudio.toggleMute(); $("#btn-mute").classList.toggle("off", m); toast(m ? "Sound off" : "Sound on"); };
    // Sound settings panel (V, or the sliders button; hovering the speaker also peeks it).
    // Three channels with their own on/off + volume: background music, sound effects, finale song.
    (function () {
      const btn = $("#btn-mute"), opener = $("#btn-sound"), pop = document.createElement("div"); pop.id = "volpop";
      const ROWS = [["music", "Background music", "Loops under each section"], ["fx", "Sound effects", "Bell, pour, chime, clicks"], ["song", "Finale song", "The CUE jingle at the end"]];
      pop.innerHTML = '<div class="vp-h"><b>Sound</b><label class="vp-sw"><input type="checkbox" id="vp-all" aria-label="Everything on"><i></i><span>All</span></label></div>' +
        ROWS.map(([k, t, d]) => `<div class="vp-row" data-k="${k}"><label class="vp-sw"><input type="checkbox" aria-label="${t} on or off"><i></i></label><div class="vp-t"><span>${t}</span><small>${d}</small></div><input class="vp-r" type="range" min="0" max="100" step="5" aria-label="${t} volume"><output>0%</output></div>`).join("") +
        '<div class="vp-f"><button type="button" id="vp-test">Play test jingle</button><button type="button" id="vp-reset">Reset</button></div>';
      document.body.appendChild(pop);
      let hide = null, pinned = false;
      const sync = () => {
        pop.querySelectorAll(".vp-row").forEach(row => {
          const c = DeckAudio.channel(row.dataset.k), cb = row.querySelector('input[type=checkbox]'), r = row.querySelector(".vp-r");
          cb.checked = c.on; r.value = Math.round(c.level * 100); row.querySelector("output").textContent = r.value + "%"; row.classList.toggle("off", !c.on || DeckAudio.muted);
        });
        $("#vp-all").checked = !DeckAudio.muted; btn.classList.toggle("off", DeckAudio.muted);
      };
      const place = () => { const r = (pinned ? opener : btn).getBoundingClientRect(); pop.style.right = Math.max(8, innerWidth - r.right - 20) + "px"; };
      const show = () => { clearTimeout(hide); place(); sync(); pop.classList.add("show"); };
      const later = () => { if (pinned) return; clearTimeout(hide); hide = setTimeout(() => pop.classList.remove("show"), 700); };
      const setPinned = (v) => { pinned = v; opener.classList.toggle("on", v); v ? show() : (pop.classList.remove("show")); };
      pop.addEventListener("input", (e) => {
        const row = e.target.closest(".vp-row");
        if (e.target.id === "vp-all") { if (DeckAudio.muted === e.target.checked) $("#btn-mute").click(); sync(); return; }
        if (!row) return;
        if (e.target.type === "range") DeckAudio.setChannel(row.dataset.k, { level: e.target.value / 100 });
        else DeckAudio.setChannel(row.dataset.k, { on: e.target.checked });
        if (row.dataset.k === "fx" && e.target.type === "range") { clearTimeout(pop._t); pop._t = setTimeout(() => DeckAudio.sfx("chime"), 250); }
        sync();
      });
      $("#vp-test").onclick = () => { if (DeckAudio.muted) { $("#btn-mute").click(); sync(); } DeckAudio.sfx("chime"); };
      $("#vp-reset").onclick = () => { ["music", "fx", "song"].forEach(k => DeckAudio.setChannel(k, { on: true, level: k === "music" ? 0.5 : 0.8 })); sync(); toast("Sound settings reset"); };
      [btn, pop].forEach(e => { e.addEventListener("mouseenter", () => { if (!pinned) show(); }); e.addEventListener("mouseleave", later); });
      btn.addEventListener("focus", () => { if (!pinned) show(); }); btn.addEventListener("blur", later);
      opener.onclick = (e) => { e.stopPropagation(); setPinned(!pinned); };
      document.addEventListener("click", (e) => { if (pinned && !e.target.closest("#volpop,#btn-sound")) setPinned(false); });
      document.addEventListener("deck:sound", () => pop.classList.contains("show") && sync());
      window.toggleSoundPanel = () => setPinned(!pinned);
      // [ and ] nudge the music volume by 10%, and the panel pops up so you can see the level
      window.nudgeMusic = (d) => {
        const v = Math.max(0, Math.min(100, Math.round(DeckAudio.musicLevel * 100) + d));
        DeckAudio.setMusicLevel(v / 100); show(); later();
      };
      sync();
    })();
    $("#btn-menu").onclick = (e) => { e.stopPropagation(); toggle("#menu"); };
    document.addEventListener("click", (e) => { if (!e.target.closest("#menu")) toggle("#menu", false); });
    $("#menu").onclick = (e) => {
      const a = e.target.closest("[data-act]"); if (!a) return;
      const act = a.dataset.act; toggle("#menu", false);
      if (act === "pdf") window.open("index.html?print", "_blank");
      if (act === "notes") toggle("#notes");
      if (act === "order") { manualOrderPanel(); toggle("#order-panel", true); }
      if (act === "pptx") toast("PPTX/MP4: run tools/export on a laptop with Node (see PLAN.md §8)");
      if (act === "html") toast("HTML: share the GitHub Pages link, or zip the PRESENTATION folder");
      if (act === "keys") toggle("#keys");
      if (act === "timing") { renderTimingPanel(); toggle("#timing-panel"); }
      if (act === "restart") { started = null; clearInterval(timerHandle); stageStart = {}; warned = {}; go(0); toast("Timer reset"); }
      if (act === "home") location.href = "../index.html";
      if (act === "fresh") { CueOrders.reset(); location.reload(); }
      if (act === "remote" && window.DeckRemote) DeckRemote.open();
      if (act === "lock") setRemoteLock(!remoteLocked);
      if (act === "audiotest") testAudio();
      if (act === "mascot" && window.DeckExtras) DeckExtras.toggleMascot();
    };
    $$(".panel .close").forEach(b => b.onclick = () => b.closest(".panel").classList.remove("open"));
    // ---- section timing panel: rows are rebuilt on open, edits wire once here ----
    renderTimingPanel();
    $("#timing-reset").onclick = resetSectionTiming;
    const tpanel = $("#timing-panel");
    tpanel.addEventListener("click", (e) => {
      const b = e.target.closest(".t-adj"); if (!b) return;
      const row = b.closest(".t-row");
      setSection(row.dataset.st, rowRaw(row) + Number(b.dataset.adj), row);
    });
    // An input event saves on every keystroke / stepper press, so nothing waits for a blur.
    tpanel.addEventListener("input", (e) => {
      if (!e.target.matches(".t-min, .t-sec")) return;
      const row = e.target.closest(".t-row");
      setSection(row.dataset.st, rowRaw(row), row);
    });
    // Keys typed into inputs must never reach the slide-key handler (it already
    // ignores `input`/`select`/`textarea` targets); Escape just leaves the field.
    tpanel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.target.blur(); } });
    let lastPointer = "mouse", tStart = null, swiped = false;
    document.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; }, true);
    $("#stage").addEventListener("click", (e) => {
      if (swiped) { swiped = false; return; }
      if (e.target.closest("a, button, input, select, [data-interactive]")) return;
      if (slides[idx] && slides[idx].interactive && lastPointer !== "touch") return;
      // On touch screens: tap the left quarter to go back, anywhere else to go forward.
      if (lastPointer === "touch" && e.clientX < innerWidth * 0.25) prev(); else next();
    });
    document.addEventListener("touchstart", (e) => { if (e.target.closest("#toolbar, .panel, #grid, .menu")) { tStart = null; return; } const t = e.touches[0]; tStart = { x: t.clientX, y: t.clientY, at: Date.now() }; }, { passive: true });
    document.addEventListener("touchend", (e) => {
      if (!tStart) return; const t = e.changedTouches[0], dx = t.clientX - tStart.x, dy = t.clientY - tStart.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - tStart.at < 700) { swiped = true; setTimeout(() => swiped = false, 400); dx < 0 ? next() : prev(); }
      tStart = null;
    }, { passive: true });
    document.addEventListener("keydown", (e) => {
      if ((e.target.closest && e.target.closest("input, select, textarea"))) return;
      const k = e.key;
      if (["ArrowRight", " ", "PageDown", "Enter"].includes(k)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
      else if (k === "Home") go(0);
      else if (k === "End") go(slides.length - 1);
      else if (k === "f" || k === "F") fullscreen();
      else if (k === "v" || k === "V") window.toggleSoundPanel && toggleSoundPanel();
      else if (k === "[") window.nudgeMusic && nudgeMusic(-10);
      else if (k === "]") window.nudgeMusic && nudgeMusic(10);
      else if (k === "r" || k === "R") refreshOrder(true);
      else if (k === "m" || k === "M") $("#btn-mute").click();
      else if (k === "g" || k === "G") toggle("#grid");
      else if (k === "n" || k === "N") toggle("#notes");
      else if (k === "o" || k === "O") { manualOrderPanel(); toggle("#order-panel"); }
      else if (k === "x" || k === "X") window.Transitions && Transitions.surprise();
      else if (k === "?") toggle("#keys");
      else if (k === "t" || k === "T") { renderTimingPanel(); toggle("#timing-panel"); }
    else if (k === "h" || k === "H") { cupHidden = talkHidden = !cupHidden; toast(cupHidden ? "On-slide time cues hidden" : "On-slide time cues shown"); updateTimer(); }
      else if (k === "l" || k === "L") setRemoteLock(!remoteLocked);
      else if (k === "s" || k === "S") testAudio();
      else if ((k === "k" || k === "K") && window.DeckExtras) DeckExtras.peekNow();
      else if ((k === "p" || k === "P") && window.DeckRemote) DeckRemote.open();
      else if (k === "Escape") $$(".panel.open, #grid.open").forEach(p => p.classList.remove("open"));
    });
    // toolbar auto-hide in fullscreen
    let hideT; document.addEventListener("mousemove", () => {
      document.body.classList.remove("idle"); clearTimeout(hideT);
      if (document.fullscreenElement) hideT = setTimeout(() => document.body.classList.add("idle"), 2200);
    });
    document.addEventListener("fullscreenchange", () => { document.body.classList.toggle("fs", !!document.fullscreenElement); fit(); });
    addEventListener("resize", fit);
  }

  // ---------- print mode: every slide at its final state, one per page ----------
  async function printMode() {
    document.body.classList.add("print");
    const holder = $("#print-pages");
    ctx.order = await window.CueOrders.latest();
    for (let i = 0; i < slides.length; i++) {
      const page = document.createElement("section"); page.className = "print-page";
      const el = document.createElement("div"); page.appendChild(el); holder.appendChild(page);
      idx = i; render(i, el);
      const s = slides[i];
      if (s.steps) s.steps.forEach(fn => { const tl = fn(el, ctx); if (tl && tl.progress) tl.progress(1); });
      if (s.onOrder) s.onOrder(el, ctx.order, ctx);
      if (s.printFix) s.printFix(el, ctx);
    }
    gsap.globalTimeline.getChildren().forEach(t => t.progress && t.progress(1));
    setTimeout(() => window.print(), 900);
  }

  window.Deck = {
    STAGES, ctx,
    add(s) { if (s.disabled) return; slides.push(s); },
    start() {
      slides.sort((a, b) => a.n - b.n);
      if (PRINT) return printMode();
      bindUI(); buildGrid(); fit();
      const fromHash = slides.findIndex(s => String(s.n) === location.hash.slice(1));
      enter(fromHash >= 0 ? fromHash : 0, { transition: false });
      CueOrders.latest().then(o => { ctx.order = o; });
    },
    next, prev, go, toast, refreshOrder, state, command, rig, setRemoteLock, testAudio,
    sectionTimes: {
      get: (stage) => sectionTotal(stage),          // seconds, saved override or default
      set: (stage, secs) => setSection(stage, secs),// saves + refreshes chip/notes/panel
      reset: resetSectionTiming
    },
    get remoteLocked() { return remoteLocked; },
    get busy() { return busy; }, get started() { return !!started; }, get reduceMotion() { return reduceMotion(); },
    get slideEl() { return $("#slide"); }, get current() { return slides[idx]; },
    get index() { return idx; }
  };
})();
