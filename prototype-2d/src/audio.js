// Procedural Web Audio storybook foley + soft rain ambience
(function (global) {
  const AUDIO = { ctx: null, muted: false, rainGain: null, rainStarted: false };

  AUDIO.unlock = function () {
    if (!AUDIO.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      AUDIO.ctx = new AC();
    }
    if (AUDIO.ctx.state === "suspended") AUDIO.ctx.resume().catch(() => {});
  };

  AUDIO.setMuted = function (m) {
    AUDIO.muted = m;
    if (AUDIO.rainGain && AUDIO.ctx) {
      AUDIO.rainGain.gain.setTargetAtTime(m ? 0 : 0.032, AUDIO.ctx.currentTime, 0.14);
    }
  };

  AUDIO.setRain = function (active) {
    if (!AUDIO.ctx) return;
    if (active && !AUDIO.rainStarted) {
      const len = AUDIO.ctx.sampleRate * 2;
      const buf = AUDIO.ctx.createBuffer(1, len, AUDIO.ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03;
        d[i] = last * 2.2;
      }
      const src = AUDIO.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const flt = AUDIO.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = 1100;
      flt.Q.value = 0.7;
      const g = AUDIO.ctx.createGain();
      g.gain.value = 0;
      src.connect(flt); flt.connect(g); g.connect(AUDIO.ctx.destination);
      src.start();
      AUDIO.rainGain = g;
      AUDIO.rainStarted = true;
    }
    if (AUDIO.rainGain) {
      AUDIO.rainGain.gain.setTargetAtTime(active && !AUDIO.muted ? 0.032 : 0, AUDIO.ctx.currentTime, 0.25);
    }
  };

  function tone(f0, f1, dur, type = "sine", vol = 0.07, delay = 0) {
    if (AUDIO.muted || !AUDIO.ctx) return;
    const now = AUDIO.ctx.currentTime + delay;
    const o = AUDIO.ctx.createOscillator();
    const g = AUDIO.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, now);
    if (f1 != null) o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(AUDIO.ctx.destination);
    o.start(now); o.stop(now + dur + 0.02);
  }

  function noise(dur, freq, vol = 0.04) {
    if (AUDIO.muted || !AUDIO.ctx) return;
    const len = Math.floor(AUDIO.ctx.sampleRate * dur);
    const buf = AUDIO.ctx.createBuffer(1, len, AUDIO.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = AUDIO.ctx.createBufferSource();
    s.buffer = buf;
    const f = AUDIO.ctx.createBiquadFilter();
    f.type = "highpass"; f.frequency.value = freq;
    const g = AUDIO.ctx.createGain();
    g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(AUDIO.ctx.destination);
    s.start();
  }

  AUDIO.play = function (k) {
    if (AUDIO.muted || !AUDIO.ctx) return;
    switch (k) {
      case "swing": noise(0.1, 900, 0.04); tone(320, 145, 0.1, "triangle", 0.045); break;
      case "hit": tone(195, 92, 0.08, "triangle", 0.075); noise(0.05, 620, 0.03); break;
      case "purify":
        tone(523, 523, 0.11, "sine", 0.055);
        tone(659, 659, 0.12, "sine", 0.055, 0.045);
        tone(784, 988, 0.18, "sine", 0.055, 0.09);
        break;
      case "heal":
        tone(440, 554, 0.16, "sine", 0.055);
        tone(659, 880, 0.24, "sine", 0.05, 0.08);
        break;
      case "arrow": tone(540, 290, 0.09, "triangle", 0.055); break;
      case "dodge": noise(0.08, 1200, 0.03); tone(270, 170, 0.08, "sine", 0.03); break;
      case "pickup": tone(698, 932, 0.1, "sine", 0.055); break;
      case "rare": [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, "triangle", 0.055, i * 0.055)); break;
      case "levelup": [523, 659, 784, 988, 1046].forEach((f, i) => tone(f, f, 0.25, "sine", 0.06, i * 0.06)); break;
      case "ui": tone(540, 630, 0.05, "sine", 0.03); break;
      case "hurt": tone(155, 88, 0.12, "sawtooth", 0.04); break;
    }
  };

  global.AUDIO = AUDIO;
})(window);
