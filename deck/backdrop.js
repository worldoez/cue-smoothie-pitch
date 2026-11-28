/* Per-stage crosshatch backdrops (deck v3). Backdrop.html(stage) returns one inline SVG that engine.render()
   inserts as the FIRST child of every slide, so slide content sits on top of it. Art lives on the right and the
   edges so the text column stays clear. Ambient motion is pure CSS (see "bd-" rules in deck.css), so there is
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
      <g class="bd-rays">${rays(1640, 200, 118, 168, 14)}</g>${circ(1640, 200, 92, "#F8E08A")}${H("M1640 108 a92 92 0 1 0 0.1 0Z", "b", 0.18)}
      <path d="M0 890 Q260 790 520 860 T1040 830 T1560 870 T1920 810 V990 H0Z" fill="#E9964A"/>${H("M0 890 Q260 790 520 860 T1040 830 T1560 870 T1920 810 V990 H0Z", "a", 0.28)}
      ${ln("M0 890 Q260 790 520 860 T1040 830 T1560 870 T1920 810", 4)}`,
    water: () => `
      ${cloud(1500, 120, 1.0)}${cloud(1800, 170, 1.2)}
      <g class="bd-rain" opacity=".26">${[...Array(13)].map((_, i) => { const x = 80 + i * 150 + (i % 3) * 26; return [0, 1, 2, 3, 4, 5, 6, 7].map(j => ln(`M${x} ${j * 150 - 120 + (i % 4) * 30} l-14 46`, 3.5)).join(""); }).join("")}</g>`,
    harvest: () => `
      <g class="bd-rays">${rays(1790, 110, 84, 122, 12)}</g>${circ(1790, 110, 66, "#F29A3A")}${H("M1790 44 a66 66 0 1 0 0.1 0Z", "b", 0.2)}
      <path d="M0 990 Q320 930 640 970 T1280 950 T1920 930 V1080 H0Z" fill="#E8A83A"/>${H("M0 990 Q320 930 640 970 T1280 950 T1920 930 V1080 H0Z", "a", 0.3)}${ln("M0 990 Q320 930 640 970 T1280 950 T1920 930", 4)}`,
    blend: () => `
      <g transform="translate(1830 70)"><g class="bd-rays">${[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2; return ln(`M0 0 L${Math.cos(a) * 92} ${Math.sin(a) * 92}`, 4); }).join("")}</g>${circ(0, 0, 108, "none", 7)}${circ(0, 0, 92, "#F8D77A", 3)}${H("M0 -92 a92 92 0 1 0 0.1 0Z", "x", 0.3)}</g>
      ${circ(1860, 1010, 74, "#F29A3A")}${H("M1860 936 a74 74 0 1 0 0.1 0Z", "a", 0.3)}${circ(60, 1030, 60, "#E8576B")}${H("M60 970 a60 60 0 1 0 0.1 0Z", "b", 0.3)}
      <path d="M0 1050 Q480 1010 960 1046 T1920 1030 V1080 H0Z" fill="#F7B8A2"/>${ln("M0 1050 Q480 1010 960 1046 T1920 1030", 4)}`,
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
    html(stage) {
      const fn = ART[stage]; if (!fn) return "";
      return `<svg class="bd" viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:url(#ink-boil)" aria-hidden="true">${fn()}</svg>`;
    }
  };
})();
