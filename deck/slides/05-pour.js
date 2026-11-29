/* Slides 19.85 + 19.9 (Role 4) — the "Order up" interlude and the product reveal of Order #1.
   Moved from the old pour stage (slide 16) to the end of the serve section, right before the
   conclusion, so the reveal now plays on the serve-stage look (leaf green, not plum). */
(function () {
  const MUTED = { mango: "#E3B23C", strawberry: "#B5506A", banana: "#E3B23C", blueberry: "#6B3F7A", peach: "#EBCDB1" };
  const juice = (key) => MUTED[key] || "#E3B23C";

  // Layout: the cut-out cup stands grounded on the LEFT over a soft radial glow and a ground
  // ellipse; the text column sits on the right with 130 px outer margins. A blender jug (the
  // .jar svg) tilts in from the top left and pours down into the cup through the .stream.
  const CUTOUT_HEIGHT = 620;
  const IMG_CUT = `display:block;height:${CUTOUT_HEIGHT}px;width:auto;margin:0 auto`;
  const REV = "left:830px;top:150px;width:960px";
  // Cut-out path for a drink name ("Mango Sunrise" -> assets/img/cutouts/mango-sunrise.png).
  const cutoutOf = (o) => `assets/img/cutouts/${(o.drinkName || CONTENT.drinkName(o.fruits, o.base)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32";
  // Horizontal status tracker, wording copied verbatim from order/order.js trackerHTML().
  const TRACK = [
    { t: "Received", d: "We have your order" },
    { t: "Making", d: "Your smoothie is being blended" },
    { t: "Ready for pickup", d: "Collect at the CUE counter" }
  ];
  const DOT_ON = `width:30px;height:30px;border-radius:50%;border:4px solid ${STRAW};background:${STRAW};box-sizing:border-box;display:inline-block`;
  const DOT_OFF = `width:30px;height:30px;border-radius:50%;border:4px solid rgba(37,41,43,.45);background:rgba(37,41,43,.18);box-sizing:border-box;display:inline-block`;
  const LBL_ON = "font-size:28px;font-weight:700;color:#25292B;opacity:1;line-height:1.1";
  const LBL_OFF = "font-size:28px;font-weight:700;color:#25292B;opacity:.55;line-height:1.1";
  const SUB_ON = "font-size:26px;color:#25292B;opacity:.8;max-width:16ch;text-align:center;line-height:1.2";
  const SUB_OFF = "font-size:26px;color:#25292B;opacity:.4;max-width:16ch;text-align:center;line-height:1.2";
  // Skip auto/ambient motion (notify-style drops, wipes) for reduced motion.
  const REDUCED = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Status flags: making flips when click 1 starts, poured at its end (the same moment
  // CueOrders.notify('ready') fires), revealed when click 2 shows the tracker.
  let poured = false, making = false, revealed = false;
  // Tween handle for the idle float (now unused — the cup stands grounded — kept for stopFloat).
  let floatTween = null;

  const sizeOf = (o) => {
    const m = window.CONTENT && CONTENT.menu;
    const z = m && m.sizes && m.sizes.filter((s) => s.key === (o.size || ""))[0];
    return z ? `${z.name} ${z.oz} oz` : "";
  };

  // One compact survey line from the same data the old order card used (ctx.fruit -> menu.fruits
  // pct, shown via Kit.pct), e.g. "Mango 73% + Strawberry 60% picked it".
  const picksLine = (o, ctx) => {
    const parts = (o.fruits || []).map((k) => { const f = ctx.fruit ? ctx.fruit(k) : null; return f && f.pct != null ? `${f.name} ${Kit.pct(f.pct)}` : null; }).filter(Boolean);
    return parts.length ? parts.join(" + ") + " picked it" : "";
  };

  const trackerHTML = () => `
    <div class="tracker-h" style="position:relative;margin-top:18px;padding-top:4px">
      <div style="position:absolute;top:12px;left:16.66%;right:16.66%;height:6px;border-radius:3px;background:rgba(37,41,43,.22);overflow:hidden">
        <div class="th-fill" style="height:100%;width:100%;background:${STRAW};transform:scaleX(0);transform-origin:left center"></div>
      </div>
      <ol class="tsteps" style="display:flex;list-style:none;margin:0;padding:0;position:relative">
        ${TRACK.map((s, i) => `
        <li class="tst tst${i}" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;list-style:none">
          <span class="tdot" style="${DOT_OFF}"></span>
          <span class="tlbl" style="${LBL_OFF}">${s.t}</span>
          <span class="tsub" style="${SUB_OFF}">${s.d}</span>
        </li>`).join("")}
      </ol>
    </div>`;

  // Instant setter for the tracker (re-renders, print, reduced motion). level = lit step count.
  // With fillToo=false the connecting line is left alone (the click-2 timeline tweens it instead).
  const setTracker = (el, level, fillToo) => {
    el.querySelectorAll(".tst").forEach((st, i) => {
      const on = i < level;
      const dot = st.querySelector(".tdot"), lbl = st.querySelector(".tlbl"), sub = st.querySelector(".tsub");
      if (dot) dot.setAttribute("style", on ? DOT_ON : DOT_OFF);
      if (lbl) lbl.setAttribute("style", on ? LBL_ON : LBL_OFF);
      if (sub) sub.setAttribute("style", on ? SUB_ON : SUB_OFF);
    });
    const fill = el.querySelector(".th-fill");
    if (fill && fillToo !== false) gsap.set(fill, { scaleX: level >= 3 ? 1 : level >= 2 ? 0.5 : 0, transformOrigin: "left center" });
  };
  const trackerLevel = () => (poured ? 3 : making ? 2 : revealed ? 1 : 0);

  // Idle float is gone: the cut-out cup stands grounded on the stage with its own shadow.
  const stopFloat = () => { if (floatTween) { floatTween.kill(); floatTween = null; } };

  // ---------------- 19.85. Order up! (interlude before the reveal) ----------------
  // A short counter scene on the serve-stage look: the awning stays overhead, a tray slides in
  // carrying the sealed cup with a "#1" ticket, and the bell dings. About 3 s, no clicks needed;
  // any Next click skips straight on.
  const awStripes = () => {
    let s = "";
    for (let i = 0; i < 15; i++) {
      const x = i * 132;
      s += `<path d="M${x} 0 h132 v186 q-66 50 -132 0Z" fill="${i % 2 ? "#FFF1DD" : "#B83A32"}"/>`;
      s += `<path d="M${x} 0 h132 v186 q-66 50 -132 0Z" fill="none" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>`;
    }
    return s + `<path d="M0 2 H1920" fill="none" stroke="#25292B" stroke-width="5"/>`;
  };
  Deck.add({
    n: 19.85, stage: "serve", title: "Order up", budget: 15,
    notes: "Interlude, about 3 s, no clicks: the counter bell dings, a tray slides in from the left with the sealed cup and the #1 ticket, and 'Order up' lands. Say: 'Order up at the CUE counter.' Any click moves on; the next slide reveals who ordered and what.",
    html: () => `
      <div style="position:absolute;inset:0;color:${INK}">
        <!-- the serve awning, unrolled across the top -->
        <svg class="boil" viewBox="0 0 1920 260" style="position:absolute;left:0;top:0;width:1920px;overflow:visible" aria-hidden="true">
          <defs><clipPath id="int-awn"><rect x="0" y="0" width="1920" height="242"/></clipPath></defs>
          <g clip-path="url(#int-awn)">${awStripes()}</g>
        </svg>
        <!-- the counter -->
        <div style="position:absolute;left:0;right:0;bottom:0;height:190px;background:#8A6A4A;border-top:6px solid ${INK};box-shadow:0 -12px 30px rgba(37,41,43,.18)"></div>
        <!-- the service bell, hung on a short cord from the underside of the awning edge, with ding arcs -->
        <svg class="bell boil" viewBox="0 0 170 170" style="position:absolute;left:1465px;top:178px;width:170px;overflow:visible;transform-origin:85px 14px" aria-hidden="true">
          <g class="dinring" opacity="0">
            <path d="M24 96 Q14 124 22 152" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
            <path d="M10 80 Q-2 122 8 164" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" opacity=".6"/>
          </g>
          <!-- mount button + short cord, fixed under the awning's scalloped edge -->
          <circle cx="85" cy="14" r="7" fill="#F2D9C2" stroke="${INK}" stroke-width="4"/>
          <path d="M85 14 V64" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
          <!-- bell: rounded dome, flared lip, clapper bead (~102 px wide) -->
          <path d="M85 60 q40 0 42 48 l9 22 H34 l9 -22 q2 -48 42 -48Z" fill="#F6C27A" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
          <circle cx="85" cy="140" r="9" fill="#F6C27A" stroke="${INK}" stroke-width="4"/>
        </svg>
        <!-- twinkles around the word -->
        <svg class="tw1 boil" viewBox="0 0 60 60" style="position:absolute;left:690px;top:280px;width:56px;overflow:visible;opacity:0" aria-hidden="true"><path d="M30 4 Q33 24 56 30 Q33 36 30 56 Q27 36 4 30 Q27 24 30 4Z" fill="#F8EBDA" opacity=".9"/></svg>
        <svg class="tw2 boil" viewBox="0 0 60 60" style="position:absolute;left:880px;top:210px;width:38px;overflow:visible;opacity:0" aria-hidden="true"><path d="M30 4 Q33 24 56 30 Q33 36 30 56 Q27 36 4 30 Q27 24 30 4Z" fill="#F2D9C2"/></svg>
        <svg class="tw3 boil" viewBox="0 0 60 60" style="position:absolute;left:560px;top:400px;width:34px;overflow:visible;opacity:0" aria-hidden="true"><path d="M30 4 Q33 24 56 30 Q33 36 30 56 Q27 36 4 30 Q27 24 30 4Z" fill="#B83A32"/></svg>
        <!-- 'Order up' display word -->
        <div class="upword" style="position:absolute;left:118px;top:300px;font-family:var(--font-display);font-weight:800;font-size:132px;line-height:1;color:${INK};opacity:0;transform:rotate(-2deg);transform-origin:0 100%;text-shadow:0 5px 0 rgba(248,235,218,.6)">Order up.</div>
        <!-- tray + sealed cup + #1 ticket, slides in from the left onto the counter -->
        <div class="tray" style="position:absolute;left:390px;top:596px;width:640px;height:331px">
          <svg viewBox="0 0 560 290" style="width:640px;overflow:visible" aria-hidden="true">
            <!-- sealed cup: tapered body with the drink showing, lid band + cap -->
            <path d="M222 92 H338 L324 218 H236 Z" fill="#F8EBDA" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
            <path d="M232 120 H328 L324 218 H236 Z" fill="#E3B23C" opacity=".85"/>
            <path d="M212 66 H348 V96 H212 Z" fill="#F2D9C2" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
            <circle cx="280" cy="58" r="13" fill="#F2D9C2" stroke="${INK}" stroke-width="4"/>
            <!-- tray with a rim -->
            <rect x="130" y="226" width="300" height="30" rx="15" fill="#F6C27A" stroke="${INK}" stroke-width="6"/>
            <rect x="130" y="226" width="300" height="30" rx="15" fill="url(#hx-a)" opacity=".22"/>
            <ellipse cx="280" cy="262" rx="190" ry="10" fill="${INK}" opacity=".14"/>
          </svg>
          <div class="ticket" style="position:absolute;left:196px;top:92px;background:#FFF1DD;border:5px solid ${INK};border-radius:18px;padding:8px 24px;font-family:var(--font-display);font-weight:900;font-size:64px;color:${INK};box-shadow:0 10px 24px rgba(37,41,43,.25)">#1</div>
        </div>
      </div>`,
    steps: [
      (el) => {
        const tl = gsap.timeline();
        tl.add(() => Deck.ctx.sfx("whoosh"), 0.05)
          .fromTo(el.querySelector(".tray"), { x: -780, y: 30 }, { x: 0, y: 0, duration: 0.7, ease: "power3.out" }, 0.15)
          .add(() => Deck.ctx.sfx("thunk"), 0.85)
          // the bell dings (chime) and swings once with it — a ring wobble hung from its cord,
          // rotating about the mount under the awning (ends upright so the print frame reads clean)
          .add(() => Deck.ctx.sfx("chime"), 0.95)
          .fromTo(el.querySelector(".bell"), { rotation: -8 },
            { rotation: 6, duration: 0.12, yoyo: true, repeat: 3, ease: "power1.inOut", transformOrigin: "85px 14px" }, 0.95)
          .to(el.querySelector(".bell"), { rotation: 0, duration: 0.12, ease: "power1.inOut" }, 1.43)
          .fromTo(el.querySelector(".dinring"), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.95)
          .to(el.querySelector(".dinring"), { opacity: 0, duration: 0.35 }, 1.45)
          .fromTo(el.querySelector(".ticket"), { scale: 0, rotation: 24 }, { scale: 1, rotation: 0, duration: 0.4, ease: "back.out(2.4)" }, 1.1)
          .set(el.querySelector(".ticket"), { transformOrigin: "50% 50%" }, 0)
          .fromTo(el.querySelector(".upword"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, 1.45)
          // twinkles pop around the word (entrance only — a looping tween would pin the step)
          .fromTo(el.querySelectorAll(".tw1, .tw2, .tw3"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" },
            { opacity: 1, scale: 1, duration: 0.35, stagger: 0.09, ease: "back.out(2.2)" }, 1.5);
        return tl;
      }
    ]
  });

  // ---------------- 19.9. Product reveal: Order #1 (moved here from the old pour slide 16) ----------------
  Deck.add({
    n: 19.9, stage: "serve", title: "Product reveal: Order #1", budget: 35, usesOrder: true,
    notes: "Role 4 (moved to the end of the talk, right before the conclusion; stage is now Serve).\nClick 1: the blender pours into the cut-out cup standing on the stage, until the cup is full.\nClick 2: 'Let's see what you ordered!' comes up — the drink name, the order #1 name pill, where to pick it up, one compact survey line (each fruit next to its pick rate), and the three-step tracker filling.\nClick 3: the cup slides off to the right. Pull the cardboard cup from behind the screen and hand it to the professor.",
    html: (ctx) => {
      const o = ctx.order || CONTENT.menu.exampleOrder;
      const prod = CONTENT.drinkProduct(o);
      poured = false; making = false; revealed = false;
      stopFloat();
      const c0 = juice(o.fruits && o.fruits[0]);
      // second fruit colours the bottom band of the jug (falls back to the first fruit)
      const c1 = juice((o.fruits && o.fruits[1]) || (o.fruits && o.fruits[0]));
      const drink = o.drinkName || CONTENT.drinkName(o.fruits, o.base);
      const sz = sizeOf(o);
      return `
      <div class="rays" style="position:absolute;left:385px;top:660px;width:2400px;height:2400px;margin:-1200px;background:repeating-conic-gradient(from 0deg, rgba(255,241,221,.10) 0 10deg, transparent 10deg 20deg);border-radius:50%;opacity:0"></div>
      <!-- soft radial glow the finished cup stands in -->
      <div class="glow" style="position:absolute;left:55px;top:255px;width:660px;height:660px;border-radius:50%;background:radial-gradient(circle, rgba(255,241,221,.60) 0%, rgba(255,241,221,.30) 40%, rgba(255,241,221,0) 72%);opacity:0"></div>
      <!-- Blender jug: vented lid + cap knob, spout lip, moulded D-handle, stainless blade collar,
           oz tick marks, and drink-coloured bands (fruit / yogurt / fruit) whose level drops as it pours.
           It tilts spout-down toward the cup (-65deg about 70% 15%), so the spout tip ends just above the stream. -->
      <svg class="jar boil" viewBox="0 0 400 640" style="position:absolute;left:233px;top:-26px;width:350px;overflow:visible;transform-origin:70% 15%" aria-hidden="true">
        <defs><clipPath id="jug-int"><path d="M90 70 L316 70 L248 548 L154 548 Z"/></clipPath></defs>
        <!-- moulded D-loop handle (behind the body) -->
        <path d="M318 150 C390 160 402 244 390 302 C380 350 352 388 318 394" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
        <path d="M318 150 C390 160 402 244 390 302 C380 350 352 388 318 394" fill="none" stroke="#F2D9C2" stroke-width="14" stroke-linecap="round"/>
        <!-- stainless blade collar -->
        <rect x="136" y="544" width="132" height="48" rx="9" fill="#C9CDD0" stroke="${INK}" stroke-width="4"/>
        <path d="M168 550 V586 M200 550 V586 M232 550 V586" stroke="${INK}" stroke-width="3" opacity=".35" fill="none"/>
        <!-- vented lid with cap knob -->
        <rect x="64" y="14" width="272" height="44" rx="14" fill="#F2D9C2" stroke="${INK}" stroke-width="4"/>
        <circle cx="200" cy="12" r="15" fill="#F2D9C2" stroke="${INK}" stroke-width="4"/>
        <path d="M138 36 h38 M184 36 h38 M230 36 h38" stroke="${INK}" stroke-width="3.5" opacity=".6" stroke-linecap="round" fill="none"/>
        <!-- clear tapered body: pale polycarbonate fill, wide rim tapering to the collar -->
        <path d="M78 62 L322 62 L252 548 L152 548 L84 120 Q56 110 30 100 Q34 76 78 62 Z" fill="#F8EBDA" fill-opacity=".3"/>
        <g clip-path="url(#jug-int)">
          <g class="jug-liq">
            <rect x="80" y="420" width="250" height="132" fill="${c1}"/>
            <rect x="80" y="292" width="250" height="130" fill="#FFF8EC"/>
            <rect x="80" y="148" width="250" height="146" fill="${c0}"/>
            <ellipse cx="200" cy="148" rx="100" ry="15" fill="${c0}"/>
            <path d="M136 144 q34 -12 74 -4" fill="none" stroke="#FFF1DD" stroke-width="5" opacity=".55" stroke-linecap="round"/>
            <path d="M158 156 q30 8 58 0" fill="none" stroke="${INK}" stroke-width="4" opacity=".25" stroke-linecap="round"/>
          </g>
          <!-- measurement tick marks (oz) -->
          <g stroke="${INK}" stroke-width="3" opacity=".55" stroke-linecap="round">
            <path d="M256 230 H296 M256 320 H284 M256 410 H272" fill="none"/>
            <text x="240" y="236" font-size="17" font-weight="700" fill="${INK}" opacity=".8" text-anchor="middle" stroke="none">32</text>
            <text x="240" y="326" font-size="17" font-weight="700" fill="${INK}" opacity=".8" text-anchor="middle" stroke="none">24</text>
            <text x="240" y="416" font-size="17" font-weight="700" fill="${INK}" opacity=".8" text-anchor="middle" stroke="none">16</text>
          </g>
          <!-- vertical glass highlight band -->
          <path d="M104 88 L128 88 L150 542 L126 542 Z" fill="#FFFFFF" opacity=".32"/>
        </g>
        <!-- ink outline of the body and spout lip -->
        <path d="M78 62 L322 62 L252 548 L152 548 L84 120 Q56 110 30 100 Q34 76 78 62 Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      </svg>
      <div class="stream" style="position:absolute;left:368px;top:262px;width:34px;height:0;border-radius:17px;background:${c0}"></div>
      <div class="cupbox" style="position:absolute;left:170px;top:330px;width:430px">
        <!-- ground ellipse under the cup -->
        <div class="cupshadow" style="position:absolute;left:2%;right:2%;bottom:-34px;height:44px;border-radius:50%;background:rgba(37,41,43,.3);filter:blur(6px)"></div>
        <img class="cupimg" src="../${cutoutOf(o)}" onerror="this.onerror=null;this.src='../${prod.src}'" alt="${drink} cut-out" style="${IMG_CUT};clip-path:inset(100% 0 0 0)">
        <div class="cuplabel" style="position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:4px;white-space:nowrap;font-family:var(--font-display);font-weight:800;font-size:32px;color:${INK};opacity:0">${sz}</div>
      </div>
      <div class="reveal" style="position:absolute;color:${INK};${REV}">
        <div class="r-see" style="font-family:var(--font-display);font-weight:800;font-size:46px;color:${INK};white-space:nowrap">Let's see what you ordered!</div>
        <div class="r-kick s-kicker" style="font-size:34px;color:${INK};opacity:.85">${o.source === "example" ? "Example order preview" : "Placed in the CUE app — pick up at YIA"}</div>
        <h2 class="s-title drink-name" style="font-size:84px;margin:4px 0 10px;white-space:nowrap;color:${INK}">${drink}</h2>
        <div class="pill-row" style="display:flex;align-items:center;gap:18px;margin:2px 0 12px;white-space:nowrap"><div class="placed-label" style="font-size:30px;color:${INK};opacity:.85">Order #1 · placed under the name</div>
        <div class="name-pill" style="display:inline-block;background:${CREAM};color:${INK};border-radius:999px;padding:6px 30px;font-family:var(--font-display);font-weight:800;font-size:38px;max-width:26ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${o.name || "Guest"}</div></div>
        <div class="pick-line" style="font-size:34px;font-weight:700;color:${INK};margin:0 0 18px;white-space:nowrap">${picksLine(o, ctx)}</div>
        ${trackerHTML()}
      </div>
      <div class="handoff" style="position:absolute;left:130px;top:430px;font-family:var(--font-display);font-weight:800;font-size:76px;line-height:1.1;color:${INK};max-width:11ch;opacity:0">Your smoothie is on its way</div>`;
    },
    steps: [
      (el, ctx) => {
        const cup = el.querySelector(".cupimg");
        gsap.set(el.querySelectorAll(".reveal"), { opacity: 0 });
        gsap.set(el.querySelector(".cuplabel"), { opacity: 0 });
        gsap.set(el.querySelector(".jug-liq"), { transformOrigin: "50% 100%" });
        const tl = gsap.timeline()
          .add(() => { making = true; }, 0)
          .from(el.querySelector(".cupbox"), { y: 500, duration: 0.6, ease: "power2.out" })
          .to(el.querySelector(".glow"), { opacity: 1, duration: 0.5, ease: "power2.out" }, 0.05)
          .from(el.querySelector(".jar"), { x: -500, y: -200, duration: 0.6, ease: "power2.out" }, 0.1)
          // the jug tilts spout-down toward the cup (its spout lip then sits just above the stream)
          .to(el.querySelector(".jar"), { rotate: -65, duration: 0.6, ease: "power2.inOut" }, 0.7)
          .add(() => Deck.ctx.sfx("pour"), 1.0)
          .to(el.querySelector(".stream"), { height: 263, duration: 0.35, ease: "power1.in" }, 1.0)
          // the liquid level inside the jug falls while the cup fills bottom-up
          .to(el.querySelector(".jug-liq"), { scaleY: 0.24, duration: 1.5, ease: "power1.inOut" }, 1.05)
          .to(cup, { clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "power1.inOut" }, 1.2)
          .to(el.querySelector(".stream"), { top: 522, height: 0, duration: 0.3 }, 2.6)
          // the jug rights itself and lifts away up-screen, clearing the cup
          .to(el.querySelector(".jar"), { rotate: 0, x: -300, y: -900, duration: 0.6, ease: "power2.in" }, 2.7)
          // tiny hook: the pour finished — the phone's order is ready (no id on the example order)
          .add(() => {
            poured = true;
            if (window.CueOrders && ctx.order && ctx.order.id && !ctx.order.example) CueOrders.notify("ready", ctx.order.id);
          });
        // No idle float: the cut-out cup stands grounded on the stage with its shadow.
        return tl;
      },
      (el) => {
        revealed = true;
        const fill = el.querySelector(".th-fill");
        const tl = gsap.timeline()
          .add(() => Deck.ctx.sfx("tada"))
          .to(el.querySelector(".rays"), { opacity: 1, duration: 0.5, ease: "power2.out" }, 0)
          .to(el.querySelector(".reveal"), { opacity: 1, duration: 0.01 }, 0.1)
          .from(el.querySelector(".r-see"), { y: 40, opacity: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.05)
          .from(el.querySelector(".r-kick"), { y: 40, opacity: 0, duration: 0.4, ease: "power2.out" }, 0.2)
          .from(el.querySelector(".drink-name"), { y: 60, opacity: 0, duration: 0.5, ease: "back.out(1.4)" }, 0.2)
          .from(el.querySelectorAll(".placed-label, .name-pill, .pick-line"), { y: 40, opacity: 0, stagger: 0.1, duration: 0.4, ease: "power2.out" }, 0.55)
          .from(el.querySelector(".cuplabel"), { opacity: 0, y: 16, duration: 0.4, ease: "power2.out" }, 0.85);
        // The three-step tracker: Received lights at once, then the connecting line fills as each
        // next step lights. (Making fired at click-1 start and Ready at its end, so the states they
        // represent are already true; they replay here as the app's status history coming back.)
        if (fill && !REDUCED) {
          tl.add(() => setTracker(el, 1, false), 0.55)
            .to(fill, { scaleX: 0.5, duration: 0.35, ease: "power1.inOut" }, 0.75)
            .add(() => setTracker(el, 2, false), 1.0)
            .to(fill, { scaleX: 1, duration: 0.35, ease: "power1.inOut" }, 1.15)
            .add(() => setTracker(el, 3, false), 1.4);
        } else if (fill) {
          // Reduced motion: all three steps lit and the line full immediately.
          setTracker(el, 3, true);
        }
        return tl;
      },
      (el) => {
        // The handoff: the grounded cupbox (cup + shadow + size label) slides off together.
        stopFloat();
        return gsap.timeline()
          .add(() => Deck.ctx.sfx("swoosh"))
          .to(el.querySelector(".cupbox"), { x: 260, rotate: -8, duration: 0.25, ease: "power2.out" })
          .to(el.querySelector(".cupbox"), { x: 1900, rotate: 12, duration: 0.7, ease: "power3.in" }, 0.25)
          .to(el.querySelector(".rays"), { opacity: 0, duration: 0.5 }, 0.3)
          .to(el.querySelector(".glow"), { opacity: 0, duration: 0.5 }, 0.3)
          .fromTo(el.querySelector(".handoff"), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.9);
      }
    ],
    // Re-render the cup and text if a newer order arrives while on this slide.
    onOrder: (el, o, ctx) => {
      const nm = el.querySelector(".drink-name"); if (nm) nm.textContent = o.drinkName || CONTENT.drinkName(o.fruits, o.base);
      const pill = el.querySelector(".name-pill"); if (pill) pill.textContent = o.name || "Guest";
      const kick = el.querySelector(".r-kick"); if (kick) kick.textContent = o.source === "example" ? "Example order preview" : "Placed in the CUE app — pick up at YIA";
      const pick = el.querySelector(".pick-line"); if (pick) pick.textContent = picksLine(o, ctx);
      const lbl = el.querySelector(".cuplabel"); if (lbl) lbl.textContent = sizeOf(o) || "";
      const first = (o.fruits && o.fruits[0]) || "", second = (o.fruits && o.fruits[1]) || first;
      const liq = el.querySelector(".jug-liq");
      if (liq) {
        const rects = liq.querySelectorAll("rect");
        const ellipses = liq.querySelectorAll("ellipse");
        if (rects[0]) rects[0].setAttribute("fill", juice(second));
        if (rects[2]) rects[2].setAttribute("fill", juice(first));
        if (ellipses[0]) ellipses[0].setAttribute("fill", juice(first));
      }
      const stream = el.querySelector(".stream"); if (stream) stream.style.background = juice(first);
      const prod = CONTENT.drinkProduct(o);
      const img = el.querySelector(".cupimg");
      if (img) {
        // Keep whatever pour state the clip-path is in (mid-wipe or fully revealed). The cut-out
        // stays primary; the onerror fallback goes back to the old product/render image.
        const clip = img.style.clipPath || "inset(100% 0 0 0)";
        img.setAttribute("style", `${IMG_CUT};clip-path:${clip}`);
        img.setAttribute("src", "../" + cutoutOf(o));
        img.setAttribute("onerror", `this.onerror=null;this.src='../${prod.src}'`);
        img.alt = `${o.drinkName || "CUE smoothie"} cut-out`;
      }
      setTracker(el, trackerLevel(), true);
    }
  });
})();
