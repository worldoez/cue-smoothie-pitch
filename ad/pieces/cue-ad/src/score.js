// SCORE BODY — CUE ad: sfx only (the brand song is the music bus). Helper signatures per kit/score-head.js.
// Timeline: head.html (13.958 s, BEAT 0.6752). Keep sfx modest: the vocal sits on top from 2.9 s.
  const T = TIMELINE, cu = T.cues;
  to = 's';
  // 0: glitch zap (pattern interrupt)
  noiseHit(0.0, 0.05, 'bandpass', 3200, 2, 0.16);
  sweep(0.02, 0.1, 0.02, 3200, 600);
  // desk: typing ticks on 8ths + riser, scratch, then silence until the boom
  for (let b = 0.5; b <= 3.0; b += 0.5) noiseHit(bt(b), 0.03, 'highpass', 4200, 1, 0.04, (Math.round(b * 2) % 2 ? -0.2 : 0.2));
  riser(bt(0.5), bt(3.45), 0.03);
  sweep(bt(3.45), bt(3.58), 0.03, 2400, 140);
  // BOOM
  sub(cu.boom, 0.55);
  noiseHit(cu.boom, 0.35, 'lowpass', 3500, 0.7, 0.16, 0, 0.3, 300);
  chime(cu.boom, [nz('D5'), nz('A5'), nz('D6')], 0.07);
  // word pops: a whoosh on the first word of each phrase, small plucks on the others
  [[cu.wordI, 'C4', 1], [cu.wordWant, 'E4', 0], [cu.wordCUE, 'G4', 0], [cu.youWord, 'D4', 1], [cu.youWant, 'E4', 0], [cu.youCUE, 'G4', 0]].forEach(([t, n, w]) => {
    if (w) sweep(t - 0.16, t, 0.014, 300, 1500);
    pluck(t, nz(n), 0.1, 0, 0.12, 2400, 0.1);
  });
  // layer drops: pitch-dropping blip + a little splash, each step higher
  ['G3', 'B3', 'D4', 'G4'].forEach((n, i) => {
    const t = cu['layer' + (i + 1)], f = nz(n);
    blip(t, f * 2, f * 0.8, 0.12, 0.09);
    noiseHit(t, 0.08, 'bandpass', 2800, 2, 0.04);
  });
  // reply slot blips
  blip(cu.reply, nz('A4'), nz('A4') * 1.1, 0.09, 0.06);
  blip(cu.reply + 0.13, nz('C5'), nz('C5') * 1.1, 0.09, 0.06);
  // flash stingers (ascending) + small whooshes
  [[cu.flash1, ['D5', 'Fs5', 'A5']], [cu.flash2, ['Fs5', 'A5', 'D6']], [cu.flash3, ['A5', 'D6', 'Fs5']]].forEach(([t, ns]) => {
    sweep(t - 0.12, t, 0.012, 3000, 900);
    ns.forEach((n, i) => pluck(t + i * 0.012, nz(n), 0.07, (i - 1) * 0.25, 0.14, 3200, 0.2));
  });
  pluck(cu.too, nz('A4'), 0.07, 0, 0.08, 2200, 0.1);
  // slurp then gulp
  sweep(cu.sip, cu.sip + 0.26, 0.016, 300, 2400);
  sweep(cu.sip + 0.26, cu.sip + 0.52, 0.014, 2400, 380);
  blip(cu.sip + 0.56, nz('G3'), nz('G3') * 0.7, 0.12, 0.1);
  // logo slam (quieter than the boom), ends before the hard cut
  sub(cu.logo, 0.3);
  chime(cu.logo, [nz('D5'), nz('A5')], 0.05);
