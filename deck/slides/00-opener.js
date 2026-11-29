/* Opening, crosshatch + colour (deck v3). Replaces the old slides 1-3.
   Slide 1: the cup draws itself on a cart counter, the logo sticker stamps on, the slogan types.
   Slide 2 (ONE slide, no cut): empty room -> click: Cuethie walks out with the smoothie -> click: he trips, the
   cup flies and the drink lands as a PUDDLE ON THE FLOOR -> click: "That's okay" and he cleans up.
   Needs shared/hatch.js, Kit.walkCycle/Kit.idle from 01-plant.js. */
(function () {
  const INK = "#25292B";
  const H = (d, o) => Hatch.shade(d, o);
  const ln = (d, w = 4, extra = "") => `<path class="ln" d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;

  // The room: apricot wall, window with the sun, wooden floor, a teal cart counter with a striped awning.
  function room(win) {
    const rays = [...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2; return `M${360 + Math.cos(a) * 80} ${300 + Math.sin(a) * 80} L${360 + Math.cos(a) * 118} ${300 + Math.sin(a) * 118}`; }).join(" ");
    let planks = "";
    for (const y of [880, 960, 1040]) planks += ln(`M0 ${y} H1920`, 3);
    for (let r = 0; r < 3; r++) for (let x = (r % 2) * 260 + 140; x < 1920; x += 620) planks += ln(`M${x} ${800 + r * 80} v80`, 2.5);
    return `<svg class="room ink" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;filter:url(#ink-boil)" aria-hidden="true">
      <rect width="1920" height="800" fill="#F6C27A"/>
      <rect width="1920" height="800" fill="url(#hx-dot)" opacity=".35"/>
      <path d="M0 800 L0 560 Q700 470 1400 560 L1920 520 V800Z" fill="#F0A24B" opacity=".55"/>
      <!-- window -->
      <g ${win === "none" ? `display="none"` : win ? `transform="${win}"` : ""}>
      <rect x="150" y="110" width="420" height="330" fill="#B9793A"/>
      <rect x="176" y="136" width="368" height="278" fill="#9EC4C0"/>
      <circle cx="360" cy="300" r="62" fill="#F8E08A"/>${ln(rays, 5)}
      <path d="M176 414 V350 L240 296 L300 350 L350 322 L420 380 L470 340 L544 394 V414Z" fill="#6A9467"/>${H("M176 414 V350 L240 296 L300 350 L350 322 L420 380 L470 340 L544 394 V414Z", { kind: "b", op: .5 })}
      <path d="M176 414 V350 L240 296 L300 350 L350 322 L420 380 L470 340 L544 394 V414Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      ${ln("M360 136 V414 M176 275 H544", 8)}${ln("M150 110 h420 v330 h-420Z", 5)}
      </g>
      <!-- floor -->
      <rect y="800" width="1920" height="280" fill="#C98B4E"/>
      <path d="M0 800 H1920 V1080 H0Z" fill="url(#hx-a)" opacity=".28"/>
      <path d="M0 960 H1920 V1080 H0Z" fill="url(#hx-b)" opacity=".28"/>
      <rect y="766" width="1920" height="34" fill="#B9793A"/>${ln("M0 766 H1920", 4)}
      ${planks}${ln("M0 800 H1920", 6)}
    </svg>`;
  }

  // ---------------- 1. Brand opener ----------------
  Deck.add({
    n: 1, stage: "intro", title: "Brand opener", budget: 25, music: "brand", musicVol: 0.3,
    notes: "Role 1. Let the cup draw itself while you greet the room.\n\"Hi, we're team ___. This is CUE: smoothies made from what CUHK students told us. Blended fresh on your cue.\"",
    html: () => `${room("none")}
      <div class="logo-wrap" style="position:absolute;left:0;top:110px;width:1920px;display:flex;justify-content:center">
        <div style="display:flex;align-items:center;gap:48px">
          <img class="boil logo" src="../assets/img/cue-logo.png" alt="CUE" style="height:660px;width:auto;display:block;filter:drop-shadow(0 12px 0 rgba(37,41,43,.18))">
          <div style="display:flex;flex-direction:column;align-items:flex-start;gap:22px">
            <div class="wordmark" style="font-family:var(--font-slab);font-size:190px;line-height:.95;color:${INK};letter-spacing:-.015em;text-shadow:0 6px 0 rgba(248,235,218,.7)">Smoothie</div>
            <div class="slogan" style="white-space:nowrap;font-family:var(--font-display);font-weight:700;font-style:italic;font-size:64px;color:${INK};padding-left:10px;text-shadow:0 2px 0 rgba(248,235,218,.55)">${Kit.splitLetters(CONTENT.brand.slogan, "sl")}</div>
          </div>
        </div>
      </div>`,
    steps: [
      // entry: empty room only. Nothing pops up and the talk clock stays at 0:00 until the first Next.
      (el) => {
        gsap.set(el.querySelector(".logo-wrap"), { opacity: 0 });
        return gsap.timeline().from(el.querySelector(".room"), { opacity: 0, duration: 0.5 });
      },
      // first Next: logo, wordmark, slogan pop up
      (el) => {
        const lw = el.querySelector(".logo-wrap");
        gsap.set(el.querySelectorAll(".slogan .sl"), { opacity: 0 });
        gsap.set(lw, { opacity: 1 });
        return gsap.timeline()
          .fromTo(el.querySelector(".logo"), { scale: 1.5, opacity: 0, rotate: -8 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.45, ease: "back.out(2.2)", transformOrigin: "50% 50%" }, 0)
          .add(() => Deck.ctx.sfx("thunk"), 0.3)
          .fromTo(el.querySelector(".wordmark"), { scale: 0.7, opacity: 0, x: -40 }, { scale: 1, opacity: 1, x: 0, duration: 0.5, ease: "back.out(1.8)", transformOrigin: "0% 50%" }, 0.25)
          .add(() => Deck.ctx.sfx("seed"), 0.3)
          .to(el.querySelectorAll(".slogan .sl"), { opacity: 1, duration: 0.01, stagger: 0.04 }, 0.8)
          .add(() => Deck.ctx.sfx("sparkle"), 1.5);
      }
    ]
  });

  // ---------------- 2. Cuethie walks out, then spills (one slide) ----------------
  const FLOOR_Y = 905, MO_L = 480, MO_T = 380;
  Deck.add({
    n: 2, stage: "intro", title: "Cuethie and the spill", budget: 35, music: "brand", musicVol: 0.2,
    notes: "Cuethie walks in on the first Next with our first smoothie. \"Meet Cuethie, our mascot.\"\nNext: he trips and the smoothie spills on the floor. Act surprised: \"Oh no, Cuethie!\"\nClick 3: \"That's okay. We'll show you how to make a new one, from the seed up.\"",
    html: (ctx) => `${room("none")}
      <svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" aria-hidden="true">
        <g class="puddle ink" style="filter:url(#ink-boil);transform-origin:1130px ${FLOOR_Y + 30}px;transform-box:view-box">
          <ellipse cx="1130" cy="${FLOOR_Y + 30}" rx="250" ry="52" fill="#F2A33A"/>
          <ellipse cx="1100" cy="${FLOOR_Y + 34}" rx="170" ry="34" fill="#E8576B"/>
          <path d="M1010 ${FLOOR_Y + 22} Q1090 ${FLOOR_Y + 6} 1170 ${FLOOR_Y + 20}" fill="none" stroke="#F8EBDA" stroke-width="8" stroke-linecap="round" opacity=".85"/>
          ${H(`M880 ${FLOOR_Y + 30} a250 52 0 1 0 500 0 a250 52 0 1 0 -500 0Z`, { kind: "a", op: .4 })}
          <ellipse cx="1130" cy="${FLOOR_Y + 30}" rx="250" ry="52" fill="none" stroke="${INK}" stroke-width="5"/>
          <circle cx="840" cy="${FLOOR_Y + 8}" r="14" fill="#F2A33A" stroke="${INK}" stroke-width="3"/><circle cx="1420" cy="${FLOOR_Y + 40}" r="18" fill="#E8576B" stroke="${INK}" stroke-width="3"/>
          <circle cx="1310" cy="${FLOOR_Y - 26}" r="10" fill="#F2A33A" stroke="${INK}" stroke-width="3"/><circle cx="960" cy="${FLOOR_Y + 80}" r="12" fill="#E8576B" stroke="${INK}" stroke-width="3"/>
        </g>
      </svg>
      <div class="mo" style="position:absolute;left:${MO_L}px;top:${MO_T}px;width:420px;height:540px">
        <div class="mo-art">${ctx.art.mascot({ hold: true })}</div>
        <div class="held" style="position:absolute;left:286px;top:80px;width:176px;height:290px">${ctx.art.cup()}</div>
        <div class="handfront" style="position:absolute;left:286px;top:80px;width:176px;height:290px">${ctx.art.handOnCup()}</div>
        <div class="lidfly" style="position:absolute;left:329px;top:95px;width:94px;height:71px;opacity:0">${ctx.art.lidSVG()}</div>
      </div>
      <div class="bubble b1" style="left:700px;top:170px">Fresh smoothie, coming through!</div>
      <div class="bubble b2" style="left:700px;top:170px;font-size:110px;background:#B83A32;color:#F8EBDA">Oh no!!</div>
      <div class="bubble b3" style="left:620px;top:150px">That's okay… we'll show you how to make a new one.</div>
      <h2 class="s-title t" style="position:absolute;left:1010px;top:440px;margin:0;color:${INK};font-size:170px;line-height:.92;transform:rotate(-3deg);transform-origin:0 100%;text-shadow:0 5px 0 rgba(248,235,218,.6)">Meet<br>Cuethie.</h2>`,
    steps: [
      // entry (first Next from slide 1): Cuethie walks straight in with the smoothie
      (el) => {
        if (window.CueCount && location.search.indexOf("print") < 0) CueCount.bump("slide"); // Cuethie walks in: counts as an appearance
        gsap.set(el.querySelectorAll(".b1, .b2, .b3"), { opacity: 0, scale: 0.5 });
        gsap.set(el.querySelector(".puddle"), { scale: 0, opacity: 1 });
        gsap.set(el.querySelector(".mo"), { x: -1300 });
        gsap.set(el.querySelector(".lidfly"), { opacity: 0 });
        gsap.set(el.querySelector(".handfront"), { opacity: 1 });
        const mo = el.querySelector(".mo"), art = el.querySelector(".mo-art");
        const walk = Kit.walkCycle(art, 7);
        return gsap.timeline({ onComplete: () => walk.kill() })
          .from(el.querySelector(".t"), { scale: 0.6, y: 40, opacity: 0, duration: 0.5, ease: "back.out(2)" }, 3.2)
          .add(() => Deck.ctx.sfx("pop"), 3.2)
          .to(mo, { x: 0, duration: 2.5, ease: "none" }, 0).add(walk, 0)
          .to(art.querySelectorAll(".mo-leg-l, .mo-leg-r"), { rotate: 0, duration: 0.15 }, 2.5)
          .to(el.querySelector(".b1"), { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 2.55)
          .add(() => Deck.ctx.sfx("pop"), 2.55);
      },
      // click 2: trip, cup flies, drink lands on the floor
      (el) => {
        const art = el.querySelector(".mo-art"), cup = el.querySelector(".held"), lid = el.querySelector(".lidfly");
        const tl = gsap.timeline();
        tl.to(el.querySelector(".b1"), { opacity: 0, scale: 0.6, duration: 0.15 }, 0)
          .set(el.querySelector(".handfront"), { opacity: 0 }, 0.1)
          .to(art.querySelector(".mo-body"), { rotate: 18, duration: 0.15, ease: "power2.in" }, 0.05)
          .to(art.querySelector(".mo-leg-r"), { rotate: -50, duration: 0.15 }, 0.05)
          .to(art.querySelector(".mo-arm-r"), { rotate: -80, duration: 0.15 }, 0.05)
          .add(() => Deck.ctx.sfx("whoosh"), 0.1)
          .to(cup, { x: 150, y: -330, rotate: 200, duration: 0.55, ease: "power2.out" }, 0.12)
          .to(cup, { x: 300, y: 330, rotate: 450, duration: 0.5, ease: "power2.in" }, 0.67)
          // the lid (and straw) pop off mid-air and land on the floor beside the puddle
          .set(cup.querySelectorAll(".cup-lid, .cup-straw"), { opacity: 0 }, 0.3)
          .set(lid, { opacity: 1, x: 82, y: -180, rotation: 109, scaleY: 1, transformOrigin: "50% 50%" }, 0.3)
          .to(lid, { x: 300, y: -310, rotation: 330, duration: 0.45, ease: "power2.out" }, 0.3)
          .to(lid, { x: 474, y: 415, rotation: 372, duration: 0.55, ease: "power2.in" }, 0.75)
          .to(lid, { scaleY: 0.55, duration: 0.08 }, 1.3)
          .add(() => Deck.ctx.sfx("click"), 1.3)
          .to(lid, { y: 385, duration: 0.12, ease: "power2.out" }, 1.38)
          .to(lid, { y: 415, duration: 0.12, ease: "power2.in" }, 1.5)
          .to(lid, { rotation: 384, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.62)
          .add(() => Deck.ctx.sfx("splat"), 1.15)
          .to(cup, { rotate: 470, y: 345, duration: 0.2, ease: "power1.out" }, 1.17)
          .to(el.querySelector(".puddle"), { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.55)" }, 1.15)
          .to(art.querySelector(".mo-body"), { rotate: 0, duration: 0.4, ease: "power2.out" }, 1.0)
          .to(art.querySelectorAll(".mo-leg-r, .mo-arm-r"), { rotate: 0, duration: 0.3 }, 1.0)
          .to(art.querySelector(".mo-mouth"), { opacity: 0, duration: 0.1 }, 1.2)
          .to(art.querySelector(".mo-mouth-sad"), { opacity: 1, duration: 0.1 }, 1.2)
          .to(el.querySelector(".b2"), { opacity: 1, scale: 1, rotate: -4, duration: 0.35, ease: "back.out(2)" }, 1.3)
          .add(() => Deck.ctx.sfx("sad"), 1.5);
        return tl;
      },
      // click 3: recover
      (el) => {
        const art = el.querySelector(".mo-art");
        return gsap.timeline()
          .to(el.querySelector(".b2"), { opacity: 0, scale: 0.6, duration: 0.2 })
          .to(el.querySelector(".b3"), { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 0.1)
          .to(art.querySelector(".mo-mouth-sad"), { opacity: 0, duration: 0.1 }, 0.3)
          .to(art.querySelector(".mo-mouth"), { opacity: 1, duration: 0.1 }, 0.3)
          .to(art.querySelector(".mo-arm-l"), { rotate: 60, duration: 0.3, yoyo: true, repeat: 1 }, 0.3);
      }
    ]
  });
})();
