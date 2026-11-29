/* Deck extras: random mascot pop-ups.
 *
 * While a teammate is presenting, the mascot (Cuethie) peeks in from the left, right or top edge, waves, says
 * something short and leaves. On by default. Never on the first slide and never on a slide where the mascot is
 * already on screen. On every other slide the first pop-up comes at a random moment (4-18 s after it appears),
 * then more at random gaps (12-35 s) while it stays up. Never during transitions, open panels, the grid,
 * print/PDF or reduced-motion. Every appearance is counted in window.CueCount (persists in
 * sessionStorage so a reload keeps the total) for the end-card "how many times" reveal; the
 * per-load count remains on DeckExtras.count. K (or the menu) turns it on/off; the choice is remembered. It sits inside #slide, so any re-render removes it,
 * and it has pointer-events:none so it can never eat a click that should advance the deck.
 */
(function () {
  const PRINT = new URLSearchParams(location.search).has("print");
  const KEY = "cue_mascot_popups";
  const LINES = ["Sip sip!", "Nice pitch!", "Questions? Ask me!", "Still awake?", "Looking good, team!", "Fresh idea!", "On cue!", "Don't forget to smile", "Mango approved", "Hi, professor!"];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  let enabled = true, timer = null, lastAt = 0, curN = null, live = null, count = 0;
  // On by default to keep the room engaged; K (or the menu) turns it off and the choice is remembered.
  try { enabled = localStorage.getItem(KEY) !== "0"; } catch (e) { enabled = true; }

  // ---- Cuethie appearance counter (window.CueCount) ----
  // Counts EVERY time Cuethie appears: the random pop-ups below plus one bump per slide
  // entry on slides that show him (added in the slide files). Created defensively so the
  // object exists even if this file runs twice or a slide checks it before we load.
  // The total lives in sessionStorage (key cueCount), so a mid-talk reload keeps the
  // number; storage may be blocked, so every access is wrapped in try/catch.
  const CUE_KEY = "cueCount";
  window.CueCount = window.CueCount || {
    n: (() => { try { return parseInt(sessionStorage.getItem(CUE_KEY), 10) || 0; } catch (e) { return 0; } })(),
    bump(label) { // label is a hint ("popup" / "slide"); the total is a single number
      this.n++;
      try { sessionStorage.setItem(CUE_KEY, String(this.n)); } catch (e) {}
      document.querySelectorAll("[data-cuecount]").forEach(el => { el.textContent = this.n; });
      return this.n;
    }
  };
  const cueBump = (label) => { try { CueCount.bump(label); } catch (e) {} };

  // Slides where Cuethie must not pop out: the first slide, or any slide that already shows him.
  function slideBlocked() {
    const cur = Deck.current, el = Deck.slideEl;
    if (!cur || !el) return true;
    if (cur.n === 1) return true;
    return !!el.querySelector(".mo-root, .mo, .k-mo");
  }

  function canShow() {
    if (PRINT || !enabled || !window.Deck || !window.CueArt) return false;
    if (!Deck.started || Deck.busy || Deck.reduceMotion || document.hidden || live) return false;
    if (window.Transitions && Transitions.active) return false;
    if (slideBlocked()) return false;
    if (document.querySelector(".panel.open, #grid.open")) return false;
    if (Date.now() - lastAt < 12000) return false;
    return true;
  }

  function schedule(ms) {
    clearTimeout(timer);
    if (PRINT || !enabled) return;
    timer = setTimeout(() => { if (canShow()) peek(); else schedule(rnd(2500, 5000)); }, ms == null ? rnd(4000, 18000) : ms);
  }

  function peek() {
    const slide = Deck.slideEl; if (!slide) return;
    const sz = 300, w = sz * 220 / 280, h = sz;
    const side = pick(["left", "right", "top"]);
    const wrap = document.createElement("div");
    wrap.className = "cue-peek";
    wrap.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;z-index:25;pointer-events:none;transform-origin:50% 50%`;
    wrap.innerHTML = CueArt.mascot();
    const sv = wrap.firstElementChild; sv.style.cssText = "width:100%;height:100%;overflow:visible";
    const bubble = document.createElement("div");
    bubble.className = "cue-peek-bubble";
    bubble.textContent = pick(LINES);
    bubble.style.cssText = "position:absolute;left:0;top:0;opacity:0;white-space:nowrap";
    slide.appendChild(wrap); slide.appendChild(bubble);
    Deck.rig(wrap);
    count++;
    cueBump("popup"); // counted for the end-card "how many times" reveal
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;

    // Positions keep clear of the bottom corners (source line left, section cup right).
    const W = 1920, H = 1080, out = 30;
    let from, to, rot, bx, by;
    if (side === "left") {
      const y = rnd(170, 560); rot = 90;
      from = { x: -h / 2 - out - w / 2, y }; to = { x: 0.1 * h - w / 2, y };
      bx = 200; by = y + h / 2 - bh / 2;
    } else if (side === "right") {
      const y = rnd(170, 560); rot = -90;
      from = { x: W + h / 2 + out - w / 2, y }; to = { x: W - 0.1 * h - w / 2, y };
      bx = W - 200 - bw; by = y + h / 2 - bh / 2;
    } else {
      // top peeks hang in the FREE top-right corner (titles and kickers own the top-left),
      // and the bubble hangs to their LEFT so it never covers the slide's title either
      const x = rnd(W - 560 - w, W - 60 - w); rot = 180;
      from = { x, y: -h - out }; to = { x, y: -h * 0.36 };
      bx = x - bw - 18; by = 192 - 80 - bh / 2;
    }
    bubble.style.cssText = `position:absolute;left:${bx}px;top:${by}px;z-index:26;pointer-events:none;opacity:0;white-space:nowrap`;
    gsap.set(wrap, { x: from.x, y: from.y, rotation: rot });
    live = wrap; lastAt = Date.now();
    const arm = wrap.querySelector(".mo-arm-r"), eyes = wrap.querySelector(".mo-eyes");
    const done = () => { wrap.remove(); bubble.remove(); live = null; schedule(rnd(12000, 35000)); };
    const tl = gsap.timeline({ onComplete: done });
    tl.call(() => Deck.ctx.sfx("pop"), null, 0.05)
      .to(wrap, { x: to.x, y: to.y, duration: 0.5, ease: "back.out(2.4)" }, 0)
      .to(bubble, { opacity: 1, y: -6, duration: 0.3, ease: "back.out(2)" }, 0.45);
    if (arm) tl.to(arm, { rotation: -35, duration: 0.18, yoyo: true, repeat: 5, ease: "sine.inOut", svgOrigin: "180 150" }, 0.55);
    if (eyes) tl.to(eyes, { scaleY: 0.1, duration: 0.08, yoyo: true, repeat: 1, svgOrigin: "110 100", transformOrigin: "50% 50%" }, 1.6);
    tl.to(bubble, { opacity: 0, duration: 0.25 }, 2.5)
      .to(wrap, { x: from.x, y: from.y, duration: 0.4, ease: "back.in(2)" }, 2.6);
  }

  document.addEventListener("deck:state", (e) => {
    const n = e.detail && e.detail.n;
    if (n !== curN) { curN = n; live = null; schedule(); }
  });

  window.DeckExtras = {
    peek,
    get count() { return count; },
    // Manual pop-up (K): works even when auto pop-ups are off; ignored while one is already on screen.
    peekNow() {
      if (PRINT || live || !window.Deck || !window.CueArt || !Deck.started || !Deck.slideEl) return;
      if (slideBlocked()) { Deck.toast("Cuethie is already on this slide"); return; }
      peek();
    },
    get mascotOn() { return enabled; },
    toggleMascot() {
      enabled = !enabled;
      try { localStorage.setItem(KEY, enabled ? "1" : "0"); } catch {}
      if (enabled) schedule(); else clearTimeout(timer);
      Deck.toast(enabled ? "Mascot pop-ups on" : "Mascot pop-ups off");
    }
  };
})();
