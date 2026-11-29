/* Stage 4: BLEND (Role 4) — slides 14–15: fruit race, base + add-ons (slide 13 is in 04-place.js). */
(function () {
  const D = () => CONTENT.data, M = () => CONTENT.menu;
  const pct = Kit.pct;
  // Muted fruit-identity colours + a readable text colour for each (the menu's raw hexes are the
  // bright pre-rebrand palette). Dark bars get cream names, light bars get ink names.
  const FRUIT = { mango: ["#E3B23C", "#25292B"], strawberry: ["#B5506A", "#F8EBDA"], banana: ["#E3B23C", "#25292B"], blueberry: ["#6B3F7A", "#F8EBDA"], peach: ["#EBCDB1", "#25292B"] };
  // Same treatment for the bases and boosts on slide 15, so every bar carries an identity colour.
  const BASECOL = { yogurt: ["#F8EBDA", "#25292B"], juice: ["#F6C27A", "#25292B"], fresh_milk: ["#CFE3E8", "#25292B"], coconut: ["#E4DCC8", "#25292B"] };
  const ADDONCOL = { protein: ["#B7C68B", "#25292B"], vitamin: ["#E8A7B4", "#25292B"], wake: ["#A3B478", "#25292B"], oats: ["#E0C9A6", "#25292B"] };

  // Slide 13 (place) lives in 04-place.js.

  // Shared ink-style race bars (same look used on 14 and 15, and matching the cream/ink product
  // cards on 12.2 / 12.3): each fill is its own colour with an ink outline, the name rides inside
  // the growing fill, the percent sits at the right of the lane. Values come from content/menu.js.
  const laneHTML = (o) => `
    <div class="lane" data-key="${o.key}" style="position:relative;height:${o.h}px;border-radius:${o.h / 2}px;background:rgba(37,41,43,.08)">
      <div class="fill" data-w="${(o.value / o.max) * 80}" data-min="${o.h}" style="position:absolute;left:0;top:0;height:${o.h}px;width:${o.h}px;border-radius:${o.h / 2}px;background:${o.color};border:5px solid #25292B;box-sizing:border-box;overflow:hidden;display:flex;align-items:center">
        <span style="padding-left:${Math.round(o.h / 4)}px;font-weight:700;font-size:${o.fs}px;line-height:1.2;color:${o.tcolor};white-space:nowrap">${o.label}</span>
      </div>
      <span class="pv" style="position:absolute;right:28px;top:50%;transform:translateY(-50%);font-weight:800;font-size:${o.fs + 10}px;font-family:var(--font-display);color:#25292B;font-variant-numeric:tabular-nums">${pct(o.value)}</span>
    </div>`;
  const animLanes = (el, tl, at, dur) => {
    el.querySelectorAll(".lane .fill").forEach((f, i) =>
      tl.to(f, { width: `max(${f.dataset.min}px, ${f.dataset.w}%)`, duration: dur + i * 0.15, ease: "power2.inOut" }, at));
    tl.from(el.querySelectorAll(".lane .pv"), { opacity: 0, duration: 0.3, stagger: 0.1 }, at + dur - 0.2);
  };

  // The three designed Golden Hour drinks, read live from content/menu.js, so the chips under the
  // title can never drift from the menu. (Mango Sunrise: strawberry + mango; Berry Dusk: blueberry +
  // strawberry; Peach Cloud: peach + mango — peach, not peach alone.)
  const GOLDEN = () => M().drinks.filter(d => d.section === "Golden Hour");
  const fruitName = (k) => { const f = M().fruits.find(x => x.key === k); return f ? f.name : k; };
  const drinkChip = (d) => `<span style="background:#F8EBDA;border:3px solid #25292B;border-radius:999px;padding:4px 20px;font-size:25px;font-weight:700;color:#25292B;white-space:nowrap">${d.name} (${(d.fruits || []).map(fruitName).join(", ")})</span>`;

  // ---------------- 14. Fruit race ----------------
  Deck.add({
    n: 12.05, stage: "blend", title: "Fruit race", budget: 40,
    notes: "Role 4. SAY: we asked which fruits students would pick, and mango wins the race at 73%, strawberry second at 60%, banana third at 47%. Our three designed drinks are built on those winners: Mango Sunrise (mango, strawberry), Berry Dusk (blueberry, strawberry) and Peach Cloud (peach, mango).\nClick 1: the bars race out, each in its fruit colour, and share counts land.",
    html: () => `
      <div style="position:absolute;inset:0;color:#25292B">
      <div class="pad">
        <div class="s-kicker" style="color:#B83A32">Blend: the fruit</div>
        <h2 class="s-title" style="font-size:96px;margin:12px 0 18px;color:#25292B">The fruit race</h2>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:0 0 34px">
          <span style="font-size:27px;font-weight:600;opacity:.75">In our 3 drinks:</span>
          ${GOLDEN().map(drinkChip).join("")}
        </div>
        <div class="race" style="display:grid;gap:22px">${M().fruits.filter(f => f.pct != null).map(f => laneHTML({
          key: f.key, label: f.name, value: f.pct, max: 0.8, h: 110, fs: 34,
          color: (FRUIT[f.key] || ["#EBCDB1", "#25292B"])[0], tcolor: (FRUIT[f.key] || ["#EBCDB1", "#25292B"])[1]
        })).join("")}</div>
      </div>
      <div class="source" style="color:#25292B;opacity:.75">04_fruit.csv: share of ${Kit.nUsable()} students who picked each fruit</div>
      </div>`,
    steps: [
      (el) => {
        const tl = gsap.timeline();
        animLanes(el, tl, 0, 1.6);
        tl.add(() => Deck.ctx.sfx("tada"), 1.6)
          // the winning fruits go into the blender: the blender sound now lives here,
          // because the old host (disabled slide 12.1) never plays in the live flow —
          // it starts right behind the tada, not half a second later
          .add(() => Deck.ctx.sfx("blender"), 1.72);
        return tl;
      }
    ]
  });

  // ---------------- 15. Base + add-ons into the blender ----------------
  const LOOSE_BITS = ["#E3B23C", "#B5506A", "#9BB36A", "#EBCDB1", "#25292B"]; // mango, berry, matcha, oat, protein
  // The blender redrawn in the ink look: a glass jug with hatching and a swirling mix inside, a lid
  // with a small cap, and a base with a dial (its needle swings while it runs) and a spout on the side.
  const CHUNKS = [
    { x: 150, y: 300, r: 20, c: "#E3B23C" }, { x: 232, y: 262, r: 16, c: "#B5506A" },
    { x: 192, y: 352, r: 18, c: "#9BB36A" }, { x: 130, y: 232, r: 14, c: "#E4DCC8" },
    { x: 258, y: 332, r: 16, c: "#EBCDB1" }, { x: 208, y: 220, r: 12, c: "#6B3F7A" }
  ];
  const blender = `<svg class="blender boil" viewBox="0 0 400 640" style="position:absolute;right:220px;bottom:90px;width:400px;overflow:visible" aria-hidden="true">
      <!-- base: cream body in ink outline, dial with a needle, spout on the right -->
      <path d="M80 440 H320 L340 620 H60 Z" fill="#F2D9C2"/>
      <path d="M80 440 H320 L340 620 H60 Z" fill="url(#hx-b)" opacity=".25"/>
      <path d="M322 500 h30 v54 h-26 Z" fill="#F2D9C2"/>
      <path d="M80 440 H320 L340 620 H60 Z" fill="none" stroke="#25292B" stroke-width="6" stroke-linejoin="round"/>
      <path d="M322 500 h30 v54 h-26 Z" fill="none" stroke="#25292B" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="200" cy="524" r="34" fill="#F8EBDA" stroke="#25292B" stroke-width="5"/>
      <path class="dialn" d="M200 524 L200 497" stroke="#25292B" stroke-width="6" stroke-linecap="round"/>
      <!-- glass jug: cream wash + hatch, liquid and chunks clipped inside -->
      <path d="M70 40 H330 L300 440 H100 Z" fill="#F8EBDA" fill-opacity=".55"/>
      <clipPath id="jar"><path d="M70 40 H330 L300 440 H100 Z"/></clipPath>
      <g clip-path="url(#jar)">
        <rect class="liquid" x="0" y="440" width="400" height="420" fill="#E3B23C"/>
        <path d="M70 40 H330 L300 440 H100 Z" fill="url(#hx-b)" opacity=".18"/>
        <g class="chunks">${CHUNKS.map(k => `<circle cx="${k.x}" cy="${k.y}" r="${k.r}" fill="${k.c}" stroke="#25292B" stroke-width="3"/>`).join("")}</g>
        <g class="swirl">${[80, 130].map(r => `<circle cx="200" cy="280" r="${r}" fill="none" stroke="#25292B" stroke-width="3" stroke-dasharray="40 58" opacity=".3"/>`).join("")}</g>
      </g>
      <path d="M70 40 H330 L300 440 H100 Z" fill="none" stroke="#25292B" stroke-width="6" stroke-linejoin="round"/>
      <!-- glass shine -->
      <g stroke="#FFF1DD" stroke-width="5" stroke-linecap="round" opacity=".55">
        <path d="M96 66 L96 150"/><path d="M116 66 L116 112"/>
      </g>
      <!-- lid with a small cap -->
      <rect x="48" y="8" width="304" height="40" rx="14" fill="#F2D9C2" stroke="#25292B" stroke-width="6"/>
      <rect x="48" y="8" width="304" height="40" rx="14" fill="url(#hx-a)" opacity=".2"/>
      <rect x="170" y="-18" width="60" height="28" rx="9" fill="#F2D9C2" stroke="#25292B" stroke-width="5"/>
    </svg>`;
  Deck.add({
    disabled: true, n: 12.1, stage: "blend", title: "Base and add-ons", budget: 40,
    notes: "Role 4. SAY: into the blender, base first: yogurt and fruit juice tie at 53%, fresh milk 45%, coconut milk 29%. Then the boosts, in their menu names: Power Up (protein powder) 51%, Glow Getter (vitamins) 49%, Wake-Up Cue (asked as one combined matcha-or-coffee boost) 40%, Oat So Good (oats) 36%.\nClick 1: the bars grow like the fruit race, the fruit bits drop in, the liquid rises and the blender swirls: dial needle swings, chunks orbit, blend streak spins.",
    html: () => {
      const bar = (key, label, col, value, h, fs) => laneHTML({
        key, label, color: (col[key] || ["#EBCDB1", "#25292B"])[0], tcolor: (col[key] || ["#EBCDB1", "#25292B"])[1],
        value, max: 0.6, h, fs
      });
      return `<div style="position:absolute;inset:0;color:#25292B">${blender}
        <div class="pad" style="right:760px">
          <div class="s-kicker" style="color:#B83A32">Blend: base and boosts</div>
          <h2 class="s-title" style="font-size:96px;margin:12px 0 30px;color:#25292B">Into the blender</h2>
          <div class="cols" style="display:grid;grid-template-columns:1fr 1fr;gap:40px">
            <div><h3 style="font-size:40px;margin-bottom:16px">Base</h3><div style="display:grid;gap:16px">${M().bases.map(b => bar(b.key, b.name, BASECOL, b.pct, 74, 26)).join("")}</div></div>
            <div><h3 style="font-size:40px;margin-bottom:16px">Boosts</h3><div style="display:grid;gap:16px">${M().addons.filter(a => a.pct != null).map(a => bar(a.key, a.fancy, ADDONCOL, a.pct, 74, 26)).join("")}</div><div style="font-size:22px;color:#25292B;opacity:.75;margin-top:14px">Matcha + coffee: the survey asked them as one combined energy boost.</div></div>
          </div>
        </div>
        <div class="falling" style="position:absolute;right:340px;top:0">${LOOSE_BITS.map((c, i) => `<svg class="fall" viewBox="0 0 44 44" width="46" height="46" style="position:absolute" aria-hidden="true"><circle cx="22" cy="22" r="15" fill="${c}" stroke="#25292B" stroke-width="2"/></svg>`).join("")}</div>
        <div class="source" style="color:#25292B;opacity:.75">04_base.csv, 04_addons.csv (n = ${Kit.nUsable()})</div>
        </div>`;
    },
    steps: [
      (el) => {
        const tl = gsap.timeline();
        el.querySelectorAll(".cols > div").forEach((c, i) => animLanes(c, tl, i * 0.3, 0.8));
        tl.fromTo(el.querySelectorAll(".fall"), { y: -200, x: () => gsap.utils.random(-60, 60), rotate: 0, opacity: 1 },
          { y: 560, rotate: () => gsap.utils.random(-180, 180), opacity: 0, duration: 0.9, ease: "power2.in", stagger: 0.25 }, 0.2)
          .add(() => Deck.ctx.sfx("drop"), 0.9)
          .to(el.querySelector(".liquid"), { attr: { y: 140 }, duration: 1.6, ease: "power2.out" }, 0.6)
          .add(() => Deck.ctx.sfx("blender"), 1.6)
          .to(el.querySelector(".blender"), { x: 6, duration: 0.05, yoyo: true, repeat: 23, ease: "none" }, 1.6)
          // the swirl: blend streaks spin, the chunks orbit, the dial needle swings while it runs
          .fromTo(el.querySelector(".swirl"), { rotation: 0, svgOrigin: "200 280" }, { rotation: 200, duration: 1.8, ease: "power1.out" }, 1.4)
          .fromTo(el.querySelector(".chunks"), { rotation: 0, svgOrigin: "200 280" }, { rotation: 160, duration: 1.9, ease: "power1.out" }, 1.5)
          .fromTo(el.querySelector(".dialn"), { rotation: -40, svgOrigin: "200 524" }, { rotation: 40, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, 1.5);
        return tl;
      }
    ]
  });
})();
