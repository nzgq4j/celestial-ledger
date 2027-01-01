// Recognises a shake of the phone from its motion readings. The readings stay in memory for a
// moment on the device; nothing is stored or sent.

/** Metres per second squared between two readings that count as a jolt. */
const JOLT = 11;
/** Jolts closer than this are one movement (ms). */
const GAP = 90;
/** Jolts needed, and how long they may take (ms). */
const NEEDED = 3, WITHIN = 900;
/** Rest after a shake (ms). */
const REST = 1200;

export interface Reading { x: number; y: number; z: number; at: number }

/** Returns a function that takes each reading and says whether it completes a shake. */
export function shakeDetector(): (r: Reading) => boolean {
  let last: Reading | null = null, jolts: number[] = [], rest = -Infinity;
  return r => {
    const before = last;
    last = r;
    if (!before || r.at < rest || Math.hypot(r.x - before.x, r.y - before.y, r.z - before.z) < JOLT) return false;
    if (jolts.length && r.at - jolts[jolts.length - 1] < GAP) return false;
    jolts = [...jolts.filter(t => r.at - t < WITHIN), r.at];
    if (jolts.length < NEEDED) return false;
    jolts = [];
    rest = r.at + REST;
    return true;
  };
}

type AskFirst = { requestPermission?: () => Promise<'granted' | 'denied'> };
const motion = (): (typeof DeviceMotionEvent & AskFirst) | null => (typeof DeviceMotionEvent === 'undefined' ? null : DeviceMotionEvent);

/**
 * iPhones and iPads ask the person before a page may read motion, and only after a tap. Some other
 * browsers offer the same call but send readings without it, so this only says that asking may help.
 */
export const mayNeedPermission = (): boolean => typeof motion()?.requestPermission === 'function' && matchMedia('(pointer: coarse)').matches;

export async function requestMotion(): Promise<boolean> {
  try { return (await motion()?.requestPermission?.()) === 'granted'; } catch { return false; }
}

/** Calls `onShake` for each shake, and `onReady` once when the device turns out to have a motion sensor. */
export function onShake(shaken: () => void, onReady: () => void): () => void {
  if (!motion()) return () => undefined;
  const detect = shakeDetector();
  let ready = false;
  const read = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x === null || a.y === null || a.z === null) return;
    if (!ready) { ready = true; onReady(); }
    if (detect({ x: a.x, y: a.y, z: a.z, at: performance.now() })) shaken();
  };
  window.addEventListener('devicemotion', read);
  return () => window.removeEventListener('devicemotion', read);
}
