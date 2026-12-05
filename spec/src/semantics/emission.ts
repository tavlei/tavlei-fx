// Emission rules shared by the runtimes (web: runtimes/web/src/modules/spawn-spread.ts, Unity: Core Emission.cs).

/**
 * Where the i-th of the n rate particles one step spawns sits on the emitter's path over that step: the fraction of the
 * way back from the emitter's position now to its position at the previous step (0 = now). The last one spawns at the
 * emitter, the others evenly behind it, so a fast emitter (a weapon tip) lays one step's particles along its path
 * instead of stacking them on one point (bead chains). Bursts are not spread: they fire at one instant.
 */
export function spawnSpread(i: number, n: number): number {
  return n > 1 ? (n - 1 - i) / n : 0;
}
