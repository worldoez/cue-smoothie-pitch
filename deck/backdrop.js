/* Per-stage crosshatch backdrops (deck v3). Backdrop.html(stage, opts) returns one inline SVG that
   engine.render() inserts as the FIRST child of every slide, so slide content sits on top of it.
   opts.dry starts the water stage's bd-rain group at opacity 0 instead of .26; Backdrop.rain(slideEl,
   on, tl, at) then fades it in/out from a slide step. Art lives on the right and the edges so the
   text column stays clear. Ambient motion is pure CSS (see "bd-" rules in deck.css), so there is
   nothing to clean up between slides. Slides that paint their own full background set `backdrop: false`. */
(function () {
  const INK = "#25292B";
  const H = (d, k, op) => Hatch.shade(d, { kind: k || "a", op: op == null ? 0.4 : op });
  const ln = (d, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const circ = (cx, cy, r, fill, w = 4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
  const rays = (cx, cy, r1, r2, n, w = 5) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2; return `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}`; }).map(d => ln(d, w)).join("");
  const cloud = (x, y, s, fill = "#FFF1DD") => {
    const d = `M${x} ${y} q${-30 * s} 0 ${-30 * s} ${-26 * s} q0 ${-30 * s} ${34 * s} ${-30 * s} q${10 * s} ${-46 * s} ${64 * s} ${-36 * s} q${46 * s} ${-30 * s} ${84 * s} ${6 * s} q${44 * s} ${-4 * s} ${46 * s} ${34 * s} q${28 * s} ${6 * s} ${24 * s} ${34 * s} q${-2 * s} ${22 * s} ${-30 * s} ${22 * s} Z`;
    return `<g class="bd-cloud"><path d="${d}" fill="${fill}"/>${H(d, "b", 0.22)}<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
  };

  const ART = {
    plant: () => `
      <g class="bd-rays">${rays(1640, 200, 118, 168, 14)}</g>${circ(1640, 200, 92, "#FBEB9A")}${H("M1640 108 a92 92 0 1 0 0.1 0Z", "b", 0.18)}
      <path d="M0 850 Q300 720 640 800 T1320 770 T1920 800 V990 H0Z" fill="#A8D67A"/>${H("M0 850 Q300 720 640 800 T1320 770 T1920 800 V990 H0Z", "b", 0.22)}${ln("M0 850 Q300 720 640 800 T1320 770 T1920 800", 4)}
      <path d="M0 900 Q260 800 520 870 T1040 840 T1560 880 T1920 830 V990 H0Z" fill="#6FB24F"/>${H("M0 900 Q260 800 520 870 T1040 840 T1560 880 T1920 830 V990 H0Z", "a", 0.3)}
      ${ln("M0 900 Q260 800 520 870 T1040 840 T1560 880 T1920 830", 4)}`,
    // Intro shares the spring-lime world (its palette matches plant by design);
    // only the stage name and clock differ.
    intro: () => ART.plant(),
    water: (o) => `
      <path d="M0 820 Q260 700 560 770 T1160 740 T1920 760 V900 H0Z" fill="#BFE3A0"/>${H("M0 820 Q260 700 560 770 T1160 740 T1920 760 V900 H0Z", "b", 0.18)}${ln("M0 820 Q260 700 560 770 T1160 740 T1920 760", 4)}
      <path d="M0 850 Q320 770 700 840 T1400 800 T1920 790 V900 H0Z" fill="#A8D67A"/>${H("M0 850 Q320 770 700 840 T1400 800 T1920 790 V900 H0Z", "b", 0.22)}${ln("M0 850 Q320 770 700 840 T1400 800 T1920 790", 4)}
      ${cloud(1500, 120, 1.0)}${cloud(1800, 170, 1.2)}
      <g class="bd-rain" style="opacity:${o && o.dry ? 0 : 0.26}">${[...Array(13)].map((_, i) => { const x = 80 + i * 150 + (i % 3) * 26; return [0, 1, 2, 3, 4, 5, 6, 7].map(j => ln(`M${x} ${j * 150 - 120 + (i % 4) * 30} l-14 46`, 3.5)).join(""); }).join("")}</g>`,
    harvest: () => `
      <g class="bd-rays">${rays(1790, 110, 84, 122, 12)}</g>${circ(1790, 110, 66, "#F29A3A")}${H("M1790 44 a66 66 0 1 0 0.1 0Z", "b", 0.2)}
      <path d="M0 990 Q320 930 640 970 T1280 950 T1920 930 V1080 H0Z" fill="#E8A83A"/>${H("M0 990 Q320 930 640 970 T1280 950 T1920 930 V1080 H0Z", "a", 0.3)}${ln("M0 990 Q320 930 640 970 T1280 950 T1920 930", 4)}`,
    blend: () => {
      // Calm "smoothie in the blender": vignette, corner fruit silhouettes, side bubbles,
      // layered liquid waves. Decor stays on the edges (x<200 / x>1700 / y>1000) so the
      // chart/text column (x 40..1880, y 120..1000) stays clear. Motion lives in deck.css
      // (@keyframes bd-sway / bd-rise; .bd-wv*, .bd-bub, .bd-vort) and is killed in print.
      const D1 = "M-100 1014 Q180 1000 460 1010 T1020 1006 T1580 1014 T2060 1004 L2060 1080 L-100 1080 Z";
      const D2 = "M-100 1034 Q220 1018 520 1030 T1100 1026 T1660 1034 T2060 1022 L2060 1080 L-100 1080 Z";
      const D3 = "M-100 1054 Q260 1038 580 1050 T1180 1044 T1720 1054 T2060 1040 L2060 1080 L-100 1080 Z";
      const SB = "M0 -90 C-56 -64 -84 4 -60 60 C-42 104 -16 124 0 126 Z";
      const bub = [[70, 1096, 12, 15, -2, .28], [122, 1112, 8, 18.5, -7.5, .22], [167, 1090, 16, 13.5, -10.8, .26], [95, 1120, 6, 20.5, -4.2, .2], [152, 1104, 10.5, 17.5, -13.2, .24], [56, 1118, 14, 22, -1.2, .3], [1745, 1098, 10, 16, -5.4, .24], [1799, 1112, 15, 13, -11.4, .27], [1856, 1094, 7, 21, -8.2, .2], [1772, 1118, 18, 14.5, -3.1, .3], [1821, 1102, 9, 19, -12.4, .22], [1732, 1124, 12.5, 24, -6.4, .26]].map(([x, y, r, d, del, o]) => `<circle class="bd-bub" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="3" style="--o:${o};animation-duration:${d}s;animation-delay:${del}s"/>`).join("");
      const sp = [...Array(49)].map((_, i) => { const a = i / 8 * Math.PI * 2, r = 10 + i * 1.35; return (i ? "L" : "M") + (Math.cos(a) * r).toFixed(1) + " " + (Math.sin(a) * r).toFixed(1); }).join("");
      const seg = [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 + .35; return ln(`M0 0 L${(Math.cos(a) * 92).toFixed(1)} ${(Math.sin(a) * 92).toFixed(1)}`, 3); }).join("");
      return `
      <defs><radialGradient id="bd-bl-vg" cx="50%" cy="44%" r="78%"><stop offset="0" stop-color="#FFD8BE" stop-opacity=".5"/><stop offset=".58" stop-color="#EE8A78" stop-opacity="0"/><stop offset="1" stop-color="#A8453C" stop-opacity=".4"/></radialGradient></defs>
      <rect width="1920" height="1080" fill="url(#bd-bl-vg)"/>
      <g transform="translate(1830 70)"><g class="bd-rays">${[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2; return ln(`M0 0 L${Math.cos(a) * 92} ${Math.sin(a) * 92}`, 4); }).join("")}</g>${circ(0, 0, 108, "none", 7)}${circ(0, 0, 92, "#F8D77A", 3)}${H("M0 -92 a92 92 0 1 0 0.1 0Z", "x", 0.3)}<path class="bd-vort" d="${sp}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".5"/></g>
      <g opacity=".17" transform="translate(-46 24) rotate(22)"><circle r="108" fill="#F5AA44" stroke="${INK}" stroke-width="4"/><circle r="88" fill="none" stroke="${INK}" stroke-width="3"/>${H("M0 -108 a108 108 0 1 0 0.1 0Z", "b", 0.3)}${seg}</g>
      <g opacity=".16" transform="translate(1924 300) rotate(14)"><path d="${SB}" fill="#E4536B" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${H(SB, "a", 0.32)}${ln("M-52 -38 l-4 10 M-28 -66 l-4 10 M-20 -14 l-4 10 M-46 26 l-4 10 M-18 66 l-4 10 M-38 100 l-4 10", 3)}</g>
      <g opacity=".15" transform="translate(1902 772) rotate(18)"><path d="M-58 -58 L-28 -84 L84 -84 L58 -58 Z" fill="#FCCF72" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M58 -58 L84 -84 L84 30 L58 58 Z" fill="#DD8F2E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="-58" y="-58" width="116" height="116" rx="12" fill="#F6B03C" stroke="${INK}" stroke-width="4"/>${H("M-58 -58 h116 v116 h-116 Z", "a", 0.28)}</g>
      <g opacity=".16" transform="translate(24 566)">${circ(0, -20, 24, "#7D90C6", 3.5)}${circ(46, -48, 17, "#7D90C6", 3.5)}${circ(44, 14, 27, "#7D90C6", 3.5)}${circ(2, 46, 20, "#7D90C6", 3.5)}${circ(56, 62, 15, "#7D90C6", 3)}${ln("M-4 -20 h8 M0 -24 v8 M42 14 h8 M46 10 v8", 3)}</g>
      <g opacity=".15" transform="translate(44 922) rotate(-10)"><circle r="86" fill="#F6AE8C" stroke="${INK}" stroke-width="4"/>${H("M0 -86 a86 86 0 1 0 0.1 0Z", "b", 0.26)}${ln("M10 -82 Q-24 0 10 82", 3.5)}${ln("M22 -78 q16 -14 32 -4", 3)}${ln("M6 -86 q-2 -10 6 -16", 3)}</g>
      ${bub}
      <g class="bd-wv1"><path d="${D1}" fill="#FFE9CF"/>${H(D1, "b", 0.16)}<path d="${D1}" fill="none" stroke="${INK}" stroke-width="3.5"/></g>
      <g class="bd-wv2"><path d="${D2}" fill="#EF9A3E"/>${H(D2, "a", 0.2)}<path d="${D2}" fill="none" stroke="${INK}" stroke-width="3.5"/></g>
      <g class="bd-wv3"><path d="${D3}" fill="#E07061"/>${H(D3, "b", 0.22)}<path d="${D3}" fill="none" stroke="${INK}" stroke-width="3.5"/></g>`;
    },
    pour: () => `
      <g class="bd-rays" opacity=".4">${rays(960, 540, 300, 900, 28, 3)}</g>
      ${[[200, 180], [1720, 260], [1560, 860], [260, 840]].map(([x, y], i) => `<path class="bd-twinkle" style="animation-delay:${i * 0.7}s" d="M${x} ${y - 34} Q${x + 4} ${y - 4} ${x + 34} ${y} Q${x + 4} ${y + 4} ${x} ${y + 34} Q${x - 4} ${y + 4} ${x - 34} ${y} Q${x - 4} ${y - 4} ${x} ${y - 34}Z" fill="#F6C27A" stroke="${INK}" stroke-width="3"/>`).join("")}`,
    serve: () => {
      const st = [...Array(15)].map((_, i) => `<path d="M${i * 132} 0 h132 v70 q-66 46 -132 0Z" fill="${i % 2 ? "#FFF1DD" : "#B83A32"}"/>`).join("");
      const sc = [...Array(15)].map((_, i) => `M${i * 132} 70 q66 46 132 0`).join(" ");
      return `${st}<path d="M0 0 H1920 V30 H0Z" fill="url(#hx-a)" opacity=".3"/>${ln(sc, 4)}${ln("M0 0 H1920", 4)}
      <path d="M0 1044 H1920 V1080 H0Z" fill="#6FA45A"/>${[...Array(20)].map((_, i) => `<path d="M${i * 100} 1044 h100 v36 h-100Z" fill="${i % 2 ? "#6FA45A" : "#FFF1DD"}" opacity=".7"/>`).join("")}${ln("M0 1044 H1920", 4)}`;
    },
    cheers: () => {
      const cols = ["#F6C27A", "#9EC9D3", "#FFF1DD", "#9CC77F", "#EE8A78", "#EFC94C"];
      let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const conf = [...Array(46)].map((_, i) => { const x = r() * 1920, w = 14 + r() * 16, d = 5 + r() * 6; return `<rect class="bd-conf" x="${x.toFixed(0)}" y="-40" width="${w.toFixed(0)}" height="${(w * 0.55).toFixed(0)}" rx="2" fill="${cols[i % 6]}" stroke="${INK}" stroke-width="2" style="animation-duration:${d.toFixed(1)}s;animation-delay:${(-r() * d).toFixed(1)}s"/>`; }).join("");
      return `<g class="bd-rays" opacity=".3">${rays(960, 540, 260, 1200, 24, 3)}</g>${conf}`;
    }
  };

  window.Backdrop = {
    html(stage, opts) {
      const fn = ART[stage]; if (!fn) return "";
      return `<svg class="bd" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:url(#ink-boil)" aria-hidden="true">${fn(opts)}</svg>`;
    },
    // Turn the water backdrop's rain on/off (slide owners call this from a step, e.g.
    // Backdrop.rain(el, true, tl, 0.8) inside the watering step). Idempotent: repeated calls
    // with the same state never stack tweens. The falling loop itself lives in deck.css
    // (@keyframes bd-rain on .bd-rain), so no JS loop needs starting or stopping here.
    rain(slideEl, on, tl, at) {
      const el = slideEl && slideEl.querySelector ? slideEl.querySelector(".bd-rain") : null;
      if (!el) return;
      const g = window.gsap;
      if (g && g.killTweensOf) g.killTweensOf(el, "opacity"); // never stack opacity tweens
      const target = on ? 0.26 : 0;
      if (tl && tl.to) tl.to(el, { opacity: target, duration: 0.8 }, at == null ? 0 : at);
      else if (g && g.set) g.set(el, { opacity: target });
      else el.style.opacity = String(target);
    }
  };
})();
