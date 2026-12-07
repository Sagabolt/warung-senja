// Warung Senja — tiny WebAudio synth. No audio files: every sound is an
// oscillator (or filtered noise) shaped in code. Lazy: the context is only
// created after a user gesture, so autoplay rules never block the game.
export function createSound() {
  let ctx = null;
  let muted = false;
  try { muted = window.localStorage.getItem('warung-senja.muted') === '1'; } catch { /* storage off */ }

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slide = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // Pentatonic pluck, the game's signature sound.
  function pluck(freq, delay = 0) { tone(freq, 0.5, 'triangle', 0.1, delay); tone(freq * 2, 0.25, 'sine', 0.04, delay); }

  return {
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      try { window.localStorage.setItem('warung-senja.muted', muted ? '1' : '0'); } catch { /* ignore */ }
      return muted;
    },
    unlock() { ensure(); },
    click() { tone(660, 0.08, 'sine', 0.06); },
    pickup() { pluck(523.25); pluck(783.99, 0.09); },
    success() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, i * 0.09)); },
    coin() { tone(1318.5, 0.12, 'sine', 0.1); tone(1760, 0.3, 'sine', 0.08, 0.08); },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => pluck(f, i * 0.12));
      tone(130.81, 1.4, 'triangle', 0.07, 0.1);
    },
    error() { tone(220, 0.18, 'sawtooth', 0.05, 0, -60); },
    play(name) {
      if (name === 'pickup') this.pickup();
      else if (name === 'success') this.success();
      else if (name === 'coin') this.coin();
      else if (name === 'win') this.win();
      else this.click();
    },
  };
}
