// planMaterial: a material stack → keywords and parameters for the one uber-shader per engine. Pure; ported to C# in T10
// against test-vectors/plans.json.
import { NODE_ORDER, linearToSrgb, srgbToLinear, type Gradient, type MaterialNode, type MaterialStack } from '@tavlei-fx/spec';
import { NODES, paramName } from './nodes';

export type Blend = 'additive' | 'alpha' | 'premultiplied' | 'opaque';
export type MaterialPlan = {
  shader: 'Tavlei/FX/Particle';
  blend: Blend;
  keywords: string[];
  floats: Record<string, number>;
  vectors: Record<string, [number, number, number, number]>;
  ramp: Uint8Array | null; // 256×1 RGBA8 sRGB when a ramp node is present
};

export const RAMP_WIDTH = 256;
const RAMP_INPUT = { mask: [1, 0, 0, 0], alpha: [0, 1, 0, 0], luma: [0, 0, 1, 0] } as const;
const REFRACTION_SOURCE = { noise: [1, 0, 0, 0], radial: [0, 1, 0, 0], normal: [0, 0, 1, 0] } as const;

const hexLinear = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => srgbToLinear(parseInt(hex.slice(i, i + 2), 16) / 255)) as [number, number, number];

/** Node parameter values in the order of `NODES[n].params`. */
function values(n: MaterialNode): Record<string, number | [number, number, number, number]> {
  switch (n.node) {
    case 'flipbook':
      return { blend: n.blend ? 1 : 0 };
    case 'distortion':
      return { strength: n.strength, scale: n.scale, scroll: [n.scroll[0], n.scroll[1], 0, 0] };
    case 'noise':
      return { scale: n.scale, scroll: [n.scroll[0], n.scroll[1], 0, 0], octaves: n.octaves, seed: n.seed };
    case 'ramp':
      return { input: [...RAMP_INPUT[n.input]] as [number, number, number, number] };
    case 'dissolve':
      return { from: n.from, to: n.to, edge: n.edge, edgeColor: [...hexLinear(n.edgeColor), 1] };
    case 'fresnel':
      return { power: n.power, bias: n.bias };
    case 'soft':
      return { distance: n.distance };
    case 'emissive':
      return { intensity: n.intensity };
    case 'refraction':
      return {
        strength: n.strength, scale: n.scale, scroll: [n.scroll[0], n.scroll[1], 0, 0],
        source: [...REFRACTION_SOURCE[n.source]] as [number, number, number, number],
      };
  }
}

/**
 * Bakes a gradient into a 256×1 RGBA8 sRGB strip: texel i is the gradient at t = i/255, colours interpolated in linear
 * light, alpha linearly, clamped to the first and last key outside them.
 */
export function bakeRamp(g: Gradient): Uint8Array {
  const out = new Uint8Array(RAMP_WIDTH * 4);
  const keys = g.map((k) => ({ t: k.t, c: hexLinear(k.color), a: k.a }));
  for (let i = 0; i < RAMP_WIDTH; i++) {
    const t = i / (RAMP_WIDTH - 1);
    let j = 0;
    while (j < keys.length - 1 && keys[j + 1]!.t <= t) j++;
    const a = keys[j]!;
    const b = keys[Math.min(j + 1, keys.length - 1)]!;
    const f = t <= a.t || b.t <= a.t ? 0 : Math.min(1, (t - a.t) / (b.t - a.t));
    const rgb = [0, 1, 2].map((k) => a.c[k]! + (b.c[k]! - a.c[k]!) * f);
    rgb.forEach((x, k) => (out[i * 4 + k] = Math.round(Math.min(1, Math.max(0, linearToSrgb(x))) * 255)));
    out[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, a.a + (b.a - a.a) * f)) * 255);
  }
  return out;
}

/** 5 sRGB stops → a gradient with keys at t = 0, 0.25, 0.5, 0.75, 1 (alpha 1). */
export const rampGradient = (stops: string[]): Gradient =>
  stops.map((color, i) => ({ t: stops.length > 1 ? i / (stops.length - 1) : 0, color, a: 1 }));

/**
 * Keywords (in NODE_ORDER), floats, vectors (vec2 params padded to vec4 with zeros) and the ramp texture of a stack.
 * `elementRamp` is the effect's element ramp, used by `ramp.gradient: 'element'`; `blend` is the emitter's
 * `render.blend`.
 */
export function planMaterial(stack: MaterialStack | undefined, elementRamp: string[], blend: Blend = 'additive'): MaterialPlan {
  const plan: MaterialPlan = { shader: 'Tavlei/FX/Particle', blend, keywords: [], floats: {}, vectors: {}, ramp: null };
  const nodes = [...(stack?.nodes ?? [])].sort((a, b) => NODE_ORDER.indexOf(a.node) - NODE_ORDER.indexOf(b.node));
  for (const n of nodes) {
    plan.keywords.push(NODES[n.node].keyword);
    for (const [name, val] of Object.entries(values(n))) {
      const key = paramName(n.node, name);
      if (typeof val === 'number') plan.floats[key] = val;
      else plan.vectors[key] = val;
    }
    if (n.node === 'ramp') {
      if (n.gradient === 'element' && elementRamp.length === 0)
        throw new Error('ramp node uses the "element" gradient but no element ramp was given\n' +
          'Pass the ramp of the effect element: rampFor(palettes, element, style)');
      plan.ramp = bakeRamp(n.gradient === 'element' ? rampGradient(elementRamp) : n.gradient);
    }
  }
  return plan;
}
