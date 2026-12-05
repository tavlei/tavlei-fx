import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ColorOverLife, ConstantValue, IntervalValue, RenderMode, SizeOverLife } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toColorOverLife, toQuarksConfig, toSizeOverLife } from '../src/quarks-map';
import edgeVector from '../../../spec/test-vectors/gradient-edge.json';
import { getTextures } from '../src/textures';
import vector from '../../../spec/test-vectors/semantics-effect.json';

const fx = vector as unknown as Fxir;
const base = fx.emitters[0]!;
const emitter = (over: Partial<Emitter['render']> = {}, rest: Partial<Emitter> = {}): Emitter => ({
  ...base,
  ...rest,
  render: { ...base.render, ...over },
});
const textures = getTextures();

describe('toQuarksConfig', () => {
  it('maps blend additive/alpha to quarks blending', () => {
    const add = toQuarksConfig(emitter({ blend: 'additive' }), base.colorOverLifetime, textures);
    const alpha = toQuarksConfig(emitter({ blend: 'alpha' }), base.colorOverLifetime, textures);
    expect((add.material as THREE.Material).blending).toBe(THREE.AdditiveBlending);
    expect((alpha.material as THREE.Material).blending).toBe(THREE.NormalBlending);
  });

  it('maps Range tuple to IntervalValue and number to ConstantValue', () => {
    const cfg = toQuarksConfig(base, base.colorOverLifetime, textures);
    expect(cfg.startLife).toBeInstanceOf(IntervalValue);
    expect(cfg.startLife).toMatchObject({ a: 0.3, b: 0.5 });
    expect(cfg.startSpeed).toBeInstanceOf(ConstantValue);
    expect((cfg.startSpeed as ConstantValue).value).toBe(0);
  });

  it('maps colorOverLifetime to a linear ColorOverLife (colours converted to linear)', () => {
    const grad = [
      { t: 0, color: '#ff0000', a: 1 },
      { t: 1, color: '#000000', a: 0 },
    ];
    const cfg = toQuarksConfig(base, grad, textures);
    const col = cfg.behaviors!.find((b) => b instanceof ColorOverLife) as ColorOverLife;
    expect(col).toBeDefined();
    const out = new (class { x = 0; y = 0; z = 0; w = 0; set(x: number, y: number, z: number, w: number) { this.x = x; this.y = y; this.z = z; this.w = w; return this; } })();
    col.color.genColor([], out as never, 0.5);
    const lin = new THREE.Color('#ff0000').r; // 1 (linear == sRGB at the ends)
    expect(out.x).toBeCloseTo(lin * 0.5, 6);
    expect(out.w).toBeCloseTo(0.5, 6);
  });

  it('maps sizeOverLifetime curve to SizeOverLife and omits it when absent', () => {
    expect(toQuarksConfig(base, base.colorOverLifetime, textures).behaviors!.some((b) => b instanceof SizeOverLife)).toBe(false);
    const cfg = toQuarksConfig(
      emitter({}, { sizeOverLifetime: [[0, 1], [1, 0]] }),
      base.colorOverLifetime,
      textures,
    );
    const size = cfg.behaviors!.find((b) => b instanceof SizeOverLife) as SizeOverLife;
    const g = size.size as unknown as { genValue(m: unknown, t: number): number };
    expect(g.genValue([], 0.5)).toBeCloseTo(0.5, 6);
    expect(g.genValue([], 1)).toBeCloseTo(0, 6);
  });

  it('maps render mode and phase length', () => {
    const cfg = toQuarksConfig(emitter({ mode: 'stretched', stretch: 2 }), base.colorOverLifetime, textures);
    expect(cfg.renderMode).toBe(RenderMode.StretchedBillBoard);
    // FXIR length = size + speed * stretch: velocity term scaled by stretch, one size of base length (with the shader patch).
    expect(cfg.rendererEmitterSettings).toEqual({ speedFactor: 2, lengthFactor: 1 });
    expect(toQuarksConfig(base, base.colorOverLifetime, textures).renderMode).toBe(RenderMode.BillBoard);
  });
});

describe('textures', () => {
  it('builds white RGB with alpha from the mask, cached per name', () => {
    const t = getTextures();
    expect(t.soft_circle).toBe(getTextures().soft_circle);
    const data = t.soft_circle.image.data as Uint8Array;
    expect(data[0]).toBe(255);
    expect(data[1]).toBe(255);
    expect(data[2]).toBe(255);
    const size = t.soft_circle.image.width;
    const centre = ((size / 2) * size + size / 2) * 4;
    expect(data[centre + 3]).toBeGreaterThan(200);
    expect(data[3]).toBe(0);
  });
});

describe('toColorOverLife', () => {
  it('hard bands (two keys at one t) give a finite colour exactly at the band edge', () => {
    // three.quarks lerps over the zero-width segment between equal keys and returns NaN at t = edge (seen as a
    // transparent black quad in a render). The map must not hand it a zero-width segment.
    const col = toColorOverLife([
      { t: 0, color: '#ff0000', a: 1 }, { t: 0.5, color: '#ff0000', a: 1 },
      { t: 0.5, color: '#0000ff', a: 0.5 }, { t: 1, color: '#0000ff', a: 0.5 },
    ]);
    const g = col.color as unknown as { genColor(m: number[], c: THREE.Vector4, t: number): THREE.Vector4 };
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const c = g.genColor([], new THREE.Vector4(), t);
      expect([c.x, c.y, c.z, c.w].every(Number.isFinite), `t=${t}`).toBe(true);
    }
    expect(g.genColor([], new THREE.Vector4(), 0.25).x).toBeCloseTo(1);
    expect(g.genColor([], new THREE.Vector4(), 0.75).z).toBeCloseTo(1);
    expect(g.genColor([], new THREE.Vector4(), 0.75).w).toBeCloseTo(0.5);
  });
  // spec/test-vectors/gradient-edge.json: from the edge on (and a rounding below it) the later key's colour.
  for (const c of edgeVector.cases)
    it(`gradient-edge vector: ${c.name}`, () => {
      const g = toColorOverLife(c.keys).color as unknown as { genColor(m: number[], c: THREE.Vector4, t: number): THREE.Vector4 };
      for (const s of c.samples) {
        const k = c.keys[s.want]!;
        const want = new THREE.Color(k.color);
        const got = g.genColor([], new THREE.Vector4(), s.t);
        expect([got.x, got.y, got.z, got.w].map((v) => +v.toFixed(3)), `t=${s.t}`).toEqual([want.r, want.g, want.b, k.a].map((v) => +v.toFixed(3)));
      }
    });
});

describe('toSizeOverLife', () => {
  it('a step (two keys at one t) gives a finite size exactly at the step', () => {
    // three.quarks' PiecewiseBezier divides by the segment width: a zero-width segment gives NaN exactly at t = step,
    // and a NaN size collapses the particle for that frame. The map must not hand it a zero-width segment.
    const size = toSizeOverLife([[0, 1], [0.5, 1], [0.5, 0.25], [1, 0.25]]);
    const f = size.size as unknown as { genValue(m: number[], t: number): number };
    for (const t of [0, 0.25, 0.5, 0.75, 1]) expect(Number.isFinite(f.genValue([], t)), `t=${t}`).toBe(true);
    expect(f.genValue([], 0.25)).toBeCloseTo(1);
    expect(f.genValue([], 0.75)).toBeCloseTo(0.25);
    expect([1, 0.25]).toContain(f.genValue([], 0.5)); // the step itself: either side, never NaN
  });
});
