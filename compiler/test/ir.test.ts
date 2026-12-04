import * as spec from '@tavlei-fx/spec';
import { describe, expect, it } from 'vitest';
import { add, c, fbm, ihash, input, linearize, lit, mul, sample, swizzle, typeOf, valueNoise, vec } from '../src/ir';

/** Independent BigInt port of the T5 hash rule, to catch a wrong 32-bit trick in `ihash`. */
function ihashBig(x: number, y: number, seed: number): number {
  const M = 2n ** 32n;
  let h = (BigInt(x) * 374761393n + BigInt(y) * 668265263n + BigInt(seed) * 2246822519n) % M;
  h = ((h ^ (h >> 13n)) * 1274126177n) % M;
  h ^= h >> 16n;
  return Number(h) / 2 ** 32;
}

describe('expression IR', () => {
  it('typeOf broadcasts scalars and rejects mismatched vectors', () => {
    expect(typeOf(mul(input('uv'), c(2)))).toBe(2);
    expect(typeOf(add(c(1), swizzle(input('color'), 'rgb')))).toBe(3);
    expect(typeOf(vec(input('uv'), c(0, 1)))).toBe(4);
    expect(() => typeOf(add(input('uv'), swizzle(input('color'), 'rgb')))).toThrow(/2-component and a 3-component/);
    expect(() => typeOf(swizzle(input('uv'), 'z'))).toThrow(/reads past/);
    expect(() => typeOf(sample('base', c(1)))).toThrow(/vec2 uv/);
  });

  it('linearize names shared subexpressions once, children first; samples and noise are always temps', () => {
    const n = valueNoise(input('uv'), c(1), c(0));
    const shared = mul(n, c(2));
    const { temps, names } = linearize([add(shared, shared), sample('base', input('uv'))]);
    expect(temps.map((t) => t.expr)).toEqual([n, shared, expect.objectContaining({ op: 'sample' })]);
    expect(names.get(shared)).toBe('t1');
  });

  it('lit always writes a decimal point', () => {
    expect([1, 0.5, -2, 1e-5].map(lit)).toEqual(['1.0', '0.5', '-2.0', '0.00001']);
  });

  it('ihash equals the BigInt reference of the T5 rule', () => {
    for (const [x, y, s] of [[0, 0, 0], [7, 3, 0], [1, 6, 42], [5, 5, 4294967295], [3, 0, 2246822519]] as const)
      expect(ihash(x, y, s)).toBe(ihashBig(x, y, s));
  });

  it('fbm with one octave equals the lattice hash at lattice points and tiles with period 1', () => {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j += 3) {
        expect(fbm(i / 8, j / 8, 1, 5)).toBeCloseTo(ihash(i, j, 5), 12);
      }
    for (const [u, v] of [[0.13, 0.71], [0.5, 0.25], [0.99, 0.01]])
      for (const oct of [1, 2, 3, 4]) {
        expect(fbm(u!, v!, oct, 3)).toBeCloseTo(fbm(u! + 1, v! - 2, oct, 3), 9);
      }
  });

  it('fbm octaves change the value and stay in 0..1', () => {
    const a = fbm(0.37, 0.61, 1, 0);
    const b = fbm(0.37, 0.61, 4, 0);
    expect(a).not.toBeCloseTo(b, 6);
    for (let k = 0; k < 50; k++) {
      const x = fbm(k * 0.173, k * 0.311, 1 + (k % 4), k);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  // Live once T5 lands the `noise` procedural texture (detected by its `mulberry32` export). T5 samples pixel x at
  // uv = x / size, so lattice point i sits at pixel i * size / 8.
  it.skipIf(!('mulberry32' in spec))('valueNoise CPU equals the T5 noise texture bytes at lattice points', () => {
    const size = 64;
    const tex = (spec.proceduralTexture as (n: string, s: number) => Uint8Array)('noise', size);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const byte = tex[j * (size / 8) * size + i * (size / 8)]!;
        expect(Math.abs(byte - Math.round(fbm(i / 8, j / 8, 1, 0) * 255))).toBeLessThanOrEqual(1);
      }
  });
});
