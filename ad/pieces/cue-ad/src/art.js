// art.js — shared riso art kit for the CUE mascot ad (Cue the monkey, cup, fruit, marks).
//
// All drawing goes INTO the current riso layer: every public function is meant to be called
// inside an already-open printed(PITCH.fine | PITCH.world, {shapes:true}, () => {...}) block,
// exactly like risoHero. Nothing here calls beginSheet.
//
// IMPORTANT — kit-API assumption block. This file was written without being able to open
// styles/riso/kit.js in the writing sandbox, so every call into the riso layer goes through
// the small cue* shims right below. If any real signature differs, fix the shim, not the art.
// Assumed layer API:
//   ell(x, y, rx, ry, tones, o)            filled ellipse, o: {key, rot, ...}
//   line(x1, y1, x2, y2, w, tones, o)      thick wobbled line, round caps
//   fill(points, tones, o)                 filled polygon, points = [[x,y],...]
//   type(str, x, y, size, o)               in-layer text, o: {font, color, align}
//   paper                                   paper tone (knockout / highlight colour)
//   MIX.green, MIX.blue (+ MIX.dark)        mix tone names; plate tones are {teal,pink,yellow}
//   TT                                      global time (s) — idle bob, slow spin, twinkle
// All variation is deterministic via cueHash(key) — no Math.random, no Date, no hex/RGB.

// ---------------------------------------------------------------- assumed kit API shims
const cueEll = (x, y, rx, ry, tones, o = {}) => fill(o.key ? hand(ellipsePts(x, y, Math.max(0.5, rx), Math.max(0.5, ry), o.rot || 0, 28), o.key, o.amt ?? 0.9) : ell(x, y, rx, ry, o.rot || 0), tones, o);
const cueLine = (x1, y1, x2, y2, w, tones, o = {}) => line([[x1, y1], [x2, y2]], tones, { amt: 0.8, ...o, w });
const cueFill = (pts, tones, o = {}) => fill(o.key ? hand(pts, o.key, o.amt ?? 1.1) : curvy(pts), tones, o);
const cueType = (str, x, y, size, o = {}) => type(str, x, y, size, o.tones || o.color || MIX.blue, o);
const cuePaper = {};
const cueInk = (typeof MIX !== 'undefined' && MIX && (MIX.dark || MIX.blue)) || { teal: 0.9, pink: 0.15 };
const cueGreen = (typeof MIX !== 'undefined' && MIX && MIX.green) || { teal: 0.7, yellow: 0.55 };
const cueBlue = (typeof MIX !== 'undefined' && MIX && MIX.blue) || { teal: 0.9, pink: 0.1 };
const cueFont = (typeof PRINTF !== 'undefined' && PRINTF) || '"Arial Black", Impact, sans-serif';

// ---------------------------------------------------------------- deterministic helpers
const cueHash = (s) => {
  let h = 2166136261;
  const k = String(s || 'cue');
  for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;                       // 0..1
};
const cueAng = (k) => cueHash(k) * Math.PI * 2;

// rotate local point (ux,uy) by a around 0,0 then translate to (cx,cy)
const cueRp = (cx, cy, ux, uy, a) => [
  cx + ux * Math.cos(a) - uy * Math.sin(a),
  cy + ux * Math.sin(a) + uy * Math.cos(a),
];

// rounded-rect outline points (chunky riso-sticker style), centred on (cx,cy), rotated rot
const cueRrect = (cx, cy, w, h, rad, rot = 0) => {
  const hw = Math.max(0.01, w / 2 - rad), hh = Math.max(0.01, h / 2 - rad), pts = [];
  const cs = [[-hw, -hh, -Math.PI / 2], [hw, -hh, 0], [hw, hh, Math.PI / 2], [-hw, hh, Math.PI]];
  for (const [ux, uy, a0] of cs) {
    for (let i = 0; i <= 3; i++) {
      const a = a0 + (Math.PI / 2) * (i / 3);
      pts.push([ux + Math.cos(a) * rad, uy + Math.sin(a) * rad]);
    }
  }
  return pts.map(([ux, uy]) => cueRp(cx, cy, ux, uy, rot));
};

// grow/shrink a closed poly toward/away from (cx,cy)
const cueGrow = (pts, cx, cy, k) => pts.map(([px, py]) => [cx + (px - cx) * k, cy + (py - cy) * k]);

// perimeter dashes along a closed poly: emits [x1,y1,x2,y2]
const cueDashes = (pts, on, off) => {
  const out = [];
  let onPhase = true, d = 0;
  let px = pts[0][0], py = pts[0][1];
  for (let i = 1; i <= pts.length; i++) {
    const p = pts[i % pts.length];
    const seg = Math.hypot(p[0] - px, p[1] - py) || 0.001;
    let t = 0;
    while (t < seg) {
      const step = Math.min(onPhase ? on - d : off - d, seg - t);
      if (step <= 0) { d = 0; onPhase = !onPhase; continue; }
      if (onPhase) out.push([px + (p[0] - px) * (t / seg), py + (p[1] - py) * (t / seg),
        px + (p[0] - px) * ((t + step) / seg), py + (p[1] - py) * ((t + step) / seg)]);
      t += step; d += step;
      if (d >= (onPhase ? on : off)) { d = 0; onPhase = !onPhase; }
    }
    px = p[0]; py = p[1];
  }
  return out;
};

// ---------------------------------------------------------------- shared tones
// warm peach-brown body for Cue: pink ~0.35 + yellow ~0.7 + teal 0.15
const cueBodyTones = { pink: 0.35, yellow: 0.7, teal: 0.15 };
const cueFaceTones = { pink: 0.14, yellow: 0.5, teal: 0.05 };     // lighter face mask
const cueCheekTones = { pink: 0.4, yellow: 0.35, teal: 0.04 };    // blush
const cueMouthTones = { pink: 0.55, yellow: 0.2, teal: 0.05 };    // tongue

// =====================================================================
//  1. cueMonkey — mascot Cue. (x,y) = head centre, r = head radius.
//     o: key, mood (wide|happy|point|sip|shock), hop, squash, lookAt, arms [l,r],
//        at [tx,ty] (target for the 'point' mood arm).
// =====================================================================
function cueMonkey(x, y, r, o = {}) {
  const K = o.key || 'cue';
  const mood = o.mood || 'happy';
  const hop = o.hop || 0;
  const sq = o.squash || 0;
  const fy = sq >= 0 ? 1 - 0.16 * sq : 1 + 0.16 * Math.abs(sq);
  const fx = 1 + (1 - fy) * 0.75;
  const feet = 2.72;                                        // feet level, in r units under head centre
  const bob = Math.sin(TT * 2.5 + cueAng(K + '-bob')) * (hop ? r * 0.006 : r * 0.04);

  const clamp01 = (v) => Math.max(0, Math.min(1, v == null ? 0 : v));

  // local coords (u,v) in r units, head-centre origin, y grows down; squash pivots at feet
  const X = (u) => x + u * fx * r;
  const Y = (v) => y + r * (feet - (feet - v) * fy) - hop - bob;
  const E = (u, v, ru, rv, tones, key, extra = {}) =>
    cueEll(X(u), Y(v), ru * fx * r, rv * fy * r, tones, Object.assign({ key: K + key }, extra));
  const L = (u1, v1, u2, v2, wu, tones, key) =>
    cueLine(X(u1), Y(v1), X(u2), Y(v2), wu * r, tones, { key: K + key });

  // ---------- tail (behind everything): curl on the right
  const tp = [[0.62, 2.45], [1.05, 2.15], [1.14, 1.7], [0.86, 1.5]];
  for (let i = 0; i + 1 < tp.length; i++) L(tp[i][0], tp[i][1], tp[i + 1][0], tp[i + 1][1], 0.13, cueBodyTones, '-tail' + i);
  E(0.86, 1.5, 0.09, 0.09, cueBodyTones, '-tailtip');

  // ---------- far arm (left): 0 = hanging out, 1 = raised up
  const raise = o.arms || [0.35, 0.35];
  const armAng = (up) => 0.45 + 2.15 * clamp01(up);
  {
    const a = armAng(raise[0]);
    const sx = -0.66, sy = 1.5, ex = sx - Math.sin(a) * 0.8, ey = sy + Math.cos(a) * 0.8;
    L(sx, sy, ex, ey, 0.22, cueBodyTones, '-armL');
    E(ex, ey, 0.13, 0.13, cueBodyTones, '-handL');
  }

  // ---------- legs + body
  E(0.34, 2.62, 0.2, 0.14, cueBodyTones, '-footR');
  E(-0.34, 2.62, 0.2, 0.14, cueBodyTones, '-footL');
  E(0, 1.95, 0.78, 0.9, cueBodyTones, '-body');
  E(0, 2.05, 0.62, 0.72, cueFaceTones, '-belly');

  // ---------- near arm (right): 'point' overrides toward o.at
  if (mood === 'point' && o.at) {
    const sx = X(0.62), sy = Y(1.42);
    const dx = o.at[0] - sx, dy = o.at[1] - sy, dl = Math.hypot(dx, dy) || 1;
    const ex = sx + (dx / dl) * 0.95 * r, ey = sy + (dy / dl) * 0.95 * r;
    cueLine(sx, sy, ex, ey, 0.22 * r, cueBodyTones, { key: K + '-armR' });
    cueEll(ex, ey, 0.14 * r, 0.14 * r, cueBodyTones, { key: K + '-handR' });
  } else {
    const a = armAng(raise[1]);
    const sx = 0.66, sy = 1.5, ex = sx + Math.sin(a) * 0.8, ey = sy + Math.cos(a) * 0.8;
    L(sx, sy, ex, ey, 0.22, cueBodyTones, '-armR');
    E(ex, ey, 0.13, 0.13, cueBodyTones, '-handR');
  }

  // ---------- ears
  E(-0.95, -0.08, 0.42, 0.42, cueBodyTones, '-earL');
  E(0.95, -0.08, 0.42, 0.42, cueBodyTones, '-earR');
  E(-0.95, -0.08, 0.24, 0.24, cueFaceTones, '-earL-in');
  E(0.95, -0.08, 0.24, 0.24, cueFaceTones, '-earR-in');

  // ---------- leaf tuft (under the head draw so it peeks above)
  {
    const wob1 = 0.06 * Math.sin(TT * 3 + cueAng(K + '-leaf'));
    const leaf = (au, av, ang, len, wd, key) => {
      const cx = X(au), cy = Y(av);
      cueFill([cueRp(cx, cy, -len, 0, ang), cueRp(cx, cy, 0, -wd, ang),
        cueRp(cx, cy, len, 0, ang), cueRp(cx, cy, 0, wd, ang)], cueGreen, { key: K + key });
    };
    leaf(0.05, -0.92, -Math.PI / 2 + 0.45 + wob1, 0.36, 0.1, '-leaf1');
    leaf(-0.08, -0.95, -Math.PI / 2 - 0.35 - wob1, 0.3, 0.09, '-leaf2');
    L(0, -0.8, 0.02, -1.02, 0.07, cueGreen, '-stem');
  }

  // ---------- head (ink rim: slightly larger dark ell behind)
  cueEll(X(0), Y(-0.02), 1.05 * fx * r, 1.02 * fy * r, cueInk, { key: K + '-head-rim' });
  E(0, -0.02, 0.98, 0.95, cueBodyTones, '-head');

  // ---------- face mask + cheeks
  E(0, 0.18, 0.74, 0.58, cueFaceTones, '-face');
  if (mood === 'sip') {
    E(-0.42, 0.3, 0.2, 0.17, cueCheekTones, '-cheekL');     // puffed cheeks
    E(0.42, 0.3, 0.2, 0.17, cueCheekTones, '-cheekR');
  } else {
    E(-0.5, 0.35, 0.13, 0.1, cueCheekTones, '-cheekL');
    E(0.5, 0.35, 0.13, 0.1, cueCheekTones, '-cheekR');
  }

  // ---------- eyes
  const wide = mood === 'wide' || mood === 'shock';
  const look = o.lookAt ? (() => {
    const dx = o.lookAt[0] - X(0), dy = o.lookAt[1] - Y(-0.28), dl = Math.hypot(dx, dy) || 1;
    return [dx / dl, dy / dl];
  })() : [0, 0];
  const er = (wide ? 0.19 : 0.155) * r, erY = (wide ? 0.23 : 0.185) * r * fy;
  const exU = 0.3, exV = -0.28;
  if (mood === 'sip') {                                     // eyes closed: relaxed lines
    L(-0.46, exV + 0.05, -0.16, exV + 0.1, 0.085, cueInk, '-eyeL');
    L(0.16, exV + 0.1, 0.46, exV + 0.05, 0.085, cueInk, '-eyeR');
  } else {
    const pr = (wide ? 0.075 : 0.095) * r;
    for (const s of [-1, 1]) {
      cueEll(X(s * exU), Y(exV), er, erY, cuePaper, { key: K + '-eye' + s });
      cueEll(X(s * exU + look[0] * 0.055 * r), Y(exV + look[1] * 0.06 * r), pr, pr * 1.1, cueInk, { key: K + '-pup' + s });
      cueEll(X(s * exU + look[0] * 0.055 * r - pr * 0.3), Y(exV + look[1] * 0.06 * r - pr * 0.4), pr * 0.34, pr * 0.34, cuePaper, { key: K + '-glint' + s });
    }
  }

  // eyebrows: one up for 'point', both up for 'shock'
  const brV = exV - (wide ? 0.23 : 0.185) - 0.1;
  if (mood === 'point') L(0.14, brV - 0.02, 0.5, brV - 0.12, 0.07, cueInk, '-browR');
  else if (mood === 'shock') {
    L(-0.48, brV, -0.14, brV - 0.04, 0.07, cueInk, '-browL');
    L(0.14, brV - 0.04, 0.48, brV, 0.07, cueInk, '-browR');
  }

  // nose: two tiny dots
  E(-0.07, 0.12, 0.035, 0.035, cueInk, '-noseL');
  E(0.07, 0.12, 0.035, 0.035, cueInk, '-noseR');

  // ---------- mouth
  const my = 0.42;
  if (mood === 'wide') L(-0.09, my, 0.09, my, 0.06, cueInk, '-mouth');
  else if (mood === 'happy') {
    E(-0.02, my, 0.17, 0.13, cueInk, '-mouth');
    E(-0.02, my + 0.06, 0.11, 0.06, cuePaper, '-mouth-hi');
  } else if (mood === 'point' || mood === 'shock') {
    E(0, my + 0.04, 0.12, 0.15, cueInk, '-mouth');
    E(0, my + 0.1, 0.07, 0.05, cueMouthTones, '-tongue');
  } else if (mood === 'sip') {
    E(0, my + 0.02, 0.06, 0.05, cueInk, '-mouth');
  }
}

// =====================================================================
//  2. cueCup — to-go cup. (x,y) = centre of the base (bottom centre), w = top
//     width, h = height, tapered. fills = [{tones:{teal,pink,yellow}, level}]
//     stacked bottom-up; a full layer (level 1) is 0.85 * h tall.
// =====================================================================
function cueCup(x, y, w, h, fills = [], o = {}) {
  const K = o.key || 'cuecup';
  const hwBase = w * 0.39, hwTop = w * 0.5;
  const hwAt = (f) => lerp(hwBase, hwTop, Math.max(0, Math.min(1, f)));
  const yAt = (f) => y - f * h;
  const inner = 0.92, FULL = 0.85 * h;

  // silhouette: ink rim under, tinted clear plastic over
  const sil = (g) => [
    [x - hwTop - g, yAt(1) - h * 0.005],
    [x + hwTop + g, yAt(1) - h * 0.005],
    [x + hwBase + g * 0.6, yAt(0) + h * 0.012],
    [x - hwBase - g * 0.6, yAt(0) + h * 0.012],
  ];
  cueFill(sil(w * 0.022), cueInk, { key: K + '-rim' });
  cueFill(sil(0), { teal: 0.13, pink: 0.03, yellow: 0.05 }, { key: K + '-plastic' });

  // drink layers, bottom-up, each with a wavy top surface
  let cum = 0;
  for (let i = 0; i < fills.length; i++) {
    const lv = Math.max(0, Math.min(1, fills[i].level == null ? 0.25 : fills[i].level));
    if (lv <= 0) continue;
    const hi = lv * FULL;
    const fB = cum / h, fT = Math.min(0.99, (cum + hi) / h);
    if (fB >= 0.99) break;
    const tones = fills[i].tones || { teal: 0.8, pink: 0.3 };
    const wv = cueAng(K + '-lay' + i);
    const wob = (u) => Math.sin(TT * 1.8 + wv + u * 5.2) * h * 0.012;
    const pts = [[x - hwAt(fB) * inner, yAt(fB)], [x + hwAt(fB) * inner, yAt(fB)]];
    for (let s = 0; s <= 7; s++) { const u = 1 - s / 7; pts.push([lerp(x - hwAt(fT) * inner, x + hwAt(fT) * inner, u), yAt(fT) + wob(u)]); }
    cueFill(pts, tones, { key: K + '-lay' + i });
    cum += hi;
  }

  // clear-plastic knockout highlight
  cueLine(x - hwTop * 0.62, yAt(0.84), x - hwBase * 0.74, yAt(0.18), h * 0.022, cuePaper, { key: K + '-hl1' });
  cueLine(x + hwBase * 0.34, yAt(0.32), x + hwBase * 0.26, yAt(0.14), h * 0.012, cuePaper, { key: K + '-hl2' });

  // base shadow line
  cueLine(x - hwBase * 0.8, yAt(0) + h * 0.014, x + hwBase * 0.8, yAt(0) + h * 0.014, h * 0.02, cueInk, { key: K + '-base' });

  // lid
  if (o.lid) {
    cueFill(cueRrect(x, yAt(1) - h * 0.018, w * 1.1, h * 0.085, h * 0.03, 0), cueInk, { key: K + '-lidrim' });
    cueFill(cueRrect(x, yAt(1) - h * 0.028, w * 1.06, h * 0.07, h * 0.028, 0), { teal: 0.4, pink: 0.1, yellow: 0.08 }, { key: K + '-lid' });
    cueLine(x - w * 0.3, yAt(1) - h * 0.052, x + w * 0.28, yAt(1) - h * 0.052, h * 0.012, cuePaper, { key: K + '-lidhl' });
  }

  // straw: angled, striped pink
  if (o.straw) {
    const s1 = [x - w * 0.1, yAt(1) - h * 0.02], s2 = [x + w * (o.strawLen ? 0.26 : 0.12), yAt(1) - h * (o.strawLen || 0.5)];
    cueLine(s1[0], s1[1], s2[0], s2[1], h * 0.05, cueInk, { key: K + '-strawrim' });
    cueLine(s1[0], s1[1] - h * 0.004, s2[0], s2[1] - h * 0.004, h * 0.038, { pink: 0.85, teal: 0.1 }, { key: K + '-straw' });
    const ang = Math.atan2(s2[1] - s1[1], s2[0] - s1[0]);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const mx = lerp(s1[0], s2[0], t), my = lerp(s1[1], s2[1], t);
      cueLine(mx - sa * h * 0.022, my + ca * h * 0.022, mx + sa * h * 0.022, my - ca * h * 0.022, h * 0.014, { yellow: 1 }, { key: K + '-stripe' + i });
    }
  }
}

// =====================================================================
//  3. cueFruit — chunky sticker fruit. kind: mango|strawberry|matcha|banana|leaf
//     o: rot (radians), key.
// =====================================================================
function cueFruit(kind, x, y, r, o = {}) {
  const K = o.key || ('fruit-' + kind);
  const rot = o.rot || 0;
  const E = (u, v, ru, rv, tones, key, extra = {}) =>
    cueEll(x + u * r, y + v * r, ru * r, rv * r, tones, Object.assign({ key: K + key }, extra));
  const PT = (u, v) => cueRp(x, y, u * r, v * r, rot);
  const FL = (pts, tones, key) => cueFill(pts, tones, { key: K + key });

  if (kind === 'mango') {
    cueEll(x + Math.sin(rot) * r * 0.04, y + r * 0.04, 1.06 * r, 0.92 * r, cueInk, { key: K + '-rim', rot });
    cueEll(x + Math.sin(rot) * r * 0.04, y + r * 0.04, r, 0.86 * r, { yellow: 1, pink: 0.25 }, { key: K + '-body', rot });
    E(0.32, -0.18, 0.34, 0.3, { pink: 0.6, yellow: 0.35 }, '-blush');
    E(-0.32, -0.05, 0.16, 0.25, cuePaper, '-hl');
    cueLine(PT(0.05, -0.72)[0], PT(0.05, -0.72)[1], PT(0.1, -1.02)[0], PT(0.1, -1.02)[1], r * 0.09, cueInk, { key: K + '-stem' });
    FL([PT(0.1, -0.98), PT(0.48, -1.1), PT(0.18, -0.85)], cueGreen, '-leaf');
  } else if (kind === 'strawberry') {
    const pts = [PT(0, -0.92)];
    for (let i = 1; i <= 10; i++) {
      const a = -Math.PI / 2 + Math.PI * (i / 10);
      pts.push(PT(Math.sin(a) * 0.82, Math.cos(a) * 0.78));
    }
    FL(pts, { pink: 1, teal: 0.12 }, '-body');
    cueLine(PT(0, 0.15)[0], PT(0, 0.15)[1], PT(0.02, 0.62)[0], PT(0.02, 0.62)[1], r * 0.05, cuePaper, { key: K + '-hl' });
    for (let i = 0; i < 7; i++) {
      const su = (cueHash(K + '-seed' + i) - 0.5) * 1.1;
      const sv = cueHash(K + '-sd' + i) * 0.95 - 0.05;
      E(su, sv, 0.055, 0.07, { yellow: 1 }, '-seed' + i);
    }
    // leaf cap: three little green leaves around the stem
    for (const s of [-1, 0, 1]) {
      const a = -Math.PI / 2 + s * 0.85;
      FL([PT(0, -0.82), PT(Math.cos(a) * 0.55, -0.68 + Math.sin(a) * 0.5), PT(0.12 * s, -0.62), PT(0, -0.88)], cueGreen, '-cap' + s);
    }
    cueLine(PT(0, -0.8)[0], PT(0, -0.8)[1], PT(0.03, -1.1)[0], PT(0.03, -1.1)[1], r * 0.08, cueInk, { key: K + '-stem' });
  } else if (kind === 'matcha') {
    cueEll(x, y + r * 0.5, 0.9 * r, 0.24 * r, cueInk, { key: K + '-dish-rim', rot });
    cueEll(x, y + r * 0.5, 0.84 * r, 0.19 * r, { teal: 0.35, yellow: 0.25 }, { key: K + '-dish', rot });
    cueEll(x, y, 0.76 * r, 0.76 * r, cueInk, { key: K + '-ball-rim', rot });
    E(0, 0, 0.7, 0.7, { teal: 0.72, yellow: 0.38 }, '-ball');
    // swirl: paper segments
    cueLine(PT(-0.38, 0.1)[0], PT(-0.38, 0.1)[1], PT(0.0, -0.14)[0], PT(0.0, -0.14)[1], r * 0.07, cuePaper, { key: K + '-sw1' });
    cueLine(PT(0.0, -0.14)[0], PT(0.0, -0.14)[1], PT(0.34, 0.14)[0], PT(0.34, 0.14)[1], r * 0.07, cuePaper, { key: K + '-sw2' });
    cueLine(PT(-0.3, 0.36)[0], PT(-0.3, 0.36)[1], PT(0.3, 0.4)[0], PT(0.3, 0.4)[1], r * 0.07, cuePaper, { key: K + '-sw3' });
    FL([PT(0.55, -0.55), PT(0.98, -0.95), PT(0.74, -1.0), PT(0.5, -0.72)], cueGreen, '-leaf');
    cueLine(PT(0.62, -0.64)[0], PT(0.62, -0.64)[1], PT(0.88, -0.9)[0], PT(0.88, -0.9)[1], r * 0.03, cuePaper, { key: K + '-vein' });
  } else if (kind === 'banana') {
    const out = [], inn = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * 0.15 + Math.PI * 0.7 * (i / 8);
      out.push([Math.cos(a) * 0.95, -Math.sin(a) * 0.95 + 0.15]);
      inn.push([Math.cos(a) * 0.52, -Math.sin(a) * 0.52 + 0.15]);
    }
    FL(out.concat(inn.reverse()).map(([u, v]) => PT(u, v)), { yellow: 1 }, '-body');
    const t1 = PT(0.95 * Math.cos(Math.PI * 0.15), -0.95 * Math.sin(Math.PI * 0.15) + 0.15);
    cueEll(t1[0], t1[1], 0.08 * r, 0.08 * r, cueInk, { key: K + '-tip1' });
    E(-0.9, -0.6, 0.08, 0.08, cueInk, '-tip2');
    cueLine(PT(-0.45, -0.3)[0], PT(-0.45, -0.3)[1], PT(0.1, -0.68)[0], PT(0.1, -0.68)[1], r * 0.06, cuePaper, { key: K + '-hl' });
  } else if (kind === 'leaf') {
    FL([PT(0, -0.9), PT(0.5, -0.2), PT(0.28, 0.45), PT(0, 0.95), PT(-0.28, 0.45), PT(-0.5, -0.2)], cueGreen, '-blade');
    cueLine(PT(0, -0.8)[0], PT(0, -0.8)[1], PT(0, 0.85)[0], PT(0, 0.85)[1], r * 0.035, cuePaper, { key: K + '-vein' });
    cueLine(PT(0, 0.9)[0], PT(0, 0.9)[1], PT(0.1, 1.25)[0], PT(0.1, 1.25)[1], r * 0.07, cueGreen, { key: K + '-stem' });
  }
}

// =====================================================================
//  4. cueTick — thick chunky check mark in green with a paper knockout rim.
// =====================================================================
function cueTick(x, y, s, o = {}) {
  const K = (o && o.key) || 'tick';
  const a1 = [[x - s * 0.34, y - s * 0.02], [x - s * 0.08, y + s * 0.3]];
  const a2 = [[x - s * 0.12, y + s * 0.26], [x + s * 0.42, y - s * 0.42]];
  cueLine(a1[0][0], a1[0][1], a1[1][0], a1[1][1], s * 0.3, cuePaper, { key: K + '-rim1' });
  cueLine(a2[0][0], a2[0][1], a2[1][0], a2[1][1], s * 0.3, cuePaper, { key: K + '-rim2' });
  cueLine(a1[0][0], a1[0][1], a1[1][0], a1[1][1], s * 0.2, cueGreen, { key: K + '-s1' });
  cueLine(a2[0][0] - s * 0.012, a2[0][1], a2[1][0], a2[1][1], s * 0.2, cueGreen, { key: K + '-s2' });
}

// =====================================================================
//  5. cueBurst — 12-point star burst (yellow, pink core), rotates slowly with TT.
//     cueSplash — drop splash expanding for t 0..1 (droplets + ring, pink default).
//     cueSparkle — 4-point sparkle in yellow with paper core.
// =====================================================================
function cueBurst(x, y, r, o = {}) {
  const K = (o && o.key) || 'burst';
  const a = TT * 0.55 + cueAng(K);
  const pts = [];
  for (let i = 0; i < 24; i++) pts.push(cueRp(x, y, i % 2 ? r * 0.45 : r * 1.05, 0, a + (Math.PI * 2 * i) / 24));
  cueFill(pts, cueInk, { key: K + '-rim' });
  cueFill(pts.map(([px, py]) => [x + (px - x) * 0.94, y + (py - y) * 0.94]), { yellow: 1 }, { key: K });
  cueEll(x, y, r * 0.3, r * 0.3, { pink: 1, yellow: 0.35 }, { key: K + '-core' });
}

function cueSplash(x, y, r, t, o = {}) {
  const K = (o && o.key) || 'splash';
  const tones = (o && o.tones) || { pink: 1, teal: 0.1 };
  const tt = Math.max(0, Math.min(1, t));
  const e = Math.sin(tt * Math.PI);                          // grow in, fade out
  const nS = 10;
  for (let i = 0; i < nS; i++) {
    const rr = r * (0.35 + 0.62 * tt);
    const a0 = cueAng(K + '-ring') + tt * 1.2 + (Math.PI * 2 * i) / nS;
    const a1 = a0 + (Math.PI * 2 / nS) * 0.62;
    cueLine(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr, x + Math.cos(a1) * rr, y + Math.sin(a1) * rr, r * 0.07 * e, tones, { key: K + '-ring' + i });
  }
  for (let i = 0; i < 6; i++) {
    const a = cueAng(K + '-d' + i) + tt * 0.8;
    const rr = r * (0.25 + 0.65 * tt) * (0.7 + 0.6 * cueHash(K + '-dd' + i));
    const dx = x + Math.cos(a) * rr, dy = y + Math.sin(a) * rr * 0.8;
    const sz = r * 0.09 * e * (0.6 + 0.8 * cueHash(K + '-ds' + i));
    cueEll(dx, dy, sz, sz * (1 + 0.35 * Math.sin(a)), tones, { key: K + '-d' + i });
  }
  cueEll(x, y - r * 0.02 * e, r * 0.16 * e, r * 0.13 * e, tones, { key: K + '-crown' });
}

function cueSparkle(x, y, s) {
  const K = 'sparkle-' + Math.round(x) + '-' + Math.round(y);
  const tw = 0.5 + 0.5 * Math.sin(TT * 3.1 + x * 0.05 + y * 0.07);
  const star = (a) => [[-s * tw, 0], [0, -s * 0.16], [s * tw, 0], [0, s * 0.16]].map(([u, v]) => cueRp(x, y, u, v, a));
  cueFill(star(0), { yellow: 1 }, { key: K + '-v' });
  cueFill(star(Math.PI / 2), { yellow: 1 }, { key: K + '-h' });
  cueEll(x, y, s * 0.1 * (tw + 0.2), s * 0.1 * (tw + 0.2), cuePaper, { key: K + '-core' });
}

// =====================================================================
//  6. cueSticker — in-layer chunky sticker (offset shadow, rim, slight rot).
//     size = text px size; tones = body tones (default {yellow:1}); text MIX.blue.
//     cueTape — translucent washi tape strip (yellow, low tone). w = length.
// =====================================================================
function cueSticker(str, x, y, size, o = {}) {
  const K = (o.key || 'sticker') + '-' + str;
  const rot = o.rot || 0;
  const tones = o.tones || { yellow: 1 };
  const pad = size * 0.42;
  const tw = String(str).length * size * 0.62;               // chunky font estimate
  const w = tw + pad * 2, h = size * 1.02 + pad * 1.3;
  const body = cueRrect(x, y, w, h, size * 0.22, rot);
  cueFill(cueRrect(x + size * 0.12, y + size * 0.17, w, h, size * 0.22, rot), cueInk, { key: K + '-shadow' });
  cueFill(cueGrow(body, x, y, 1.045), cueInk, { key: K + '-rim' });
  cueFill(body, tones, { key: K });
  cueType(str, x, y, size, { font: o.font || cueFont, color: o.color || cueBlue, align: 'center' });
}

function cueTape(x, y, w, rot) {
  const K = 'tape-' + Math.round(x) + 'x' + Math.round(y);
  const th = w * 0.16;
  const dx = Math.cos(rot) * (w / 2), dy = Math.sin(rot) * (w / 2);
  cueLine(x - dx, y - dy, x + dx, y + dy, th, { yellow: 0.16, teal: 0.02 }, { key: K });
  // torn ends: slight lighter nicks
  cueLine(x - dx, y - dy + th * 0.28, x - dx + Math.sin(rot) * th * 0.3, y - dy - Math.cos(rot) * th * 0.2, th * 0.5, { yellow: 0.08, teal: 0 }, { key: K + '-e1' });
  cueLine(x + dx, y + dy - th * 0.28, x + dx - Math.sin(rot) * th * 0.3, y + dy + Math.cos(rot) * th * 0.2, th * 0.5, { yellow: 0.08, teal: 0 }, { key: K + '-e2' });
}

// =====================================================================
//  7. cueBubble — speech bubble with tail toward o.tail=[tx,ty].
//     o.dashed: dashed outline (empty reply slot); o.dots: 0..3 dots (...).
// =====================================================================
function cueBubble(x, y, w, h, o = {}) {
  const K = o.key || 'bubble';
  const rad = Math.min(w, h) * 0.22;
  const body = cueRrect(x, y, w, h, rad);

  const tail = o.tail;
  if (tail) {
    const dx = tail[0] - x, dy = tail[1] - y;
    const ex = x + dx * 0.44, ey = y + dy * 0.44;            // anchor at bubble edge toward tail
    const nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1); // perpendicular
    const half = Math.min(w, h) * 0.07;
    const A = [ex + nx * half, ey + ny * half], B = [ex - nx * half, ey - ny * half];
    cueFill([A, B, tail], cueInk, { key: K + '-tailrim' });
    const t = 0.22;                                          // pull base+apex toward centre for the fill
    cueFill([[x + (A[0] - x) * (1 - t), y + (A[1] - y) * (1 - t)],
      [x + (B[0] - x) * (1 - t), y + (B[1] - y) * (1 - t)],
      [x + (tail[0] - x) * (1 - t * 0.55), y + (tail[1] - y) * (1 - t * 0.55)]], cuePaper, { key: K + '-tail' });
  }

  cueFill(cueGrow(body, x, y, 1.045), cueInk, { key: K + '-rim' });
  cueFill(body, cuePaper, { key: K });

  if (o.dashed) {
    const d = cueDashes(body, Math.min(w, h) * 0.07, Math.min(w, h) * 0.06);
    for (const [x1, y1, x2, y2] of d) {
      cueLine(x1, y1, x2, y2, Math.min(w, h) * 0.02, cueInk, { key: K + '-dash' });
    }
  }

  const n = Math.max(0, Math.min(3, o.dots | 0));
  for (let i = 0; i < n; i++) {
    cueEll(x + (i - (n - 1) / 2) * w * 0.08, y + h * 0.02, w * 0.021, w * 0.021, cueInk, { key: K + '-dot' + i });
  }
}
