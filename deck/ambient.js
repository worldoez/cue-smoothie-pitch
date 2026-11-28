/* Synth section loops (deck v3). Used by audio.js ONLY when assets/audio/loop-<stage>.mp3 is missing,
   so the talk has a gentle, different mood per section before the team adds real tracks.
   Web Audio: a slow chord pad + soft plucks + an optional noise bed (rain / shaker / brush). Very quiet by design. */
(function () {
  let ac = null, master = null, timer = null, nextT = 0, stepN = 0, cur = null, vol = 0.2, muted = false, noiseBuf = null;
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // chords as semitone offsets from root; pat = which chord-tone index to pluck on each eighth (-1 rest)
  const CFG = {
    plant:   { bpm: 70, root: 60, ch: [[0, 4, 7, 12], [5, 9, 12, 16], [7, 11, 14, 19], [0, 4, 7, 12]], pat: [0, -1, 2, -1, 1, -1, 3, -1], wave: "triangle", pad: "sine" },
    water:   { bpm: 62, root: 57, ch: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [7, 10, 14, 17]], pat: [2, -1, -1, 1, -1, 3, -1, -1], wave: "sine", pad: "sine", bed: "rain" },
    harvest: { bpm: 84, root: 62, ch: [[0, 4, 7, 11], [7, 11, 14, 17], [9, 12, 16, 19], [5, 9, 12, 16]], pat: [0, 1, 2, 1, 3, 2, 1, 2], wave: "triangle", pad: "triangle" },
    blend:   { bpm: 100, root: 60, ch: [[0, 4, 7, 12], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 19]], pat: [0, -1, 1, -1, 2, 1, -1, 3], wave: "square", pad: "triangle", bed: "shaker", bass: true },
    pour:    { bpm: 56, root: 55, ch: [[0, 7, 12, 16], [5, 12, 16, 19], [0, 7, 12, 16], [7, 14, 19, 23]], pat: [3, -1, -1, -1, 2, -1, -1, -1], wave: "sine", pad: "sine" },
    serve:   { bpm: 78, root: 60, ch: [[0, 4, 7, 11], [2, 5, 9, 12], [4, 7, 11, 14], [2, 5, 9, 12]], pat: [-1, 1, -1, 2, -1, 3, 1, -1], wave: "triangle", pad: "sine", bed: "brush" }
  };
  function ctx() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3;
      master = ac.createGain(); master.gain.value = 0; master.connect(comp).connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(type, f, t, a, d, peak) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, peak, d); o.connect(g).connect(master); o.start(t); o.stop(t + a + d + 0.05); }
  function noise(t, dur, peak, type, freq) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; env(g, t, 0.01, peak, dur); s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  function schedule(c, t, s) {
    const e = 60 / c.bpm / 2, bar = Math.floor(s / 8) % 4, i = s % 8, chord = c.ch[bar];
    if (i === 0) chord.slice(0, 3).forEach(m => tone(c.pad, N(c.root + m - 12), t, 0.5, e * 8.5, 0.03));
    const k = c.pat[i]; if (k >= 0) tone(c.wave, N(c.root + chord[k] + 12), t, 0.01, e * 2.4, c.wave === "square" ? 0.018 : 0.05);
    if (c.bass && i % 4 === 0) tone("sine", N(c.root + chord[0] - 24), t, 0.01, e * 3, 0.09);
    if (c.bed === "shaker" && i % 2 === 1) noise(t, 0.06, 0.03, "highpass", 6000);
    if (c.bed === "brush" && i % 2 === 0) noise(t, 0.16, 0.022, "bandpass", 4200);
    if (c.bed === "rain" && i === 0) noise(t, e * 8, 0.035, "lowpass", 1800);
  }
  function tick() { const c = cur; if (!c) return; const e = 60 / c.bpm / 2; while (nextT < ac.currentTime + 0.2) { schedule(c, nextT, stepN); nextT += e; stepN++; } }
  function apply() { if (master) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(muted ? 0.0001 : vol * 1.6, ac.currentTime, 0.4); } }

  window.Ambient = {
    has: (key) => !!CFG[key],
    start(key, v) {
      if (!CFG[key]) { this.stop(); return; }
      vol = v == null ? 0.2 : v;
      if (cur === CFG[key] && timer) { apply(); return; }
      try { ctx(); } catch (e) { return; }
      cur = CFG[key]; stepN = 0; nextT = ac.currentTime + 0.1;
      if (!timer) timer = setInterval(tick, 50);
      master.gain.setValueAtTime(0.0001, ac.currentTime); apply();
    },
    stop() { cur = null; if (timer) { clearInterval(timer); timer = null; } if (master && ac) master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.2); },
    mute(m) { muted = !!m; apply(); },
    vol(v) { vol = v; apply(); }
  };
})();
