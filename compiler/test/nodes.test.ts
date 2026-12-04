import { readFileSync } from 'node:fs';
import { NODE_ORDER, type MaterialStack } from '@tavlei-fx/spec';
import { describe, expect, it } from 'vitest';
import { evalMaterial, evalState, textureFromSrgb, type CpuInputs, type CpuTextures } from '../src/eval';
import { STATE, fbm, typeOf } from '../src/ir';
import { NODES, PIPELINE, initialState } from '../src/nodes';
import { planMaterial } from '../src/plan';

type Case = { node: string; name?: string; stack: MaterialStack; inputs: CpuInputs[]; expected: { rgba: number[]; mask: number }[] };
const vec = JSON.parse(readFileSync(new URL('../test-vectors/nodes.json', import.meta.url), 'utf8')) as {
  tolerance: number;
  base: CpuTextures['base'];
  scene: CpuTextures['base'];
  cases: Case[];
};
const texFor = (stack: MaterialStack): CpuTextures => {
  const ramp = planMaterial(stack, [], 'additive').ramp;
  return { base: vec.base, scene: vec.scene, ramp: ramp ? textureFromSrgb(ramp) : null };
};
const inp = (o: Partial<CpuInputs> = {}): CpuInputs => ({
  uv: [0.3, 0.6], uv2: [0.7, 0.2], frameBlend: 0.25, color: [0.8, 0.4, 0.2, 0.9], age: 0.5, ndotv: 1,
  depthFade: 10, time: 0, ...o,
});
const white: CpuTextures = { base: { width: 1, height: 1, data: [1, 1, 1, 1] } };

describe('node library', () => {
  it('each node has its keyword, _Tfx params and a well-typed apply', () => {
    for (const n of NODE_ORDER) {
      const d = NODES[n];
      expect(d.keyword).toBe(`_TFX_${n.toUpperCase()}`);
      for (const p of d.params) expect(p.name).toMatch(/^_Tfx[A-Z][a-z]+[A-Z][A-Za-z]+$/);
      const s = d.apply(initialState());
      for (const k of Object.keys(STATE) as (keyof typeof STATE)[]) expect(typeOf(s[k])).toBe(STATE[k]);
    }
  });

  it('pipeline samples the base after distortion and before noise', () => {
    expect(PIPELINE.map((s) => s.name)).toEqual([
      'flipbook', 'distortion', 'base_flipbook', 'base', 'noise', 'ramp', 'dissolve', 'fresnel', 'soft', 'emissive', 'refraction',
    ]);
  });

  it('nodes.json covers every node with 5 inputs', () => {
    expect([...new Set(vec.cases.map((c) => c.node))].sort()).toEqual([...NODE_ORDER].sort());
    for (const c of vec.cases) expect(c.inputs).toHaveLength(5);
  });

  for (const c of vec.cases)
    it(`evalMaterial matches nodes.json: ${c.name ?? c.node}`, () => {
      c.inputs.forEach((i, k) => {
        const s = evalState(c.stack, i, texFor(c.stack));
        const got = [...s.rgb, s.alpha[0]!, s.mask[0]!];
        const want = [...c.expected[k]!.rgba, c.expected[k]!.mask];
        got.forEach((g, j) => expect(Math.abs(g - want[j]!)).toBeLessThanOrEqual(vec.tolerance));
      });
    });

  it('every node changes the output of at least one vector against the empty stack', () => {
    for (const c of vec.cases) {
      const changed = c.inputs.some((i, k) => {
        const plain = evalState(undefined, i, texFor(c.stack));
        const want = [...c.expected[k]!.rgba, c.expected[k]!.mask];
        return [...plain.rgb, plain.alpha[0]!, plain.mask[0]!].some((x, j) => Math.abs(x - want[j]!) > 1e-3);
      });
      expect(changed, c.node).toBe(true);
    }
  });
});

describe('node maths (hand-checked)', () => {
  it('empty stack: vertex colour times the base texel', () => {
    const base = { width: 1, height: 1, data: [0.5, 1, 0.25, 0.5] };
    const r = evalMaterial(undefined, inp(), { base });
    [0.4, 0.4, 0.05, 0.45].forEach((x, i) => expect(r[i]).toBeCloseTo(x, 12));
  });
  it('emissive multiplies rgb only', () => {
    const r = evalMaterial({ nodes: [{ node: 'emissive', intensity: 2 }] }, inp(), white);
    [1.6, 0.8, 0.4, 0.9].forEach((x, i) => expect(r[i]).toBeCloseTo(x, 12));
  });
  it('fresnel: alpha × 1 at grazing, × bias head-on, × (bias + (1-bias)·0.5^power) halfway', () => {
    const st: MaterialStack = { nodes: [{ node: 'fresnel', power: 2, bias: 0.2 }] };
    expect(evalMaterial(st, inp({ ndotv: 0 }), white)[3]).toBeCloseTo(0.9, 12);
    expect(evalMaterial(st, inp({ ndotv: 1 }), white)[3]).toBeCloseTo(0.18, 12);
    expect(evalMaterial(st, inp({ ndotv: 0.5 }), white)[3]).toBeCloseTo(0.9 * (0.2 + 0.8 * 0.25), 12);
  });
  it('soft: alpha × saturate(depthFade / distance)', () => {
    const st: MaterialStack = { nodes: [{ node: 'soft', distance: 0.5 }] };
    expect(evalMaterial(st, inp({ depthFade: 0.25 }), white)[3]).toBeCloseTo(0.45, 12);
    expect(evalMaterial(st, inp({ depthFade: 3 }), white)[3]).toBeCloseTo(0.9, 12);
    expect(evalMaterial(st, inp({ depthFade: -1 }), white)[3]).toBe(0);
  });
  it('flipbook blend mixes the uv and uv2 texels by frameBlend', () => {
    const base = { width: 2, height: 1, data: [0, 0, 0, 1, 1, 1, 1, 1] };
    const st: MaterialStack = { nodes: [{ node: 'flipbook', blend: true }] };
    const r = evalMaterial(st, inp({ uv: [0.25, 0.5], uv2: [0.75, 0.5], frameBlend: 0.25, color: [1, 1, 1, 1] }), { base });
    expect(r[0]).toBeCloseTo(0.25, 12);
    const off = evalMaterial({ nodes: [{ node: 'flipbook', blend: false }] },
      inp({ uv: [0.25, 0.5], uv2: [0.75, 0.5], frameBlend: 0.25, color: [1, 1, 1, 1] }), { base });
    expect(off[0]).toBeCloseTo(0, 12);
  });
  it('dissolve: alpha 0 where mask < threshold; edge colour just above it', () => {
    const st: MaterialStack = {
      nodes: [
        { node: 'noise', scale: 1, scroll: [0, 0], octaves: 1, seed: 0 },
        { node: 'dissolve', from: 0, to: 1, edge: 0.1, edgeColor: '#ff0000' },
      ],
    };
    const mask = evalState(st, inp({ uv: [0.4, 0.3] }), white).mask[0]!;
    expect(evalMaterial(st, inp({ uv: [0.4, 0.3], age: mask + 0.01 }), white)[3]).toBe(0);
    const edge = evalMaterial(st, inp({ uv: [0.4, 0.3], age: mask - 1e-6 }), white);
    expect(edge[3]).toBeCloseTo(0.9, 12);
    expect(edge[0]).toBeCloseTo(1, 4);
    expect(edge[1]).toBeCloseTo(0, 4);
  });
  it('ramp with input alpha reads the ramp at (alpha, 0.5)', () => {
    const st: MaterialStack = {
      nodes: [{ node: 'ramp', input: 'alpha', gradient: [{ t: 0, color: '#000000', a: 1 }, { t: 1, color: '#ffffff', a: 1 }] }],
    };
    const ramp = textureFromSrgb(planMaterial(st, []).ramp!);
    const r = evalMaterial(st, inp({ color: [1, 1, 1, 0.5] }), { base: white.base, ramp });
    // linear interpolation in linear light: the 0.5 texel position is linear 0.5 (± one 8-bit step)
    expect(r[0]).toBeCloseTo(0.5, 2);
  });
});

describe('refraction (screen-space distortion)', () => {
  // scene: 2×1, black on the left texel, white on the right; sampled at screen uv + offset.
  const scene = { width: 2, height: 1, data: [0, 0, 0, 1, 1, 1, 1, 1] };
  const tex = (base = white.base): CpuTextures => ({ base, scene });
  const st = (source: 'noise' | 'radial' | 'normal', strength = 0.5): MaterialStack => ({
    nodes: [{ node: 'refraction', strength, scale: 1, scroll: [0, 0], source }],
  });
  const at = (o: Partial<CpuInputs>) => inp({ color: [1, 1, 1, 1], screenUv: [0.5, 0.5], ...o });

  it('strength 0 shows the scene right behind (texel boundary: 0.5)', () => {
    const r = evalMaterial(st('radial', 0), at({ uv: [0.75, 0.5] }), tex());
    [0.5, 0.5, 0.5, 1].forEach((x, i) => expect(r[i]).toBeCloseTo(x, 12));
  });
  it('radial: pushes outward from the sprite centre, by strength × alpha', () => {
    expect(evalMaterial(st('radial'), at({ uv: [0.75, 0.5] }), tex())[0]).toBeCloseTo(1, 12); // offset +0.25
    expect(evalMaterial(st('radial'), at({ uv: [0.25, 0.5] }), tex())[0]).toBeCloseTo(0, 12); // offset -0.25
    const half = evalMaterial(st('radial'), at({ uv: [0.75, 0.5], color: [1, 1, 1, 0.5] }), tex());
    expect(half[0]).toBeCloseTo(0.75, 12); // offset 0.125 → texel coordinate 0.75
    expect(half[3]).toBeCloseTo(0.5, 12); // alpha unchanged
  });
  it('normal: base rg × 2 − 1 is the direction', () => {
    const base = { width: 1, height: 1, data: [0, 0.5, 1, 1] }; // normal (-1, 0)
    expect(evalMaterial(st('normal'), at({ uv: [0.9, 0.5] }), tex(base))[0]).toBeCloseTo(0, 12);
  });
  it('noise: direction is (fbm seed 2, fbm seed 3) − 0.5, × 2, at uv × scale + time × scroll', () => {
    const big = { width: 64, height: 1, data: Array.from({ length: 64 * 4 }, (_, i) => (i % 4 === 3 ? 1 : Math.floor(i / 4) / 63)) };
    const uv: [number, number] = [0.3, 0.7];
    const dx = (fbm(uv[0], uv[1], 1, 2) - 0.5) * 2 * 0.1;
    const r = evalMaterial(st('noise', 0.1), at({ uv }), { base: white.base, scene: big });
    const u = 0.5 + dx;
    expect(r[0]).toBeCloseTo((u * 64 - 0.5) / 63, 9);
  });
  it('tints the scene by the colour so far', () => {
    const r = evalMaterial(st('radial', 0), at({ uv: [0.5, 0.5], color: [0.5, 1, 0.25, 1] }), tex());
    [0.25, 0.5, 0.125].forEach((x, i) => expect(r[i]).toBeCloseTo(x, 12));
  });
});
