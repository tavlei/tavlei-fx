// CPU reference evaluator: runs the same expression trees as the shaders, in double precision. The source of
// test-vectors/nodes.json and the reference for per-node quad tests (T9, T13).
import type { MaterialStack } from '@tavlei-fx/spec';
import { srgbToLinear } from '@tavlei-fx/spec';
import { LUMA, fbm, isBinary, isUnary, swizzleIndex, typeOf, type Expr, type InputName, type ShadeState } from './ir';
import { NODES, PIPELINE, initialState, stageActive } from './nodes';
import { planMaterial, RAMP_WIDTH } from './plan';

export type CpuInputs = {
  uv: [number, number];
  uv2: [number, number];
  frameBlend: number;
  color: [number, number, number, number]; // linear rgb + alpha
  age: number;
  ndotv: number;
  depthFade: number;
  time: number;
  screenUv?: [number, number]; // needed by `refraction` only
};
/** RGBA texels, linear 0..1, row-major, row 0 at v = 0. Sampled bilinear with clamp, texel centres at (i + 0.5)/w. */
export type CpuTexture = { width: number; height: number; data: ArrayLike<number> };
export type CpuTextures = { base: CpuTexture; ramp?: CpuTexture | null; scene?: CpuTexture | null };

export type EvalEnv = {
  inputs: CpuInputs;
  params: Record<string, number | readonly number[]>;
  tex: CpuTextures;
  vars?: Partial<Record<keyof ShadeState, number[]>>;
};

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Bilinear, clamp-to-edge sample → [r, g, b, a]. */
export function sampleTexture(t: CpuTexture, u: number, v: number): number[] {
  const x = clamp(u * t.width - 0.5, 0, t.width - 1);
  const y = clamp(v * t.height - 0.5, 0, t.height - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, t.width - 1);
  const y1 = Math.min(y0 + 1, t.height - 1);
  const fx = x - x0;
  const fy = y - y0;
  const at = (i: number, j: number, k: number) => t.data[(j * t.width + i) * 4 + k]!;
  return [0, 1, 2, 3].map((k) => {
    const a = at(x0, y0, k) + (at(x1, y0, k) - at(x0, y0, k)) * fx;
    const b = at(x0, y1, k) + (at(x1, y1, k) - at(x0, y1, k)) * fx;
    return a + (b - a) * fy;
  });
}

/** An RGBA8 sRGB strip (e.g. `MaterialPlan.ramp`) as a linear CPU texture; alpha stays linear. */
export function textureFromSrgb(bytes: Uint8Array, width = RAMP_WIDTH, height = 1): CpuTexture {
  const data = new Float64Array(bytes.length);
  bytes.forEach((b, i) => (data[i] = i % 4 === 3 ? b / 255 : srgbToLinear(b / 255)));
  return { width, height, data };
}

const n2 = (a: number[], b: number[], f: (x: number, y: number) => number): number[] => {
  const n = Math.max(a.length, b.length);
  return Array.from({ length: n }, (_, i) => f(a[a.length === 1 ? 0 : i]!, b[b.length === 1 ? 0 : i]!));
};

const BIN: Record<string, (x: number, y: number) => number> = {
  add: (x, y) => x + y,
  sub: (x, y) => x - y,
  mul: (x, y) => x * y,
  div: (x, y) => x / y,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
  step: (edge, x) => (x >= edge ? 1 : 0),
};
const UN: Record<string, (x: number) => number> = {
  saturate: (x) => clamp(x, 0, 1),
  abs: Math.abs,
  fract: (x) => x - Math.floor(x),
  floor: Math.floor,
};
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Evaluates one expression; shared subexpressions are computed once (memoised by identity). */
export function evalExpr(e: Expr, env: EvalEnv, memo = new Map<Expr, number[]>()): number[] {
  const hit = memo.get(e);
  if (hit) return hit;
  const r = (x: Expr) => evalExpr(x, env, memo);
  let out: number[];
  switch (e.op) {
    case 'const':
      out = e.v;
      break;
    case 'input': {
      const x = env.inputs[e.name as InputName];
      if (x === undefined) throw new Error(`input "${e.name}" has no value`);
      out = typeof x === 'number' ? [x] : [...x];
      break;
    }
    case 'var': {
      const x = env.vars?.[e.name];
      if (!x) throw new Error(`state "${e.name}" has no value`);
      out = x;
      break;
    }
    case 'param': {
      const x = env.params[e.name];
      if (x === undefined) throw new Error(`param ${e.name} has no value`);
      out = typeof x === 'number' ? [x] : [...x].slice(0, e.type === 'vec2' ? 2 : 4);
      break;
    }
    case 'sample': {
      const t = env.tex[e.tex];
      if (!t) throw new Error(`texture "${e.tex}" is missing`);
      const [u, v] = r(e.uv);
      out = sampleTexture(t, u!, v!);
      break;
    }
    case 'dot': {
      const a = r(e.a);
      const b = r(e.b);
      out = [a.reduce((s, x, i) => s + x * b[i]!, 0)];
      break;
    }
    case 'length':
      out = [Math.hypot(...r(e.a))];
      break;
    case 'luma': {
      const a = r(e.a);
      out = [LUMA[0] * a[0]! + LUMA[1] * a[1]! + LUMA[2] * a[2]!];
      break;
    }
    case 'lerp': {
      const a = r(e.a);
      const b = r(e.b);
      const t = r(e.t);
      const pick = (v: number[], i: number) => v[v.length === 1 ? 0 : i]!;
      out = Array.from({ length: Math.max(a.length, b.length, t.length) }, (_, i) =>
        pick(a, i) + (pick(b, i) - pick(a, i)) * pick(t, i));
      break;
    }
    case 'smoothstep': {
      const e0 = r(e.e0);
      const e1 = r(e.e1);
      const x = r(e.x);
      const n = Math.max(e0.length, e1.length, x.length);
      const pick = (v: number[], i: number) => v[v.length === 1 ? 0 : i]!;
      out = Array.from({ length: n }, (_, i) => smooth(pick(e0, i), pick(e1, i), pick(x, i)));
      break;
    }
    case 'swizzle': {
      const a = r(e.a);
      out = [...e.s].map((ch) => a[swizzleIndex(ch)]!);
      break;
    }
    case 'vec':
      out = e.parts.flatMap(r);
      break;
    case 'valueNoise': {
      const [u, v] = r(e.uv);
      out = [fbm(u!, v!, r(e.octaves)[0]!, r(e.seed)[0]!)];
      break;
    }
    default:
      if (isBinary(e)) out = n2(r(e.a), r(e.b), BIN[e.op]!);
      else if (isUnary(e)) out = r(e.a).map(UN[e.op]!);
      else throw new Error(`unknown op ${(e as Expr).op}`);
  }
  memo.set(e, out);
  return out;
}

/** The composed state expressions of a stack: the pipeline applied to the initial state, inactive stages skipped. */
export function composeStack(stack: MaterialStack | undefined): ShadeState {
  const kw = new Set((stack?.nodes ?? []).map((n) => NODES[n.node].keyword));
  let s = initialState();
  for (const st of PIPELINE) if (stageActive(st, kw)) s = st.apply(s);
  for (const e of Object.values(s)) typeOf(e);
  return s;
}

/** Every state field of one fragment after the whole stack (uv, uv2, rgb, alpha, mask). */
export function evalState(
  stack: MaterialStack | undefined,
  inp: CpuInputs,
  tex: CpuTextures,
): Record<keyof ShadeState, number[]> {
  // The ramp texture comes from `tex.ramp`; the plan only supplies the parameter values here.
  const plan = planMaterial(stack, Array(5).fill('#000000'), 'additive');
  const s = composeStack(stack);
  const memo = new Map<Expr, number[]>();
  const env: EvalEnv = { inputs: inp, params: { ...plan.floats, ...plan.vectors }, tex };
  const out = {} as Record<keyof ShadeState, number[]>;
  for (const k of Object.keys(s) as (keyof ShadeState)[]) out[k] = evalExpr(s[k], env, memo);
  return out;
}

/** Linear rgb + alpha of one fragment of a particle with this material (before blending). */
export function evalMaterial(
  stack: MaterialStack | undefined,
  inp: CpuInputs,
  tex: CpuTextures,
): [number, number, number, number] {
  const s = evalState(stack, inp, tex);
  return [s.rgb[0]!, s.rgb[1]!, s.rgb[2]!, s.alpha[0]!];
}
