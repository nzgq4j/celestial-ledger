// The sounds of Ask the Atlas, made on the device from tones and noise: a knock, the liquid going
// round with small bubbles, and a chime as the answer settles.
import { REVEAL } from './motion';

const KEY = 'atlas-sound';
const LEVEL = 0.8;

/** Writes one question's sounds to `out`, starting at `t0`. */
export function score(ac: BaseAudioContext, out: AudioNode, t0: number): void {
  const tone = (f: number, at: number, peak: number, rise: number, fall: number, to?: number) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + rise + fall);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + rise);
    g.gain.exponentialRampToValueAtTime(1e-4, at + rise + fall);
    o.connect(g).connect(out);
    o.start(at); o.stop(at + rise + fall + 0.05);
  };
  tone(150, t0, 0.34, 0.004, 0.2, 70);
  tone(410, t0, 0.06, 0.002, 0.09, 300);

  const noise = ac.createBuffer(1, Math.round(ac.sampleRate * 2.9), ac.sampleRate), d = noise.getChannelData(0);
  let w = 0;
  for (let i = 0; i < d.length; i++) { w = w * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = w; }
  const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.1;
  f.frequency.setValueAtTime(260, t0);
  for (let k = 1; k <= 8; k++) f.frequency.linearRampToValueAtTime((k % 2 ? 620 : 300) * (1 - k * 0.055), t0 + k * 0.33);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(0.55, t0 + 0.25);
  g.gain.linearRampToValueAtTime(0.3, t0 + 1.4);
  g.gain.linearRampToValueAtTime(0, t0 + 2.8);
  n.connect(f).connect(g).connect(out);
  n.start(t0);
  for (let k = 0; k < 11; k++) {
    const pitch = 300 + Math.random() * 420;
    tone(pitch, t0 + 0.35 + 1.9 * Math.random(), 0.035 + 0.04 * Math.random(), 0.012, 0.07 + 0.05 * Math.random(), pitch * 1.9);
  }
  for (const [k, pitch] of [[0, 523.25], [0.09, 783.99], [0.18, 1046.5]])
    for (const [m, a] of [[1, 1], [2.01, 0.28], [3.02, 0.1]]) tone(pitch * m, t0 + REVEAL - 0.55 + k, 0.085 * a, 0.012, 2.2 / m);
}

export const soundOn = (): boolean => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };

/** One player for the screen. `stop` silences it when the screen closes. */
export function createSound() {
  let ac: AudioContext | null = null, level: GainNode | null = null, loud = soundOn();
  return {
    set(on: boolean) {
      loud = on;
      if (ac && level) level.gain.setTargetAtTime(on ? LEVEL : 0, ac.currentTime, 0.03);
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not kept on this device */ }
    },
    play() {
      if (!loud) return;
      try {
        if (!ac) { ac = new AudioContext(); level = ac.createGain(); level.gain.value = LEVEL; level.connect(ac.destination); }
        const a = ac, out = level!, asked = performance.now();
        // A browser may hold sound back until the first tap; a shake before it then stays silent.
        void a.resume().then(() => { if (performance.now() - asked < 400 && a.state === 'running') score(a, out, a.currentTime + 0.02); }, () => undefined);
      } catch { /* no sound on this device */ }
    },
    stop() { void ac?.close().catch(() => undefined); ac = null; level = null; },
  };
}
