// SCORE BODY — sfx only (all on the sfx bus, `to = "s"`); the song is on the music bus.
// Grid: BEAT = 0.6752 s (88.86 BPM). Cue map lives in head.html: TIMELINE.cues.
// Sfx are accents over an 89 BPM vibraphone: modest gains, only the boom is loud.
  const T = TIMELINE, cu = T.cues;
  to = "s";

  // ------------------------------------------------------------------
  // 0.00 — tiny glitch-zap on the very first frame
  // ------------------------------------------------------------------
  noiseHit(0, { gain: 0.18, dur: 0.045 });

  // ------------------------------------------------------------------
  // bt(0.75)..bt(3.85) — anticipation: soft laptop typing ticks every 8th
  //                        + a rising riser 600 Hz -> 4000 Hz, ending bt(3.5)
  // ------------------------------------------------------------------
  for (let b = 0.75; b <= 3.85; b += 0.5) {
    noiseHit(bt(b), { gain: 0.05, dur: 0.03 });           // typing tick
  }
  riser(bt(0.75), { from: 600, to: 4000, dur: bt(3.5) - bt(0.75), gain: 0.14 });

  // ------------------------------------------------------------------
  // bt(3.5) — record-scratch: noise sweep falling, 0.1 s
  // ------------------------------------------------------------------
  sweep(bt(3.5), { from: 2400, to: 140, dur: 0.1, gain: 0.16 });

  // bt(3.6)..bt(4.0) — total sfx silence (nothing scheduled)

  // ------------------------------------------------------------------
  // bt(4) — BOOM: the loudest sfx of the piece
  // ------------------------------------------------------------------
  sub(cu.boom, { f: 46, dur: 0.5, gain: 0.85 });
  noiseHit(cu.boom, { gain: 0.5, dur: 0.22 });            // crash
  chime(cu.boom, nz('D6'), { dur: 0.35, gain: 0.38 });    // bright stab

  // ------------------------------------------------------------------
  // bt(4) 'I want CUE' / bt(8) 'you want CUE': whoosh + pop, tick on word 2
  // ------------------------------------------------------------------
  const words = [[cu.iCUE, 'C5'], [cu.youCUE, 'E5']];
  for (const [t, note] of words) {
    sweep(t, { from: 1600, to: 260, dur: 0.16, gain: 0.1 }); // whoosh
    pluck(t, nz(note), { dur: 0.09, gain: 0.2 });            // short pop
    noiseHit(t + E8, { gain: 0.06, dur: 0.03 });             // small tick
  }

  // ------------------------------------------------------------------
  // cues.layer1..4 — wet bloop/drop, each a bit higher than the last
  // ------------------------------------------------------------------
  const layerNotes = ['C4', 'D4', 'E4', 'G4'];
  [[cu.layer1, 0], [cu.layer2, 1], [cu.layer3, 2], [cu.layer4, 3]].forEach(([t, i]) => {
    const f = nz(layerNotes[i]);
    pluck(t, f, { dur: 0.16, gain: 0.16 });                          // bloop body
    sweep(t, { from: f * 2.2, to: f * 0.8, dur: 0.09, gain: 0.07 }); // drop-in pitch bend
    noiseHit(t, { gain: 0.04, dur: 0.05 });                          // tiny splash
  });

  // ------------------------------------------------------------------
  // bt(12) — soft rising blip pair (someone's typing back)
  // ------------------------------------------------------------------
  blip(bt(12), nz('A4'), { dur: 0.09, gain: 0.12 });
  blip(bt(12) + 0.14, nz('C5'), { dur: 0.09, gain: 0.12 });
  // bt(12.5)..bt(15.5) — faint blinking dot every beat (the reply gap)
  for (let b = 12.5; b <= 15.5; b += 1) {
    blip(bt(b), nz('D4'), { dur: 0.06, gain: 0.05 });
  }
  // bt(15.7) — short rising sweep into the flashes
  sweep(bt(15.7), { from: 500, to: 2600, dur: bt(16) - bt(15.7), gain: 0.13 });

  // ------------------------------------------------------------------
  // cues.flash1/2/3 — snappy pluck chords, ascending roots, + whoosh
  // ------------------------------------------------------------------
  const flashChords = [
    [cu.flash1, ['D5', 'Fs5', 'A5']],
    [cu.flash2, ['Fs5', 'A5', 'Cs6']],
    [cu.flash3, ['A5', 'Cs6', 'E6']],
  ];
  for (const [t, notes] of flashChords) {
    sweep(t - 0.12, { from: 3000, to: 900, dur: 0.11, gain: 0.09 }); // whoosh in
    for (const nName of notes) pluck(t, nz(nName), { dur: 0.14, gain: 0.11 });
  }

  // ------------------------------------------------------------------
  // cues.sip — slurp: bandpassed noise sweep up then down, then a gulp blip
  // ------------------------------------------------------------------
  sweep(cu.sip, { from: 320, to: 2200, dur: 0.25, gain: 0.12 });
  sweep(cu.sip + 0.25, { from: 2200, to: 480, dur: 0.25, gain: 0.1 });
  blip(cu.sip + 0.55, nz('G3'), { dur: 0.12, gain: 0.14 });  // gulp

  // ------------------------------------------------------------------
  // cues.logo — slam (quieter than the boom); everything stops by the cut (14.85 s)
  // ------------------------------------------------------------------
  sub(cu.logo, { f: 55, dur: 0.22, gain: 0.4 });
  chime(cu.logo, nz('D5'), { dur: 0.22, gain: 0.22 });
