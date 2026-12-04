import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ColorOverLife, ConstantValue, IntervalValue, RenderMode, SizeOverLife } from 'three.quarks';
import type { Emitter, Fxir } from '@tavlei-fx/spec';
import { toQuarksConfig } from '../src/quarks-map';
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
