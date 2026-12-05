// Material stack: a fixed-order list of nodes per material (plan Decision 1). One uber-shader per engine covers every
// combination, so effects never need a generated shader of their own.
import { z } from 'zod';
import { GradientSchema, hex, nonNeg, pos, vec2, type Gradient } from './primitives';

/**
 * The only order nodes may appear in; each node at most once. The base texture is sampled after `distortion`.
 * `distortion` warps the effect's own texture uvs; `refraction` (last) bends the scene behind the particle (screen space).
 */
export const NODE_ORDER = ['flipbook', 'distortion', 'noise', 'ramp', 'dissolve', 'fresnel', 'soft', 'emissive', 'refraction'] as const;
/** Where `refraction` takes its offset direction from: scrolling noise (heat haze), out from the sprite centre
 * (shockwave), or the base texture's rg as a tangent-space normal (rg × 2 − 1). */
export const REFRACTION_SOURCES = ['noise', 'radial', 'normal'] as const;
export type RefractionSource = (typeof REFRACTION_SOURCES)[number];
export type NodeName = (typeof NODE_ORDER)[number];

export type MaterialNode =
  /** Needs emitter.textureSheet. `recolor` (optional, default off): for an element the effect does not define, the
   * clip's brightness picks that element's ramp (a fire clip plays as ice); the effect's own elements keep the clip's
   * colour. */
  | { node: 'flipbook'; blend: boolean; recolor?: boolean }
  | { node: 'distortion'; strength: number; scale: number; scroll: [number, number] }
  | { node: 'noise'; scale: number; scroll: [number, number]; octaves: 1 | 2 | 3 | 4; seed: number }
  | { node: 'ramp'; input: 'mask' | 'alpha' | 'luma'; gradient: Gradient | 'element' }
  | { node: 'dissolve'; from: number; to: number; edge: number; edgeColor: string } // threshold over particle age
  | { node: 'fresnel'; power: number; bias: number }
  | { node: 'soft'; distance: number }
  | { node: 'emissive'; intensity: number }
  /** Screen-space distortion: rgb = scene colour behind at screen uv + direction × strength × alpha, times rgb; needs
   * `render.blend` alpha or premultiplied. `strength` is in screen uv (0.02 = 2 % of the screen); `scale`/`scroll` drive
   * the noise source. */
  | { node: 'refraction'; strength: number; scale: number; scroll: [number, number]; source: RefractionSource };
export type MaterialStack = { nodes: MaterialNode[] };

const octaves = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

export const MaterialNodeSchema = z.discriminatedUnion('node', [
  z.strictObject({ node: z.literal('flipbook'), blend: z.boolean(), recolor: z.boolean().optional() }),
  z.strictObject({ node: z.literal('distortion'), strength: z.number(), scale: pos, scroll: vec2 }),
  z.strictObject({ node: z.literal('noise'), scale: pos, scroll: vec2, octaves, seed: z.number().int().min(0) }),
  z.strictObject({
    node: z.literal('ramp'),
    input: z.enum(['mask', 'alpha', 'luma']),
    gradient: z.union([GradientSchema, z.literal('element')]),
  }),
  z.strictObject({
    node: z.literal('dissolve'),
    from: z.number().min(0).max(1),
    to: z.number().min(0).max(1),
    edge: nonNeg,
    edgeColor: hex,
  }),
  z.strictObject({ node: z.literal('fresnel'), power: pos, bias: z.number() }),
  z.strictObject({ node: z.literal('soft'), distance: pos }),
  z.strictObject({ node: z.literal('emissive'), intensity: nonNeg }),
  z.strictObject({ node: z.literal('refraction'), strength: z.number(), scale: pos, scroll: vec2, source: z.enum(REFRACTION_SOURCES) }),
]);

/** Order, uniqueness and `noise` dependencies; each issue names the node index. */
export const MaterialStackSchema = z
  .strictObject({ nodes: z.array(MaterialNodeSchema) })
  .superRefine((m, ctx) => {
    const seen = new Set<string>();
    let lastRank = -1;
    m.nodes.forEach((n, i) => {
      const bad = (message: string) => ctx.addIssue({ code: 'custom', path: ['nodes', i], message });
      const rank = NODE_ORDER.indexOf(n.node);
      if (seen.has(n.node)) bad(`node "${n.node}" appears more than once; each node may appear once`);
      else if (rank < lastRank)
        bad(`node "${n.node}" is out of order; nodes go in the order ${NODE_ORDER.join(' → ')}`);
      seen.add(n.node);
      lastRank = Math.max(lastRank, rank);
      const needsNoise = n.node === 'dissolve' || (n.node === 'ramp' && n.input === 'mask');
      if (needsNoise && !m.nodes.slice(0, i).some((p) => p.node === 'noise'))
        bad(`node "${n.node}"${n.node === 'ramp' ? ' with input "mask"' : ''} needs a "noise" node before it`);
    });
  }) as unknown as z.ZodType<MaterialStack>;
