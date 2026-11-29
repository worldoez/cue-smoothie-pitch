/* Slide 13 (Blend, Role 4): PLACE — a dart flies from outer space at a real 3D Earth,
   dives into real satellite imagery of CUHK, sticks into our pick, then the photo
   gets the deck's crosshatch treatment and the survey bubbles pop up (one per
   place, each bubble drawn with an AREA equal to that place's share).

   The slide lives in the coral blend world (deck/backdrop.js paints the backdrop):
   the Earth opens right-of-centre inside a hand-inked double ring with sparkles,
   then the dive lands on an inset "postcard" satellite frame (cream + ink borders).

   Click 1 (entry): Earth on coral in the inked rings, title + survey pill rise in.
   Click 2: the dart flies in, camera dives (breadcrumb pills swap) and the map
            reveals through a circular iris; THUNK at the centre of the frame.
   Click 3: building-level close-up of our pick + "Why here?" card.
   Click 4: pull back; the photo gets the "toon" treatment (tint + hatched corner
            border); survey bubbles pop in (smallest share first, our pick last).
   Click 5: the verdict card.

   Libraries: three.js r128 (globe), Leaflet 1.9.4 + Esri World Imagery tiles (satellite).
   Places/coordinates: content/places.js. Textures: assets/img/earth/ (NASA Blue Marble).
   Needs internet for the satellite tiles; without it the slide still shows the globe + bubbles. */
(function () {
  const P = () => CONTENT.places;
  const where = () => Object.fromEntries((CONTENT.data["04_where"] || []).map(r => [r.key, r]));
  const DEG = Math.PI / 180;
  const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const INK = "#25292B", CREAM = "#FFF1DD", STRAW = "#B83A32";
  // The satellite postcard: frame border-box is 1790x950 at (65,65) with a 5px ink border,
  // so the map/hotspot coordinate space inside is exactly 1780x940 starting at (70,70).
  const FW = 1780, FH = 940;
  const STYLE = `<style>svg.ink { filter: url(#ink-boil); }</style>`;

  // A dart seen from behind (flying away from us into the screen) and from the side (stuck in).
  const dartBack = `<svg class="boil" viewBox="-100 -100 200 200" width="200" height="200" style="overflow:visible">
    <g class="spin">
      <path d="M0 0 L-70 -70 Q-40 -88 -12 -60 Z" fill="#9A3E4B" stroke="#25292B" stroke-width="5"/>
      <path d="M0 0 L70 -70 Q88 -40 60 -12 Z" fill="#E08A45" stroke="#25292B" stroke-width="5"/>
      <path d="M0 0 L70 70 Q40 88 12 60 Z" fill="#9A3E4B" stroke="#25292B" stroke-width="5"/>
      <path d="M0 0 L-70 70 Q-88 40 -60 12 Z" fill="#E08A45" stroke="#25292B" stroke-width="5"/>
      <circle r="18" fill="#25292B"/><circle r="8" fill="#C9CED6"/>
    </g></svg>`;
  const dartSide = `<svg class="boil" viewBox="0 0 320 120" width="320" height="120" style="overflow:visible">
    <g class="wob" style="transform-origin:0px 60px">
      <path d="M0 60 L60 52 L60 68 Z" fill="#C9CED6" stroke="#25292B" stroke-width="4"/>
      <rect x="58" y="48" width="120" height="24" rx="10" fill="#25292B"/>
      <rect x="80" y="50" width="16" height="20" fill="#E8C26A"/><rect x="120" y="50" width="16" height="20" fill="#E8C26A"/>
      <rect x="176" y="55" width="50" height="10" fill="#4B4239"/>
      <path d="M220 60 L310 6 L300 60 Z" fill="#9A3E4B" stroke="#25292B" stroke-width="4"/>
      <path d="M220 60 L310 114 L300 60 Z" fill="#E08A45" stroke="#25292B" stroke-width="4"/>
    </g></svg>`;

  // Cream four-point sparkle (the logo star), drawn around its own origin.
  const sparkle = (x, y, s) => `<path class="spark" transform="translate(${x} ${y}) scale(${s})" style="opacity:0"
    d="M0 -21 Q1.5 -4 21 0 Q1.5 4 0 21 Q-1.5 4 -21 0 Q-1.5 -4 0 -21Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  // Thin hatched corner border for the photo frame (the only hatch that may touch the map).
  const BAND = "M0 0 H210 V24 H24 V210 H0 Z";
  const cornersSVG = ["", "translate(1780 0) scale(-1 1)", "translate(0 940) scale(1 -1)", "translate(1780 940) scale(-1 -1)"].map(tr =>
    `<g transform="${tr}"><path d="${BAND}" fill="url(#hx-a)" opacity=".45"/><path d="${BAND}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`).join("");

  // ---------- 3D globe ----------
  function makeGlobe(canvas) {
    if (!window.THREE) return null;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(1920, 1080, false);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1920 / 1080, 0.01, 100);
    camera.position.set(0, 0, 6.2);
    const loader = new THREE.TextureLoader();
    const tilt = new THREE.Group(); scene.add(tilt);
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 128, 128),
      new THREE.MeshPhongMaterial({
        map: loader.load("../assets/img/earth/earth-blue-marble.jpg"),
        bumpMap: loader.load("../assets/img/earth/earth-topology.png"),
        bumpScale: 0.04, specular: new THREE.Color(0x333333), shininess: 14
      }));
    tilt.add(earth);
    // Atmosphere glow (fresnel rim); it rides inside tilt so it follows the globe's open position.
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 64), new THREE.ShaderMaterial({
      vertexShader: "varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(0.35,0.7,1.0,1.0) * i; }",
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true
    }));
    tilt.add(glow);
    scene.add(new THREE.AmbientLight(0x666677));
    const sun = new THREE.DirectionalLight(0xffffff, 1.0); sun.position.set(-4, 2, 5); scene.add(sun);
    earth.rotation.y = -(0 + 90) * DEG;     // start over the Atlantic/Africa
    tilt.rotation.x = 10 * DEG;
    tilt.position.x = 1.05;                 // open right-of-centre (the dive recentres it)
    const g = { renderer, scene, camera, earth, tilt, spinning: true, alive: true };
    (function loop() {
      if (!g.alive || !canvas.isConnected) { g.alive = false; renderer.dispose(); return; }
      if (g.spinning) earth.rotation.y += 0.0012;
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    })();
    return g;
  }

  // ---------- satellite map (built inside the postcard frame) ----------
  function makeMap(div) {
    if (!window.L) return null;
    const t = P().spots.find(s => s.key === P().target);
    const map = L.map(div, { zoomControl: false, attributionControl: true, dragging: false, scrollWheelZoom: false, doubleClickZoom: false,
      boxZoom: false, keyboard: false, touchZoom: false, zoomSnap: 0, fadeAnimation: true, inertia: false });
    L.tileLayer(ESRI, { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }).addTo(map);
    map.setView([t.lat, t.lng], 6, { animate: false });
    prefetchTiles(t.lat, t.lng);
    return { map, t };
  }

  // Download the satellite tiles the dive will need (zoom 6 → 17) into the browser cache,
  // so the fly-in shows imagery instead of dark gaps. Runs once per page load.
  let prefetched = false;
  function prefetchTiles(lat, lng) {
    if (prefetched) return; prefetched = true;
    window._cueTiles = [];
    // landing zooms first (what the audience stares at), then the fly-through zooms
    for (const z of [18, 16, 17, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6]) {
      const n = 2 ** z, x = Math.floor((lng + 180) / 360 * n);
      const r = lat * DEG, y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n);
      const rx = z >= 16 ? 4 : z >= 12 ? 3 : 2, ry = z >= 16 ? 3 : z >= 12 ? 2 : 1;
      for (let dx = -rx; dx <= rx; dx++) for (let dy = -ry; dy <= ry; dy++) {
        const img = new Image(); img.src = ESRI.replace("{z}", z).replace("{y}", y + dy).replace("{x}", x + dx); window._cueTiles.push(img);
      }
    }
  }
  // Start prefetching as soon as the deck loads (well before slide 13).
  window.addEventListener("load", () => setTimeout(() => { const t = P().spots.find(s => s.key === P().target); if (t) prefetchTiles(t.lat, t.lng); }, 1500));

  Deck.add({
    n: 13, stage: "blend", title: "Place: a dart from space", budget: 50,
    notes: "Role 4. Click 2: the dart flies from space into CUHK and sticks at YIA (pause on the thunk).\nClick 3: close-up of YIA and why it works.\nClick 4: the photo turns animated; a bubble pops up for each place, and each bubble's AREA equals that place's share of students. YIA 47% and Central Campus 45% are a near tie, colleges 36% — bigger bubble, more students picked it.\nClick 5: the verdict: start with a grab-and-go counter at YIA; Central Campus is the natural second spot.",
    html: () => `${STYLE}
      <canvas class="globe3d" width="1920" height="1080" style="position:absolute;inset:0;width:1920px;height:1080px"></canvas>
      <svg class="rings ink" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:1920px;height:1080px;pointer-events:none;overflow:visible;filter:url(#ink-boil)" aria-hidden="true">
        <circle class="ring-draw" cx="1250" cy="540" r="322" fill="none" stroke="${INK}" stroke-width="5"/>
        <circle class="ring-draw" cx="1250" cy="540" r="344" fill="none" stroke="${INK}" stroke-width="4"/>
        <circle class="orbit" cx="1250" cy="540" r="402" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 30" opacity=".7"/>
        ${sparkle(915, 200, 1.1)}${sparkle(1608, 170, 0.85)}${sparkle(1598, 884, 1.2)}
      </svg>
      <div class="head" style="position:absolute;left:110px;top:96px;color:${INK}">
        <div class="s-kicker" style="color:${INK};font-family:var(--font-body);font-weight:700;font-size:34px">Place: where to buy</div>
        <h2 class="s-title" style="font-size:120px;margin-top:12px;color:${INK}"><span class="tl" style="display:block">Where should</span><span class="tl" style="display:block">CUE live?</span></h2>
        <div class="askpill" style="display:inline-block;margin-top:30px;background:${CREAM};border:4px solid ${INK};border-radius:999px;padding:12px 32px;font-weight:700;font-size:34px;color:${INK}">We asked ${Kit.nUsable()} students</div>
      </div>
      <div class="mapframe" style="position:absolute;left:65px;top:65px;width:1790px;height:950px;box-sizing:border-box;border:5px solid ${INK};border-radius:28px;overflow:hidden;box-shadow:0 0 0 14px ${CREAM},0 0 0 19px ${INK},0 24px 0 19px rgba(37,41,43,.25);transform:rotate(-.6deg);opacity:0">
        <div class="sat" style="position:absolute;inset:0;background:#0B1B33;clip-path:circle(0% at 50% 50%)"></div>
        <div class="toon" style="position:absolute;inset:0;pointer-events:none;background:rgba(238,138,120,.18);mix-blend-mode:multiply;opacity:0"></div>
        <svg class="corners ink" viewBox="0 0 1780 940" style="position:absolute;inset:0;width:1780px;height:940px;pointer-events:none;opacity:0;filter:url(#ink-boil)" aria-hidden="true">${cornersSVG}</svg>
        <svg class="hot" viewBox="0 0 1780 940" style="position:absolute;inset:0;width:1780px;height:940px;pointer-events:none"></svg>
      </div>
      <div class="vig" style="position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(37,41,43,0) 52%,rgba(37,41,43,.35) 100%)"></div>
      <div class="crumbs" style="position:absolute;left:110px;bottom:110px;display:flex;gap:14px;align-items:center;pointer-events:none">
        ${["Earth", "Hong Kong", "Sha Tin", "CUHK", "YIA Building"].map(t => `<span class="crumb" style="opacity:0;background:${CREAM};border:4px solid ${INK};border-radius:999px;padding:10px 26px;font-weight:700;font-size:34px;color:${INK}">${t}</span>`).join("")}
      </div>
      <div class="dart-back" style="position:absolute;left:0;top:0;width:200px;height:200px;margin:-100px 0 0 -100px;opacity:0;pointer-events:none">${dartBack}</div>
      <div class="dart-side" style="position:absolute;left:960px;top:540px;width:320px;height:120px;margin:-60px 0 0 0;transform-origin:0 50%;opacity:0;pointer-events:none;filter:drop-shadow(0 18px 10px rgba(0,0,0,.45))">${dartSide}</div>
      <div class="irisring" style="position:absolute;left:960px;top:540px;width:2134px;height:2134px;margin:-1067px 0 0 -1067px;border-radius:50%;border:6px solid ${INK};opacity:0;pointer-events:none"></div>
      <div class="ring" style="position:absolute;left:960px;top:540px;width:40px;height:40px;margin:-20px;border-radius:50%;border:8px solid ${CREAM};opacity:0;pointer-events:none"></div>
      <div class="why order-card ink" style="left:40px;bottom:44px;width:660px;background:${CREAM};color:${INK};border:5px solid ${INK};border-radius:18px;padding:26px 32px;font-size:34px;transform:rotate(-1.5deg);opacity:0"></div>
      <div class="verdict order-card ink" style="right:40px;left:auto;bottom:44px;width:560px;background:${CREAM};color:${INK};border:5px solid ${INK};border-radius:18px;padding:26px 32px;font-size:34px;transform:rotate(-1.5deg);opacity:0">
        <div class="who" style="font-size:28px">Our pick</div><h4 class="vt" style="color:${INK}">YIA Building</h4>
        <div class="vnote" style="font-size:34px;line-height:1.25;margin:-6px 0 10px;color:${INK}">Start with a grab-and-go counter here. Central Campus is the natural second spot once this one works.</div>
        
      </div>
      <div class="source" style="left:760px;bottom:16px;color:${INK};opacity:.75">Earth: NASA Blue Marble. Satellite: Esri World Imagery. Data: 04_where.csv</div>`,
    // Sparkles twinkle while the slide is open; survey bubbles bob and "our pick"
    // pulses once they exist. Infinite loops must live OUTSIDE the step timelines
    // (this ambient hook), skipped under reduced motion and in ?print — the same
    // pattern as deck/slides/07-cheers.js. The engine kills ambient on slide change,
    // so replay is safe: it rebuilds the hook, and step 4 rebuilds the bubbles.
    ambient: (el) => {
      if (window.Deck && Deck.reduceMotion) return null;
      if (location.search.indexOf("print") >= 0) return null;
      const tl = gsap.timeline()
        .to(el.querySelectorAll(".spark"), { scale: 1.25, rotation: 45, transformOrigin: "50% 50%", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.25 }, 0);
      // the bubbles are built in step 4 — poll until they exist, then drift each one
      // 5 px up/down on its own 2.6–3.4 s sine (a different phase per bubble) and
      // pulse the pick's ring. Lives inside this timeline so slide change kills it all.
      const find = () => {
        const bs = el.querySelectorAll(".bub");
        if (!bs.length) { tl.add(gsap.delayedCall(0.3, find)); return; }
        bs.forEach((b, i) => tl.to(b, { y: -5, duration: 2.6 + i * 0.2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0.01 + i * 0.37));
        const pk = el.querySelector(".ring-pk");
        if (pk) {
          const r0 = parseFloat(pk.getAttribute("r"));
          tl.fromTo(pk, { attr: { r: r0 }, opacity: 0.7 }, { attr: { r: r0 + 16 }, opacity: 0, duration: 2, ease: "sine.out", repeat: -1 }, 0);
        }
      };
      tl.add(gsap.delayedCall(0, find));
      return tl;
    },
    steps: [
      // 1. Earth on coral, inside the hand-inked rings
      (el) => {
        const g = makeGlobe(el.querySelector(".globe3d")); el._g = g;
        el._m = makeMap(el.querySelector(".sat"));
        // replay safety: bubbles are rebuilt (and collapsed) in step 4; if a previous
        // run left them on screen, park them at scale 0 until their pop-in replays
        gsap.set(el.querySelectorAll(".bub"), { scale: 0, opacity: 0 });
        const rings = el.querySelectorAll(".ring-draw");
        Hatch.prep(rings);
        el.querySelectorAll(".s-title .tl").forEach(l => {
          l.innerHTML = [...l.textContent].map(c => `<span class="ch" style="display:inline-block">${c === " " ? "&nbsp;" : c}</span>`).join("");
        });
        const tl = gsap.timeline()
          .from(el.querySelector(".globe3d"), { scale: 0.62, rotation: -7, opacity: 0, duration: 1, ease: "power3.out" }, 0)
          .from(el.querySelector(".s-kicker"), { y: 30, opacity: 0, duration: 0.5, ease: "back.out(1.6)" }, 0.15)
          .from(el.querySelectorAll(".ch"), { y: 110, opacity: 0, duration: 0.5, ease: "back.out(1.5)", stagger: 0.02 }, 0.2)
          .fromTo(el.querySelector(".askpill"), { y: 30, opacity: 0, scale: 0.7 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.2)" }, 0.75)
          .add(() => Deck.ctx.sfx("pop"), 0.8)
          .from(el.querySelector(".orbit"), { opacity: 0, duration: 0.6 }, 0.35)
          .to(el.querySelectorAll(".spark"), { opacity: 1, duration: 0.4, stagger: 0.1 }, 0.55);
        Hatch.draw(tl, rings, 0.25, 0.7, 0.15);
        if (g) tl.from(g.camera.position, { z: 7.6, duration: 1, ease: "power3.out" }, 0);
        return tl;
      },
      // 2. Dart from space → dive (breadcrumbs, roll, vignette) → iris reveal → THUNK
      (el) => {
        const g = el._g, m = el._m, P0 = P(), t = P0.spots.find(s => s.key === P0.target);
        const db = el.querySelector(".dart-back");
        const crumbs = el.querySelectorAll(".crumb");
        const sat = el.querySelector(".sat"), frame = el.querySelector(".mapframe");
        const tl = gsap.timeline();
        tl.to(el.querySelector(".head"), { opacity: 0, x: -50, duration: 0.35, ease: "power2.in" }, 0)
          .to(el.querySelector(".rings"), { opacity: 0, duration: 0.3, ease: "power2.in" }, 0)
          .to(el.querySelector(".askpill"), { opacity: 0, y: 20, duration: 0.35, ease: "power2.in" }, 0)
          .add(() => Deck.ctx.sfx("dartflight"), 0)
          .fromTo(db, { x: 2050, y: 1250, scale: 3.4, opacity: 1 }, { x: 960, y: 540, scale: 0.42, duration: 1.7, ease: "power2.in" }, 0)
          .fromTo(db.querySelector(".spin"), { rotate: 0 }, { rotate: 900, duration: 4.6, ease: "none", transformOrigin: "50% 50%" }, 0)
          .to(el.querySelector(".vig"), { opacity: 1, duration: 0.6 }, 0.3);
        // breadcrumb pills pop in as the camera dives
        [0.2, 0.8, 1.4, 2.0, 2.6].forEach((at, i) => {
          tl.fromTo(crumbs[i], { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.2)" }, at)
            .add(() => Deck.ctx.sfx("pop"), at);
        });
        if (g) {
          g.spinning = false;
          // rotate the shortest way so CUHK faces the camera, recentre the globe, then dive with a gentle roll
          const target = -(t.lng + 90) * DEG; let cur = g.earth.rotation.y;
          const twoPi = Math.PI * 2; const delta = ((target - cur) % twoPi + twoPi * 1.5) % twoPi - Math.PI;
          tl.to(g.earth.rotation, { y: cur + delta, duration: 1.8, ease: "power2.inOut" }, 0)
            .to(g.tilt.rotation, { x: t.lat * DEG, duration: 1.8, ease: "power2.inOut" }, 0)
            .to(g.tilt.position, { x: 0, duration: 0.8, ease: "power2.inOut" }, 0.3)
            .to(g.camera.position, { z: 1.32, duration: 2.0, ease: "power3.in" }, 0.3)
            .to(g.camera.rotation, { z: -0.07, duration: 1.5, ease: "power2.inOut" }, 0)
            .to(g.camera.rotation, { z: 0, duration: 1.3, ease: "power2.inOut" }, 1.5);
        }
        tl.to(frame, { opacity: 1, duration: 0.25 }, 2.05)
          .add(() => { if (m) { m.map.invalidateSize(); m.map.setView([t.lat, t.lng], 6, { animate: false }); m.map.flyTo([t.lat, t.lng], P0.landZoom || 17.8, { duration: 2.35, easeLinearity: 0.1 }); } }, 2.15)
          // circular iris instead of the old white flash; the globe swells and fades behind it
          .fromTo(sat, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.65, ease: "power2.inOut" }, 2.15)
          .to(el.querySelector(".globe3d"), { scale: 1.5, opacity: 0, duration: 0.7, ease: "power2.out" }, 2.1)
          .fromTo(el.querySelector(".irisring"), { scale: 0.04, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.75, ease: "power2.out" }, 2.12)
          .to(db, { scale: 0.22, duration: 2.3, ease: "power1.in" }, 2.2)
          // impact: the dart tip lands at the map centre (960,540)
          .set(db, { opacity: 0 }, 4.55)
          .fromTo(el.querySelector(".dart-side"), { opacity: 1, x: 220, y: -260, rotate: -38, scale: 1.25 }, { x: 0, y: 0, rotate: -32, scale: 1, duration: 0.12, ease: "power4.in", immediateRender: false }, 4.45)
          .add(() => Deck.ctx.sfx("thunk"), 4.57)
          .fromTo(el.querySelector(".ring"), { scale: 0.3, opacity: 1 }, { scale: 9, opacity: 0, duration: 0.7, ease: "power2.out" }, 4.57)
          .fromTo(el.querySelector(".dart-side .wob"), { rotate: 0 }, { rotate: 7, duration: 0.07, yoyo: true, repeat: 9, ease: "sine.inOut" }, 4.6)
          .to(sat, { x: 10, duration: 0.05, yoyo: true, repeat: 5 }, 4.57)
          // landing: vignette lifts, breadcrumbs leave, the zoom overshoots a touch tighter then settles
          .to(el.querySelector(".vig"), { opacity: 0, duration: 0.6 }, 4.5)
          .to(el.querySelector(".crumbs"), { opacity: 0, duration: 0.4 }, 4.5)
          .add(() => { if (m) { m.map.stop(); m.map.setView([t.lat, t.lng], (P0.landZoom || 17.8) + 0.6, { animate: false }); m.map.flyTo([t.lat, t.lng], P0.landZoom || 17.8, { duration: 0.55 }); } }, 4.55);
        return tl;
      },
      // 3. Close-up: why this spot (building level)
      (el) => {
        const W = where(), L = (CONTENT.data["02_likert_summary"] || []).find(r => /pre-order/i.test(r.item));
        const t = P().spots.find(s => s.key === P().target), st = W.univ_station;
        el.querySelector(".why").innerHTML = `<div class="who" style="font-size:28px">Close-up</div><h4 style="color:${INK}">Why ${t.name}?</h4>
          <div class="line"><span>Students who want the shop here</span><span class="ev" style="font-weight:800;font-size:40px">${W[t.key] ? Math.round(W[t.key].pct * 100) + "%" : ""}</span></div>
          ${st ? `<div class="line"><span>University Station, next door</span><span class="ev" style="font-weight:800;font-size:40px">${Math.round(st.pct * 100)}%</span></div>` : ""}
          ${L ? `<div class="line"><span>Would pre-order and pick up on the way</span><span class="ev" style="font-weight:800;font-size:40px">${Math.round(L.pct_agree * 100)}%</span></div>` : ""}
          <div class="src" style="font-size:20px">04_where.csv, 02_likert_summary.csv (n = ${Kit.nUsable()})</div>`;
        return gsap.timeline()
          .fromTo(el.querySelector(".why"), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.8)" })
          .fromTo(el.querySelector(".ring"), { scale: 0.3, opacity: 0.9 }, { scale: 5, opacity: 0, duration: 1.1, ease: "power2.out", repeat: 1 }, 0)
          .add(() => Deck.ctx.sfx("chime"), 0.1);
      },
      // 4. Pull back: photo gets the toon treatment + a survey bubble per option
      (el) => {
        const m = el._m, W = where(), svg = el.querySelector(".hot"), P0 = P();
        gsap.to(el.querySelector(".why"), { opacity: 0, y: 60, duration: 0.3 });
        gsap.to(el.querySelector(".dart-side"), { scale: 0.6, duration: 0.6, ease: "power2.inOut" });
        if (m) { m.map.stop(); const t = P0.spots.find(s => s.key === P0.target); m.map.setView([t.lat, t.lng], P0.finalZoom, { animate: false });
          // the map jumps to the wider zoom; scaling it from the old size back to 1 reads as a smooth pull-back
          gsap.fromTo(el.querySelector(".sat"), { scale: 2 ** ((P0.landZoom || 17.8) - P0.finalZoom), transformOrigin: "50% 50%" }, { scale: 1, duration: 0.9, ease: "power3.inOut" }); }
        const pt = (s) => m ? m.map.latLngToContainerPoint([s.lat, s.lng]) : { x: 890 + (s.lng - 114.2093) * 9000, y: 470 - (s.lat - 22.416) * 9000 };
        // BUBBLES: one round marker per place, AREA proportional to its survey share:
        // diameter = 277.1 * sqrt(pct) — YIA 47% → 190 px, University Station 22% →
        // 130 px (277.1 * sqrt(.47) = 190.0, 277.1 * sqrt(.22) = 130.0, same k).
        // Anchors are the existing spot projections; three get small nudges (px) so
        // nothing touches, even with ±5 px of drift (checked below):
        //   University Station is only ~93 px from YIA on screen, so its 130 px bubble
        //   slides ~85 px south-west of its anchor — the anchor ends ~20 px past the
        //   bubble edge (two adjacent buildings this large cannot both keep the anchor
        //   inside: 93 + 65 < 160 px minimum separation, so this is as close as it gets).
        const K = 277.1, NUDGE = { cc: [-7, -10], colleges: [0, 7], lsk: [0, 0], univ_station: [-25, 81] };
        // name tabs sit 10 px off the bubble, below by default, moved sideways where
        // bubbles crowd (University Station + YIA are close: tabs split above/right)
        const TAB = { cc: "above", colleges: "left", yia: "above", univ_station: "right" };
        const cxy = (s) => s.type === "area"
          ? { x: (pt(s.from).x + pt(s.to).x) / 2, y: (pt(s.from).y + pt(s.to).y) / 2 }   // strip midpoint
          : pt(s);
        svg.innerHTML = `<defs><filter id="bubsh" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="${INK}" flood-opacity="0.3"/></filter></defs>` +
          P0.spots.map(s => {
            const r = W[s.key] ? W[s.key].pct : 0, on = s.key === P0.target;
            const b0 = cxy(s), nu = NUDGE[s.key] || [0, 0];
            const x = b0.x + nu[0], y = b0.y + nu[1];
            const d = K * Math.sqrt(r), R = d / 2;
            const fs = Math.max(44, Math.min(60, Math.round(d * 0.3)));     // % type: 44–60 px
            // glossy crescent: a round-cap arc hugging the inside of the top-left rim
            const hl = (a) => `${(x + (R - 9) * Math.cos(a * DEG)).toFixed(1)} ${(y + (R - 9) * Math.sin(a * DEG)).toFixed(1)}`;
            const tw = s.name.length * 15 + 34, th = 44, gap = R + 10, side = TAB[s.key] || "below";
            const tx = side === "left" ? x - gap - tw : side === "right" ? x + gap : x - tw / 2;
            const ty = side === "above" ? y - gap - th : side === "below" ? y + gap : y - th / 2;
            return `<g class="bub" data-k="${s.key}" data-ox="${x.toFixed(1)}" data-oy="${y.toFixed(1)}">
            ${on ? `<circle class="ring-pk" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R + 6).toFixed(1)}" fill="none" stroke="${STRAW}" stroke-width="6" opacity="0"/>` : ""}
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}" fill="${on ? STRAW : CREAM}" fill-opacity=".94" stroke="${INK}" stroke-width="5" filter="url(#bubsh)"/>
            <path d="M${hl(196)} A${(R - 9).toFixed(1)} ${(R - 9).toFixed(1)} 0 0 1 ${hl(252)}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" opacity=".75"/>
            <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" style="font-family:var(--font-display),sans-serif" font-weight="800" font-size="${fs}" fill="${on ? CREAM : INK}">${Math.round(r * 100)}%</text>
            <g class="bubtab"><rect x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" width="${tw}" height="${th}" rx="${th / 2}" fill="${CREAM}" stroke="${INK}" stroke-width="4" filter="url(#bubsh)"/>
            <text x="${(tx + tw / 2).toFixed(1)}" y="${(ty + th / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" style="font-family:var(--font-body),sans-serif" font-weight="700" font-size="28" fill="${INK}">${s.name}</text></g></g>`;
          }).join("");
        const tl = gsap.timeline()
          .to(el.querySelector(".sat"), { filter: "saturate(.75) contrast(1.05)", duration: 0.8 }, 0)
          .to(el.querySelector(".toon"), { opacity: 1, duration: 0.8 }, 0)
          .to(el.querySelector(".corners"), { opacity: 1, duration: 0.6 }, 0.1)
          .add(() => Deck.ctx.sfx("sparkle"), 0.3);
        // pop smallest share first, our pick (YIA) last; pop for the places, thunk for the pick
        const order = P0.spots.slice().sort((a, b) => (W[a.key] ? W[a.key].pct : 0) - (W[b.key] ? W[b.key].pct : 0));
        const yi = order.findIndex(s => s.key === P0.target);
        if (yi >= 0) order.push(order.splice(yi, 1)[0]);   // YIA always lands last
        order.forEach((s, i) => {
          const b = svg.querySelector(`.bub[data-k="${s.key}"]`);
          tl.fromTo(b, { scale: 0, opacity: 0, svgOrigin: `${b.dataset.ox} ${b.dataset.oy}` },
            { scale: 1, opacity: 1, svgOrigin: `${b.dataset.ox} ${b.dataset.oy}`, duration: 0.6, ease: "elastic.out(1, 0.5)" }, 0.9 + i * 0.22)
            .add(() => Deck.ctx.sfx(s.key === P0.target ? "thunk" : "pop"), 0.9 + i * 0.22);
        });
        return tl;
      },
      // 5. Verdict
      (el) => {
        const W = where(), P0 = P();
        /* percentages are on the bubble labels; the YIA slide shows the bars */
        return gsap.timeline().fromTo(el.querySelector(".verdict"), { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(2)" });
      }
    ],
    printFix: (el) => {
      gsap.set(el.querySelectorAll(".dart-back, .irisring, .vig, .crumbs, .why, .rings, .globe3d, .ring"), { opacity: 0 });
      gsap.set(el.querySelector(".mapframe"), { opacity: 1 });
      gsap.set(el.querySelector(".sat"), { clipPath: "none", filter: "saturate(.75) contrast(1.05)" });
      gsap.set(el.querySelectorAll(".toon, .corners"), { opacity: 1 });
      gsap.set(el.querySelector(".dart-side"), { opacity: 1, x: 0, y: 0, rotate: -32, scale: 0.6 });
      // final frame: every bubble and its tab shown, settled (ambient drift is skipped in print)
      gsap.set(el.querySelectorAll(".bub"), { scale: 1, opacity: 1, y: 0 });
      const pk = el.querySelector(".ring-pk");
      if (pk) gsap.set(pk, { opacity: 0.7 });
    }
  });
})();
