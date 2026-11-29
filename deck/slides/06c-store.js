/* Serve: the store layout (deck v3). A hand-inked floor plan of the YIA counter; three callouts land one per click.
   Music: Library & Latte (the team's study track) plays under this slide, not the brand song. */
(function () {
  const INK = "#25292B";
  const H = (d, k, op) => Hatch.shade(d, { kind: k, op });
  const occ = (key) => Math.round((((CONTENT.data["04_occasion"] || []).find(r => r.key === key) || { pct: 0 }).pct) * 100);

  function plan() {
    // plan view, 1000 x 760: entrance at the bottom, counter along the top, seating on the left, study bar on the right
    const wall = "M20 20 H980 V740 H620 M380 740 H20 Z";
    return `<svg class="plan" viewBox="0 0 1000 760" style="width:1000px;height:760px;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
      <rect x="20" y="20" width="960" height="720" fill="#FFF1DD"/>
      <path d="M20 20 H980 V740 H20Z" fill="url(#hx-dot)" opacity=".25"/>
      <path class="draw" d="${wall}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
      <text x="500" y="770" text-anchor="middle" font-family="Hanken Grotesk, sans-serif" font-weight="700" font-size="26" fill="${INK}">Entrance (YIA ground floor)</text>
      <!-- blend counter -->
      <g class="z z1"><rect x="120" y="60" width="520" height="120" rx="14" fill="#3F8F8A"/>${H("M120 60 H640 V180 H120Z", "a", .4)}<rect x="120" y="60" width="520" height="120" rx="14" fill="none" stroke="${INK}" stroke-width="6"/>
        <rect x="170" y="86" width="64" height="70" rx="8" fill="#FFF1DD" stroke="${INK}" stroke-width="4"/><rect x="262" y="86" width="64" height="70" rx="8" fill="#F29A3A" stroke="${INK}" stroke-width="4"/><rect x="354" y="86" width="64" height="70" rx="8" fill="#E8576B" stroke="${INK}" stroke-width="4"/>
        <text x="470" y="132" font-family="Fraunces, serif" font-weight="800" font-size="40" fill="#FFF1DD">Blend</text></g>
      <!-- pickup shelf -->
      <g class="z z2"><rect x="700" y="60" width="240" height="120" rx="14" fill="#EE8A78"/>${H("M700 60 H940 V180 H700Z", "b", .4)}<rect x="700" y="60" width="240" height="120" rx="14" fill="none" stroke="${INK}" stroke-width="6"/>
        ${[0, 1, 2, 3].map(i => `<rect x="${722 + i * 52}" y="92" width="38" height="62" rx="6" fill="#FFF1DD" stroke="${INK}" stroke-width="3"/>`).join("")}</g>
      <!-- seating + study bar -->
      <g class="z z3">
        <rect x="620" y="330" width="320" height="64" rx="10" fill="#C98B4E"/>${H("M620 330 H940 V394 H620Z", "a", .4)}<rect x="620" y="330" width="320" height="64" rx="10" fill="none" stroke="${INK}" stroke-width="5"/>
        ${[0, 1, 2, 3].map(i => `<circle cx="${660 + i * 82}" cy="428" r="22" fill="#9CC77F" stroke="${INK}" stroke-width="4"/>`).join("")}
        ${[[170, 380], [170, 560], [400, 470]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="62" fill="#C98B4E" stroke="${INK}" stroke-width="5"/>${[[-86, 0], [86, 0], [0, -86], [0, 86]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="22" fill="#9CC77F" stroke="${INK}" stroke-width="4"/>`).join("")}`).join("")}
        <rect x="620" y="560" width="320" height="120" rx="20" fill="#6C4F9B"/>${H("M620 560 H940 V680 H620Z", "x", .3)}<rect x="620" y="560" width="320" height="120" rx="20" fill="none" stroke="${INK}" stroke-width="5"/>
        <text x="780" y="632" text-anchor="middle" font-family="Fraunces, serif" font-weight="800" font-size="34" fill="#FFF1DD">Sofa corner</text></g>
      <!-- queue line -->
      <path d="M500 740 V600 Q500 520 440 330 Q420 240 400 190" fill="none" stroke="#B83A32" stroke-width="5" stroke-dasharray="14 14"/>
    </svg>`;
  }
  const CALLS = [
    { z: ".z1", x: 1120, y: 200, h: "Blended in front of you", t: "The blend counter faces the door, so the queue sees fresh fruit go in." },
    { z: ".z2", x: 1120, y: 410, h: "Order ahead, grab and go", t: "App orders wait on the pickup shelf. 65% would use a pre-order app." },
    { z: ".z3", x: 1120, y: 620, h: "A place to stay", t: `Cozy seating and a mellow playlist: you are listening to it right now. ${occ("friends")}% buy with friends, ${occ("studying")}% while studying.` }
  ];

  Deck.add({
    disabled: true, n: 19.8, stage: "serve", title: "Store layout", budget: 45, music: "study", musicVol: 0.3, musicDuck: { after: 5, vol: 0.08 },
    notes: "Role 5 presents the store while the study music (Library & Latte) plays under the slide. Say it out loud: \"That is the study music you are listening to right now.\" It starts at normal volume and fades quieter after 5 seconds so the speaker stays audible.\nClick 1: the blend counter faces the door. Click 2: order-ahead pickup shelf. Click 3: seating and the sofa corner; 51% of students would buy with friends and 40% while studying or working.\nLayout is a concept sketch, not to scale.",
    html: () => `
      <div class="pad" style="inset:130px 100px 90px;display:grid;grid-template-columns:1000px 1fr;gap:60px;align-items:center">
        <div class="planbox">${plan()}</div>
        <div style="position:relative;height:100%">
          <div class="s-kicker" style="font-size:32px">Serve: the store</div>
          <h2 class="s-title tt" style="font-size:84px;margin:4px 0 0;max-width:9ch">Built to linger.</h2>
          <div class="nowplaying" style="position:absolute;left:0;top:200px;display:flex;align-items:center;gap:14px;font-size:28px;font-weight:600;color:#25292B"><svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true"><g fill="#B83A32">${[0, 1, 2, 3].map(i => `<rect x="${i * 9}" y="4" width="6" height="18" rx="3" style="transform-origin:${i * 9 + 3}px 22px;animation:np-bar ${0.7 + i * 0.13}s ease-in-out ${i * 0.1}s infinite alternate"/>`).join("")}</g></svg>Now playing: Library &amp; Latte, our study music. Hear it?</div>
          <style>@keyframes np-bar{from{transform:scaleY(.3)}to{transform:scaleY(1)}}</style>
          ${CALLS.map((c, i) => `<div class="call" data-i="${i}" style="position:absolute;left:0;right:0;top:${[260, 440, 620][i]}px;background:#FFF1DD;border:5px solid #25292B;border-radius:20px;padding:18px 26px;color:#25292B;transform:rotate(${[-1, 1, -0.7][i]}deg)">
            <div style="font-family:var(--font-display);font-weight:800;font-size:38px;line-height:1.05">${c.h}</div>
            <div style="font-size:27px;line-height:1.25;margin-top:6px">${c.t}</div></div>`).join("")}
        </div>
      </div>
      <div class="source">Concept sketch, not to scale. 04_occasion.csv and 02_likert_summary.csv (n = ${Kit.nUsable()})</div>`,
    steps: [
      (el) => {
        const w = el.querySelector(".plan .draw"); Hatch.prep([w]);
        gsap.set(el.querySelectorAll(".call"), { opacity: 0 }); gsap.set(el.querySelectorAll(".plan .z"), { opacity: 0, y: 14 });
        const tl = gsap.timeline().from(el.querySelectorAll(".s-kicker, .tt"), { y: 40, opacity: 0, stagger: 0.08, duration: 0.5, ease: "back.out(1.6)" });
        return Hatch.draw(tl, [w], 0.1, 1.3).add(() => Deck.ctx.sfx("pencil") || Deck.ctx.sfx("click"), 0.1);
      },
      ...CALLS.map((c, i) => (el) => {
        const z = el.querySelector(".plan " + c.z), card = el.querySelector(`.call[data-i="${i}"]`);
        el.querySelectorAll(".plan .z").forEach(o => o !== z && gsap.to(o, { opacity: o.style.opacity === "0" ? 0 : 0.55, duration: 0.3 }));
        return gsap.timeline().add(() => Deck.ctx.sfx("pop"))
          .to(z, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.6)" }, 0)
          .fromTo(card, { opacity: 1, x: 60, scale: 0.94 }, { x: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" }, 0.1);
      })
    ]
  });
})();
