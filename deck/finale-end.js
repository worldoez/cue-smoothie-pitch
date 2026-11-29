/* Finale end card (deck v4): the celebratory "thank you" card built on the third click of the
 * finale slide in 07-cheers.js, after the smoothie splat slides away.
 *
 * window.FinaleEnd = { html(ctx), step(el, ctx) }
 *   html(ctx)     -> markup string: <div class="fe-stage"> holding exactly one
 *                    <div class="fin-endbg"> (warm paper ground, opacity 0) and one
 *                    <div class="fin-end"> (the card, opacity 0, pointer-events:none).
 *   step(el, ctx) -> one gsap timeline for the whole third click: it clears the splat with the
 *                    same constants as the old step 3 of 07-cheers.js, then builds the card —
 *                    a faint upward ray fan BEHIND a big hand-lettered "Thank you!", a slim
 *                    bunting edge at the very top, a slim Cuethie scorecard (fun line
 *                    "Did you notice how many times Cuethie appeared?" + the LIVE counter
 *                    "Cuethie showed up N times" from window.CueCount, small Cuethie
 *                    peeking beside the number), one row of three equal clickable QR cards (website,
 *                    order app, survey) with ONE big Q&A call-to-action banner centred under them
 *                    ("Questions? Start our Q&A" — same site/qa.html URL the old fourth card used;
 *                    also opens on Q while this card is showing), the CUE logo sticker
 *                    bottom-left and Cuethie peeking bottom-right (MO_PEEK) — then fires
 *                    canvas-confetti + hatched paper confetti. The full build is under ~2.6 s.
 *
 * Classes the slide (07-cheers.js) must still provide for steps 1–2 — the lead keeps these:
 *   .fin-wrap, .fin-splash root (.fs-slide, .fs-glass path, .fs-drip),
 *   .thanks, .fin-flash, .mo with .mo-body / .mo-arm-l / .mo-arm-r / .mo-leg-l / .mo-leaf / .mo-hand-cup.
 * Root class names kept here exactly: .fin-endbg, .fin-end. Every other class is fe-* prefixed.
 */
(function () {
  const PRINT = new URLSearchParams(location.search).has("print");
  const INK = "#25292B", STRAW = "#B83A32", MANGO = "#FFB020", BERRY = "#E8364F", LEAF = "#6A9467";
  const PAPER = "#F2D9C2", PEACH = "#F6C27A", CREAM = "#FFF1DD";
  const CONF_COLORS = ["#F6C27A", "#FFB020", "#E8364F", "#6A9467", "#FFF1DD", "#25292B", "#B83A32"];
  const PEN_COLS = [STRAW, MANGO, LEAF, BERRY];

  // Mascot's end spot (bottom-right), copied from 07-cheers.js MO_PEEK. Cards end at y 760,
  // above this box's top edge (790), so Cuethie never covers a card.
  const MO_PEEK = { left: 1500, top: 790, width: 300, height: 386 };

  // One tidy row of three equal cards: QR (Kit site URL), title, one-line sub.
  // Row maths: 3 × 420 px + 2 × 50 px gaps = 1360, centred -> x 280..1640, y 376..760.
  const TILES = [
    { path: "site/index.html",   title: "Our website",       sub: "Menu and the story" },
    { path: "order/index.html",  title: "Try the order app", sub: "Build your own drink" },
    { path: "survey/index.html", title: "See our survey",    sub: "What students told us" }
  ];
  const TILE = { w: 420, gap: 50, top: 376, h: 384 };

  // The big Q&A call-to-action: the same URL the old fourth QR card used, now one chunky
  // centred banner instead of a fourth card. Also opened by the Q key (see step()).
  const QA_PATH = "site/qa.html";
  // Chunky Q&A banner, horizontally centred (left:50% + a fixed negative margin — no transform,
  // so the gsap pulse tween never fights the CSS). Logo lockup moves to the bottom-left.
  const QA = { top: 806, h: 96, w: 820 };

  // hatch.js loads before slide scripts, so this is stable at module load; still guarded.
  const HAS_HATCH = !!(window.Hatch && window.Hatch.shade);
  const BOIL = HAS_HATCH ? "filter:url(#ink-boil)" : "";
  const sfx = (n) => { try { if (window.Deck && Deck.ctx && Deck.ctx.sfx) Deck.ctx.sfx(n); } catch (e) {} };
  const siteURL = (p) => (window.Kit && Kit.siteURL) ? Kit.siteURL(p) : new URL("../" + p, location.href).href;
  const qrSVG = (p, px) => (window.Kit && Kit.qrSVG)
    ? Kit.qrSVG(siteURL(p), px || 200)
    : `<div style="width:${px}px;height:${px}px;display:grid;place-items:center;background:#fff;color:${INK};font-size:22px;border-radius:14px">QR offline</div>`;

  const $$ = (el, sel) => [...el.querySelectorAll(sel)];

  // ================= art helpers (markup strings used by html()) =================

  // Faint wide ray fan rising out from behind the title's centre. No strokes, no sun disc:
  // pure low-contrast light so ink text above stays legible. Seeded: deterministic frame.
  function raysSVG() {
    let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cx = 960, cy = 560, N = 13;
    let out = "";
    for (let i = 0; i < N; i++) {
      const a = ((180 + (i + 0.5) * 180 / N) * Math.PI) / 180; // 180°..360° = the upward fan
      const w = 0.05 + r() * 0.03, R = 760 + r() * 220, ri = 96;
      const p = (ang, rad) => `${(cx + Math.cos(ang) * rad).toFixed(1)} ${(cy + Math.sin(ang) * rad).toFixed(1)}`;
      const d = `M${p(a, ri)} L${p(a - w, R)} L${p(a + w, R)}Z`;
      const col = i % 2 ? CREAM : PAPER;
      out += `<g class="fe-ray">
        <path d="${d}" fill="${col}" opacity="${i % 2 ? 0.5 : 0.34}"/>
        <path d="${d}" fill="url(#hx-a)" opacity=".12"/>
      </g>`;
    }
    return `<svg class="fe-sun" viewBox="0 0 1920 720" style="position:absolute;left:0;top:-60px;width:1920px;height:720px;overflow:visible;pointer-events:none" aria-hidden="true">${out}</svg>`;
  }

  // One slim, tidy bunting edge across the very top: a single string, small pennants.
  function buntingSVG() {
    const d = "M-30 26 Q960 108 1950 26";
    let outPens = "";
    const nums = d.match(/-?\d+/g).map(Number);
    for (let i = 0; i < 11; i++) {
      const t = 0.08 + (i / 10) * 0.84, u = 1 - t;
      const x = u * u * nums[0] + 2 * u * t * nums[2] + t * t * nums[4];
      const y = u * u * nums[1] + 2 * u * t * nums[3] + t * t * nums[5];
      const col = PEN_COLS[(i + 1) % PEN_COLS.length];
      const pd = `M${(x - 17).toFixed(1)} ${(y - 2).toFixed(1)} L${(x + 17).toFixed(1)} ${(y - 2).toFixed(1)} L${x.toFixed(1)} ${(y + 32).toFixed(1)}Z`;
      outPens += `<g class="fe-pen">
        <path d="${pd}" fill="${col}"/>
        <path d="${pd}" fill="url(#hx-a)" opacity=".18"/>
        <path d="${pd}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      </g>`;
    }
    return `<svg class="fe-bun" viewBox="0 0 1920 120" style="position:absolute;left:0;top:0;width:1920px;height:120px;overflow:visible;pointer-events:none;${BOIL}" aria-hidden="true">${outPens}<path class="fe-str" d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></svg>`;
  }

  // Scorecard — one slim single-row pill so the taller cards below keep their room. Numbers
  // are filled in by step() at click time; nothing is invented here. Shy mode swaps the
  // popset for one quiet sentence.
  // The popset is the fun line + the LIVE counter "Cuethie showed up N times"
  // (N = window.CueCount: every pop-up plus every slide Cuethie appears on) with a
  // small Cuethie peeking right beside the number.
  function scoreHTM() {
    return `<div class="fe-score">
      <span class="fe-sc-tag">Cuethie&rsquo;s scorecard</span>
      <span class="fe-sc-shy">Cuethie stayed shy tonight</span>
      <span class="fe-sc-popset" style="display:none">
        <span class="fe-sc-pop">Did you notice how many times Cuethie appeared?</span>
        <span class="fe-sc-countrow"><span class="fe-sc-call">Cuethie showed up</span><b class="fe-sc-n" data-cuecount>0</b><span class="fe-sc-again">times</span><span class="fe-sc-mo" aria-hidden="true">${(window.CueArt && CueArt.mascot()) || ""}</span></span>
      </span>
      <span class="fe-sc-meta" style="display:none"></span>
    </div>`;
  }

  // ================= CSS (injected once, id-guarded) =================
  if (!document.getElementById("finale-end-css")) {
    const cs = document.createElement("style");
    cs.id = "finale-end-css";
    cs.textContent = `
    .fe-stage{position:absolute;inset:0;font-family:var(--font-body,inherit);color:${INK}}
    .fin-end *{box-sizing:border-box}
    .fe-paperbg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .fe-title{position:absolute;left:0;right:0;top:100px;text-align:center;font-family:var(--font-display);font-weight:900;font-size:150px;line-height:1;letter-spacing:1px;color:${STRAW};-webkit-text-stroke:3.5px ${INK};text-shadow:0 8px 0 rgba(37,41,43,.16)}
    .fe-ty-ch{display:inline-block;white-space:pre;will-change:transform,opacity}
    .fe-score{position:absolute;left:0;right:0;top:270px;margin:0 auto;width:max-content;max-width:1800px;display:flex;align-items:center;gap:18px;background:${CREAM};border:5px solid ${INK};border-radius:999px;box-shadow:0 8px 0 ${INK};padding:12px 32px;white-space:nowrap}
    .fe-sc-tag{font-family:var(--font-display);font-weight:800;font-size:25px;line-height:1;opacity:.55}
    .fe-sc-shy,.fe-sc-pop,.fe-sc-call,.fe-sc-again{font-family:var(--font-display);font-weight:800;font-size:30px;line-height:1}
    .fe-sc-popset{display:inline-flex;align-items:center;gap:18px}
    .fe-sc-countrow{display:inline-flex;align-items:center;gap:10px}
    .fe-sc-mo{width:40px;height:52px;line-height:0;overflow:visible;will-change:transform,opacity}
    .fe-sc-mo svg{width:100%;height:100%;overflow:visible;display:block}
    .fe-sc-n{font-family:var(--font-display);font-weight:900;font-size:44px;line-height:1;color:${STRAW};-webkit-text-stroke:2px ${INK};min-width:46px;text-align:center;display:inline-block}
    .fe-sc-meta{font-size:21px;font-weight:600;opacity:.55}
    .fe-tile{position:absolute;top:${TILE.top}px;width:${TILE.w}px;height:${TILE.h}px;background:${CREAM};border:5px solid ${INK};border-radius:30px;box-shadow:0 10px 0 ${INK};display:flex;flex-direction:column;align-items:center;padding-top:26px;color:${INK};text-decoration:none}
    .fe-tile .qr{border-radius:14px;border:3.5px solid ${INK}}
    .fe-tile h3{font-family:var(--font-display);font-weight:900;font-size:32px;line-height:1.05;margin:16px 0 7px;text-align:center}
    .fe-tile p{font-size:22px;font-weight:600;margin:0;opacity:.68;text-align:center;padding:0 16px}
    a.fe-tile{cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
    a.fe-tile:hover{transform:translateY(-6px);box-shadow:0 16px 0 ${INK}}
    .fe-cta{position:absolute;left:50%;margin-left:-410px;top:${QA.top}px;width:${QA.w}px;height:${QA.h}px;display:flex;align-items:center;justify-content:center;gap:18px;background:${MANGO};border:5px solid ${INK};border-radius:999px;box-shadow:0 10px 0 ${INK};padding:0 22px;text-decoration:none;color:${INK}}
    .fe-qa-bub{width:58px;height:52px;line-height:0;flex:0 0 auto}
    .fe-qa-txt{display:inline-flex;flex-direction:column;align-items:flex-start;gap:7px;white-space:nowrap}
    .fe-qa-big{font-family:var(--font-display);font-weight:900;font-size:30px;line-height:1;white-space:nowrap}
    .fe-qa-sub{font-size:19px;font-weight:600;line-height:1;opacity:.78;white-space:nowrap}
    .fe-qa-key{font-weight:800;font-size:19px;background:${CREAM};border:3px solid ${INK};border-radius:999px;padding:9px 17px;flex:0 0 auto;line-height:1}
    a.fe-cta{cursor:pointer;transition:box-shadow .15s ease,background .15s ease}
    a.fe-cta:hover{box-shadow:0 16px 0 ${INK};background:${PEACH}}
    .fe-logo{height:170px;width:auto;display:block}
    .fe-word{font-family:var(--font-display);font-weight:800;font-size:96px;line-height:.9;letter-spacing:-.02em;color:${INK};margin-bottom:14px}
    .fe-foot{position:absolute;left:0;right:0;top:962px;text-align:center;font-size:25px;font-weight:600;letter-spacing:.3px;color:${INK};opacity:.55}
    .fe-confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    .fe-paper{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    .fe-paper i{position:absolute;top:-70px;display:block;will-change:transform;line-height:0}
    @media (prefers-reduced-motion: reduce){a.fe-tile,a.fe-cta{transition:none}}
    `;
    document.head.appendChild(cs);
  }

  // Speech-bubble icon for the Q&A call-to-action. One hand-drawn path: a rounded pill
  // bubble with a tail, three dots inside (no fonts, no emoji).
  function bubSVG() {
    return `<svg viewBox="0 0 58 52" style="width:100%;height:100%;overflow:visible" aria-hidden="true">
      <path d="M20 5 L38 5 A18 18 0 0 1 38 41 L30 41 L14 50 L20 41 A18 18 0 0 1 20 5 Z"
        fill="${CREAM}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="21" cy="23" r="3.5" fill="${BERRY}"/><circle cx="29" cy="23" r="3.5" fill="${MANGO}"/><circle cx="37" cy="23" r="3.5" fill="${LEAF}"/>
    </svg>`;
  }

  // ================= html(ctx) =================
  function html() {
    const letters = [..."Thank you!"].map((c) =>
      `<span class="fe-ty-ch">${c === " " ? "&nbsp;" : c}</span>`).join("");
    const slogan = ((window.CONTENT || {}).brand || {}).slogan || "Blended fresh on your cue.";
    const tileX = (i) => Math.round((1920 - (3 * TILE.w + 2 * TILE.gap)) / 2) + i * (TILE.w + TILE.gap);
    return `<div class="fe-stage" style="position:absolute;inset:0">
      <div class="fin-endbg" style="position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 16%,${CREAM} 0%,${PEACH} 58%,${PAPER} 100%)">
        <svg class="fe-paperbg" viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true"><rect width="1920" height="1080" fill="url(#hx-dot)" opacity=".07"/></svg>
      </div>
      <div class="fin-end" style="position:absolute;inset:0;opacity:0;pointer-events:none;z-index:6">
        ${raysSVG()}
        ${buntingSVG()}
        <div class="fe-title">${letters}</div>
        ${scoreHTM()}
        ${TILES.map((t, i) => `<a class="fe-tile" href="${siteURL(t.path)}" target="_blank" rel="noopener" style="left:${tileX(i)}px">
          ${qrSVG(t.path, 260)}<h3>${t.title}</h3><p>${t.sub}</p></a>`).join("")}
        <a class="fe-cta" href="${siteURL(QA_PATH)}" target="_blank" rel="noopener" data-interactive
          aria-label="Questions? Start our Q&A — opens the Q&A page on our website in a new tab">
          <span class="fe-qa-bub" aria-hidden="true">${bubSVG()}</span>
          <span class="fe-qa-txt"><span class="fe-qa-big">Questions? Start our Q&amp;A</span><span class="fe-qa-sub">Open the Q&amp;A page on our website</span></span>
        </a>
        <div class="fe-brandlock" style="position:absolute;left:44px;top:864px;display:flex;align-items:flex-end;gap:22px">
          <img class="fe-logo" style="height:150px" src="../assets/img/cue-logo.png" alt="CUE Smoothie">
          <div class="fe-word">Smoothie</div>
        </div>
        <div class="fe-foot">${slogan}</div>
        <div class="fe-confetti"></div>
      </div>
    </div>`;
  }

  // ================= Q&A keyboard access =================
  // While the end card is showing, Q — and Enter, as the plan asked — open the Q&A page.
  // House rules respected: no preventDefault/stopPropagation on any key (the deck's own
  // keydown on document keeps working untouched — note its Enter->next() will still fire
  // too when Enter opens this), modifier chords (Cmd/Ctrl/Alt+Q) and key repeats are
  // ignored, and keys with focus in an input/textarea/select are ignored. The listener
  // self-removes as soon as this slide's element is no longer in the document, and every
  // run of step() replaces it, so it can never double-bind.
  let keyBound = null;
  function openQA() {
    const u = siteURL(QA_PATH);
    let opened = null;
    try { opened = window.open(u, "_blank", "noopener"); } catch (e) {}
    if (!opened) { try { location.href = u; } catch (e) {} } // pop-up blocker fallback
  }
  function bindKeys(root) {
    if (keyBound) { document.removeEventListener("keydown", keyBound); keyBound = null; }
    const finEnd = root && root.querySelector(".fin-end");
    if (!finEnd) return;
    keyBound = (e) => {
      if (!root || !document.contains(root)) { // slide left: self-remove
        document.removeEventListener("keydown", keyBound); keyBound = null; return;
      }
      if (finEnd.style.pointerEvents !== "auto") return; // end card not revealed yet
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.target && e.target.closest && e.target.closest("input, select, textarea")) return;
      // focused button/link: let its native Enter/Space activation handle it (no double-open)
      if (e.target !== document.body && e.target.closest &&
        e.target.closest("a, button, [data-interactive]")) return;
      if (e.key === "q" || e.key === "Q") openQA();
    };
    document.addEventListener("keydown", keyBound);
  }

  // ================= step(el, ctx) =================
  // Everything (including confetti scheduling and paper drifts) lives inside the returned
  // timeline, so killing it — slide change or fast-forward — stops the whole show. All
  // confetti/drifts are skipped under Deck.reduceMotion and in print/PDF.
  function step(el) {
    const mo = el.querySelector(".mo");
    const splash = el.querySelector(".fin-splash");
    const slide = splash && splash.querySelector(".fs-slide");
    const wrap = el.querySelector(".fin-wrap");
    const reduce = !!(window.Deck && Deck.reduceMotion);
    const tl = gsap.timeline();

    // ---------- (a) clear the splat (constants copied from the old step 3) ----------
    if (splash) tl.set(splash, { visibility: "visible" }, 0); // idempotent across replays
    tl.set(el.querySelector(".fin-endbg"), { opacity: 1 }, 0)
      .set(el.querySelector(".fin-end"), { opacity: 1 }, 0)
      .set(el.querySelector(".fin-end"), { pointerEvents: "auto" }, 1.2) // clickable only once shown
      .set(el.querySelector(".thanks"), { opacity: 0 }, 0)
      .set(el.querySelector(".fin-flash"), { opacity: 0 }, 0)
      .add(() => sfx("drop"), 0.1)
      .to($$(el, ".fs-glass path"), { opacity: 0, duration: 1.2, ease: "power1.in" }, 0.2)
      .to($$(el, ".fs-drip"), { scaleY: 1.5, duration: 2, ease: "power1.in" }, 0.1);
    if (wrap) tl.set(wrap, { x: 0, y: 0 }, 0);
    if (slide) tl.to(slide, { y: 2000, duration: 2.0, ease: "power1.in" }, 0.2);
    // once the splat has slid off (2.2 s), hide the whole splash layer: far-field specks
    // and drip ends must never linger behind the end-card wordmark
    if (splash) tl.set(splash, { visibility: "hidden" }, 2.25);

    // mascot reset to the peek spot (the cup-overlay hold is over, so back to the
    // classic pose: the arm's own grip glove visible, the open throw glove hidden)
    if (mo) {
      const grip = mo.querySelector(".mo-grip"), throwHand = mo.querySelector(".mo-hand");
      tl.set(mo, { left: MO_PEEK.left, top: MO_PEEK.top, width: MO_PEEK.width, height: MO_PEEK.height,
        x: 0, y: 150, rotate: 0, opacity: 1 }, 0)
        .set(mo.querySelector(".mo-body"), { rotate: 0, scaleX: 1, scaleY: 1 }, 0)
        .set(mo.querySelector(".mo-leg-l"), { rotate: 0 }, 0)
        .set(mo.querySelector(".mo-arm-l"), { rotate: 0 }, 0)
        .set(mo.querySelector(".mo-arm-r"), { rotate: -20 }, 0)
        .set(mo.querySelector(".mo-hand-cup"), { opacity: 0 }, 0)
        .set(mo.querySelector(".held"), { opacity: 0 }, 0);
      if (grip) tl.set(grip, { opacity: 1 }, 0);
      if (throwHand) tl.set(throwHand, { opacity: 0 }, 0);
    }

    // ---------- (b) build the end card ----------
    // resets (idempotent across rebuilds)
    tl.set($$(el, ".fe-title .fe-ty-ch"), { opacity: 0, y: 70, rotation: (i) => (i % 2 ? -7 : 7) }, 0)
      .set($$(el, ".fe-pen"), { opacity: 0, y: -40 }, 0)
      .set($$(el, ".fe-sun"), { opacity: 0 }, 0)
      .set($$(el, ".fe-score, .fe-foot"), { opacity: 0, y: 34 }, 0)
      .set($$(el, ".fe-sc-mo"), { opacity: 0, scale: 0.6, y: 26, transformOrigin: "50% 100%" }, 0)
      .set($$(el, ".fe-tile, .fe-cta"), { opacity: 0, y: 46 }, 0)
      .set($$(el, ".fe-logo"), { opacity: 0, scale: 0.7 }, 0);

    // ray fan breathes in behind the title
    tl.to($$(el, ".fe-sun"), { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.55)
      .fromTo($$(el, ".fe-ray"), { opacity: 0, scale: 0.35, svgOrigin: "960 560" },
        { opacity: 1, scale: 1, duration: 0.55, stagger: 0.022, ease: "power3.out" }, 0.55);

    // hand-lettered title, letter by letter
    tl.to($$(el, ".fe-title .fe-ty-ch"), { opacity: 1, y: 0,
      rotation: (i) => (i % 3 === 1 ? -2 : i % 3 === 2 ? 1.5 : 0),
      duration: 0.5, stagger: 0.042, ease: "back.out(1.7)" }, 0.7)
      .add(() => sfx("pop"), 1.0);

    // slim bunting edge settles
    tl.to($$(el, ".fe-pen"), { opacity: 1, y: 0, duration: 0.3, stagger: 0.045, ease: "back.out(2)" }, 0.95);

    // ---------- scorecard strip: real numbers only, read at click time ----------
    // The count is the LIVE Cuethie counter: window.CueCount (pop-ups + slide entrances,
    // persisted in sessionStorage so a mid-talk reload keeps the total), falling back to
    // DeckExtras.count on older builds where only pop-ups were counted.
    let popCount = 0;
    try {
      popCount = Math.round((window.CueCount && CueCount.n) ||
        (window.DeckExtras && DeckExtras.count) || 0);
    } catch (e) {}
    let totalSlides = null, minutes = null;
    try {
      const st = (window.Deck && window.Deck.state) ? Deck.state() : null;
      if (st) {
        if (Number.isFinite(st.total) && st.total > 0) totalSlides = st.total;
        if (Number.isFinite(st.started) && st.started > 0) {
          minutes = Math.max(1, Math.round((Date.now() - st.started) / 60000));
        }
      }
    } catch (e) {}

    const card = el.querySelector(".fe-score");
    let nEl = null;
    if (card) {
      const shyEl = card.querySelector(".fe-sc-shy");
      const popset = card.querySelector(".fe-sc-popset");
      nEl = card.querySelector(".fe-sc-n");
      const metaEl = card.querySelector(".fe-sc-meta");
      if (popCount > 0) {
        if (shyEl) shyEl.style.display = "none";
        if (popset) popset.style.display = "";
      } else if (popset) {
        popset.style.display = "none";
      }
      if (metaEl) {
        const bits = [];
        if (totalSlides != null) bits.push(`${totalSlides} slides`);
        if (minutes != null) bits.push(`${minutes} minutes`);
        if (bits.length) { metaEl.textContent = bits.join(", "); metaEl.style.display = ""; }
      }
    }

    tl.to($$(el, ".fe-score"), { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.6)" }, 1.15)
      .add(() => sfx("tada"), 1.2);

    // the three action cards rise as one aligned row, then the Q&A banner settles under them
    tl.to($$(el, ".fe-tile"), { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: "back.out(1.4)" }, 1.35)
      .add(() => sfx("pop"), 1.6)
      .to($$(el, ".fe-cta"), { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, 1.95)
      .add(() => sfx("step"), 2.05)
      .to($$(el, ".fe-foot"), { opacity: 0.55, y: 0, duration: 0.4, ease: "power2.out" }, 1.7)
      .fromTo($$(el, ".fe-logo"), { opacity: 0, scale: 0.7, transformOrigin: "50% 50%" },
        { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)" }, 1.75);

    // the pop-out count ticks up once the strip is in place
    if (nEl && popCount > 0 && card && card.querySelector(".fe-sc-popset").style.display !== "none") {
      const obj = { v: 0 };
      let last = -1;
      const every = Math.max(1, Math.ceil(popCount / 10)); // throttles the tick sound
      tl.to(obj, { v: popCount, duration: 0.8, ease: "power1.inOut", onUpdate: () => {
        const rN = Math.round(obj.v);
        if (rN !== last) { last = rN; nEl.textContent = rN; if (rN % every === 0) sfx("pop"); }
      } }, 1.6)
        .add(() => { nEl.textContent = popCount; }, 2.45);
    }

    // small Cuethie peeks up right beside the number and waves (only with a real count)
    if (card && popCount > 0) {
      const peekMo = card.querySelector(".fe-sc-mo");
      if (peekMo) {
        tl.to(peekMo, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(2)" }, 2.2);
        const pArm = peekMo.querySelector(".mo-arm-r");
        if (pArm) tl.to(pArm, { rotation: -40, duration: 0.16, yoyo: true, repeat: 7,
          ease: "sine.inOut", svgOrigin: "142 168" }, 2.5);
        if (window.CueArt && window.CueArt.blink) {
          try { tl.add(CueArt.blink(peekMo, { double: true }), 2.9); } catch (e) {}
        }
      }
    }

    // Cuethie peeks up and waves from the corner
    if (mo) {
      const arm = mo.querySelector(".mo-arm-r");
      tl.to(mo, { y: 0, duration: 0.6, ease: "back.out(1.7)" }, 2.0);
      if (arm) tl.to(arm, { rotate: 20, duration: 0.22, yoyo: true, repeat: 5, ease: "sine.inOut" }, 2.25);
      const leaf = mo.querySelector(".mo-leaf");
      if (leaf) tl.to(leaf, { rotate: 8, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.25);
      if (window.CueArt && window.CueArt.blink) tl.add(CueArt.blink(mo, { double: true }), 2.6);
    }

    // ---------- Q&A: gentle pulse + keyboard access ----------
    // The pulse is a standalone gsap tween (NOT inside the returned timeline) so the engine's
    // "a click during a step fast-forwards it" (progress(1)) never meets its infinite repeat;
    // deck/engine.js killAll() kills tweens of #slide's descendants on slide change, so it
    // stops the moment this slide is left. Skipped for reduced motion and print/PDF.
    if (!reduce && !PRINT) {
      const qa = el.querySelector(".fe-cta");
      if (qa) gsap.to(qa, { scale: 1.035, duration: 0.85, ease: "sine.inOut",
        yoyo: true, repeat: -1, delay: 2.6, transformOrigin: "50% 50%" });
    }
    bindKeys(el);

    // ---------- confetti: the one celebratory moment ----------
    if (!reduce && !PRINT) {
      const burst = (vars) => {
        if (!window.confetti) return; // canvas-confetti may not have loaded
        try { confetti(Object.assign({ colors: CONF_COLORS }, vars)); } catch (e) {}
      };
      tl.add(() => { sfx("cheer"); sfx("confetti"); }, 1.5)
        .add(() => burst({ shapes: ["circle"], particleCount: 160, spread: 100, startVelocity: 46, gravity: 0.9,
          ticks: 230, scalar: 1.1, origin: { x: 0.5, y: 0.42 } }), 1.55);
      for (let k = 0; k < 3; k++) { // two short side volleys
        const t = 1.85 + k * 0.35;
        tl.add(() => burst({ shapes: ["circle"], particleCount: 30, angle: 60, spread: 55, startVelocity: 52,
          gravity: 0.9, ticks: 200, origin: { x: 0, y: 0.72 } }), t)
          .add(() => burst({ shapes: ["circle"], particleCount: 30, angle: 120, spread: 55, startVelocity: 52,
            gravity: 0.9, ticks: 200, origin: { x: 1, y: 0.72 } }), t);
      }
      for (let k = 0; k < 4; k++) { // gentle occasional fall afterwards: 4 bounded calls
        tl.add(() => {
          if (!el || !document.contains(el)) return;
          burst({ shapes: ["circle"], particleCount: 12, spread: 120, startVelocity: 18, gravity: 0.55, ticks: 320,
            scalar: 0.85, origin: { x: 0.15 + Math.random() * 0.7, y: -0.05 } });
        }, 5.0 + k * 1.3);
      }
      buildPaper(el, tl); // hatched SVG pieces drifting down, in-timeline
    }

    return tl;
  }

  // Hatched paper confetti: little ink-outlined shapes that fall twice and stop. No setInterval.
  function buildPaper(el, tl) {
    $$(el, ".fe-paper").forEach((n) => n.remove());
    const box = el.querySelector(".fe-confetti");
    if (!box) return;
    let s = 47; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const holder = document.createElement("div");
    holder.className = "fe-paper";
    holder.style.cssText = "position:absolute;inset:0";
    const shapes = [];
    for (let i = 0; i < 18; i++) {
      const size = 12 + Math.round(r() * 16);
      const col = CONF_COLORS[Math.floor(r() * CONF_COLORS.length)];
      // all-blob confetti (the client asked for blobby, not sharp): two circle kinds, one droplet
      const kind = i % 3;
      const glyph = kind === 0
        ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size * 0.42}" fill="${col}" stroke="${INK}" stroke-width="1.5"/><circle cx="${size / 2 - 2}" cy="${size / 2 - 2}" r="${size * 0.18}" fill="rgba(255,255,255,.55)"/>`
        : kind === 1
          ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${col}" stroke="${INK}" stroke-width="1.5"/><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="url(#hx-dot)" opacity=".4"/>`
          : `<path d="M${size / 2} ${size} C0 ${size * 0.6} 0 ${size * 0.25} Q0 0 ${size * 0.5} 0 Q${size} 0 ${size} ${size * 0.25} C${size} ${size * 0.6} ${size} ${size * 0.6} ${size / 2} ${size}Z" fill="${col}" stroke="${INK}" stroke-width="1.5"/>`;
      const piece = document.createElement("i");
      piece.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" overflow="visible">${glyph}</svg>`;
      piece.style.left = Math.round(r() * 1920 - 40) + "px";
      holder.appendChild(piece);
      shapes.push(piece);
    }
    box.appendChild(holder);
    shapes.forEach((p) => {
      tl.fromTo(p, { y: -60 - r() * 200, rotation: r() * 360, x: 0 },
        { y: 1180, rotation: r() * 720 - 360, x: 30, duration: 5 + r() * 3, ease: "none",
          repeat: 1, repeatDelay: r() * 0.6, delay: r() * 2 }, 1.55);
    });
  }

  window.FinaleEnd = { html, step };
})();
