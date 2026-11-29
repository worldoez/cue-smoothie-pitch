// Shared SVG art: mascot "Cuethie" (a vintage rubber-hose monkey with bowler hat (.mo-leaf = the hat) and neckerchief; the CUE cup is held in .mo-hand-cup) + smoothie cup.
// Every animatable part has a class so GSAP can target it:
//   Cuethie: .mo-root .mo-shadow .mo-legs .mo-leg-l .mo-leg-r .mo-body .mo-tail .mo-leaf(hat) .mo-eyes .mo-pupils .mo-mouth .mo-mouth-sad .mo-arm-l .mo-arm-r .mo-hand-cup
//   Cup: .cup-root .cup-fill .cup-layer-a .cup-layer-b .cup-straw .cup-lid .cup-label
//   mascot({cup:true}) = full held-cup pose; mascot({hold:true}) = arm + grip glove only,
//   for slides that lay their own cup overlay (.held) on top. The grip glove is classed
//   .mo-grip (slides can hide it so the overlay hand is the only grip); hold mode also
//   adds a second, hidden open glove .mo-hand (long sleeve + glove) that a throw sequence
//   can reveal once the cup has left the hand. Both are inert (unchanged defaults) for
//   every other slide.
// Style: printed label (DESIGN.md) — muted fills (brown fur, peach face/gloves), thin #25292B ink outlines,
// one highlight + one shadow shape per object. Root <svg> carries class "boil" (cel-line ink jitter, shared/boil.js).
// Keep these class names and the 220x280 viewBox if the art is ever swapped for an AI render.
(function () {
  let uid = 0;
  const INK = "#25292B";

  // One rubber-hose glove that grips the CUE cup, shared by mascot() (held cup) and
  // handOnCup() (overlay cup). Local frame: grip centre at (0,0), fingers point +x; the
  // user of it places the centre on the cup's lower-middle and tips it slightly.
  // Classic 1930s glove: ink-outlined cuff band at the wrist (left), one rounded
  // back-of-hand silhouette, then a SINGLE clean palm band that wraps the whole cup
  // (2026-11-29: replaced the five separate finger strokes, which read as clutter at deck
  // scale), a thumb tab over its top edge and two soft creases suggesting tucked fingers.
  const GLOVE_COL = "#F2D9C2", GLOVE_SHADE = "#E3BC9B";
  const gripper = (d, w) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 3.5}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${GLOVE_COL}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const gripShape =
    // cuff: a soft, slightly flared band that continues the sleeve, with one crease
    `<path d="M-40 -13.5 Q-43 0 -40 13.5 Q-34 16 -28.5 14.5 Q-25.5 0 -28.5 -14.5 Q-34 -16 -40 -13.5 Z" fill="${GLOVE_COL}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
    `<path d="M-34.5 -10 Q-36.5 0 -34.5 10" stroke="${GLOVE_SHADE}" stroke-width="2.2" stroke-linecap="round" fill="none"/>` +
    // back of the hand: a smooth rounded pad that tapers into the cuff
    `<path d="M-27 -13 Q-31 0 -27 13.5 Q-14 18 -3 15 Q0 0 -3 -14 Q-14 -17.5 -27 -13 Z" fill="${GLOVE_COL}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
    `<path d="M-24 10 Q-14 15 -5 12.5 Q-7 15.5 -13 16.2 Q-20 15 -24 10 Z" fill="${GLOVE_SHADE}" opacity=".6"/>` +
    // one clean palm band that wraps the cup (a single rounded shape, not separate fingers),
    // with a thumb tab over its top edge and two soft creases reading as tucked fingers
    `<rect x="-2" y="-15.5" width="27.5" height="31" rx="12.5" fill="${GLOVE_COL}" stroke="${INK}" stroke-width="3.5"/>` +
    `<path d="M8.5 -13.5 Q11.5 0 8.5 13" stroke="${GLOVE_SHADE}" stroke-width="2" stroke-linecap="round" fill="none"/>` +
    `<path d="M17.5 -12 Q20.5 0 17.5 11.5" stroke="${GLOVE_SHADE}" stroke-width="2" stroke-linecap="round" fill="none"/>` +
    `<path d="M-4 -15.5 Q7 -22 15 -17.5 Q19 -15 17 -11.5 Q8 -16 -2 -12.5 Z" fill="${GLOVE_COL}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;

  // Desaturate caller-supplied drink colours so custom fills stay inside the printed-label palette.
  function desat(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const y = 0.299 * r + 0.587 * g + 0.114 * b, k = 0.55;
    r = Math.round(y + (r - y) * k); g = Math.round(y + (g - y) * k); b = Math.round(y + (b - y) * k);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function mascot(opts = {}) {
    // Vintage "rubber hose" monkey, muted: brown fur, peach face, cream gloves, charcoal bowler hat and straw-red neckerchief.
    const id = "mo" + (++uid);
    const FUR = "#5A4A3E", FUR_L = "#6E5C4D", TAN = "#E9CDB0", TAN_D = "#C9A583", GLOVE = "#F2D9C2", STRAW = "#B83A32", LN = INK;
    // Held cup (upright, ~1.6x the old size so the glove grips its middle): drawn BEFORE the
    // arm group so the grip glove wraps around its front. opts.hold = arm + grip only, for
    // slides that position their own cup overlay (.held) on top.
    const cup = opts.cup ? `<g class="mo-hand-cup" transform="translate(197 119)">${cupInner({ id: id + "c", scale: 0.66, colorA: opts.colorA, colorB: opts.colorB })}</g>` : "";
    const hose = (d, w) => `<path d="${d}" stroke="${LN}" stroke-width="${w + 5}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${FUR}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    // Cartoon glove (fingers up, wrist at the bottom): ONE clean silhouette (thumb + three fat rounded fingers), cuff, two small creases.
    // (cx, cy) = palm centre. Rotate to aim it. Fingers are long rounded columns with shallow
    // U-shaped gaps (never sharp V's — the client asked for blobby, not spiky), tips well above
    // the palm so the hand reads as a hand, not a stack of pancakes.
    const glove = (cx, cy, rot) => `<g transform="rotate(${rot} ${cx} ${cy}) translate(${cx} ${cy}) scale(1.12)">
        <rect x="-10" y="9" width="20" height="9" rx="4" fill="${GLOVE}" stroke="${LN}" stroke-width="2.7"/>
        <path d="M-9 12 L-13 2 Q-15 -2 -20 -5 Q-26.5 -9 -21.5 -13.5 Q-17.5 -16 -12 -9.5 L-10.8 -21 Q-8.8 -25.6 -5.6 -20.6 L-4.6 -13.4 Q-4.2 -11.8 -3.4 -11.8 Q-2.6 -11.8 -2.6 -13.4 L-2.6 -22 Q0 -27.2 3.6 -22.2 L3.6 -13.6 Q4 -11.8 4.9 -11.8 Q5.9 -11.8 6.2 -13.6 L6.2 -19 Q8.8 -23.4 12 -18.6 L12 -4 Q14 0 13 2 L9 12 Z" fill="${GLOVE}" stroke="${LN}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M-3.5 -12.6 L-3.5 -6 M4.9 -13.4 L4.9 -7" stroke="${LN}" stroke-width="1.6" stroke-linecap="round" fill="none"/></g>`;
    // Gloved grip wrapped round the cup front — the shared gripShape (top of file): cuff
    // band at the wrist (lower-left, where the arm ends), rounded back of hand, three
    // sausage fingers curling with the cup's curve, thumb hooking round the far side.
    // Local frame: grip centre at (0,0), fingers point +x; the caller places it on the
    // cup's lower-middle (clear of the CUE label) and tips it slightly.
    const grip = (cx, cy, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})">${gripShape}</g>`;
    const foot = (cx, flip) => `<path d="M${cx - 20 * flip} 264 C${cx - 26 * flip} 250 ${cx - 10 * flip} 243 ${cx + 6 * flip} 246 C${cx + 24 * flip} 250 ${cx + 27 * flip} 264 ${cx + 16 * flip} 265 Z" fill="${TAN}" stroke="${LN}" stroke-width="3" stroke-linejoin="round"/><path d="M${cx + 9 * flip} 260 Q${cx + 11 * flip} 256 ${cx + 9.5 * flip} 252.5 M${cx + 16 * flip} 260 Q${cx + 18 * flip} 257 ${cx + 16.5 * flip} 253.5" stroke="${LN}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    const ear = (cx, s) => `<circle cx="${cx}" cy="98" r="23" fill="${FUR}" stroke="${LN}" stroke-width="3.4"/><circle cx="${cx - 2 * s}" cy="99" r="15" fill="${TAN}" stroke="${LN}" stroke-width="2.2"/><path d="M${cx - 6 * s} 94 Q${cx + 4 * s} 90 ${cx + 3 * s} 101 Q${cx} 108 ${cx - 5 * s} 104" stroke="${TAN_D}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
    const face = [[88, 92, 25, 22], [132, 92, 25, 22], [110, 116, 47, 34]];
    const faceStroke = face.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${TAN}" stroke="${LN}" stroke-width="3"/>`).join("");
    const faceFill = face.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx - 1}" ry="${ry - 1}" fill="${TAN}"/>`).join("");
    const freckles = (cx, s = 1) => [[-6, 0], [2, -3], [5, 4], [-1, 6], [-9, 6]].map(([x, y]) => `<circle cx="${cx + x * s}" cy="${123 + y}" r="1.4" fill="#8A6A50"/>`).join("");
    const svg = `
<svg class="mo-root${opts.boil === false ? "" : " boil"}${opts.wave ? " mo-wave" : ""}" viewBox="0 0 220 280" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-label="Cuethie the monkey mascot">
  <ellipse class="mo-shadow" cx="110" cy="270" rx="64" ry="8" fill="${LN}" opacity=".16"/>
  <g class="mo-legs">
    <g class="mo-leg-l" style="transform-origin:96px 222px">${hose("M98 226 Q92 238 88 250", 12)}${foot(84, 1)}</g>
    <g class="mo-leg-r" style="transform-origin:124px 222px">${hose("M122 226 Q128 238 132 250", 12)}${foot(136, -1)}</g>
  </g>
  <g class="mo-arm-l" style="transform-origin:78px 168px">${hose("M80 170 Q50 178 46 208", 11)}${glove(46, 222, 186)}</g>
  <g class="mo-body" style="transform-origin:110px 150px">
    ${hose("M138 226 C188 252 218 222 206 194 C199 180 180 188 188 200", 9)}
    <ellipse cx="110" cy="190" rx="37" ry="44" fill="${FUR}" stroke="${LN}" stroke-width="3.4"/>
    <ellipse cx="110" cy="198" rx="23" ry="31" fill="${TAN}"/>
    ${ear(48, 1)}${ear(172, -1)}
    <ellipse cx="110" cy="98" rx="62" ry="58" fill="${FUR}" stroke="${LN}" stroke-width="3.4"/>
    <path d="M64 62 Q82 46 104 46" stroke="${FUR_L}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>
    ${faceStroke}${faceFill}
    <path d="M86 150 L110 158 L134 150 L122 176 L110 164 L98 176 Z" fill="${STRAW}" stroke="${LN}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 152 Q110 160 120 152" stroke="${LN}" stroke-width="2.5" fill="none"/>
    <circle cx="110" cy="158" r="6.5" fill="${STRAW}" stroke="${LN}" stroke-width="2.7"/>
    <ellipse cx="78" cy="120" rx="13" ry="9" fill="#C08A6E" opacity=".45"/><ellipse cx="142" cy="120" rx="13" ry="9" fill="#C08A6E" opacity=".45"/>
    ${freckles(78)}${freckles(142, -1)}
    <g class="mo-eyes" style="transform-origin:110px 100px">
      <ellipse cx="92" cy="96" rx="13" ry="17" fill="#F8EBDA" stroke="${LN}" stroke-width="2.9"/>
      <ellipse cx="128" cy="96" rx="13" ry="17" fill="#F8EBDA" stroke="${LN}" stroke-width="2.9"/>
      <g class="mo-pupils">
        <ellipse cx="92" cy="97" rx="8" ry="11.5" fill="${LN}"/><ellipse cx="128" cy="97" rx="8" ry="11.5" fill="${LN}"/>
        <circle cx="95" cy="91" r="3.4" fill="#F8EBDA"/><circle cx="131" cy="91" r="3.4" fill="#F8EBDA"/>
      </g>
    </g>
    <path d="M80 72 Q88 66 98 70 M122 70 Q132 66 140 72" stroke="${LN}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <path d="M103 112 Q110 108 117 112 Q117 119 110 121 Q103 119 103 112 Z" fill="#C49A78" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
    <g class="mo-mouth">
      <path d="M90 126 Q110 150 130 126 Q110 134 90 126 Z" fill="#5B2E2A" stroke="${LN}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M100 135 Q110 130 120 135 Q116 143 110 143 Q104 143 100 135 Z" fill="#D99A93"/>
    </g>
    <path class="mo-mouth-sad" d="M96 138 Q110 126 124 138" stroke="${LN}" stroke-width="3.2" stroke-linecap="round" fill="none" opacity="0"/>
    <g class="mo-leaf" style="transform-origin:110px 62px">
      <path d="M62 52 Q110 66 158 52 Q160 62 150 62 Q110 74 70 62 Q60 62 62 52 Z" fill="${INK}" stroke="${LN}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M72 54 C70 22 90 12 110 12 C130 12 150 22 148 54 Q110 66 72 54 Z" fill="${INK}" stroke="${LN}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M72 48 Q110 60 148 48 L148 40 Q110 52 72 40 Z" fill="${GLOVE}" stroke="${LN}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M84 26 Q92 17 104 16" stroke="#4A5054" stroke-width="4" stroke-linecap="round" fill="none"/>
    </g>
  </g>
  ${cup}
  <g class="mo-arm-r" style="transform-origin:142px 168px">${(opts.cup || opts.hold) ? `${hose("M138 170 C151 172 160 167 162 156", 10)}<g class="mo-grip">${grip(191, 154, -6)}</g>${opts.hold ? `<g class="mo-hand" style="transform-origin:190px 158px;opacity:0">${hose("M140 170 Q192 178 190 158", 11)}${glove(190, 146, -4)}</g>` : ""}` : `${hose("M140 170 Q192 178 190 158", 11)}<g class="mo-hand" style="transform-origin:190px 158px">${glove(190, 146, -4)}</g>`}</g>
</svg>`;
    // "Solid" pass: heavier ink outlines and limbs (they read as hairlines at the ~100px site size), fuller shadow/blush.
    return svg.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${+(w * 1.5).toFixed(1)}"`)
      .replace('opacity=".16"', 'opacity=".3"').replace(/opacity="\.45"/g, 'opacity=".75"').replace('opacity=".9"', 'opacity="1"');
  }

  // Cup drawn in a 120x200 box; fill clipped to the cup body (clip + geometry unchanged so pour animations keep working).
  // Photo look (the real CUE cup): clear flat lid, fat red/cream paper straw, three layers (berry / cream / blueberry) and the
  // black oval logo sticker. colorA/colorB (top / bottom layer) can still be passed; they are used as given.
  const LID = `<g class="cup-lid"><path d="M13 52 Q13 43 60 42 Q107 43 107 52 Z" fill="#FFF" fill-opacity=".38" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M26 49 Q60 45 94 49" stroke="#FFF" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/><rect x="9" y="50" width="102" height="9" rx="4.5" fill="#FFF" fill-opacity=".55" stroke="${INK}" stroke-width="3"/></g>`;
  const STRAW = `<g class="cup-straw"><path d="M66 50 L90 -20" stroke="${INK}" stroke-width="17.5" stroke-linecap="butt" fill="none"/><path d="M66 50 L90 -20" stroke="#F4E6CF" stroke-width="12.5" stroke-linecap="butt" fill="none"/><path d="M66 50 L90 -20" stroke="#C93A34" stroke-width="12.5" stroke-dasharray="8 9" stroke-linecap="butt" fill="none"/><ellipse cx="90" cy="-20" rx="8.8" ry="3" fill="#E9DBC3" stroke="${INK}" stroke-width="2.5" transform="rotate(-19 90 -20)"/></g>`;
  // Lid + straw on their own (they come off when the cup spills).
  function lidSVG() {
    return `<svg class="lid-svg boil" viewBox="0 -26 120 90" xmlns="http://www.w3.org/2000/svg" overflow="visible" style="display:block">${LID}${STRAW}</svg>`;
  }

  function cupInner(o = {}) {
    const id = o.id || "cup" + (++uid);
    const a = o.colorA || "#E8708A", b = o.colorB || "#5E3470", m = "#F5ECD8", s = o.scale || 1;
    const labelText = o.label ?? "CUE";
    const spark = (x, y, r) => `<path d="M${x} ${y - r} Q${x + r * .15} ${y - r * .15} ${x + r} ${y} Q${x + r * .15} ${y + r * .15} ${x} ${y + r} Q${x - r * .15} ${y + r * .15} ${x - r} ${y} Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z" fill="#F2D9C2"/>`;
    // Label sits in the cup's upper third so a grip round the middle leaves it fully readable.
    const label = `<g class="cup-label"><ellipse cx="60" cy="96" rx="26" ry="32" fill="${INK}"/><ellipse cx="60" cy="96" rx="22.5" ry="28.5" fill="none" stroke="#F2D9C2" stroke-width="1.4"/>${spark(45, 82, 4.5)}${spark(76, 82, 4.5)}${spark(44, 108, 4)}${spark(77, 108, 4)}<text x="60" y="${labelText.length > 4 ? 100 : 102}" text-anchor="middle" font-family="Fraunces, serif" font-weight="900" font-size="${labelText.length > 4 ? 11 : 16}" fill="#F2D9C2">${labelText}</text><path d="M48 111 q4 -4 8 0 t8 0 t8 0" stroke="#F2D9C2" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
    const seed = (x, y, c) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${c}" opacity=".55"/>`;
    return `<g class="cup-root" transform="scale(${s}) translate(-60 -100)">
      <defs><clipPath id="${id}clip"><path d="M18 52 L102 52 L92 190 Q60 198 28 190 Z"/></clipPath></defs>
      <g clip-path="url(#${id}clip)">
        <rect x="0" y="52" width="120" height="150" fill="#FFF" fill-opacity=".28"/>
        <g class="cup-fill">
          <path class="cup-layer-b" d="M0 150 Q30 140 60 150 T120 150 L120 210 L0 210 Z" fill="${b}"/>
          <path class="cup-layer-m" d="M0 104 Q30 94 60 104 T120 104 L120 152 Q90 142 60 152 T0 152 Z" fill="${m}"/>
          <path class="cup-layer-a" d="M0 62 L120 62 L120 106 Q90 96 60 106 T0 106 Z" fill="${a}"/>
          ${seed(30, 74, "#9C3050")}${seed(48, 90, "#9C3050")}${seed(88, 78, "#9C3050")}${seed(76, 96, "#9C3050")}${seed(36, 176, "#2A1236")}${seed(52, 164, "#2A1236")}${seed(86, 170, "#2A1236")}${seed(70, 182, "#2A1236")}${seed(94, 158, "#2A1236")}${seed(28, 160, "#2A1236")}
        </g>
        <path d="M70 52 L62 176" stroke="#FFF" stroke-width="7" stroke-linecap="round" opacity=".25"/>
      </g>
      <path d="M18 52 L102 52 L92 190 Q60 198 28 190 Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M26 62 L33 176" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity=".5"/>
      ${LID}
      ${STRAW}
      ${label}
    </g>`;
  }

  // Gloved hand gripping the overlay cup, drawn IN FRONT of it: the SAME gripShape the
  // mascot wraps round the held cup, re-placed so that once the slides stretch the held
  // cup to 176x290 at left 286 / top 80 inside the 420x540 mascot box (slides 0 and 21)
  // it lands exactly on the mascot's own arm grip — same size, same height — so fingers
  // curl across the cup front, the back of the hand wraps past the cup's left edge and
  // the thumb peeks round the far side. The strokes go through the same x1.5 "solid" pass
  // mascot() applies, so the two hands render with identical line weight. Without this
  // the cup hides his fist.
  function handOnCup() {
    const big = gripShape.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${+(w * 1.5).toFixed(1)}"`);
    return `<svg class="hand-front" viewBox="0 0 110 181" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none" aria-hidden="true">
      <g transform="translate(49.1 135.3) scale(1.193)">${big}</g>
    </svg>`;
  }

  function cup(o = {}) {
    return `<svg class="cup-svg boil" viewBox="-70 -120 140 230" xmlns="http://www.w3.org/2000/svg" overflow="visible">${cupInner(o)}</svg>`;
  }

  // Optional: blink Mo's eyes. Returns a gsap timeline (one blink; pass {double:true} or {loop:true}).
  function blink(root, o = {}) {
    const eyes = root && root.querySelectorAll ? root.querySelectorAll(".mo-eyes") : [];
    const tl = gsap.timeline(o.loop ? { repeat: -1, repeatDelay: o.every || 2.8 } : {});
    tl.to(eyes, { scaleY: 0.08, duration: 0.07, ease: "power2.in", svgOrigin: "110 100", yoyo: true, repeat: o.double ? 3 : 1 });
    return tl;
  }

  window.CueArt = { mascot, cup, cupInner, lidSVG, handOnCup, blink, desat };
})();
