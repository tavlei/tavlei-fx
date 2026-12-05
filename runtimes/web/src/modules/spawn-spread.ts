import type * as THREE from 'three';
import type { ParticleSystem } from 'three.quarks';
import { spawnSpread } from '@tavlei-fx/spec';

type State = { isBursting: boolean; previousWorldPos?: THREE.Vector3 };
type Spawner = {
  particleNum: number;
  particles: { position: THREE.Vector3 }[];
  emissionState: State;
  worldSpace: boolean;
  rendererEmitterSettings: { followLocalOrigin?: boolean };
  spawn(count: number, ...rest: unknown[]): void;
};

/**
 * quarks spawns all the rate particles of one step at the emitter's position at the step start, so a fast world-space
 * emitter (a weapon tip at rate 240: four per step) stacked each step's particles on one point and drew bead chains.
 * Here the i-th of the n rate particles of a step moves back along the emitter's path since the previous step by
 * `spawnSpread(i, n)` of it (spec/src/semantics/emission.ts; Unity: FxHandle). A still emitter, one particle per step,
 * bursts, local-space systems (their particles ride the emitter) and trails that follow their origin are unchanged.
 * Wrap after `capParticles`, so only the particles the cap let through are spread.
 */
export function spreadSpawns(sys: ParticleSystem): void {
  const s = sys as unknown as Spawner;
  if (!s.worldSpace || s.rendererEmitterSettings.followLocalOrigin) return;
  const spawn = s.spawn.bind(s);
  s.spawn = (count, ...rest) => {
    const before = s.particleNum;
    spawn(count, ...rest);
    const n = s.particleNum - before;
    const state = rest[0] as State | undefined;
    const matrix = rest[1] as THREE.Matrix4 | undefined;
    const prev = state?.previousWorldPos;
    if (n < 2 || state !== s.emissionState || state.isBursting || !prev || !matrix) return;
    const e = matrix.elements;
    const dx = prev.x - e[12]!;
    const dy = prev.y - e[13]!;
    const dz = prev.z - e[14]!;
    if (dx === 0 && dy === 0 && dz === 0) return;
    for (let i = 0; i < n; i++) {
      const f = spawnSpread(i, n);
      const p = s.particles[before + i]!.position;
      p.x += dx * f;
      p.y += dy * f;
      p.z += dz * f;
    }
  };
}
