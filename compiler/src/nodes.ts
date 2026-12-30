// Material node library: each node is one pure ShadeState → ShadeState function on the expression IR.
// The pipeline order is NODE_ORDER with the base texture sample after `distortion` (plan Decision 1).
import { NODE_ORDER, type MaterialNode } from '@tavlei-fx/spec';
import {
  add, c, div, dot, input, lerp, luma, max, mul, pow, sample, saturate, smoothstep, step, sub, swizzle, valueNoise, vec,
  type Expr, type ParamType, type ShadeState, type StateName, param as p, v,
} from './ir';

export type NodeName = MaterialNode['node'];
export type NodeDef = {
  node: NodeName;
  keyword: string;
  params: { name: string; type: ParamType }[];
  apply(s: ShadeState): ShadeState;
};

const pascal = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** Uniform / material property name: `_Tfx<Node><Param>`, e.g. `_TfxNoiseScale`. */
export const paramName = (node: NodeName, name: string) => `_Tfx${pascal(node)}${pascal(name)}`;
export const keywordOf = (node: NodeName) => `_TFX_${node.toUpperCase()}`;

/** Engine texture names: the base texture and the 256×1 ramp (sRGB). */
export const BASE_TEX = '_BaseMap';
export const RAMP_TEX = '_TfxRampTex';
/** GLSL scene copy (WebGLRenderer: copied from the framebuffer before the batch draws) and its sRGB-decode flag. Unity
 * samples URP's `_CameraOpaqueTexture`; TSL calls `params.tfxScene(uv)` (viewportSharedTexture). */
export const SCENE_TEX = '_TfxSceneTex';
export const SCENE_SRGB = '_TfxSceneSrgb';
/** Effect time uniform (seconds; set by the runtime, not the engine clock). */
export const TIME_PARAM = '_TfxTime';

function def(
  node: NodeName,
  params: [string, ParamType][],
  apply: (s: ShadeState, q: (name: string) => Expr) => ShadeState,
): NodeDef {
  const types = new Map(params);
  const q = (name: string) => {
    const t = types.get(name);
    if (!t) throw new Error(`node ${node} has no param ${name}`);
    return p(paramName(node, name), t);
  };
  return {
    node,
    keyword: keywordOf(node),
    params: params.map(([name, type]) => ({ name: paramName(node, name), type })),
    apply: (s) => apply(s, q),
  };
}

/** Scrolling noise coordinates: `uv * scale + time * scroll`. */
const scrolled = (uv: Expr, scale: Expr, scroll: Expr) => add(mul(uv, scale), mul(input('time'), scroll));

export const NODES: Record<NodeName, NodeDef> = {
  // Flipbook changes how the base texture is sampled (SAMPLE_BASE_FLIPBOOK below); the state passes through.
  flipbook: def('flipbook', [['blend', 'float']], (s) => s),
  // Warps the effect's own texture uvs (Decision 9): two noise samples (seed 0 for x, seed 1 for y), centred on 0.
  distortion: def(
    'distortion',
    [['strength', 'float'], ['scale', 'float'], ['scroll', 'vec2']],
    (s, q) => {
      const at = scrolled(s.uv, q('scale'), q('scroll'));
      const d = mul(sub(vec(valueNoise(at, c(1), c(0)), valueNoise(at, c(1), c(1))), c(0.5)), q('strength'));
      return { ...s, uv: add(s.uv, d), uv2: add(s.uv2, d) };
    },
  ),
  noise: def(
    'noise',
    [['scale', 'float'], ['scroll', 'vec2'], ['octaves', 'float'], ['seed', 'float']],
    (s, q) => ({ ...s, mask: valueNoise(scrolled(s.uv, q('scale'), q('scroll')), q('octaves'), q('seed')) }),
  ),
  // `input` is a one-hot selector (mask, alpha, luma) in xyz.
  ramp: def('ramp', [['input', 'vec4']], (s, q) => {
    const x = dot(vec(s.mask, s.alpha, luma(s.rgb)), swizzle(q('input'), 'xyz'));
    return { ...s, rgb: swizzle(sample('ramp', vec(x, c(0.5))), 'rgb') };
  }),
  dissolve: def(
    'dissolve',
    [['from', 'float'], ['to', 'float'], ['edge', 'float'], ['edgeColor', 'vec4']],
    (s, q) => {
      const thr = lerp(q('from'), q('to'), input('age'));
      // The cut erodes the sprite's own coverage (the base texture's alpha: state alpha over the vertex alpha), scaled
      // by the noise: thin parts of a soft sprite go first and the cut grows in from its rim. On the bare noise the cut
      // punched hard holes into the dense middle of soft smoke (specks on dark, holes on light). Opaque texels
      // (coverage 1) cut exactly as before, so hard toon sprites keep their look.
      const coverage = saturate(div(s.alpha, max(swizzle(input('color'), 'a'), c(1e-4))));
      const erosion = mul(s.mask, coverage);
      // edge 0 would make smoothstep divide by zero; 1e-5 keeps the edge a hard cut.
      const band = sub(c(1), smoothstep(thr, add(thr, max(q('edge'), c(1e-5))), erosion));
      return { ...s, alpha: mul(s.alpha, step(thr, erosion)), rgb: lerp(s.rgb, swizzle(q('edgeColor'), 'rgb'), band) };
    },
  ),
  fresnel: def('fresnel', [['power', 'float'], ['bias', 'float']], (s, q) => {
    const rim = pow(saturate(sub(c(1), input('ndotv'))), q('power'));
    return { ...s, alpha: mul(s.alpha, add(q('bias'), mul(sub(c(1), q('bias')), rim))) };
  }),
  soft: def('soft', [['distance', 'float']], (s, q) => ({
    ...s,
    alpha: mul(s.alpha, saturate(div(input('depthFade'), q('distance')))),
  })),
  emissive: def('emissive', [['intensity', 'float']], (s, q) => ({ ...s, rgb: mul(s.rgb, q('intensity')) })),
  // Screen-space distortion: the scene behind at screenUv + dir × strength × alpha, tinted by rgb. `source` is a one-hot
  // selector (noise, radial, normal) in xyz; noise uses seeds 2 and 3 so it differs from `distortion`'s field.
  refraction: def(
    'refraction',
    [['strength', 'float'], ['scale', 'float'], ['scroll', 'vec2'], ['source', 'vec4']],
    (s, q) => {
      const at = scrolled(s.uv, q('scale'), q('scroll'));
      const noise = mul(sub(vec(valueNoise(at, c(1), c(2)), valueNoise(at, c(1), c(3))), c(0.5)), c(2));
      const radial = mul(sub(s.uv, c(0.5)), c(2));
      const normal = sub(mul(swizzle(sample('base', s.uv), 'xy'), c(2)), c(1));
      const src = q('source');
      const dir = add(add(mul(noise, swizzle(src, 'x')), mul(radial, swizzle(src, 'y'))), mul(normal, swizzle(src, 'z')));
      const uv = add(input('screenUv'), mul(dir, mul(q('strength'), s.alpha)));
      return { ...s, rgb: mul(swizzle(sample('scene', uv), 'rgb'), s.rgb) };
    },
  ),
};

/** State before any node: input uvs, vertex colour, mask 1. */
export function initialState(): ShadeState {
  return {
    uv: input('uv'),
    uv2: input('uv2'),
    rgb: swizzle(input('color'), 'rgb'),
    alpha: swizzle(input('color'), 'a'),
    mask: c(1),
  };
}

const tint = (s: ShadeState, t: Expr): ShadeState => ({
  ...s,
  rgb: mul(s.rgb, swizzle(t, 'rgb')),
  alpha: mul(s.alpha, swizzle(t, 'a')),
});
/** Base sample, bilinear clamp, multiplied into the vertex colour. */
export const sampleBase = (s: ShadeState): ShadeState => tint(s, sample('base', s.uv));
/** Base sample with flipbook frame blending: mix of the uv and uv2 frames by `frameBlend * _TfxFlipbookBlend`. */
export const sampleBaseFlipbook = (s: ShadeState): ShadeState =>
  tint(
    s,
    lerp(sample('base', s.uv), sample('base', s.uv2), mul(input('frameBlend'), p(paramName('flipbook', 'blend')))),
  );

/**
 * One stage of the uber-shader. `when` is a keyword (`_TFX_NOISE`), a negated keyword (`!_TFX_FLIPBOOK`) or null
 * (always). Emitters wrap a stage in `#ifdef` / `#ifndef` / nothing; the CPU evaluator checks the stack.
 */
export type Stage = { name: string; when: string | null; apply(s: ShadeState): ShadeState };

export const PIPELINE: Stage[] = NODE_ORDER.flatMap((n): Stage[] => {
  const node: Stage = { name: n, when: NODES[n].keyword, apply: NODES[n].apply };
  if (n !== 'distortion') return [node];
  const kw = NODES.flipbook.keyword;
  return [
    node,
    { name: 'base_flipbook', when: kw, apply: sampleBaseFlipbook },
    { name: 'base', when: `!${kw}`, apply: sampleBase },
  ];
});

/** True when a stage runs for the given set of keywords. */
export function stageActive(st: Stage, keywords: ReadonlySet<string>): boolean {
  if (st.when === null) return true;
  return st.when.startsWith('!') ? !keywords.has(st.when.slice(1)) : keywords.has(st.when);
}

/** The state as variables (`var` exprs): what an uber-shader stage reads. */
export function varState(): ShadeState {
  return { uv: v('uv'), uv2: v('uv2'), rgb: v('rgb'), alpha: v('alpha'), mask: v('mask') };
}

/**
 * The fields a stage assigns in an uber-shader, each as an expression over the old state variables (`var`), in
 * ShadeState order. Emitters compute every new value before assigning any (all reads see the old state).
 */
export function stageUpdates(st: Stage): { field: StateName; expr: Expr }[] {
  const before = varState();
  const after = st.apply(before);
  return (Object.keys(before) as StateName[])
    .filter((k) => after[k] !== before[k])
    .map((field) => ({ field, expr: after[field] }));
}
