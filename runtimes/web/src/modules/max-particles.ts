import type { ParticleSystem } from 'three.quarks';

type EmissionState = { isBursting: boolean; waitEmiting: number };
type Spawner = { particleNum: number; emissionState: EmissionState; spawn(count: number, ...rest: unknown[]): void };

/**
 * FXIR `maxParticles`: the most live particles an emitter holds. quarks has no cap (its buffers grow), so the web drew
 * more than the effect declared; Unity's ParticleSystem caps at main.maxParticles and drops the rest of an emit. Spawns
 * past the cap are dropped here the same way (rate and bursts, and sub emitters, all spawn through `spawn`).
 *
 * A rate particle the cap drops stays owed (at most one): quarks has already taken it off its accumulator, so without
 * this an emitter whose burst refills the cap at every loop wrap lost its rate particle at every wrap and never spawned
 * one again (a rate 0.5 loop "stopped after its first particle"). The owed particle spawns at the first step a slot is
 * free (spec/test-vectors/emission.json; Unity: Core Emission.Step with `free`).
 */
export function capParticles(sys: ParticleSystem, max: number): void {
  const s = sys as unknown as Spawner;
  const spawn = s.spawn.bind(s);
  s.spawn = (count, ...rest) => {
    const n = Math.min(count, max - s.particleNum);
    if (n > 0) spawn(n, ...rest);
    const state = rest[0] as EmissionState | undefined;
    // the system's own rate spawn (bursts set isBursting; sub emitters pass their own emission state)
    if (count > Math.max(0, n) && state === s.emissionState && !state.isBursting) state.waitEmiting += 1;
  };
}
