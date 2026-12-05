import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { anchorPosition, blendPixel, hitTime, phaseAt, proceduralTexture, quadSide, textureAnisotropy, spawnSpread, stretchedLength, validateFxir, type Fxir } from '../src/index';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const vectors = JSON.parse(readFileSync(here('../test-vectors/semantics.json'), 'utf8'));
const r = validateFxir(JSON.parse(readFileSync(here(`../test-vectors/${vectors.effect}`), 'utf8')));
if (!r.ok) throw new Error(r.errors.join('\n'));
const fx: Fxir = r.fx;
const tol: number = vectors.positionTolerance;

describe('shared semantics vectors', () => {
  vectors.cases.forEach((c: any, i: number) => {
    it(`${i}: ${c.kind} ${c.name ?? c.t ?? ''}`, () => {
      if (c.kind === 'anchor') {
        const f = c.motion ? { ...fx, motion: c.motion } : fx;
        const p = anchorPosition(f, c.anchor, c.from, c.to, c.t);
        c.expected.forEach((e: number, k: number) => {
          expect(Number.isFinite(p[k])).toBe(true);
          expect(Math.abs(p[k]! - e)).toBeLessThanOrEqual(tol);
        });
      } else if (c.kind === 'phase') expect(phaseAt(fx, c.t)).toBe(c.expected);
      else if (c.kind === 'hitTime') expect(hitTime(fx)).toBe(c.expected);
      else if (c.kind === 'texture')
        expect(proceduralTexture(c.name, c.size)[c.y * c.size + c.x]).toBe(c.expected);
      else if (c.kind === 'stretch')
        expect(Math.abs(stretchedLength(c.size, c.speed, c.stretch) - c.expected)).toBeLessThanOrEqual(tol);
      else if (c.kind === 'spread') expect(spawnSpread(c.i, c.n)).toBe(c.expected);
      else if (c.kind === 'anisotropy') expect(textureAnisotropy(c.name)).toBe(c.expected);
      else if (c.kind === 'quad') expect(Math.abs(quadSide(c.mode, c.size) - c.expected)).toBeLessThanOrEqual(tol);
      else if (c.kind === 'blend')
        expect(blendPixel(c.blend, c.dst, c.src, c.intensity, c.alpha)).toEqual(c.expected);
      else throw new Error(`unknown case kind ${c.kind}`);
    });
  });

  it('hitTime is null without an impact phase', () => {
    expect(hitTime({ ...fx, phases: [] })).toBeNull();
  });
});
