// tavlei-fx particle materials from material plans (compiler `planMaterial`): the generated GLSL uber fragment on the
// classic WebGLRenderer, the generated TSL graph on WebGPURenderer. Both go through the T3 hooks (material-hook.ts).
// One hook (program, uniforms) per plan + base texture + renderer kind; every call returns a new instance of it, so each
// emitter owns its material like in stage 0 while equal materials still share one quarks batch.
import * as THREE from 'three';
import { texture, uniform } from 'three/tsl';
import type { MaterialPlan } from '@tavlei-fx/compiler';
import { particleNodeMaterialClass, particleShaderMaterialClass, materialHook, type Node, type NodeBuild } from './material-hook';
import { TFX_GLSL_UNIFORMS, tfxGlsl } from './generated/tfx-glsl';
import { TFX_PARAMS, buildTfx } from './generated/tfx-nodes';

export type MaterialKind = 'glsl' | 'tsl';
/** `depth`: a scene depth texture reaches the particles (soft fade). Without it the `soft` node is off. */
export type MaterialOptions = { depth?: boolean };

const SOFT = '_TFX_SOFT';
export const NO_DEPTH_LINE =
  'tavlei-fx: a material uses the "soft" node but no depth texture is available; particles draw without the soft fade.\n' +
  'To fade, give the particles a scene depth texture (materialFor(..., { depth: true })).';

type Entry = { C: new () => THREE.Material; base: THREE.Texture; setTime(t: number): void };
const cache = new Map<string, Entry>();
const byClass = new WeakMap<object, Entry>();

/** 256×1 sRGB ramp strip as a texture: bilinear, clamp, no mipmaps (decoded to linear by the sampler). */
function rampTexture(bytes: Uint8Array): THREE.DataTexture {
  const t = new THREE.DataTexture(bytes, bytes.length / 4, 1, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

const SIGNATURE = 'vec4 tfxFragment(TfxParticleInputs inp)';
/** Premultiplied blend (One, OneMinusSrcAlpha): the uber fragment returns straight rgb, so multiply it here. */
function premultiplyGlsl(fragment: string): string {
  if (!fragment.includes(SIGNATURE)) throw new Error(`generated GLSL changed: "${SIGNATURE}" not found; update runtimes/web/src/material.ts`);
  return `${fragment.replace(SIGNATURE, 'vec4 tfxUber(TfxParticleInputs inp)')}
${SIGNATURE} {
  vec4 c = tfxUber(inp);
  return vec4(c.rgb * c.a, c.a);
}
`;
}

function glslEntry(plan: MaterialPlan, keywords: string[], base: THREE.Texture): Entry {
  const ramp = plan.ramp ? rampTexture(plan.ramp) : null;
  const values: Record<string, unknown> = {};
  for (const [name, type] of Object.entries(TFX_GLSL_UNIFORMS)) {
    if (type === 'sampler2D') values[name] = name === '_BaseMap' ? base : ramp;
    else if (type === 'vec4') values[name] = new THREE.Vector4(...(plan.vectors[name] ?? [0, 0, 0, 0]));
    else values[name] = plan.floats[name] ?? 0;
  }
  const src = tfxGlsl(keywords);
  const fragment = plan.blend === 'premultiplied' ? premultiplyGlsl(src.fragment) : src.fragment;
  const C = particleShaderMaterialClass({ vertexExtra: src.vertexExtra, fragment, uniforms: values }, plan.blend);
  const uniforms = (materialHook(C.prototype as THREE.Material) as { uniforms: Record<string, THREE.IUniform> }).uniforms;
  return { C, base, setTime: (t) => (uniforms._TfxTime!.value = t) };
}

function tslEntry(plan: MaterialPlan, keywords: string[], base: THREE.Texture): Entry {
  const ramp = plan.ramp ? rampTexture(plan.ramp) : null;
  const params: Record<string, Node> = { _BaseMap: texture(base), _TfxRampTex: texture(ramp ?? base) };
  for (const p of TFX_PARAMS)
    params[p.name] = p.type === 'vec4'
      ? uniform(new THREE.Vector4(...(plan.vectors[p.name] ?? [0, 0, 0, 0])))
      : uniform(plan.floats[p.name] ?? 0);
  const time = uniform(0);
  const build: NodeBuild = (inp) => {
    const out = buildTfx({ ...inp, time }, params, keywords);
    return plan.blend === 'premultiplied' ? { color: out.color.mul(out.alpha), alpha: out.alpha } : out;
  };
  return { C: particleNodeMaterialClass(build, plan.blend), base, setTime: (t) => (time.value = t) };
}

/**
 * A quarks source material for one plan: GLSL for the classic WebGLRenderer (`kind` 'glsl'), TSL for WebGPURenderer
 * ('tsl'); pick `kind` with `rendererKind(renderer)`. The compiled hook is cached by plan + base texture + kind; each
 * call returns a new instance of it (equal instances share one quarks batch). A `soft` node without `depth` is dropped
 * with one console.warn (per cached material).
 */
export function materialFor(plan: MaterialPlan, base: THREE.Texture, kind: MaterialKind, o: MaterialOptions = {}): THREE.Material {
  const depth = o.depth === true;
  const key = JSON.stringify([kind, base.id, depth, plan.blend, plan.keywords, plan.floats, plan.vectors,
    plan.ramp ? Array.from(plan.ramp) : null]);
  let e = cache.get(key);
  if (!e) {
    const keywords = plan.keywords.filter((k) => depth || k !== SOFT);
    if (keywords.length < plan.keywords.length) console.warn(NO_DEPTH_LINE);
    e = kind === 'glsl' ? glslEntry(plan, keywords, base) : tslEntry(plan, keywords, base);
    cache.set(key, e);
    byClass.set(e.C, e);
  }
  return new e.C();
}

function entryOf(m: THREE.Material): Entry | undefined {
  return byClass.get(m.constructor);
}

/** Effect time in seconds for the material's noise/distortion scroll (shared by every instance of the same material). */
export function setMaterialTime(m: THREE.Material, seconds: number): void {
  entryOf(m)?.setTime(seconds);
}

/** The base texture of a material from `materialFor`, else undefined. */
export function materialTexture(m: THREE.Material): THREE.Texture | undefined {
  return entryOf(m)?.base;
}
