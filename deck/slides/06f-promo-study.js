/* Serve: promotion + the study stop (deck v3, rows 19.6 and 19.8 of SCRIPT_4Ps_price_promo.md).
   19.6 Buddy Bundle: a perforated ticket drops in with a bounce; occasion bars grow on the click.
   19.8 Study stop: quiet-hours.mp3 plays on entry (5 s hold, 5 s fade to 12 %), a volume bar pops
   out, then the A/B test table and the measure chips on clicks. The stage loop is silenced under
   the study track (DeckAudio.stop(); music:"none" matches the finale's loop("none") pattern).
   Numbers come only from content/data.js (04_occasion, 02_likert_summary). Never invent one. */
(function () {
  const INK = "#25292B", CREAM = "#FFF1DD", PAPER = "#F8EBDA", STRAW = "#B83A32", LEAF = "#9CC77F";
  const PRINT = /[?&]print/.test(location.search);
  const data = () => (window.CONTENT || {}).data || {};
  const pct = (x) => Math.round(x * 100) + "%";
  const occasion = (key) => (data()["04_occasion"] || []).find(r => r.key === key) || {};
  const likert = (item) => (data()["02_likert_summary"] || []).find(r => r.item === item) || {};

  const occN = occasion("friends").n_answered || occasion("studying").n_answered || 0;
  const friends = occasion("friends"), dessert = occasion("dessert"), snack = occasion("afternoon_snack");
  const pre = likert("Would use pre-order app"), studying = occasion("studying");

  // Small hatched tape across a card edge (the only hatch on these slides; never over text).
  function tape(x, y, rot) {
    const d = "M6 8 L214 4 L210 38 L4 42Z";
    return `<svg class="ink" viewBox="0 0 220 46" style="position:absolute;top:${y}px;left:${x}px;width:220px;height:46px;transform:rotate(${rot}deg);filter:url(#ink-boil);pointer-events:none" aria-hidden="true">
      <path d="${d}" fill="#F6C27A"/>${Hatch.shade(d, { kind: "a", op: 0.45 })}
      <path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  }

  // Two hand-inked cups for the ticket stub (decorative only; class ink + boil filter).
  function cups() {
    return `<svg class="ink" viewBox="0 0 130 190" style="position:absolute;left:596px;top:120px;width:126px;height:184px;filter:url(#ink-boil)" aria-hidden="true">
      ${[0, 36].map((dx, i) => `<g transform="translate(${dx},34) rotate(${i ? 5 : -4},46,74)">
        <rect x="10" y="34" width="72" height="104" rx="14" fill="${i ? "#E8576B" : LEAF}" stroke="${INK}" stroke-width="5"/>
        <path d="M12 68 H80" stroke="${INK}" stroke-width="4"/>
        <path d="M18 34 L14 14 L60 6" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <path d="M22 26 Q26 18 34 20 Q30 26 26 32Z" fill="${CREAM}" stroke="${INK}" stroke-width="3"/>
      </g>`).join("")}</svg>`;
  }

  /* ---------------- 19.6 Buddy bundle ---------------- */
  Deck.add({
    n: 19.6, stage: "serve", title: "Buy 2, get 10% off", budget: 20,
    notes: "Bundle: buy two drinks, get 10% off, 2 pm to 5 pm, at YIA. Hanging out with friends is a joint-top occasion (tied with dessert or treat) at "
      + pct(friends.pct) + ", dessert or treat " + pct(dessert.pct) + " and the afternoon snack " + pct(snack.pct)
      + ". Click 1: the occasion bars grow. Sources: 04_occasion.csv (n = " + occN + ").",
    html: () => `
      <div class="deck-19-6" style="position:absolute;inset:0;color:${INK}">
        <style>
          .deck-19-6 .bar { grid-template-columns: 250px 1fr 90px; gap: 16px; font-size: 30px; }
          .deck-19-6 .bar .track { height: 40px; border-radius: 20px; }
          .deck-19-6 .bar .fill { border-radius: 20px; }
          .deck-19-6 .t-notch { position:absolute; left:545px; width:30px; height:30px; border-radius:50%; background:${LEAF}; border:5px solid ${INK}; box-sizing:border-box; }
          .deck-19-6 .t-notch.n1 { top:-20px; }
          .deck-19-6 .t-notch.n2 { bottom:-20px; }
          .deck-19-6 .t-perf { position:absolute; top:26px; bottom:26px; left:558px; border-left:5px dashed rgba(37,41,43,.55); }
        </style>
        <div class="head" style="position:absolute;left:130px;top:88px;right:130px">
          <div class="s-kicker" style="font-size:32px">Serve: promotion</div>
          <h2 class="s-title" style="font-size:110px;margin:8px 0 0">Buy 2, get 10% off</h2>
        </div>
        <div class="ticket" style="position:absolute;left:130px;top:336px;width:760px;height:466px;background:${CREAM};border:5px solid ${INK};border-radius:18px;box-sizing:border-box;padding:46px 40px 34px 58px;box-shadow:0 24px 24px rgba(37,41,43,.28)">
          ${tape(196, -22, -3)}
          <div class="t-notch n1"></div><div class="t-notch n2"></div><div class="t-perf"></div>
          <div style="position:relative">
            <div style="font-family:var(--font-display);font-weight:800;font-size:32px;letter-spacing:4px;color:${STRAW}">CUE</div>
            <div style="font-family:var(--font-display);font-weight:800;font-size:74px;line-height:1.02;margin-top:2px">Buddy Bundle</div>
            <div style="font-size:42px;line-height:1.25;margin-top:22px">Two drinks, <b style="color:${STRAW}">10% off</b></div>
            <span style="display:inline-block;margin-top:30px;background:${PAPER};border:4px solid ${INK};border-radius:999px;padding:10px 26px;font-size:32px;font-weight:700">2 pm to 5 pm, at YIA</span>
          </div>
          ${cups()}
        </div>
        <div class="occ" style="position:absolute;left:1000px;top:400px;width:790px;opacity:0">
          ${Kit.barsHTML([
            { key: friends.key, label: "Friends", value: friends.pct || 0, hl: true, text: pct(friends.pct) },
            { key: dessert.key, label: "Dessert or treat", value: dessert.pct || 0, text: pct(dessert.pct) },
            { key: snack.key, label: "Afternoon snack", value: snack.pct || 0, text: pct(snack.pct) }
          ])}
          <div class="cap" style="font-size:34px;line-height:1.3;margin-top:26px;max-width:740px;opacity:0">
            Hanging out with friends is a top occasion at <b>${pct(friends.pct)}</b>, tied with dessert.</div>
        </div>
        <div class="source" style="opacity:0">04_occasion.csv (n = ${occN})</div>
      </div>`,
    steps: [
      (el) => {
        const t = el.querySelector(".ticket");
        return gsap.timeline()
          .from(el.querySelector(".s-kicker"), { y: 40, opacity: 0, duration: 0.4, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".s-title"), { y: 50, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.08)
          .add(() => Deck.ctx.sfx("pop"), 0.35)
          .fromTo(t, { y: -880, rotation: -9 }, { y: 0, rotation: -1.4, duration: 0.85, ease: "bounce.out" }, 0.4)
          .to(t, { scaleY: 0.955, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.1)
          .add(() => Deck.ctx.sfx("thunk"), 1.12);
      },
      (el) => {
        const occ = el.querySelector(".occ"), cap = occ.querySelector(".cap"), src = el.querySelector(".source");
        const tl = gsap.timeline()
          .set(occ, { opacity: 1 }, 0)
          .add(() => Deck.ctx.sfx("step"), 0)
          .from(occ.querySelectorAll(".bar"), { opacity: 0, x: -40, stagger: 0.06, duration: 0.3, ease: "power3.out" }, 0.05);
        Kit.animateBars(occ, tl, 0.15);
        return tl.fromTo(cap, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 1.0)
          .to(src, { opacity: 1, duration: 0.35 }, 1.15);
      }
    ]
  });

  /* ---------------- 19.8 A study stop with pickup ---------------- */
  // One HTMLAudioElement, module-level and reused; the 5 s hold + 5 s fade to 12 % runs on the
  // step-0 timeline. Leaving the slide (deck:state with a different n, or the bar dropping out of
  // the DOM) fades the music out over 1.2 s and pauses it. Nothing is persisted.
  const MUSIC = {
    el: null, barEl: null, live: false, muted: false, raf: 0, fadeTween: null,
    lastTry: 0, state: { v: 0.12 }
  };

  function audioEl() {
    if (!MUSIC.el) {
      const a = new Audio("../assets/audio/quiet-hours.mp3");
      a.loop = true;
      a.preload = "auto";
      a.volume = 0; // the watchdog raises it, so nothing ever blips at full volume
      MUSIC.el = a;
    }
    return MUSIC.el;
  }

  function startMusic() {
    MUSIC.live = true;
    MUSIC.dragged = false;
    MUSIC.muted = false; // nothing persists; every entry restarts the fresh sequence
    if (MUSIC.fadeTween) { MUSIC.fadeTween.kill(); MUSIC.fadeTween = null; }
    if (PRINT) { MUSIC.state.v = 0.12; return; } // final frame only, no audio in print/pdfs
    const a = audioEl();
    try { a.currentTime = 0; } catch (e) {}
    const p = a.play(); if (p && p.catch) p.catch(() => {});
    ensureWatchdog();
  }

  function fadeOutStop() {
    MUSIC.live = false;
    const a = MUSIC.el;
    if (!a || a.paused) return;
    if (MUSIC.fadeTween) MUSIC.fadeTween.kill();
    const o = { v: a.volume };
    MUSIC.fadeTween = gsap.to(o, { v: 0, duration: 1.2, ease: "power1.inOut",
      onUpdate: () => { a.volume = Math.max(0, Math.min(1, o.v)); },
      onComplete: () => { a.pause(); } });
  }

  // Syncs audio.volume every frame (mute + drag + fade all land here) and retries autoplay
  // after the first user gesture (sticky activation) if the browser blocked the first play().
  function ensureWatchdog() {
    if (MUSIC.raf || PRINT) return;
    const tick = () => {
      const bar = MUSIC.barEl, a = MUSIC.el;
      if (!bar || !bar.isConnected || !MUSIC.live) { MUSIC.raf = 0; fadeOutStop(); return; }
      const muted = MUSIC.muted || !!(window.DeckAudio && DeckAudio.muted);
      if (a) {
        a.volume = muted ? 0 : Math.max(0, Math.min(1, MUSIC.state.v));
        if (a.paused && performance.now() - MUSIC.lastTry > 1200) {
          MUSIC.lastTry = performance.now();
          const p = a.play(); if (p && p.catch) p.catch(() => {});
        }
      }
      const shown = Math.round(MUSIC.state.v * 100);
      const rng = bar.querySelector("input"), out = bar.querySelector(".mval");
      if (rng) rng.value = shown;
      if (out) out.textContent = shown + "%";
      bar.classList.toggle("off", muted);
      MUSIC.raf = requestAnimationFrame(tick);
    };
    MUSIC.raf = requestAnimationFrame(tick);
  }

  // Leaving the slide (forward, sideways or via the scrubber): the stage music that this slide
  // silenced comes back on its own; our study track fades out over 1.2 s and pauses.
  document.addEventListener("deck:state", (e) => {
    const d = e.detail || {};
    if (Number(d.n) !== 19.8) fadeOutStop();
  });

  const ABW = 920, ABX = 870;
  const AB = [
    ["Setup at YIA seating", "Tables and chairs, normal campus noise", "Same tables + instrumental, light R&B at a study-friendly volume"],
    ["Schedule, week 1", "Tue, Thu 14:00-17:00", "Mon, Wed, Fri 14:00-17:00"],
    ["Schedule, week 2", "Mon, Wed, Fri 14:00-17:00", "Tue, Thu 14:00-17:00"]
  ];

  Deck.add({
    n: 19.8, stage: "serve", title: "Grab it, or stay a while", budget: 50, music: "none",
    notes: "Pickup and study live side by side. On entry the study track (quiet-hours.mp3) plays at full volume "
      + "for 5 s, fades to 12% over 5 s, then the volume bar pops out; I can drag it while talking. "
      + pct(pre.pct_agree) + " would use the pre-order app and " + pct(studying.pct) + " buy while studying or working. "
      + "Click 1: the A/B test at YIA seating - A no music vs B instrumental light R&B, each version runs 5 afternoons, "
      + "swapped in week 2 so weekday effects cancel out, "
      + "with menu, prices, the Buddy Bundle and staffing held constant. Click 2: what we measure - average dwell time, "
      + "seat-conversion rate, repeat visits and add-ons. Source: 02_likert_summary.csv and 04_occasion.csv (n = " + (pre.n || occN) + ").",
    html: () => `
      <div class="deck-19-8" style="position:absolute;inset:0;color:${INK}">
        <style>
          .deck-19-8 .card { background:${CREAM}; border:5px solid ${INK}; border-radius:18px; box-sizing:border-box; padding:26px 28px; box-shadow:0 18px 18px rgba(37,41,43,.24); }
          .deck-19-8 .card .clab { font-family:var(--font-display); font-weight:800; font-size:34px; }
          .deck-19-8 .card .cnum { font-family:var(--font-display); font-weight:800; font-size:92px; line-height:1; margin-top:10px; color:${STRAW}; }
          .deck-19-8 .card .cline { font-size:28px; line-height:1.3; margin-top:12px; max-width:260px; }
          .deck-19-8 .abouter { position:absolute; left:${ABX}px; top:150px; width:${ABW}px; }
          .deck-19-8 .abwrap { position:relative; background:${CREAM}; border:5px solid ${INK}; border-radius:18px; overflow:hidden; box-shadow:0 18px 18px rgba(37,41,43,.24); }
          .deck-19-8 table.ab { width:100%; border-collapse:collapse; }
          .deck-19-8 .ab th, .deck-19-8 .ab td { border:3px solid ${INK}; padding:9px 16px; text-align:left; vertical-align:top; font-size:26px; line-height:1.25; }
          .deck-19-8 .ab thead th { font-family:var(--font-display); font-weight:800; font-size:30px; background:${PAPER}; }
          .deck-19-8 .ab thead th.blab { background:#CDE7B5; }
          .deck-19-8 .ab tbody th { width:196px; font-weight:700; }
          .deck-19-8 .measure { position:absolute; left:${ABX}px; top:630px; width:${ABW}px; }
          .deck-19-8 .chipcap { font-family:var(--font-display); font-weight:800; font-size:32px; }
          .deck-19-8 .chip { display:inline-block; background:${CREAM}; color:${INK}; border:4px solid ${INK}; border-radius:999px; padding:12px 26px; font-size:29px; font-weight:700; margin:14px 26px 0 0; }
          .deck-19-8 .mbar { position:absolute; left:1380px; top:820px; width:480px; background:${CREAM}; border:5px solid ${INK}; border-radius:18px; box-sizing:border-box; padding:12px 18px 10px; box-shadow:0 16px 16px rgba(37,41,43,.28); z-index:5; }
          .deck-19-8 .mbar .mrow1 { display:flex; justify-content:space-between; align-items:baseline; }
          .deck-19-8 .mlab, .deck-19-8 .mbar .mlab { font-family:var(--font-display); font-weight:800; font-size:26px; }
          .deck-19-8 .mhint { font-size:22px; opacity:.65; }
          .deck-19-8 .mrow2 { display:flex; align-items:center; gap:10px; margin-top:2px; }
          .deck-19-8 .mrow2 input { flex:1; min-width:0; height:44px; accent-color:${STRAW}; }
          .deck-19-8 .mval { font-size:26px; font-weight:700; width:70px; text-align:right; font-variant-numeric:tabular-nums; }
          .deck-19-8 .mmute { width:46px; height:46px; flex:none; padding:0; background:none; border:3px solid ${INK}; border-radius:12px; display:grid; place-items:center; cursor:pointer; }
          .deck-19-8 .mbar .icoff { display:none; }
          .deck-19-8 .mbar.off .icoon { display:none; }
          .deck-19-8 .mbar.off .icoff { display:block; }
        </style>
        <div class="head" style="position:absolute;left:130px;top:88px;width:760px">
          <div class="s-kicker" style="font-size:32px">Serve: a seating test</div>
          <h2 class="s-title" style="font-size:96px;margin:8px 0 0;max-width:700px">Grab it. Or stay a while.</h2>
        </div>
        <div class="duo" style="position:absolute;left:130px;top:370px;display:flex;gap:26px">
          <div class="cardwrap" data-i="0"><div class="card" style="width:320px;transform:rotate(-1deg)">
            <div class="clab">Pick up</div>
            <div class="cnum">${pct(pre.pct_agree)}</div>
            <div class="cline">would use the pre-order app</div>
          </div></div>
          <div class="cardwrap" data-i="1"><div class="card" style="width:320px;transform:rotate(1.1deg)">
            <div class="clab">Study</div>
            <div class="cnum">${pct(studying.pct)}</div>
            <div class="cline">buy while studying or working</div>
          </div></div>
        </div>
        <div class="abouter" style="opacity:0">
          ${tape(24, -22, -2)}
          <div class="abwrap">
            <table class="ab">
            <thead><tr><th aria-hidden="true"></th><th>A: no music</th><th class="blab">B: light playlist</th></tr></thead>
            <tbody>
              ${AB.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}
              <tr><th>Held constant</th><td colspan="2">Menu, prices, Buddy Bundle, staffing</td></tr>
            </tbody>
          </table>
          </div>
        </div>
        <div class="measure" style="opacity:0">
          <div class="chipcap">What we measure</div>
          <span class="chip">Average dwell time</span>
          <span class="chip">Seat-conversion rate</span>
          <span class="chip">Repeat visits and add-ons</span>
        </div>
        <div class="mbar" data-interactive style="opacity:0;transform-origin:50% 100%">
          <div class="mrow1"><span class="mlab">Study music</span><span class="mhint">Drag to set the mood</span></div>
          <div class="mrow2">
            <button type="button" class="mmute" aria-label="Mute or unmute the study music">
              <svg class="icoon" viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
                <path d="M7 19 h9 l11 -10 v30 l-11 -10 h-9 z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
                <path d="M33 19 q6 5 0 10 M37 14 q11 10 0 20" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
              </svg>
              <svg class="icoff" viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
                <path d="M7 19 h9 l11 -10 v30 l-11 -10 h-9 z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
                <path d="M32 18 l13 12 M45 18 l-13 12" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
              </svg>
            </button>
            <input type="range" min="0" max="100" step="1" value="12" aria-label="Study music volume">
            <b class="mval">12%</b>
          </div>
        </div>
        <div class="source">02_likert_summary.csv and 04_occasion.csv (n = ${pre.n || occN})</div>
      </div>`,
    steps: [
      (el) => {
        const bar = el.querySelector(".mbar");
        MUSIC.state.v = 0.8; // full volume for the hold; the fade tween below settles it at 0.12
        MUSIC.barEl = bar;
        bar.querySelector(".mmute").addEventListener("click", () => {
          MUSIC.muted = !MUSIC.muted;
          if (!MUSIC.muted && MUSIC.el && MUSIC.el.paused && MUSIC.live) MUSIC.lastTry = 0;
        });
        bar.querySelector("input").addEventListener("input", (e) => {
          MUSIC.muted = false;
          MUSIC.dragged = true;
          gsap.killTweensOf(MUSIC.state); // a drag overrides the designed fade
          MUSIC.state.v = Number(e.target.value) / 100;
          const a = MUSIC.el;
          if (a && MUSIC.live && a.paused) { MUSIC.lastTry = 0; }
        });
        window.DeckAudio && DeckAudio.stop(); // no stage loop under the study track
        startMusic();
        const tl = gsap.timeline({ onComplete: () => { if (!MUSIC.dragged) MUSIC.state.v = 0.12; } });
        tl.set(MUSIC.state, { v: 0.8 }, 0)
          .from(el.querySelector(".s-kicker"), { y: 40, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0)
          .from(el.querySelector(".s-title"), { y: 50, opacity: 0, duration: 0.6, ease: "back.out(1.6)" }, 0.1)
          .add(() => Deck.ctx.sfx("pop"), 0.35)
          .from(el.querySelector('.cardwrap[data-i="0"]'), { y: 44, opacity: 0, duration: 0.55, ease: "power3.out" }, 0.4)
          .from(el.querySelector('.cardwrap[data-i="1"]'), { y: 44, opacity: 0, duration: 0.55, ease: "power3.out" }, 0.52)
          .to(MUSIC.state, { v: 0.12, duration: 5, ease: "power1.inOut" }, 5)   // 5 s hold, then 5 s fade
          .set(MUSIC.state, { v: 0.12 }, 9.99)                                  // fast-forward guarantee
          .add(() => Deck.ctx.sfx("pop"), 10)
          .fromTo(bar, { opacity: 0, scale: 0.7, y: 26 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)" }, 10.05);
        return tl;
      },
      (el) => {
        const w = el.querySelector(".abouter");
        return gsap.timeline()
          .add(() => Deck.ctx.sfx("whoosh"), 0)
          .fromTo(w, { opacity: 0, x: 90 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 0)
          .from(w.querySelectorAll("tr"), { opacity: 0, y: 22, stagger: 0.1, duration: 0.35, ease: "power3.out" }, 0.2);
      },
      (el) => {
        const m = el.querySelector(".measure");
        return gsap.timeline()
          .set(m, { opacity: 1 }, 0)
          .add(() => Deck.ctx.sfx("pop"), 0)
          .from(m.querySelector(".chipcap"), { opacity: 0, y: -14, duration: 0.3, ease: "power2.out" }, 0)
          .fromTo(m.querySelectorAll(".chip"), { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.09, duration: 0.45, ease: "back.out(2)" }, 0.05);
      }
    ]
  });
})();
