import { describe, expect, it } from 'vitest';
import { capsule, carried, carry, reachSteps, stretchedLength, type Vec3 } from '../src/index';

/** [tail, head] of a stretched band along +x (head at the particle, semantics/render.ts). */
const along = (head: Vec3, size: number, speed: number, stretch: number): [number, number] =>
  [head[0] - stretchedLength(size, speed, stretch), head[0]];

describe('bands helpers', () => {
  it('reachSteps: a carrier fires before its last step moves it (summed age, spec/test-vectors/death.json)', () => {
    expect(reachSteps(0.05)).toBe(2);
    expect(reachSteps(0.1)).toBe(6);
    expect(reachSteps(0.2)).toBe(12);
  });

  it('carry and carried are inverse', () => {
    const v = carry([0.3, 1, -0.6], 0.05);
    carried(v, 0.05).forEach((x, i) => expect(x).toBeCloseTo([0.3, 1, -0.6][i]!, 12));
  });

  it('capsule: bands of any width from one stroke are concentric', () => {
    const a: Vec3 = [0, 0, 0], b: Vec3 = [1, 0, 0];
    const band = (w: number, reach?: number) => {
      const c = capsule(a, b, w, { drift: 0.1, reach });
      return along(c.head, w, Math.hypot(...c.velocity), c.stretch);
    };
    const [ot, oh] = band(0.22), [bt, bh] = band(0.13);
    expect(oh - bh).toBeCloseTo((0.22 - 0.13) / 2, 12); // the outline reaches past the body at the head ...
    expect(bt - ot).toBeCloseTo((0.22 - 0.13) / 2, 12); // ... and by the same amount at the tail
    for (const w of [0.22, 0.13, 0.06]) expect(band(w, 0)).toEqual([expect.closeTo(0, 12), expect.closeTo(1, 12)]);
  });

  it('negative control: bands born at one point with one stretch share the head end', () => {
    const [ot, oh] = along([1, 0, 0], 0.22, 0.1, 8), [bt, bh] = along([1, 0, 0], 0.13, 0.1, 8);
    expect(oh).toBe(bh); // no outline past the head
    expect(bt - ot).toBeCloseTo(0.09, 12); // all of it at the tail: the outline sits on one side
  });
});
