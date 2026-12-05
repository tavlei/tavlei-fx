import type { ParticleSystem } from 'three.quarks';

type Spawner = { particleNum: number; spawn(count: number, ...rest: unknown[]): void };

/**
 * FXIR `maxParticles`: the most live particles an emitter holds. quarks has no cap (its buffers grow), so the web drew
 * more than the effect declared; Unity's ParticleSystem caps at main.maxParticles and drops the rest of an emit. Spawns
 * past the cap are dropped here the same way (rate and bursts, and sub emitters, all spawn through `spawn`).
 */
export function capParticles(sys: ParticleSystem, max: number): void {
  const s = sys as unknown as Spawner;
  const spawn = s.spawn.bind(s);
  s.spawn = (count, ...rest) => {
    const n = Math.min(count, max - s.particleNum);
    if (n > 0) spawn(n, ...rest);
  };
}
