/** Pure maths behind the scroll-scrubbed frame sequence (components/three/ScrubSequence). */

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** How far a tall section has travelled past a viewport-high pinned child: 0 when it pins, 1 when it lets go. */
export function pinProgress(rect: { top: number; height: number }, viewport: number): number {
  const travel = rect.height - viewport;
  if (travel <= 0) return 1;
  return clamp01(-rect.top / travel) || 0;
}

/** Frame for a progress value. `hold` is the share of the scroll that rests on the first and on the last frame. */
export function frameAt(progress: number, count: number, hold = 0): number {
  const moving = clamp01((progress - hold) / (1 - 2 * hold));
  return Math.round(moving * (count - 1));
}

/** Every frame once, both ends first, then halving the gaps: scrubbing works long before all frames are in. */
export function loadOrder(count: number): number[] {
  const last = count - 1;
  const order = new Set([0, last]);
  for (let step = 2 ** Math.ceil(Math.log2(count)); step >= 1; step /= 2) {
    for (let frame = 0; frame <= last; frame += step) order.add(frame);
  }
  return [...order];
}

export function nearestLoaded(loaded: ReadonlySet<number>, target: number): number | null {
  if (loaded.has(target)) return target;
  let best: number | null = null;
  for (const frame of loaded) {
    if (best === null || Math.abs(frame - target) < Math.abs(best - target)) best = frame;
  }
  return best;
}
