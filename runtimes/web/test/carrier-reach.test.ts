// spec/src/bands.ts `carried` / `carry` against three.quarks (the web reference): where a carrier's death sub emitter
// is born. A carrier fires before its last step moves it, so `offset / life` falls short (0.05 s: 2 of 3 steps).
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ParticleSystem } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { carried, carry, type Vec3 } from '../../../spec/src/bands';
import { toQuarksConfig } from '../src/quarks-map';
import { getTextures } from '../src/textures';
import { wireSubEmitters } from '../src/modules/sub-emitters';
import effect from '../../../spec/test-vectors/semantics-effect.json';

const base = (effect as unknown as Fxir).emitters[0]!;
const DT = 1 / 60;

/** Position where quarks births the death sub emitter of one carrier (velocity, gravity, life) born at the origin. */
function quarksFire(velocity: Vec3, life: number, gravity = 0): Vec3 {
  const point = { type: 'point' as const };
  const parent = { ...base, id: 'carrier', rate: 0, loop: false, bursts: [{ time: 0, count: 1 }], lifetime: life, speed: 0,
    velocity, gravity, shape: point, space: 'world', subEmitters: [{ trigger: 'death', emitter: 'kid' }] } as Emitter;
  const kid = { ...base, id: 'kid', sub: true, rate: 0, loop: false, bursts: [{ time: 0, count: 1 }], lifetime: 5, speed: 0,
    velocity: [0, 0, 0], gravity: 0, shape: point, space: 'world', subEmitters: undefined } as Emitter;
  const make = (e: Emitter) => {
    const p = toQuarksConfig(e, base.colorOverLifetime, getTextures());
    p.duration = 10;
    if (e.sub) p.onlyUsedByOther = true;
    return new ParticleSystem(p);
  };
  const systems = [make(parent), make(kid)];
  wireSubEmitters({ emitters: [parent, kid] } as unknown as Fxir, systems);
  const scene = new THREE.Scene();
  for (const s of systems) scene.add(s.emitter);
  type Live = { update(dt: number): void; particleNum: number; particles: { position: THREE.Vector3 }[] };
  const [a, b] = systems as unknown as Live[];
  for (let n = 0; n < 1000; n++) {
    a!.update(DT);
    b!.update(DT);
    if (b!.particleNum > 0) return b!.particles[0]!.position.toArray() as Vec3;
  }
  throw new Error('the carrier never fired');
}

const near = (a: Vec3, b: Vec3) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, 6));

describe('carrier reach (spec/src/bands.ts)', () => {
  for (const life of [0.05, 0.06, 0.1, 0.2, 0.33])
    it(`carry lands a ${life} s carrier on its offset`, () => near(quarksFire(carry([0.4, -0.3, 0.2], life), life), [0.4, -0.3, 0.2]));

  it('carried follows gravity (the summon/rise rider apex)', () => {
    const v: Vec3 = [0, 8.2, 0];
    near(quarksFire(v, 8.2 / 29.3, 29.3), carried(v, 8.2 / 29.3, 29.3));
  });

  it('negative control: offset / life falls short for a 0.05 s carrier', () => {
    const y = quarksFire([0, 1 / 0.05, 0], 0.05)[1];
    expect(y).toBeCloseTo(2 / 3, 6);
  });
});
