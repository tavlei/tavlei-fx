// Expression IR for material nodes. One tree per node (nodes.ts); every target walks the same tree:
// the CPU evaluator (eval.ts), TSL (emit-tsl.ts), GLSL (emit-glsl.ts, T6b) and URP HLSL (emit-hlsl.ts).
// Values are float, vec2, vec3 or vec4; a binary op on a scalar and a vector broadcasts the scalar.

/** Per-particle inputs a material reads (the `ParticleInputs` contract of runtimes/web/src/material-hook.ts). */
export const INPUTS = {
  uv: 2, // base texture uv (current flipbook frame)
  uv2: 2, // next flipbook frame uv
  frameBlend: 1, // 0..1 between the uv and uv2 frames
  color: 4, // vertex colour, linear rgb + alpha
  age: 1, // normalised particle age 0..1
  ndotv: 1, // |dot(normal, view)| 0..1; 1 for billboards facing the camera
  depthFade: 1, // scene depth minus fragment depth, metres
  time: 1, // effect time, seconds (deterministic; not the engine clock)
  screenUv: 2, // this fragment's position on the render target, 0..1, v up (refraction)
} as const;
export type InputName = keyof typeof INPUTS;

/** Shading state threaded through the node pipeline. */
export const STATE = { uv: 2, uv2: 2, rgb: 3, alpha: 1, mask: 1 } as const;
export type StateName = keyof typeof STATE;

export type ParamType = 'float' | 'vec2' | 'vec4';
/** Textures a material samples: its base texture, the ramp strip and the scene behind it (linear, screen uv v up). */
export type SampleTex = 'base' | 'ramp' | 'scene';
export type BinaryOp = 'add' | 'sub' | 'mul' | 'div' | 'min' | 'max' | 'pow' | 'step' | 'dot';
export type UnaryOp = 'saturate' | 'abs' | 'fract' | 'floor' | 'length' | 'luma';

export type Expr =
  | { op: 'const'; v: number[] }
  | { op: 'input'; name: InputName }
  | { op: 'var'; name: StateName } // the current value of a state field (uber-shader emission)
  | { op: 'param'; name: string; type: ParamType }
  | { op: 'sample'; tex: SampleTex; uv: Expr }
  | { op: BinaryOp; a: Expr; b: Expr }
  | { op: UnaryOp; a: Expr }
  | { op: 'lerp'; a: Expr; b: Expr; t: Expr }
  | { op: 'smoothstep'; e0: Expr; e1: Expr; x: Expr }
  | { op: 'swizzle'; a: Expr; s: string }
  | { op: 'vec'; parts: Expr[] }
  | { op: 'valueNoise'; uv: Expr; octaves: Expr; seed: Expr };

export type ShadeState = { uv: Expr; uv2: Expr; rgb: Expr; alpha: Expr; mask: Expr };

/** Rec. 709 luma weights on linear rgb (`luma` op). */
export const LUMA = [0.2126, 0.7152, 0.0722] as const;

/** Value noise: lattice period in cells across uv 0..1 (the T5 `noise` texture). */
export const NOISE_PERIOD = 8;
/** fbm: octave k has frequency 2^k, amplitude 0.5^k and seed `seed + k`; at most 4 octaves. */
export const MAX_OCTAVES = 4;

const BINARY = new Set<string>(['add', 'sub', 'mul', 'div', 'min', 'max', 'pow', 'step', 'dot']);
const UNARY = new Set<string>(['saturate', 'abs', 'fract', 'floor', 'length', 'luma']);
export const isBinary = (e: Expr): e is Extract<Expr, { op: BinaryOp }> => BINARY.has(e.op);
export const isUnary = (e: Expr): e is Extract<Expr, { op: UnaryOp }> => UNARY.has(e.op);

// Builders keep nodes.ts short.
export const c = (...v: number[]): Expr => ({ op: 'const', v });
export const input = (name: InputName): Expr => ({ op: 'input', name });
export const v = (name: StateName): Expr => ({ op: 'var', name });
export const param = (name: string, type: ParamType = 'float'): Expr => ({ op: 'param', name, type });
export const sample = (tex: SampleTex, uv: Expr): Expr => ({ op: 'sample', tex, uv });
const bin = (op: BinaryOp) => (a: Expr, b: Expr): Expr => ({ op, a, b });
export const add = bin('add');
export const sub = bin('sub');
export const mul = bin('mul');
export const div = bin('div');
export const min = bin('min');
export const max = bin('max');
export const pow = bin('pow');
/** `b >= a ? 1 : 0` (GLSL/HLSL `step(edge, x)`). */
export const step = bin('step');
export const dot = bin('dot');
const un = (op: UnaryOp) => (a: Expr): Expr => ({ op, a });
export const saturate = un('saturate');
export const abs = un('abs');
export const fract = un('fract');
export const floor = un('floor');
export const length = un('length');
export const luma = un('luma');
export const lerp = (a: Expr, b: Expr, t: Expr): Expr => ({ op: 'lerp', a, b, t });
export const smoothstep = (e0: Expr, e1: Expr, x: Expr): Expr => ({ op: 'smoothstep', e0, e1, x });
export const swizzle = (a: Expr, s: string): Expr => ({ op: 'swizzle', a, s });
export const vec = (...parts: Expr[]): Expr => ({ op: 'vec', parts });
export const valueNoise = (uv: Expr, octaves: Expr, seed: Expr): Expr => ({ op: 'valueNoise', uv, octaves, seed });

const PARAM_DIM: Record<ParamType, number> = { float: 1, vec2: 2, vec4: 4 };
const SWIZZLE = /^[xyzw]{1,4}$|^[rgba]{1,4}$/;

/** Component count (1..4) of an expression; throws on a type error (mismatched vector sizes, bad swizzle). */
export function typeOf(e: Expr): number {
  switch (e.op) {
    case 'const':
      if (e.v.length < 1 || e.v.length > 4) throw new Error(`const needs 1..4 components, got ${e.v.length}`);
      return e.v.length;
    case 'input':
      return INPUTS[e.name];
    case 'var':
      return STATE[e.name];
    case 'param':
      return PARAM_DIM[e.type];
    case 'sample':
      if (typeOf(e.uv) !== 2) throw new Error('sample needs a vec2 uv');
      return 4;
    case 'dot': {
      const a = typeOf(e.a);
      if (a !== typeOf(e.b)) throw new Error('dot needs two vectors of one size');
      return 1;
    }
    case 'length':
      typeOf(e.a);
      return 1;
    case 'luma':
      if (typeOf(e.a) !== 3) throw new Error('luma needs a vec3');
      return 1;
    case 'lerp':
      return broadcast(broadcast(typeOf(e.a), typeOf(e.b), 'lerp'), typeOf(e.t), 'lerp');
    case 'smoothstep':
      return broadcast(broadcast(typeOf(e.e0), typeOf(e.e1), 'smoothstep'), typeOf(e.x), 'smoothstep');
    case 'swizzle': {
      const n = typeOf(e.a);
      if (!SWIZZLE.test(e.s)) throw new Error(`bad swizzle "${e.s}"`);
      const idx = [...e.s].map(swizzleIndex);
      if (idx.some((i) => i >= n)) throw new Error(`swizzle "${e.s}" reads past a ${n}-component value`);
      return e.s.length;
    }
    case 'vec': {
      const n = e.parts.reduce((s, p) => s + typeOf(p), 0);
      if (n < 2 || n > 4) throw new Error(`vec needs 2..4 components, got ${n}`);
      return n;
    }
    case 'valueNoise':
      if (typeOf(e.uv) !== 2 || typeOf(e.octaves) !== 1 || typeOf(e.seed) !== 1)
        throw new Error('valueNoise needs (vec2 uv, float octaves, float seed)');
      return 1;
    default:
      if (isBinary(e)) return broadcast(typeOf(e.a), typeOf(e.b), e.op);
      if (isUnary(e)) return typeOf(e.a);
      throw new Error(`unknown op ${(e as { op: string }).op}`);
  }
}

function broadcast(a: number, b: number, op: string): number {
  if (a === b || b === 1) return a;
  if (a === 1) return b;
  throw new Error(`${op}: cannot combine a ${a}-component and a ${b}-component value`);
}

export const swizzleIndex = (ch: string): number => 'xyzw'.indexOf(ch) >= 0 ? 'xyzw'.indexOf(ch) : 'rgba'.indexOf(ch);

/** Direct children of an expression, in evaluation order. */
export function children(e: Expr): Expr[] {
  switch (e.op) {
    case 'const':
    case 'input':
    case 'var':
    case 'param':
      return [];
    case 'sample':
      return [e.uv];
    case 'lerp':
      return [e.a, e.b, e.t];
    case 'smoothstep':
      return [e.e0, e.e1, e.x];
    case 'swizzle':
      return [e.a];
    case 'vec':
      return e.parts;
    case 'valueNoise':
      return [e.uv, e.octaves, e.seed];
    default:
      if (isBinary(e)) return [e.a, e.b];
      if (isUnary(e)) return [e.a];
      throw new Error(`unknown op ${(e as { op: string }).op}`);
  }
}

const LEAF = new Set(['const', 'input', 'var', 'param']);

/**
 * Orders the shared subexpressions of `roots` for emission: every non-leaf expression object reached more than once
 * (by identity), plus every `sample` and `valueNoise`, becomes a temporary. Temporaries come children first, so an
 * emitter declares them in order and then writes the roots, referring to a temporary by its name.
 */
export function linearize(roots: Expr[], prefix = 't'): { temps: { name: string; expr: Expr }[]; names: Map<Expr, string> } {
  const uses = new Map<Expr, number>();
  const count = (e: Expr) => {
    const n = (uses.get(e) ?? 0) + 1;
    uses.set(e, n);
    if (n === 1) children(e).forEach(count);
  };
  roots.forEach(count);
  const names = new Map<Expr, string>();
  const temps: { name: string; expr: Expr }[] = [];
  const visit = (e: Expr) => {
    if (names.has(e)) return;
    children(e).forEach(visit);
    if (LEAF.has(e.op)) return;
    if ((uses.get(e) ?? 0) > 1 || e.op === 'sample' || e.op === 'valueNoise') {
      const name = `${prefix}${temps.length}`;
      names.set(e, name);
      temps.push({ name, expr: e });
    }
  };
  roots.forEach(visit);
  return { temps, names };
}

/** Float literal with a decimal point (`1.0`, `0.5`, `-2.25`), shortest exact form. */
export function lit(n: number): string {
  if (!Number.isFinite(n)) throw new Error(`non-finite constant ${n}`);
  const s = String(n);
  return /[.e]/.test(s) ? s : `${s}.0`;
}

// ---- Integer hash and value noise (T5 rule; shared by every target) ----

/** T5 `ihash`: 32-bit unsigned maths, result in [0, 1). */
export function ihash(x: number, y: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2246822519 | 0)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

const wrap = (i: number) => ((i % NOISE_PERIOD) + NOISE_PERIOD) % NOISE_PERIOD;

/** One octave of tileable value noise at cell coordinates `p` (smoothstep bilinear between lattice hashes). */
export function valueNoise1(px: number, py: number, seed: number): number {
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const fx = px - ix;
  const fy = py - iy;
  const wx = fx * fx * (3 - 2 * fx);
  const wy = fy * fy * (3 - 2 * fy);
  const x0 = wrap(ix);
  const x1 = wrap(ix + 1);
  const y0 = wrap(iy);
  const y1 = wrap(iy + 1);
  const a = ihash(x0, y0, seed) + (ihash(x1, y0, seed) - ihash(x0, y0, seed)) * wx;
  const b = ihash(x0, y1, seed) + (ihash(x1, y1, seed) - ihash(x0, y1, seed)) * wx;
  return a + (b - a) * wy;
}

/**
 * fbm value noise at `uv` (period 1 in uv): octave k samples `valueNoise1(uv * 8 * 2^k, seed + k)` with amplitude
 * 0.5^k; octaves past `octaves` get weight `step(k + 0.5, octaves)` = 0; the sum is divided by the total weight.
 * `seed` is truncated to an unsigned integer.
 */
export function fbm(u: number, vv: number, octaves: number, seed: number): number {
  const s = Math.trunc(seed) >>> 0;
  let sum = 0;
  let norm = 0;
  for (let k = 0; k < MAX_OCTAVES; k++) {
    const w = (k === 0 ? 1 : octaves >= k + 0.5 ? 1 : 0) * 0.5 ** k;
    const f = NOISE_PERIOD * 2 ** k;
    if (w > 0) sum += w * valueNoise1(u * f, vv * f, (s + k) >>> 0);
    norm += w;
  }
  return sum / norm;
}
