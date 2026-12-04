// GLSL ES 3.00 emitter for the classic three.js WebGLRenderer (T6b). Walks the same expression trees as the CPU
// evaluator, TSL and HLSL: one uber fragment, one `#ifdef` block per pipeline stage, one `#define` per keyword. The
// fragment defines `vec4 tfxFragment(TfxParticleInputs inp)` for the GLSL hook `particleShaderMaterial`
// (runtimes/web/src/material-hook.ts), which declares the struct and feeds it from quarks' attributes and varyings.
import { suggestIds } from '@tavlei-fx/spec';
import {
  LUMA, MAX_OCTAVES, NOISE_PERIOD, STATE, isBinary, isUnary, lit, linearize, typeOf, v, type Expr, type ShadeState,
  type StateName,
} from './ir';
import { BASE_TEX, NODES, PIPELINE, RAMP_TEX, SCENE_SRGB, SCENE_TEX, TIME_PARAM, initialState, stageUpdates, type Stage } from './nodes';

/** Repo-relative path of the generated module. */
export const GENERATED_GLSL = 'runtimes/web/src/generated/tfx-glsl.ts';

const TYPE = ['', 'float', 'vec2', 'vec3', 'vec4'] as const;
const STATE_NAMES = Object.keys(STATE) as StateName[];
const TEX: Record<'base' | 'ramp', string> = { base: BASE_TEX, ramp: RAMP_TEX };

/** `x` as an n-component value (scalars are splatted; GLSL builtins do not broadcast every argument). */
const widen = (x: string, from: number, n: number) => (from === 1 && n > 1 ? `${TYPE[n]}(${x})` : x);

/** One expression as GLSL; `names` maps shared subexpressions to their temporaries. */
export function glslExpr(e: Expr, names: Map<Expr, string> = new Map(), top = false): string {
  const t = top ? undefined : names.get(e); // `top`: the definition of a temporary, not a reference to it
  if (t) return t;
  const r = (x: Expr) => glslExpr(x, names);
  const n = typeOf(e);
  const w = (x: Expr) => widen(r(x), typeOf(x), n);
  switch (e.op) {
    case 'const':
      return e.v.length === 1 ? lit(e.v[0]!) : `${TYPE[e.v.length]}(${e.v.map(lit).join(', ')})`;
    case 'input':
      return e.name === 'time' ? TIME_PARAM : `inp.${e.name}`;
    case 'var':
      return e.name;
    case 'param':
      return e.type === 'vec2' ? `${e.name}.xy` : e.name; // vec2 params are vec4 uniforms
    case 'sample':
      return e.tex === 'scene' ? `tfxSampleScene(${r(e.uv)})` : `texture(${TEX[e.tex]}, ${r(e.uv)})`;
    case 'dot':
      return `dot(${r(e.a)}, ${r(e.b)})`;
    case 'length':
      return `length(${r(e.a)})`;
    case 'luma':
      return `dot(${r(e.a)}, vec3(${LUMA.map(lit).join(', ')}))`;
    case 'lerp':
      return `mix(${w(e.a)}, ${w(e.b)}, ${typeOf(e.t) === 1 ? r(e.t) : w(e.t)})`;
    case 'smoothstep': {
      const scalarEdges = typeOf(e.e0) === 1 && typeOf(e.e1) === 1;
      return scalarEdges ? `smoothstep(${r(e.e0)}, ${r(e.e1)}, ${w(e.x)})` : `smoothstep(${w(e.e0)}, ${w(e.e1)}, ${w(e.x)})`;
    }
    case 'swizzle': {
      // GLSL ES 3.00 cannot swizzle a scalar.
      if (typeOf(e.a) === 1) return widen(r(e.a), 1, e.s.length);
      return `${atom(e.a, r(e.a))}.${e.s}`;
    }
    case 'vec':
      return `${TYPE[n]}(${e.parts.map(r).join(', ')})`;
    case 'valueNoise':
      return `tfxFbm(${r(e.uv)}, ${r(e.octaves)}, ${r(e.seed)})`;
    default:
      if (isBinary(e)) {
        const infix = { add: '+', sub: '-', mul: '*', div: '/' }[e.op as string];
        if (infix) return `(${r(e.a)} ${infix} ${r(e.b)})`;
        return `${e.op}(${w(e.a)}, ${w(e.b)})`; // min, max, pow, step
      }
      if (isUnary(e)) {
        if (e.op === 'saturate') return `clamp(${r(e.a)}, 0.0, 1.0)`;
        return `${e.op}(${r(e.a)})`; // abs, fract, floor
      }
      throw new Error(`unknown op ${(e as Expr).op}`);
  }
}

/** Parenthesise anything but a name, member access or call before a swizzle. */
const atom = (e: Expr, s: string) => (/^[A-Za-z_][\w.]*(\(.*\))?$/.test(s) && !s.startsWith('(') ? s : `(${s})`);

/** Temporaries plus `type name = expr;` lines for `fields` (all computed before any is assigned). */
function block(fields: { field: StateName; expr: Expr }[], indent: string, declare: boolean): string[] {
  const { temps, names } = linearize(fields.map((f) => f.expr));
  const lines = temps.map((t) => `${indent}${TYPE[typeOf(t.expr)]} ${t.name} = ${glslExpr(t.expr, names, true)};`);
  if (declare) {
    for (const f of fields) lines.push(`${indent}${TYPE[STATE[f.field]]} ${f.field} = ${glslExpr(f.expr, names)};`);
    return lines;
  }
  for (const f of fields) lines.push(`${indent}${TYPE[STATE[f.field]]} ${f.field}_ = ${glslExpr(f.expr, names)};`);
  lines.push(`${indent}${fields.map((f) => `${f.field} = ${f.field}_;`).join(' ')}`);
  return lines;
}

/** One pipeline stage as an `#ifdef` / `#ifndef` block (empty body for pass-through stages). */
export function glslStage(st: Stage): string {
  const body = stageUpdates(st);
  const inner = body.length ? ['  {', ...block(body, '    ', false), '  }'] : [`  // ${st.name}: state unchanged`];
  const open = st.when === null ? null : st.when.startsWith('!') ? `#ifndef ${st.when.slice(1)}` : `#ifdef ${st.when}`;
  return [...(open ? [open] : []), ...inner, ...(open ? ['#endif'] : []), ''].join('\n');
}

/** Uniform name → GLSL type: textures, time and every node parameter (vec2 params as vec4). */
export function glslUniforms(): Record<string, 'float' | 'vec4' | 'sampler2D'> {
  const u: Record<string, 'float' | 'vec4' | 'sampler2D'> = {
    [BASE_TEX]: 'sampler2D', [RAMP_TEX]: 'sampler2D', [SCENE_TEX]: 'sampler2D', [SCENE_SRGB]: 'float', [TIME_PARAM]: 'float',
  };
  for (const n of Object.values(NODES)) for (const p of n.params) u[p.name] = p.type === 'float' ? 'float' : 'vec4';
  return u;
}

const hex = (n: number) => `0x${n.toString(16).toUpperCase()}u`;

/** T5 `ihash` and fbm value noise (ir.ts `ihash`, `valueNoise1`, `fbm`) with 32-bit unsigned maths. */
function noiseFunctions(): string {
  const P = lit(NOISE_PERIOD);
  const octaves = Array.from({ length: MAX_OCTAVES }, (_, k) => {
    const wgt = k === 0 ? '1.0' : `step(${lit(k + 0.5)}, octaves) * ${lit(0.5 ** k)}`;
    return `  w = ${wgt}; sum += w * tfxValueNoise1(uv * ${lit(NOISE_PERIOD * 2 ** k)}, s + ${k}u); norm += w;`;
  });
  return `// T5 integer hash: 32-bit unsigned, result in [0, 1).
float tfxHash(uint x, uint y, uint seed) {
  uint h = x * ${hex(374761393)} + y * ${hex(668265263)} + seed * ${hex(2246822519)};
  h = (h ^ (h >> 13u)) * ${hex(1274126177)};
  h ^= h >> 16u;
  return float(h) * (1.0 / 4294967296.0);
}

// One octave of tileable value noise at cell coordinates p (period ${NOISE_PERIOD} cells).
float tfxValueNoise1(vec2 p, uint seed) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * (3.0 - 2.0 * f);
  uvec2 i0 = uvec2(mod(i, ${P}));
  uvec2 i1 = uvec2(mod(i + 1.0, ${P}));
  float a = mix(tfxHash(i0.x, i0.y, seed), tfxHash(i1.x, i0.y, seed), w.x);
  float b = mix(tfxHash(i0.x, i1.y, seed), tfxHash(i1.x, i1.y, seed), w.x);
  return mix(a, b, w.y);
}

// fbm: octave k at frequency ${NOISE_PERIOD}·2^k, amplitude 0.5^k, seed + k; octaves past \`octaves\` weigh 0.
float tfxFbm(vec2 uv, float octaves, float seed) {
  uint s = uint(int(seed));
  float sum = 0.0;
  float norm = 0.0;
  float w;
${octaves.join('\n')}
  return sum / norm;
}`;
}

/** The uber fragment without defines: uniforms, noise functions and `tfxFragment`. */
export function glslFragment(): string {
  const u = glslUniforms();
  const init = initialState();
  const initLines = block(STATE_NAMES.map((k) => ({ field: k, expr: init[k] })), '  ', true);
  return `// tavlei-fx particle material (GLSL ES 3.00), generated from compiler/src/nodes.ts by compiler/src/emit-glsl.ts.
${Object.entries(u).map(([name, type]) => `uniform ${type} ${name};`).join('\n')}

${noiseFunctions()}

// The scene behind (refraction): the framebuffer copy, decoded to linear when it holds sRGB bytes (${SCENE_SRGB} = 1).
vec4 tfxSampleScene(vec2 uv) {
  vec4 c = texture(${SCENE_TEX}, uv);
  vec3 lin = mix(c.rgb / 12.92, pow((c.rgb + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c.rgb));
  return vec4(mix(c.rgb, lin, ${SCENE_SRGB}), c.a);
}

vec4 tfxFragment(TfxParticleInputs inp) {
${initLines.join('\n')}
${PIPELINE.map(glslStage).join('')}  return vec4(rgb, alpha);
}
`;
}

const KEYWORDS = Object.values(NODES).map((n) => n.keyword);

/** Hook sources for one keyword set: one `#define` per keyword before the uber fragment. */
export function glslSource(keywords: readonly string[]): { vertexExtra: string; fragment: string } {
  for (const k of keywords) {
    if (KEYWORDS.includes(k)) continue;
    const s = suggestIds(k.toLowerCase(), KEYWORDS.map((x) => x.toLowerCase())).map((x) => x.toUpperCase());
    throw new Error(`unknown material keyword "${k}". ${s.length ? `Did you mean "${s[0]}"?` : ''}\n` +
      `Known keywords: ${KEYWORDS.join(', ')}`);
  }
  return { vertexExtra: '', fragment: keywords.map((k) => `#define ${k}\n`).join('') + glslFragment() };
}

/** The whole generated module `runtimes/web/src/generated/tfx-glsl.ts`. */
export function emitGlsl(): string {
  const u = glslUniforms();
  return `// Generated by \`npm run shaders:gen\` (compiler/bin/gen-glsl.ts, compiler/src/emit-glsl.ts). Do not edit by hand.
// GLSL ES 3.00 uber fragment for the classic WebGLRenderer: pass \`tfxGlsl(plan.keywords)\` to particleShaderMaterial.

/** Material keywords, one \`#define\` each. */
export const TFX_GLSL_KEYWORDS = ${JSON.stringify(KEYWORDS)} as const;
export type TfxGlslKeyword = (typeof TFX_GLSL_KEYWORDS)[number];

/** Uniform name → GLSL type. vec2 parameters are vec4 uniforms (xy used). */
export const TFX_GLSL_UNIFORMS = {
${Object.entries(u).map(([k, t]) => `  ${k}: '${t}',`).join('\n')}
} as const;

/** Extra vertex code: none (every input comes from the hook's varyings). */
export const TFX_GLSL_VERTEX = '';

/** The uber fragment: defines \`vec4 tfxFragment(TfxParticleInputs inp)\`, linear rgb and alpha. */
export const TFX_GLSL_FRAGMENT = ${JSON.stringify(glslFragment())};

/** Hook sources for one keyword set (\`MaterialPlan.keywords\`): one \`#define\` per keyword before the fragment. */
export function tfxGlsl(keywords: readonly string[]): { vertexExtra: string; fragment: string } {
  for (const k of keywords)
    if (!(TFX_GLSL_KEYWORDS as readonly string[]).includes(k))
      throw new Error(\`unknown material keyword "\${k}"\\nKnown keywords: \${TFX_GLSL_KEYWORDS.join(', ')}\`);
  return { vertexExtra: TFX_GLSL_VERTEX, fragment: keywords.map((k) => \`#define \${k}\\n\`).join('') + TFX_GLSL_FRAGMENT };
}
`;
}
