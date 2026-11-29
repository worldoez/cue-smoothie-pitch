// =====================================================================
//  scenes_c.js — reply / healthy-fruity-tasty flashes / sip / logo.
//  Drawn with the riso kit + the shared art kit (cueMonkey, cueCup, ...),
//  exactly like the demo scenes: beginSheet() -> printed(pitch, {...}, fn)
//  layers -> endSheet(). World coords 1080x1920, absolute time TT, E0 = era start.
//  Keys are prefixed with the shot name so every wobbled shape stays unique.
// =====================================================================

// ---------------------------------------------------------------- 7.85-9.4 beats: "you want CUE"
function sceneReply() {
  const cu = TIMELINE.cues;
  beginSheet();
  // loud coarse field: fat pink / yellow stripes
  printed(PITCH.field, { full: true }, () => {
    for (let x = -160, i = 0; x < W + 160; x += 180, i++) {
      fill(rect(x, -160, 182, H + 320), i % 2 ? { pink: 1 } : { yellow: 1 });
    }
  });
  // the burst behind the bubble pops when CUE lands
  const bS = TT >= cu.youCUE ? popS(cu.youCUE) : 0;
  if (bS > 0.01) {
    // o.box is layer-LOCAL (beginLayer transforms it by T again): world-coord boxes get clipped away
    printed(PITCH.world, { T: { s: bS, x: 540, y: 730 }, shapes: true, box: [-450, -450, 450, 450] }, () => {
      cueBurst(0, 0, 330, { key: 'rp-burst' });
    });
  }
  // the bubble (dashed while waiting, solid once CUE lands) + Cue pointing at the viewer + the top sticker
  const started = popS(cu.youWord);
  printed(PITCH.world, { shapes: true }, () => {
    cueBubble(540, 730, 920, 470, {
      key: 'rp-bubble', dashed: TT < cu.youCUE, tail: [540, 1230],
      dots: started < 0.5 ? 1 + (Math.floor((TT - E0) / E8) % 3) : 0,
    });
    cueMonkey(540, 1380, 290, { key: 'rp-monkey', mood: 'point', at: [540, 2150] });
    cueSticker('your turn', 700, 330, 66, { key: 'rp-turn', rot: 0.09 });
  });
  // the sung words pop in, one small layer each (you 5.30 / want 5.50 / CUE 5.82), laid out by typeW
  let WSZ = 170, GAP = typeW(' ', WSZ) * 0.7;
  let wYou = typeW('you', WSZ), wWant = typeW('want', WSZ);
  while (wYou + GAP + wWant > 850 && WSZ > 110) {      // 'you want' must fit inside the 920 px bubble
    WSZ -= 4;
    GAP = typeW(' ', WSZ) * 0.7;
    wYou = typeW('you', WSZ); wWant = typeW('want', WSZ);
  }
  const lx = 540 - (wYou + GAP + wWant) / 2;           // the pair shares one centred line
  const RBW = [
    ['you', cu.youWord, lx + wYou / 2, 640, WSZ, MIX.blue],
    ['want', cu.youWant, lx + wYou + GAP + wWant / 2, 640, WSZ, MIX.blue],
    ['CUE', cu.youCUE, 540, 860, 170, MIX.blue],
  ];
  for (const [txt, t, wx, wy, sz, tones] of RBW) {
    const s = popS(t);
    if (s <= 0.01) continue;
    const hw = typeW(txt, sz) / 2 + 36;
    printed(PITCH.world, { T: { s, x: wx, y: wy }, shapes: true, box: [-hw, -sz * 1.5, hw, sz * 0.5] }, () => {
      type(txt, 0, 0, sz, tones, { align: 'center', key: 'rp-w' + txt });
    });
  }
  endSheet();
}
// quick punch, plus a second punch when CUE lands
function cam_reply(t) {
  const t0 = bt(7.85), c = TIMELINE.cues;
  const u1 = EZ.io(seg(t, t0, t0 + 0.22));
  const u2 = EZ.io(seg(t, c.youCUE, c.youCUE + 0.18));
  const z = 1 + 0.08 * u1 + 0.1 * u2;
  return z > 1.001 ? camOf({ z, p: [470, 780], to: [470, 780] }) : null;
}

// ------------------------------------------------- 9.04 / 10.0 / 10.62: the HEALTHY FRUITY TASTY too flashes
// All three are short and loud: fully drawn on the first frame.
function sceneFlash(i) {
  const cu = TIMELINE.cues;
  const WORDS = ['HEALTHY', 'FRUITY', 'TASTY'];
  const BG = [{ teal: 0.9, yellow: 0.7 }, { pink: 1 }, { yellow: 1, pink: 0.45 }][i];
  const wT = [{ pink: 1 }, { yellow: 1 }, { teal: 1 }][i];            // the word
  const sT = [{ yellow: 1 }, { teal: 1 }, { pink: 1 }][i];            // its offset shadow
  beginSheet();
  printed(PITCH.field, { full: true }, () => fill(rect(-160, -160, W + 320, H + 320), BG));
  printed(PITCH.world, { T: { s: 1, x: 500, y: 880, rot: -4 * DEG }, shapes: true }, () => {
    // FRUITY: a tumble of fruit confetti behind the word
    if (i === 1) {
      const R = RNG('fl-conf', 1), FK = ['mango', 'strawberry', 'banana'];
      const SLOTS = [[100, 290], [430, 210], [850, 260], [90, 1560], [500, 1650], [920, 1470], [80, 1100], [860, 640], [790, 1600]];
      for (let k = 0; k < 9; k++) {
        const rot = 0.55 * Math.sin(TT * 4.2 + k * 1.7) + cueAng('fl-fr' + k);
        cueFruit(FK[k % 3], SLOTS[k][0] + R.n(30), SLOTS[k][1] + R.n(30), R.r(48, 88), { rot, key: 'fl1-f' + k });
      }
    }
    // the huge word, typed so its width is ~900 px by typeW, with a thick offset shadow
    const w0 = typeW(WORDS[i], 300) || 1;
    const sz = 300 * 900 / w0;
    const by = sz * 0.36;
    type(WORDS[i], 18, by + 20, sz, sT, { align: 'center', key: 'fl' + i + '-wsh' });
    type(WORDS[i], 0, by, sz, wT, { align: 'center', key: 'fl' + i + '-w' });
  });
  printed(PITCH.world, { shapes: true }, () => {
    if (i === 0) cueFruit('leaf', 145, 400, 180, { rot: -0.55, key: 'fl0-leaf' });
    const TP = [[840, 1150], [870, 1200], [170, 460]][i];
    cueTick(TP[0], TP[1], 190, { key: 'fl' + i + '-tick' });
  });
  printed(PITCH.world, { shapes: true }, () => {
    const mx = (i === 0 || i === 2) ? 120 : 975;
    cueMonkey(mx, 1880, 125, { key: 'fl' + i + '-monk', mood: i === 1 ? 'shock' : 'happy' });
  });
  // "too" pops in at cu.too as a smaller sticker beside the word, burst behind it
  if (i === 2) {
    const s = popS(cu.too);
    if (s > 0.01) {
      printed(PITCH.world, { T: { s, x: 300, y: 1230 }, shapes: true, box: [-330, -330, 330, 330] }, () => {
        cueBurst(0, 0, 250, { key: 'fl2-burst' });
        cueSticker('too', 0, 40, 110, { key: 'fl2-too', rot: 0.16 });
      });
    }
  }
  endSheet();
}

// --------------------------------------------------------- 17.2-20.2 beats: Cue sips the finished cup
function sceneSip() {
  beginSheet();
  printed(PITCH.field, { full: true }, () => fill(rect(-160, -160, W + 320, H + 320), { pink: 0.55, yellow: 0.35 }));
  printed(PITCH.world, { shapes: true }, () => {
    // floating fruit
    const R = RNG('sp-float'), FK = ['mango', 'strawberry', 'banana'];
    const FP = [[150, 1120], [880, 660], [850, 1290]];
    for (let k = 0; k < 3; k++) {
      const bob = Math.sin(TT * 2.1 + k * 1.9) * 16;
      cueFruit(FK[k], FP[k][0], FP[k][1] + bob, R.r(52, 64), { rot: 0.3 * Math.sin(TT * 2.6 + k), key: 'sp-fr' + k });
    }
    // sparkles stepping on the beats inside the shot
    for (let k = 0; k < 4; k++) {
      const ss = popS(E0 + 0.35 + k * BEAT);
      if (ss <= 0.01) continue;
      const P = RNG('sp-spark', k);
      cueSparkle(140 + (k % 2) * 480 + P.r(0, 160), 420 + k * 260 + P.r(0, 120), 46 * ss);
    }
    // Cue, big and centre, cheeks puffing every eighth
    const puff = Math.floor((TT - E0) / E8) % 2 ? 0.3 : -0.3;
    cueMonkey(540, 800, 300, { key: 'sp-monkey', mood: 'sip', squash: puff, arms: [0.8, 0.8] });
    // the full cup in front, the hero prop: 420x560, centred on y 1500, straw tip on Cue's mouth.
    // cueCup(x, y, w, h): (x,y) = base bottom centre, straw tip sits at x + 0.26 w, strawLen * h above the top.
    const CW = 420, CH = 560;
    const cupY = 1500 + CH / 2;                 // base y: the cup spans y 1220..1780, centred on 1500
    const cupX = 540 - CW * 0.26;               // put the straw tip on the mouth's x (Cue stands at 540)
    const mouthY = 800 + 0.44 * 300;            // 'sip' mouth ~0.44 r below the head centre (540, 800), r = 300
    const strawLen = (cupY - CH - mouthY) / CH; // so the straw end lands exactly on the mouth
    const lv = 1 - 0.95 * seg(TT, E0 + 0.2, E0 + 1.85);
    cueCup(cupX, cupY, CW, CH, [
      { tones: { yellow: 1, pink: 0.22 }, level: 1 },      // yellow-mango
      { tones: { pink: 1, teal: 0.08 }, level: 1 },        // pink-strawberry
      { tones: { teal: 0.72, yellow: 0.55 }, level: 1 },   // green-matcha
      { tones: { pink: 0.85 }, level: lv },                // pink topper, draining
    ], { key: 'sp-cup', straw: true, strawLen });
  });
  // 'so good fr' pops at 12.4
  const gs = popS(12.4);
  if (gs > 0.01) {
    printed(PITCH.fine, { T: { s: gs, x: 330, y: 400 }, shapes: true, box: [-330, -175, 330, 175] }, () => {
      cueSticker('so good fr', 0, 0, 68, { key: 'sp-good', rot: -0.07 });
    });
  }
  endSheet();
}
// slow push over the whole shot
function cam_sip(t) { return push(t, bt(17.2), bt(17.2) + 2.0, { z: 1.05, p: [540, 900], to: [540, 900] }); }

// ---------------------------------------------------------------- 20.2-end: the CUE logo slam
function sceneLogo() {
  beginSheet();
  printed(PITCH.field, { full: true }, () => fill(rect(-160, -160, W + 320, H + 320), { yellow: 1, pink: 0.35 }));
  printed(PITCH.world, { shapes: true }, () => cueBurst(500, 880, 470, { key: 'lg-burst' }));
  // the wordmark slams 1.45x -> 1x in the first 0.1 s
  printed(PITCH.world, { T: { s: 1 + 0.45 * (1 - EZ.back(seg(TT, E0, E0 + 0.1))), x: 500, y: 880 }, shapes: true }, () => {
    const w0 = typeW('CUE', 420);
    const sz = w0 > 860 ? 420 * 860 / w0 : 420;
    type('CUE', 20, 26, sz, { pink: 1 }, { align: 'center', key: 'lg-sh' });
    type('CUE', 0, 0, sz, MIX.blue, { align: 'center', key: 'lg-w' });
  });
  endSheet();
  printTag('on cue.', 500, 1280, 70, { s: 1 });
}
function cam_logo() { return null; }
