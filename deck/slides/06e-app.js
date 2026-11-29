/* Slide 18: Skip the queue — the REAL order app (order/index.html) in a phone frame,
 * driven live with 3 taps on real DOM elements through a same-origin iframe, then the
 * UX talking points. Stage: serve. One presenter click before the cards.
 * The app runs with ?demo=1: orders stay in memory only, so rehearsals stay clean. */
(function () {
  const D = () => window.CONTENT.data;
  const PRINT = new URLSearchParams(location.search).has("print");

  // serve world palette
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32", GOLD = "#F6C27A";
  // phone geometry on the 1920x1080 canvas
  const PH = { L: 1180, T: 60, W: 470, H: 960, BEZ: 14 };
  PH.SX = PH.L + PH.BEZ;                      // screen area left
  PH.SY = PH.T + PH.BEZ;                      // screen area top
  PH.SW = PH.W - PH.BEZ * 2;                  // screen area width  (442)
  PH.SH = PH.H - PH.BEZ * 2;                  // screen area height (932)
  PH.IW = 390; PH.IH = 844;                   // the app's design size inside the iframe
  PH.SCALE = +Math.min(PH.SW / PH.IW, PH.SH / PH.IH).toFixed(4);   // 1.104 — fit the screen area
  PH.LOX = (PH.SW - PH.IW * PH.SCALE) / 2;    // centre the scaled app in the screen area

  // Survey numbers, straight from content/data.js (never invented, never hardcoded).
  const likRow = (item) => (D()["02_likert_summary"] || []).find(r => r.item === item) || {};
  const agreePct = (row) => (row && row.pct_agree != null) ? Math.round(row.pct_agree * 100) + "%" : "0%";
  // The bag price comes from content/menu.js — M.bag (the flat HK$2 takeaway-bag add-on).
  const MENU = () => (window.CONTENT || {}).menu || {};

  // ---------- slide-only styles ----------
  const css = document.createElement("style");
  css.textContent = `
  .ap-left{position:absolute;left:90px;top:96px;width:1000px}
  .ap-title{font-size:110px;margin:12px 0 40px}
  .ap-card{width:850px;background:${CREAM};border:5px solid ${INK};border-radius:18px;padding:22px 32px 24px;box-shadow:0 8px 0 rgba(37,41,43,.16)}
  .ap-card h3{font:800 36px/1.05 var(--font-display);margin:0 0 10px;color:${INK}}
  .ap-card p{font:500 28px/1.3 var(--font-body);margin:0;color:rgba(37,41,43,.85)}
  .ap-num{width:850px;margin:18px 0 0 6px;font:600 30px/1.3 var(--font-body);color:${INK}}
  .ap-num b{color:${STRAW}}
  .ap-num small{font-size:22px;opacity:.75;font-weight:500}
  .ap-phone{position:absolute;left:${PH.L}px;top:${PH.T}px;width:${PH.W}px;height:${PH.H}px;background:${INK};border-radius:64px;padding:${PH.BEZ}px;box-shadow:0 44px 90px rgba(32,38,26,.38)}
  .ap-screen{position:relative;width:${PH.SW}px;height:${PH.SH}px;border-radius:50px;background:#E2D6C8;overflow:hidden}
  .ap-frame{position:absolute;left:${PH.LOX}px;top:0;display:block;width:${PH.IW}px;height:${PH.IH}px;border:0;transform:scale(${PH.SCALE});transform-origin:0 0;background:#F8EBDA}
  .ap-notch{position:absolute;left:50%;top:0;transform:translateX(-50%);width:150px;height:26px;border-radius:0 0 15px 15px;background:${INK};z-index:4}
  .ap-finger{position:absolute;left:0;top:0;width:74px;height:74px;border-radius:50%;background:rgba(246,194,122,.5);border:5px solid ${GOLD};box-shadow:0 10px 24px rgba(32,38,26,.3);z-index:6;opacity:0;pointer-events:none}
  .ap-finger::after{content:"";position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:${INK}}
  .ap-fallback{position:absolute;left:14px;right:14px;top:14px;bottom:14px;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;background:${CREAM};border-radius:40px;padding:30px}
  .ap-fallback[hidden]{display:none}
  .ap-fallback h3{font:800 42px/1.1 var(--font-display);color:${INK};margin:0;max-width:20ch}
  .ap-fallback a{display:block;padding:12px;background:#fff;border-radius:16px}
  .ap-fallback p{font:500 24px/1.3 var(--font-body);color:rgba(37,41,43,.75);margin:0;max-width:24ch}
  /* "Need a bag?" toast: hidden at render; step 2 scales it in over the phone's checkout area.
     Stepping back rebuilds this html, so the hidden state makes it disappear again automatically. */
  .ap-bag{position:absolute;left:1020px;top:760px;width:700px;z-index:8;display:flex;align-items:center;gap:18px;
   background:${CREAM};border:4px solid ${INK};border-radius:18px;padding:20px 26px;opacity:0;
   box-shadow:0 18px 40px rgba(32,38,26,.3)}
  .ap-bag-q{font:800 34px/1.1 var(--font-display);color:${INK}}
  .ap-bag-price{font:800 56px/1.05 var(--font-display);color:${STRAW};margin-top:8px}
  .ap-bag-line{font:500 26px/1.25 var(--font-body);color:rgba(37,41,43,.85);margin-top:8px}
  `;
  document.head.appendChild(css);

  // ---------- helpers ----------
  const sleep = (sec) => new Promise(res => gsap.delayedCall(sec, res));
  // The iframe's app document. null when it has not loaded yet (or we are on a cross-origin origin like file://).
  function appOf(el) {
    try {
      const fr = el.querySelector(".ap-frame");
      const doc = fr && fr.contentDocument;
      if (doc && doc.querySelector && doc.querySelector("#screens")) return { fr, doc, win: fr.contentWindow };
    } catch (e) {}
    return null;
  }
  // Show the fallback card with the order-app QR (file:// origin, load error, or a very slow app).
  function fallback(el) {
    const fb = el.querySelector(".ap-fallback");
    gsap.to(el.querySelector(".ap-finger"), { opacity: 0, duration: 0.2 });
    if (!fb || !fb.hidden) return;
    fb.hidden = false;
    gsap.fromTo(fb, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
  }
  function qrURL() {
    let room = "";
    try { room = (window.CueOrders && CueOrders.room) ? CueOrders.room() : ""; } catch (e) {}
    return Kit.siteURL("order/index.html" + (room ? "?room=" + room : ""));
  }

  // ---------- driving the real app ----------
  // tapEl: move the gold finger over a REAL element inside the iframe (element rect in the
  // iframe's viewport, normalised to the slide's canvas through the two visible rects), then click it.
  function tapEl(el, ctx, selector) {
    const finger = el.querySelector(".ap-finger");
    return new Promise((done) => {
      let tries = 0;
      const tick = () => {
        if (!frameIsUp(el)) { done(false); return; }
        const app = appOf(el);
        const t = app && app.doc.querySelector(selector);
        if (!t) {
          if (++tries > 44) { done(false); return; }
          gsap.delayedCall(0.15, tick);
          return;
        }
        const slide = el.getBoundingClientRect(), ss = slide.width / 1920 || 1;
        const frR = app.fr.getBoundingClientRect(), r = t.getBoundingClientRect();
        // the finger lives on the slide canvas; map the element's centre through both rects
        const fx = (frR.left - slide.left) / ss + (r.left + r.width / 2 - frR.left) / frR.width * PH.IW * PH.SCALE;
        const fy = (frR.top - slide.top) / ss + (r.top + r.height / 2 - frR.top) / frR.height * PH.IH * PH.SCALE;
        gsap.timeline()
          .to(finger, { x: fx - 37, y: fy - 37, opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" }, 0)
          .to(finger, { scale: 0.72, duration: 0.08, yoyo: true, repeat: 1 }, 0.28)
          .add(() => {
            try { t.click(); ctx && ctx.sfx && ctx.sfx("click"); } catch (e) {}
            gsap.delayedCall(0.25, () => done(true));
          }, 0.3);
      };
      tick();
    });
  }

  let runToken = 0, jumped = false;
  const frameIsUp = (el) => { try { return !!(el && el.isConnected && el.querySelector(".ap-frame")); } catch (e) { return false; } };
  async function startDemo(el, ctx) {
    const my = ++runToken;
    jumped = false;
    const alive = () => my === runToken && frameIsUp(el);
    let app = null;
    for (let i = 0; i < 60 && alive(); i++) { app = appOf(el); if (app) break; await sleep(0.15); }
    if (!alive()) return;
    if (!app) { fallback(el); return; }
    try { app.win.CueAppDemo && app.win.CueAppDemo.reset && app.win.CueAppDemo.reset(); } catch (e) {}
    if (PRINT) { jumpToEnd(el, ctx, my); return; }
    // Three real taps on the real app: pick the signature drink, check the ticket, place it.
    const steps = [
      "#heroOrder",                                   // home: order Mango Sunrise (the signature)
      "#screens section:last-child #placeBtn",        // drink page: place order, price prefilled
      "#screens section:last-child #placeBtn"         // review: send it, the tracker takes over
    ];
    for (const sel of steps) {
      if (!alive()) return;
      const ok = await tapEl(el, ctx, sel);
      if (!alive()) return;
      if (!ok) { fallback(el); return; }
      await sleep(0.35);
    }
    await sleep(1.1);                                // place() settles (600 ms), then "making" flips at 1.5 s
    if (alive()) gsap.to(el.querySelector(".ap-finger"), { opacity: 0, duration: 0.3 });
  }

  // Print/PDF: jump the app straight to the placed-order status screen (synchronously, when it loads).
  function jumpToEnd(el, ctx, token) {
    const alive = () => (token == null || token === runToken) && frameIsUp(el);
    let tries = 0;
    const tick = () => {
      if (!alive()) return;
      const app = appOf(el);
      if (!app) {
        if (++tries > 60) { fallback(el); return; }
        gsap.delayedCall(0.12, tick);
        return;
      }
      if (jumped) return;
      jumped = true;
      gsap.set(el.querySelector(".ap-finger"), { opacity: 0 });
      try {
        app.win.CueAppDemo && app.win.CueAppDemo.reset && app.win.CueAppDemo.reset();
        const click = (sel) => { const t = app.doc.querySelector(sel); if (t) t.click(); };
        click("#heroOrder");
        click("#screens section:last-child #placeBtn");
        click("#screens section:last-child #placeBtn");
        app.win.CueAppDemo && app.win.CueAppDemo.status && app.win.CueAppDemo.status("making");
      } catch (e) { jumped = false; fallback(el); }
    };
    if (token == null) ++runToken;                   // a print drive cancels any live run
    tick();
  }

  // ---------- the slide ----------
  Deck.add({
    n: 18, stage: "serve", title: "Skip the queue", budget: 35, usesOrder: true,
    notes:
      "The phone on the right is the REAL order app (order/index.html with demo=1): nothing is stored, nothing goes to the relay.\n" +
      "Entry click: the phone slides up and the app plays itself. Tap 1 orders Mango Sunrise, tap 2 shows the ticket with the ID price, tap 3 places it: Received, then Making, then the tracker.\n" +
      "Click 1: the three UX cards, with 65% pre-order and loyalty numbers on the small line.\n" +
      "Click 2: a small \"Need a bag?\" toast with +HK$" + ((MENU().bag || {}).price || 0) + " (price from content/menu.js) pops over the phone's checkout area; step back to hide it.\n" +
      "If the app cannot load (file:// origin), the phone shows a card with the QR instead. Speaker line: ordering is three taps, pick, check, place; it already knows your ID price and shows live status, so the queue never decides.",
    onOrder: () => {},   // a new live order changes nothing here; the demo app carries the story
    html: () => {
      const pre = likRow("Would use pre-order app"), loy = likRow("Would join loyalty program");
      const nLik = (pre && pre.n) || Kit.nUsable();
      const url = qrURL();
      const bag = MENU().bag || {};   // price comes from content/menu.js, never hardcoded
      return `
      <div class="ap-left">
        <div class="s-kicker ap-kick">Serve: order ahead</div>
        <h2 class="s-title ap-title">Skip the queue</h2>
        <div class="ap-cards">
          <div class="ap-card ap-c1"><h3>Three taps to order</h3><p>Pick the drink, check the ticket, place it. That is the whole queue.</p></div>
          <div class="ap-card ap-c2"><h3>Your price is already there</h3><p>The CUHK ID price is applied before anyone types anything.</p></div>
          <div class="ap-card ap-c3"><h3>Status you can trust</h3><p>Received, making, ready: past orders wait in the Orders tab.</p></div>
          <p class="ap-num ap-c4"><b>${agreePct(pre)}</b> would use a pre-order app, <b>${agreePct(loy)}</b> would join a loyalty program <small>(n = ${nLik})</small></p>
        </div>
      </div>
      <div class="ap-phone">
        <div class="ap-screen">
          <iframe class="ap-frame" src="../order/index.html?demo=1" title="The CUE order app, live preview">
          </iframe>
          <div class="ap-notch"></div>
          <div class="ap-fallback" hidden>
            <h3>Open order/index.html on your phone</h3>
            <a href="${url}" target="_blank" rel="noopener" data-interactive>${Kit.qrSVG(url, 280)}</a>
            <p>The live demo runs from this folder, opened through a web address rather than a file path.</p>
          </div>
          <div class="ap-finger"></div>
        </div>
      </div>
      <div class="ap-bag" aria-hidden="true">
        <div class="ap-bag-img" style="flex:0 0 170px;height:210px;border-radius:14px;border:4px solid ${INK};background:#F3DEC4 url(../assets/img/packaging/takeaway-bag.png) 18.6% 50%/280% auto no-repeat"></div>
        <div>
          <div class="ap-bag-q">Buying more than one drink?</div>
          <div class="ap-bag-price">+HK$${bag.price}</div>
          <div class="ap-bag-line">Add our kraft paper bag at checkout, in the app or at the counter.</div>
        </div>
      </div>
      <div class="source" style="left:90px;font-size:22px">Source: 02_likert_summary.csv (agree or strongly agree, n = ${nLik})</div>`;
    },
    steps: [
      // step 0 (plays on entry): title, phone slides up, the app taps itself over about 6 s.
      (el, ctx) => {
        gsap.set(el.querySelectorAll(".ap-card, .ap-num"), { opacity: 0, x: -34 });
        gsap.set(el.querySelector(".ap-finger"), { x: PH.SX + PH.SW / 2 - 37, y: PH.SY + PH.SH * 0.62, opacity: 0 });
        const tl = gsap.timeline();
        tl.from(el.querySelector(".ap-kick"), { y: 36, opacity: 0, duration: 0.4, ease: "power3.out" })
          .from(el.querySelector(".ap-title"), { y: 54, opacity: 0, duration: 0.5, ease: "back.out(1.4)" }, 0.08)
          .from(el.querySelector(".ap-phone"), { y: 1120 - PH.T, duration: 0.75, ease: "back.out(1.05)" }, 0.12)
          .call(() => startDemo(el, ctx), null, 1.25);
        return tl;
      },
      // step 1: the UX cards, staggered.
      (el) => {
        const tl = gsap.timeline();
        tl.to(el.querySelectorAll(".ap-card, .ap-num"), { opacity: 1, x: 0, stagger: 0.14, duration: 0.4, ease: "power2.out" })
          .add(() => Deck.ctx.sfx("sparkle"), 0.1);
        return tl;
      },
      // step 2 (last): the "Need a bag?" toast scales in over the phone; stepping back rebuilds the
      // slide html with the toast's hidden state, so it disappears again.
      (el) => {
        const tl = gsap.timeline();
        tl.fromTo(el.querySelector(".ap-bag"),
          { opacity: 0, scale: 0.5, rotation: -9, transformOrigin: "50% 100%" },
          { opacity: 1, scale: 1, rotation: -3, duration: 0.5, ease: "back.out(1.8)" }, 0)
          .add(() => Deck.ctx.sfx("pop"), 0.1);
        return tl;
      }
    ],
    printFix: (el, ctx) => {
      gsap.set(el.querySelector(".ap-bag"), { opacity: 1, scale: 1, rotation: -3 }); // final frame keeps the bag toast
      jumpToEnd(el, ctx, null);
    }
  });
})();
