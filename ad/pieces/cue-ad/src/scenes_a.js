// =====================================================================
//  scenes_a.js — worker A: shots 0-2 of the CUE riso ad.
//    sceneZoom()  shot 0  (0 .. bt(0.5)  = 0.34 s)  pattern-interrupt face close-up
//    sceneDesk()  shot 1  (bt(0.5) .. bt(3.6) = 2.43 s)  the boring part
//    sceneBlack() shot 2  (bt(3.6) .. bt(4.0) = 0.27 s)  olive-black + blinking dot
//  Top-level helpers are prefixed sa_ so nothing collides across scene files.
//  All colours are plate tones; all draw calls happen inside printed(...) layers.
// =====================================================================

// ---------------------------------------------------------------- zoom
function sceneZoom() {
  const cx = 540, cy = 1040;                    // head centre: slightly low, so the face fills the frame
  beginSheet();
  // ---- loud coarse field: yellow ground, coral burst over the face, teal rays
  printed(PITCH.field, { full: true }, () => {
    fill(rect(-80, -80, W + 160, H + 160), { yellow: 1 });
    fill(circ(cx, cy, 780 + 24 * Math.sin(TT * 7)), { pink: 0.8 }, { over: true });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + TT * 0.9;
      line([[cx + Math.cos(a) * 830, cy + Math.sin(a) * 830], [cx + Math.cos(a) * 990, cy + Math.sin(a) * 990]],
        { teal: 0.9 }, { w: 16, amt: 0.8, key: 'zoom-ray' + i, knock: true });
    }
  });
  // ---- the face + confetti life, printed at the fine pitch
  printed(PITCH.fine, { shapes: true }, () => {
    cueMonkey(cx, cy, 520, {
      key: 'zoom-cue', mood: 'wide',
      lookAt: [cx + Math.sin(TT * 1.7) * 90, cy - 260 + Math.cos(TT * 1.2) * 70],
    });
    sa_sparkle(150, 420, 46, 'zoom-spark0', { yellow: 1 });
    sa_sparkle(940, 1540, 36, 'zoom-spark1', { pink: 1 });
    sa_sparkle(820, 320, 30, 'zoom-spark2', { yellow: 1 });
    for (let i = 0; i < 5; i++) {               // drifting confetti dots
      const dy = 160 + ((i * 430 + TT * 240) % 1600);
      const dx = 90 + i * 190 + Math.sin(TT * 3 + i) * 26;
      fill(circ(dx, dy, 6 + i * 2), [{ pink: 1 }, { teal: 1 }, { pink: 0.4, yellow: 0.8 }][i % 3]);
    }
  });
  endSheet();
  // sticker near the top, inside the safe area: deferred, so it prints at screen size;
  // s = 1 keeps it fully drawn on frame 0 (this shot is under 1 s long)
  defer(() => {
    const TXT = 'unmute for 3 seconds';
    let sz = 80;
    // shrink only as far as needed so the tag stays inside x 60..940 (measured at print time)
    while (sz > 24 && typeW(TXT, sz) + sz * 1.2 > 880) sz -= 2;
    const half = (typeW(TXT, sz) + sz * 0.9) / 2;               // printTag box half-width
    printTag(TXT, clamp(470, 60 + half, 940 - half), 300, sz, { s: 1 });
  });
}

function cam_zoom(t) {
  return push(t, 0, 0.34, { z: 1.28, p: [540, 1020], to: [540, 980] });   // quick punch-in on the face
}

// 4-point twinkle (own keys so every wobbled shape carries the shot name)
const sa_sparkle = (x, y, s, key, tones) => {
  const tw = 0.55 + 0.45 * Math.sin(TT * 6.2 + x * 0.03 + y * 0.02);
  const star = (a) => [[-s * tw, 0], [0, -s * 0.2], [s * tw, 0], [0, s * 0.2]].map(([u, v]) => cueRp(x, y, u, v, a));
  fill(curvy(star(0)), tones || { yellow: 1 }, { key });
  fill(curvy(star(Math.PI / 2)), tones || { yellow: 1 }, { key: key + 'b' });
  fill(circ(x, y, s * 0.14 * (tw + 0.2)), {});
};

// ---------------------------------------------------------------- desk
function sceneDesk() {
  const t0 = E0, len = bt(3.6) - bt(0.5);
  const pct = lerp(0.12, 0.99, seg(TT - t0, 0, len));                  // bar creeps 12 -> 99 percent
  const blink = Math.floor(Math.max(0, TT - t0) / E8) % 2 === 0;      // cursor blinks on E8 steps
  const S = { teal: 0.5, pink: 0.12, yellow: 0.06 };                  // flat screen tone
  beginSheet();
  // ---- pale teal wall (coarse field)
  printed(PITCH.field, { full: true }, () => {
    fill(rect(-80, -80, W + 160, H + 160), { teal: lin(0, 0, 0, H, [[0, 0.4], [1, 0.24]]), pink: 0.06, yellow: 0.1 });
  });
  printed(PITCH.world, { shapes: true }, () => {
    // ---- the desk
    fill(rect(-80, 1040, W + 160, 34), { teal: 0.14, yellow: 0.18 });                 // picture rail
    fill(rect(-80, 1180, W + 160, 900), { yellow: 0.42, pink: 0.24, teal: 0.06 });    // desk top
    fill(rect(-80, 1180, W + 160, 26), { teal: 0.5, pink: 0.2, yellow: 0.3 });         // darker edge
    for (let y = 1300; y < H + 200; y += 90) line([[-60, y], [W + 60, y + 4]],
      { pink: 0.25, teal: 0.1 }, { w: 3, amt: 1, key: 'desk-wg' + y, knock: true });
    // the desk is empty: the ring a mug left behind is all that remains
    line(ringPts(758, 1330, 44), {}, { w: 7, amt: 1, knock: true, key: 'desk-ring' });
    // ---- wall: taped poster with a tick, the clock reading 3:07
    fill(hand(boxPts(96, 500, 200, 150), 'desk-poster', 1.2), {});
    line([[140, 560], [248, 556]], { pink: 0.5 }, { w: 8, amt: 1.5, key: 'desk-sqig1' });
    line([[150, 596], [230, 592]], { teal: 0.45 }, { w: 6, amt: 1.2, key: 'desk-sqig2' });
    cueTick(240, 574, 30, { key: 'desk-tick' });
    cueTape(196, 494, 90, 0.06);
    fill(hand(ellipsePts(860, 380, 98, 98, 0, 40), 'desk-clock-rim', 1), MIX.dark);
    fill(circ(860, 380, 88), {});
    const clAng = (h, m) => ((h % 12) + m / 60) / 12 * TAU;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      line([[860 + Math.cos(a) * 66, 380 + Math.sin(a) * 66], [860 + Math.cos(a) * 78, 380 + Math.sin(a) * 78]],
        MIX.dark, { w: 4, amt: 0.3, key: 'desk-clt' + i, knock: true });
    }
    line([[860, 380], [860 + Math.sin(clAng(3, 7)) * 46, 380 - Math.cos(clAng(3, 7)) * 46]],
      MIX.dark, { w: 9, amt: 0.4, key: 'desk-clh', knock: true });
    line([[860, 380], [860 + Math.sin(clAng(0, 7)) * 68, 380 - Math.cos(clAng(0, 7)) * 68]],
      MIX.dark, { w: 6, amt: 0.4, key: 'desk-clm', knock: true });
    const sa2 = (30 + Math.sin(TT * 2) * 2) / 60 * TAU;
    line([[860, 380], [860 + Math.sin(sa2) * 72, 380 - Math.cos(sa2) * 72]],
      { pink: 0.9 }, { w: 3, amt: 0.3, key: 'desk-cls', knock: true });
    fill(circ(860, 380, 8), MIX.dark);
    // ---- lamp (left), glow breathing
    fill(hand(ellipsePts(150, 1186, 76, 20, 0, 24), 'desk-lamp-base', 1), { teal: 0.45, pink: 0.12 });
    line([[150, 1180], [128, 960]], MIX.dark, { w: 10, amt: 0.6, key: 'desk-lamp-a1', knock: true });
    line([[128, 960], [216, 812]], MIX.dark, { w: 10, amt: 0.6, key: 'desk-lamp-a2', knock: true });
    fill(hand(ellipsePts(248, 796, 74, 42, 0.55, 24), 'desk-lamp-hd', 1), MIX.dark);
    fill(ell(248, 796, 64, 34, 0.55), { teal: 0.4, yellow: 0.3 });
    fill(circ(280, 900, 300), { yellow: rad(280, 890, 40, 340, [[0, 0.38 + 0.1 * Math.sin(TT * 2.1)], [1, 0]]) }, { over: true });
    for (let i = 0; i < 4; i++) {               // dust motes drifting in the light
      const mx = 220 + Math.sin(TT * 0.6 + i * 1.7) * 70 + i * 18;
      const my = 860 + ((i * 260 + TT * 60) % 260);
      fill(circ(mx, my, 5), { yellow: 0.55 }, { over: true });
    }
    // ---- a short stack of books (right)
    sa_book(792, 1144, 220, 42, 'desk-bk0', { pink: 0.45, teal: 0.1, yellow: 0.32 });
    sa_book(806, 1102, 196, 42, 'desk-bk1', { teal: 0.32, pink: 0.16, yellow: 0.16 });
    sa_book(822, 1064, 164, 38, 'desk-bk2', { pink: 0.28, yellow: 0.5, teal: 0.06 });
    // ---- laptop, facing us
    fill(hand(boxPts(268, 1128, 544, 64), 'desk-kb', 1), { teal: 0.5, pink: 0.22, yellow: 0.14 });
    for (let c = 0; c < 8; c++) fill(rrect(330 + c * 54, 1138, 40, 16, 3), { teal: 0.08, yellow: 0.12, pink: 0.04 });
    fill(rrect(540 - 55, 1162, 110, 20, 6), { teal: 0.1, yellow: 0.16 });
    fill(hand(boxPts(300, 610, 480, 520), 'desk-lid', 1), { teal: 0.4, pink: 0.14, yellow: 0.1 });
    rimLine(boxPts(300, 610, 480, 520), 'desk-lidr', { w: 7, amt: 1.2, rough: 0.45 });
    fill(rect(334, 642, 412, 456), S);          // flat screen
    line([[300, 610], [780, 610]], MIX.dark, { w: 6, amt: 0.5, key: 'desk-lidtop', knock: true });
    for (let i = 0; i < 4; i++) fill(rect(380, 692 + i * 18, 320 - i * 40, 6), { teal: 0.06 });   // doc rows
    if (blink) fill(rect(412, 676, 12, 40), {});                                                  // cursor
    // progress bar: track, creeping fill, percent read-out
    fill(hand(boxPts(380, 800, 320, 32), 'desk-bar', 1), {});
    rimLine(boxPts(380, 800, 320, 32), 'desk-barr', { w: 5, amt: 1, rough: 0.4 });
    fill(rect(385, 805, Math.max(2, 310 * pct), 22), { teal: 0.45, yellow: 0.4 });
    type(Math.round(pct * 100) + '%', 540, 890, 34, { yellow: 0.95 }, { key: 'desk-pct', align: 'center' });
    // ---- in the last 0.35 s Cue's eyes peek over the lid
    const pw = TT >= t0 + 1.75 ? EZ.back(clamp((TT - t0 - 1.75) / 0.25)) : 0;
    if (pw > 0.01) {
      clipTo(rect(-80, -80, W + 160, 690));     // only what is above the lid edge (y 610) shows
      const ey = 646 - pw * 50;
      const lk = [Math.sin(TT * 2.2) * 5, -3];
      for (const s of [-1, 1]) {
        const ex = 540 + s * 52;
        fill(ell(ex, ey, 40, 42), MIX.dark);
        fill(ell(ex, ey, 33, 35), {});
        fill(ell(ex + lk[0], ey + lk[1], 13, 14), MIX.dark);
        fill(circ(ex + lk[0] - 3, ey + lk[1] - 5, 4), {});
      }
      unclip();
    }
  });
  endSheet();
  // deferred small sheets: printed after the camera, at screen size
  defer(() => {
    const TXT2 = 'me locking in at 3pm';
    let szz = 66;
    // shrink only as far as needed so the tag spans x 70 .. 950 max (measured at print time)
    while (szz > 24 && typeW(TXT2, szz) + szz * 0.9 > 880) szz -= 2;
    printTag(TXT2, 70 + (typeW(TXT2, szz) + szz * 0.9) / 2, 330, szz, { s: 1 });
  });
  defer(() => {
    const TXT3 = 'wait for it';
    let sz3 = 110;
    // shrink only as far as needed so the card stays inside x 60..940 (measured at print time)
    while (sz3 > 24 && typeW(TXT3, sz3) + sz3 * 1.0 > 880) sz3 -= 2;
    printCard(TXT3, CX, 1300, sz3, { s: popS(1.2) });           // pop stays at 1.2 s absolute
  });
}

const sa_book = (x, y, w, h, key, tones) => {
  fill(hand(boxPts(x, y, w, h), key, 1), tones);
  for (let i = 1; i < 4; i++) fill(rect(x + w - 14, y + 6 + (h - 12) * (i / 4), 8, 3), {});
};

function cam_desk(t) {
  return push(t, bt(0.5), bt(3.6), { z: 1.25, p: [540, 1000], to: [540, 1000] });   // slow push-in
}

// ---------------------------------------------------------------- black
function sceneBlack() {
  beginSheet();
  printed(PITCH.field, { full: true }, () => {
    fill(rect(-80, -80, W + 160, H + 160), MIX.dark);
    specks(80, 80, W - 80, H - 80, 46, 'black-speck');    // single-ink dropouts in the dark
    // the dot blinks once: on for half an eighth, then off before the cut
    if (((TT - E0) / E8) % 1 < 0.5) fill(circ(540, 960, 15), {});
  });
  endSheet();
}
