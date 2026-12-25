let ac: AudioContext | null = null;
/** Tiny synth beeps (no audio files needed). Swap for Howler + real assets later. */
export function sfx(freq: number, dur = 0.08, type: OscillatorType = 'sine', vol = 0.07) {
  try {
    ac = ac || new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  } catch { /* audio unavailable */ }
}
