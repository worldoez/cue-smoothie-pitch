// =====================================================================
// scenes_b.js — THE BOOM SPLIT SCREEN (the big hero shot of the CUE ad).
//   sceneSplit(0) = shot 'split'  (bt(4)=2.7008 .. bt(7.85)=5.3003, "I want CUE")
//     TOP half: Cue slams in at 3x with squash on cues.boom; the word stickers
//     I / WANT / CUE sit in ONE ROW above Cue's head and pop (popS + zoom punch)
//     on wordI / wordWant / wordCUE. Cue = r 150, head centre (540, 615): his
//     torso ends ~y 915 (only the leg nub + feet dip behind the tape divider).
//     BOTTOM half: the empty cup; layer1 (mango) at cues.layer1 and layer2
//     (strawberry) at cues.layer2 drop in — a falling fruit, a splash, a pulse.
//   sceneSplit(1) = shot 'split2' (bt(9.4)=6.3469 .. bt(13.4)=9.0477, "Fresh
//     smoothies made for you"): same layout; layers 1+2 already full (absolute
//     cue times); layer3 (matcha) at cues.layer3, layer4 (topper + sparkle
//     burst) at cues.layer4; captions FRESH / SMOOTHIES / MADE FOR YOU centered
//     at SB_CAPX (230 / 440 / 720) so Cue — tucked top-right at (875, 330),
//     r 110 — keeps a clear face; Cue grooves on the beat; the last 0.5 s the
//     cup is held out toward the camera and a mitt reaches up for it.
// A thin teal zig-zag tape divider (~y 928..992, ribbon ~40 px) splits the two
// coarse fields; every sticker is clamped fully inside x 60..940 (rotation
// included) via sb_half(), and word rows are centered on the safe band (500).
// The boom flash lasts ~3 frames: Cue is already on screen at full presence
// from the boom frame onward (3x slam) — frame 2 shows him large.
// Determinism: no Math.random, no Date — RNG('key', ...) on every variation.
// =====================================================================

// ---- layout constants (world px, 1080 x 1920)
const SB_MID = 960;                        // divider centre line (tape band is ~928..992)
const SB_XMIN = 60, SB_XMAX = 940;         // every sticker must lie fully inside this band
const SB_CAPX = (SB_XMIN + SB_XMAX) / 2;   // 500 — horizontal centre of the safe band
const SB_CUPX = 540;                       // cup centre x
const SB_CUPW = 480, SB_CUPH = 710;        // cup resting w / h (centre at (540, 1500))
const SB_CUPH2 = SB_CUPH / 2;              // 355 — half height, the scale anchor offset
const SB_CUPRESTY = 1500 + SB_CUPH2;       // 1855 — cup base y at rest
const SB_LAYERH = 0.25 * 0.85 * SB_CUPH;   // 150.9 — resting height of one drink layer

// ---- the four drink layers: the cue that drops them, plate tones, the falling
// fruit kind and its x. cueCup stacks fills bottom-up, each resting layer owns a
// quarter of the drink, so four layers end exactly at cueCup's FULL = 0.85*h.
const SB_LAYERS = [
  { cue: 'layer1', tones: { yellow: 1, pink: 0.25 }, kind: 'mango', x: 505 },
  { cue: 'layer2', tones: { pink: 1, teal: 0.1 }, kind: 'strawberry', x: 575 },
  { cue: 'layer3', tones: { teal: 0.78, yellow: 0.5 }, kind: 'matcha', x: 500 },
  { cue: 'layer4', tones: { pink: 1, teal: 0.14 }, kind: 'strawberry', x: 545 },
];

// ---- the fills array for cueCup: each layer's level ramps 0 -> its 0.25 share in 0.3 s
function sb_fills() {
  return SB_LAYERS.map((L) => ({ tones: L.tones, level: 0.25 * ev(TIMELINE.cues[L.cue], 0.3) }));
}

// ---- the boom shake: amplitude 40 px decaying to 0 over 0.5 s after cues.boom.
// Identical series everywhere (the field, the world and the stickers) and 0 by part 1.
function sb_shake() {
  const amp = 40 * (1 - EZ.o2(seg(TT, TIMELINE.cues.boom, TIMELINE.cues.boom + 0.5)));
  const R = RNG('shake', B);
  return [R.r(-1, 1) * amp, R.r(-1, 1) * amp * 0.7];
}

// ---- outer half-extent [w, h] of a cueSticker of this string/size, rotation
// INCLUDED (worst-case rot 0.09 = the RNG('sbw').n(0.09) bound), rim grow 1.045
// and the +0.12s/+0.17s drop shadow counted; typeW measured width wins when the
// real chunky-font run is wider than the 0.62-per-char plate estimate.
// NOTE: typeW(str, size, weight = 900) -> ctx.measureText width (riso_kit.js).
function sb_half(str, size) {
  const w = (String(str).length * 0.62 + 0.84) * size, h = 1.02 * size + 1.3 * (size * 0.42);
  const cs = Math.cos(0.09), sn = Math.sin(0.09);
  let hw = 1.045 * ((w / 2) * cs + (h / 2) * sn) + size * 0.12;
  let hh = 1.045 * ((w / 2) * sn + (h / 2) * cs) + size * 0.17;
  const tw = typeW(str, size, 900) / 2;
  if (tw + size * 0.08 > hw) hw = tw + size * 0.08;
  return [hw, hh];
}

// a huge word sticker that pops with popS(t0) + a zoom punch, then stays on
// screen. Its centre x is clamped so the rotated sticker (with shadow) lies
// fully inside SB_XMIN..SB_XMAX; reach pads the print box for punch + shake.
function sb_word(str, wx, wy, wsize, t0, id) {
  const s = popS(t0);
  if (s <= 0.02) return;
  const punch = 1 + 0.2 * Math.exp(-Math.max(0, TT - t0) * 7);
  const rot = RNG('sbw', id).n(0.09);
  const sh = sb_shake();
  const h = sb_half(str, wsize);
  const reach = Math.max(h[0], h[1]) * 1.2 + 60;
  const cx = Math.max(SB_XMIN + h[0], Math.min(SB_XMAX - h[0], wx));
  printed(PITCH.fine, { T: { s: s * punch, x: cx + sh[0], y: wy + sh[1], rot }, shapes: true, box: [-reach, -reach, reach, reach] }, () => {
    cueSticker(str, 0, 0, wsize, { key: 'sbw' + id });
  });
}

function sceneSplit(part) {
  const cu = TIMELINE.cues;
  beginSheet();

  // ---- the boom: the whole picture shakes for half a second (part 0 only)
  const sh = sb_shake();

  // ---- the two coarse half fields (top peach, bottom warm straw), oversized so the shake never shows paper
  printed(PITCH.field, { full: true, T: { s: 1, x: sh[0], y: sh[1] } }, () => {
    fill(rect(-90, -90, W + 180, 1170), {
      pink: lin(0, 0, 0, 1000, [[0, 0.26], [1, 0.1]]),
      yellow: lin(0, 0, 0, 1000, [[0, 0.46], [1, 0.68]]),
      teal: 0.05,
    });
    fill(rect(-90, 1000, W + 180, 1000), {
      teal: lin(0, 1010, 0, 2010, [[0, 0.05], [1, 0.22]]),
      yellow: 0.56, pink: 0.04,
    });
  });

  // ---- the world: Cue, the tape divider, the cup, fruit drops, hands, idle life
  printed(PITCH.world, { shapes: true, T: { s: 1, x: sh[0], y: sh[1] } }, () => {
    // part 0: r 150 head centre (540, 615) — head rim top ~462 (clear of the
    // caption row ending ~455), torso (v <= 2.0) ends ~915; part 1: CUE tucked
    // top-right at (875, 330), r 110 — fully above the divider zone.
    let cueX = 540, cueY = 615, cueR = 150, hop = 0, fin = 0;

    if (part === 0) {
      // Cue slams in: 3x -> 1x with back easing (popS) and a decaying squash
      const slamS = lerp(3.2, 1, popS(cu.boom));
      const sq = (1 - ev(cu.boom, 0.3)) * 0.8;
      const wave = (t) => clamp(1 - Math.max(0, TT - t) / 0.6, 0, 1);
      cueMonkey(cueX, cueY, cueR * slamS, {
        key: 'sbcue0', mood: 'happy', squash: sq,
        arms: [0.3 + 0.6 * wave(cu.wordWant), 0.3 + 0.6 * wave(cu.wordCUE)],
      });
    } else {
      // Cue grooves: a hop on every beat (BEAT), arms alternating, then holds the cup out
      cueX = 875; cueY = 330; cueR = 110;
      const sw = Math.max(0, Math.sin(((TT % BEAT) / BEAT) * Math.PI));
      hop = 46 * sw;
      fin = EZ.o2(seg(TT, 8.55, 9.0));
      const flip = Math.floor(TT / BEAT) % 2;
      cueMonkey(cueX, cueY, cueR, {
        key: 'sbcue1', mood: 'happy', hop,
        arms: fin > 0.02 ? [0.9, 0.02] : [flip ? 0.2 + 0.75 * sw : 0.2, flip ? 0.2 : 0.2 + 0.75 * sw],
      });
    }

    // the thin zig-zag tape divider (ribbon ~40 px: 928..992 with the wobble),
    // with a paper knock echo and three slim washi tapes
    const dz = [];
    for (let i = 0; i <= 12; i++) dz.push([-60 + i * 100, 944 + (i % 2 ? -16 : 10)]);
    const band = dz.concat(dz.slice().reverse().map(([px, py]) => [px, py + 36]));
    fill(hand(band, 'sbdiv' + part, 2.2), MIX.teal);
    line(dz, {}, { w: 8, knock: true, key: 'sbdivk' + part });
    cueTape(230, 934, 210, 0.06);
    cueTape(545, 942, 230, -0.05);
    cueTape(862, 936, 200, 0.07);

    // the cup: scales about its centre (1500) — a 1.03 pulse on every 8th (E8),
    // and in the final half second of part 1 it grows toward the camera
    const pulse = 1 + 0.03 * Math.exp(-(TT % E8) * 6);
    let cupS = pulse;
    if (part === 1) cupS *= lerp(1, 1.28, fin);
    const baseY = 1500 + SB_CUPH2 * cupS;
    cueCup(SB_CUPX, baseY, SB_CUPW * cupS, SB_CUPH * cupS, sb_fills(), { key: 'sbcup' + part, lid: true, straw: true });

    // the fruit drops: each falls into the cup, lands exactly on its layer cue
    // with a splash; layers 1-3 sink away, layer 4 stays as the topper
    for (let i = 0; i < 4; i++) {
      const L = SB_LAYERS[i], t0 = cu[L.cue];
      if (TT < t0 - 0.38) continue;
      const isTop = i === 3;
      const landY = baseY - SB_LAYERH * (i + 1) * cupS;
      const rot0 = RNG('sbfdrop', part, i).r(-1.6, 1.6);
      const u = seg(TT, t0 - 0.35, t0);
      if (isTop) {
        const bu = 1 - seg(TT, t0 + 0.18, t0 + 0.55);
        if (TT >= t0 && bu > 0.02) cueBurst(L.x, landY, 215 * bu, { key: 'sbburst' + part });
      }
      if (TT >= t0 && TT < t0 + 0.45) cueSplash(L.x, landY, 160, seg(TT, t0, t0 + 0.45), { tones: L.tones, key: 'sbfs' + part + '_' + i });
      let draw = false, fy = 0, fsc = 1;
      if (u < 1) { fy = lerp(-120, landY, u * u); draw = true; }
      else if (isTop) { fy = landY; draw = true; }
      else { const post = seg(TT, t0 + 0.12, t0 + 0.38); if (post < 1) { fy = landY; draw = true; fsc = 1 - post; } }
      if (draw) cueFruit(L.kind, L.x, fy, [80, 71, 76, 67][i] * fsc, { key: 'sbfdrop' + part + i, rot: lerp(rot0, -0.25, u) });
    }

    // part 1, final 0.5 s: a forearm from Cue's hanging hand to the cup lid,
    // and a viewer's mitt reaching up from the bottom edge for the cup
    if (part === 1 && fin > 0.03) {
      const lidX = SB_CUPX + SB_CUPW * 0.45 * cupS, lidY = 1500 - SB_CUPH2 * cupS;
      const hx = cueX + 0.66 * cueR + Math.sin(0.493) * 0.8 * cueR;
      const hy = cueY + 1.5 * cueR - hop + Math.cos(0.493) * 0.8 * cueR;
      line([[hx, hy], [lerp(hx, lidX, 0.6), lerp(hy, lidY, 0.6) + 30], [lidX, lidY]], cueBodyTones, { w: cueR * 0.2, amt: 0.8, key: 'sbforearm' + part, knock: true });
      fill(circ(lidX, lidY, cueR * 0.13), cueBodyTones);
      const mittY = 2080 - 430 * fin;
      const palm = cueRrect(880, mittY, 300, 250, 115, -0.38);
      cueFill(cueGrow(palm, 880, mittY, 1.06), cueInk, { key: 'sbmittrim' + part });
      cueFill(palm, { yellow: 0.72, pink: 0.22 }, { key: 'sbmitt' + part });
      cueEll(985, mittY - 70, 62, 46, { yellow: 0.72, pink: 0.22 }, { key: 'sbthumb' + part, rot: -0.5 });
      for (let k = 0; k < 3; k++) cueEll(790 + k * 58, mittY - 105, 30, 24, { yellow: 0.72, pink: 0.22 }, { key: 'sbfinger' + part + k, rot: -0.38 });
    }

    // idle life: confetti dots drifting up through the top half, two twinkles,
    // and two tiny fruit floating at the corners
    const cr = RNG('sbconf', part);
    for (let i = 0; i < 8; i++) {
      const xi = 70 + cr.r(0, 940), sp = cr.r(20, 50), sz = cr.r(4, 10.4), off = cr.r(0, 640);
      const yy = 870 - ((TT * sp + off) % 780);
      if (yy < 40) continue;
      fill(circ(xi + Math.sin(TT * 1.6 + i * 2.13) * 15, yy, sz), [MIX.pink, { pink: 0.7, yellow: 1 }, MIX.teal, MIX.yellow][i % 4]);
    }
    cueSparkle(150 + part * 10, 700 - part * 40, 23);
    cueSparkle(945 - part * 8, 655, 18);
    cueFruit('leaf', 120 + part * 30, 640 + Math.sin(TT * 1.1) * 12 + part * 40, 30, { rot: Math.sin(TT * 0.8) * 0.3, key: 'sbleaf' + part });
    cueFruit('strawberry', 950 - part * 35, 790 + Math.sin(TT * 1.4 + 2) * 10, 34, { rot: 0.15 + Math.sin(TT * 0.7) * 0.2, key: 'sbfly' + part });
  });

  // ---- the word stickers (each its own small fine-pitch layer, so it can scale)
  if (part === 0) {
    // one row above Cue's head (midline y 320), laid left to right: I, WANT, CUE —
    // group centred on the safe band (500); pop times stay wordI/wordWant/wordCUE.
    const words = [['I', 100, cu.wordI], ['WANT', 78, cu.wordWant], ['CUE', 105, cu.wordCUE]];
    const halves = words.map((wd) => sb_half(wd[0], wd[1]));
    const tot = halves.reduce((s, h) => s + 2 * h[0], 0) + 24 * (words.length - 1);
    let x = SB_CAPX - tot / 2;
    for (let i = 0; i < words.length; i++) {
      x += halves[i][0];
      sb_word(words[i][0], x, 320, words[i][1], words[i][2], i);
      x += halves[i][0] + 24;
    }
  } else {
    // stacked captions, each centred on the safe band and clamped by sb_word
    sb_word('FRESH', SB_CAPX, 230, 90, cu.fresh, 102);
    sb_word('SMOOTHIES', SB_CAPX, 440, 72, cu.fresh + 0.12, 103);
    sb_word('MADE FOR YOU', SB_CAPX, 720, 90, 7.3, 104);
  }

  // ---- the boom flash: a bright paper wash fading out over ~3 frames
  if (part === 0) {
    const flashU = 1 - ev(cu.boom, 0.12);
    if (flashU > 0.02) {
      printed(PITCH.field, { full: true }, () => {
        fill(rect(-20, -20, W + 40, H + 40), { yellow: 0.55 * flashU, pink: 0.16 * flashU, teal: 0.05 * flashU });
      });
    }
  }

  endSheet();
}

// quick shake-free push: z settles 1.15 -> 1.0 over the first 0.4 s after the boom
function cam_split(t) {
  const u = EZ.o2(seg(t, E0, E0 + 0.4));
  return camOf({ z: lerp(1.15, 1.0, u), p: [540, 960], to: [540, 960] });
}

// a gentle zoom into the cup half over the shot
function cam_split2(t) {
  const z = 1 + 0.05 * EZ.io(seg(t, E0 + 0.1, E0 + 2.4));
  return camOf({ z, p: [540, 1150], to: [540, 1150] });
}
