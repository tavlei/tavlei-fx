// Particle material hooks: how a tavlei-fx material reaches per-particle data inside three.quarks 0.18 batches, on both
// three.js renderers (spike report: docs/reports/2026-12-webgpu-spike.md).
//
// A quarks system takes a *source* material (blend state, marker). quarks builds its own batch material from it
// (GLSL ShaderMaterial on WebGLRenderer, TSL ParticleSpriteNodeMaterial on WebGPURenderer); `hookBatches` then
// rewrites that batch material in place:
// - GLSL: the fragment shader is replaced by a wrapper that calls the effect's `tfxFragment(TfxParticleInputs)`; the
//   vertex shader gets the extra varyings (next flipbook frame, frame blend, age, N·V).
// - TSL: `colorNode` is replaced by the effect's `build(inputs)`.
// Normalised age is not in quarks' instance buffers; `hookBatches` writes it into an extra per-instance attribute
// `tfxAge` after quarks fills the batch (same particle order), which both renderers read as a vertex attribute.
import * as THREE from 'three';
import { RenderMode, type BaseBatchedRenderer } from 'three.quarks';
import {
  Fn,
  attribute,
  screenUV,
  cameraViewMatrix,
  ceil,
  cross,
  float,
  floor,
  fract,
  max,
  modelNormalMatrix,
  modelViewMatrix,
  normalView,
  positionGeometry,
  positionView,
  select,
  uv,
  vec2,
  vec3,
  vec4,
  vertexStage,
} from 'three/tsl';
import { softParticleFade, tileUV } from 'three.quarks/webgpu';

// TSL nodes are loosely typed in @types/three; the hook contract only needs "a node".
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Node = any;
export type Blend = 'additive' | 'alpha' | 'premultiplied' | 'opaque';
/** Per-particle inputs every material node may read (the same names in GLSL: struct `TfxParticleInputs`). */
export type ParticleInputs = {
  uv: Node; uv2: Node; frameBlend: Node; color: Node; age: Node; ndotv: Node; depthFade: Node;
  /** This fragment on the render target, 0..1, v up (both renderers). */
  screenUv: Node;
};
/** `beforeDraw` runs before each batch of the material draws (WebGLRenderer, `onBeforeRender`): e.g. copy the scene.
 * `drawLast`: the batch draws after the other transparent batches of its layer order (renderOrder 2 * order + 1), so it
 * sees them (refraction). */
export type GlslHook = {
  vertexExtra: string; fragment: string; uniforms: Record<string, unknown>; beforeDraw?: (r: THREE.WebGLRenderer) => void;
  drawLast?: boolean;
};
export type NodeBuild = (inp: ParticleInputs) => { color: Node; alpha: Node };

const HOOKED = '__tavleiFxHooked';
/** The GLSL input struct every `tfxFragment` takes. */
export const TFX_STRUCT =
  'struct TfxParticleInputs { vec2 uv; vec2 uv2; float frameBlend; vec4 color; float age; float ndotv; float depthFade; vec2 screenUv; };';
const AGE = 'tfxAge';

export type Hook =
  | {
    kind: 'glsl'; vertexExtra: string; fragment: string; uniforms: Record<string, THREE.IUniform>;
    beforeDraw?: (r: THREE.WebGLRenderer) => void;
    drawLast?: boolean;
  }
  | { kind: 'node'; build: NodeBuild; drawLast?: boolean };
type HookSource = THREE.Material & { tfxHook?: Hook };

function applyBlend(m: THREE.Material, blend: Blend): void {
  m.transparent = blend !== 'opaque';
  m.depthWrite = blend === 'opaque';
  m.blending = blend === 'opaque' ? THREE.NoBlending :
    blend === 'additive' ? THREE.AdditiveBlending : THREE.NormalBlending;
  m.premultipliedAlpha = blend === 'premultiplied';
}

// quarks clones the source material into each batch (Material.copy drops functions from userData and clones uniforms)
// and groups systems into batches by material *properties*, `type` included. So every hook material gets its own
// subclass: clones keep the class, hence the hook (on the prototype, shared, live) and a unique `type`, so systems with
// the same hook material share a batch and different hook materials never do.
let nextHookId = 0;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hookClass<B extends new (...a: any[]) => THREE.Material>(Base: B, hook: Hook, init: (m: THREE.Material) => void): B {
  const type = `TavleiFxParticle${++nextHookId}`;
  const C = class extends Base {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    constructor(...a: any[]) {
      super(...a);
      this.type = type;
      init(this);
    }
  };
  (C.prototype as unknown as HookSource).tfxHook = hook;
  return C;
}

/**
 * Source material for a quarks system drawn by WebGPURenderer: the batch's colour becomes `build(inputs)`.
 * `color` is linear RGB, `alpha` the coverage; with `'premultiplied'` the colour is already multiplied by alpha.
 * Soft particles: `inputs.depthFade` is 1 unless the system has soft particles; the build applies it.
 */
export function particleNodeMaterial(build: NodeBuild, blend: Blend): THREE.Material {
  return new (particleNodeMaterialClass(build, blend))();
}

/**
 * A class of equal node source materials: every instance shares the hook (one quarks batch, one program) and draws
 * one uuid like any material, so callers can create one material per emitter and still batch together.
 */
export function particleNodeMaterialClass(build: NodeBuild, blend: Blend, o: { drawLast?: boolean } = {}): new () => THREE.Material {
  const C = hookClass(THREE.MeshBasicMaterial, { kind: 'node', build, drawLast: o.drawLast }, (m) => applyBlend(m, blend));
  return C as unknown as new () => THREE.Material;
}

/**
 * Source material for a quarks system drawn by the classic WebGLRenderer (GLSL ES 3.00 through three's ShaderMaterial).
 * `fragment` must define `vec4 tfxFragment(TfxParticleInputs inp)` returning linear RGB and alpha; the struct is
 * `{ vec2 uv; vec2 uv2; float frameBlend; vec4 color; float age; float ndotv; float depthFade; vec2 screenUv; }`.
 * `vertexExtra` goes to the vertex shader's global scope; a `void tfxVertex()` defined there runs at the end of main.
 * `uniforms` are shared by every batch built from this material: change `material.uniforms[name].value` to animate.
 */
export function particleShaderMaterial(glsl: GlslHook, blend: Blend): THREE.ShaderMaterial {
  const C = particleShaderMaterialClass(glsl, blend);
  const m = new C();
  m.uniforms = (materialHook(m) as Extract<Hook, { kind: 'glsl' }>).uniforms;
  return m;
}

/**
 * A class of equal GLSL source materials (see `particleNodeMaterialClass`). Instances keep `uniforms` empty: the hook
 * carries them (`materialHook(m).uniforms`), so quarks' clone of the source copies no textures (three draws
 * Math.random for every cloned texture's uuid; pinned renders depend on the draw count).
 */
export function particleShaderMaterialClass(glsl: GlslHook, blend: Blend): new () => THREE.ShaderMaterial {
  const uniforms: Record<string, THREE.IUniform> = {};
  for (const [k, v] of Object.entries(glsl.uniforms)) uniforms[k] = v instanceof THREE.Uniform ? v : new THREE.Uniform(v);
  const hook: Hook = {
    kind: 'glsl', vertexExtra: glsl.vertexExtra, fragment: glsl.fragment, uniforms, beforeDraw: glsl.beforeDraw,
    drawLast: glsl.drawLast,
  };
  const C = hookClass(THREE.ShaderMaterial, hook, (m) => applyBlend(m, blend));
  return C as unknown as new () => THREE.ShaderMaterial;
}

/** The hook of a tavlei-fx source material (or a clone of it), else undefined. */
export function materialHook(m: THREE.Material): Hook | undefined {
  return (m as HookSource).tfxHook;
}

// ---- GLSL ---------------------------------------------------------------------------------------------------

const VERT_MAIN = 'void main() {';
const VERT_END = '#include <soft_vertex>';

const VARYINGS = `varying vec2 vTfxUv2;
varying float vTfxFrameBlend;
varying float vTfxAge;
varying float vTfxNdotV;
varying vec4 vTfxClip;`;

function vertexTail(callVertex: boolean): string {
  return `
#ifdef UV_TILE
  // next frame wraps past the last tile to tile 0 (a looping sheet), as Unity's UV2; unwrapped it sampled off the atlas
  vTfxUv2 = (makeTileTransform(mod(ceil(uvTile), tileCount.x * tileCount.y)) * vec3(uv, 1.0)).xy;
  vTfxFrameBlend = fract(uvTile);
#else
  vTfxUv2 = vUv;
  vTfxFrameBlend = 0.0;
#endif
  vTfxAge = tfxAge;
#ifdef TFX_MESH
  vec3 tfxN = normalize(normalMatrix * (mat3(matrix) * normal));
  vTfxNdotV = abs(dot(tfxN, normalize(-mvPosition.xyz))); // |n·v| (compiler/src/ir.ts): back faces as front
#else
  vTfxNdotV = 1.0;
#endif
  vTfxClip = gl_Position;
${callVertex ? '  tfxVertex();\n' : ''}`;
}

function fragmentShader(body: string, opaque: boolean): string {
  return `#include <common>
#include <color_pars_fragment>
#include <map_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
#include <alphatest_pars_fragment>
#include <tile_pars_fragment>
#include <soft_pars_fragment>
${VARYINGS}
${TFX_STRUCT}
${body}
void main() {
  #include <clipping_planes_fragment>
  #include <logdepthbuf_fragment>
  float tfxDepthFade = 1.0;
#ifdef SOFT_PARTICLES
  vec2 tfxScreen = 0.5 * projPosition.xy / projPosition.w + 0.5;
  float tfxSceneDepth = linearize_depth(texture2D(depthTexture, tfxScreen).r);
  tfxDepthFade = saturate(SOFT_INV_FADE_DISTANCE * ((tfxSceneDepth - SOFT_NEAR_FADE) - linearDepth));
#endif
  vec2 tfxScreenUv = 0.5 * vTfxClip.xy / vTfxClip.w + 0.5;
  gl_FragColor = tfxFragment(TfxParticleInputs(vUv, vTfxUv2, vTfxFrameBlend, vColor, vTfxAge, vTfxNdotV, tfxDepthFade, tfxScreenUv));
${opaque ? '  gl_FragColor.a = 1.0;' : ''}
#ifdef USE_ALPHATEST
  if (gl_FragColor.a < alphaTest) discard;
#endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
}

function fail(what: string): never {
  throw new Error(`three.quarks shader changed: "${what}" not found; update runtimes/web/src/material-hook.ts`);
}

/** Rewrites one quarks GLSL batch material for a tavlei-fx GLSL source material (idempotent). */
function hookShaderMaterial(m: THREE.ShaderMaterial, hook: Extract<Hook, { kind: 'glsl' }>): void {
  if (m.userData[HOOKED]) return;
  if (!m.vertexShader.includes(VERT_MAIN)) fail(VERT_MAIN);
  if (!m.vertexShader.includes(VERT_END)) fail(VERT_END);
  const callVertex = /\bvoid\s+tfxVertex\s*\(\s*\)/.test(hook.vertexExtra);
  m.vertexShader = m.vertexShader
    .replace(VERT_MAIN, `attribute float ${AGE};\n${VARYINGS}\n${hook.vertexExtra}\n${VERT_MAIN}`)
    .replace(VERT_END, `${VERT_END}\n${vertexTail(callVertex)}`);
  if (m.vertexShader.includes('attribute vec4 rotation;')) m.defines = { ...m.defines, TFX_MESH: '' };
  m.fragmentShader = fragmentShader(hook.fragment, !m.transparent);
  Object.assign(m.uniforms, hook.uniforms); // the same Uniform objects: live updates reach every batch
  m.userData[HOOKED] = true;
  m.needsUpdate = true;
}

// ---- TSL ----------------------------------------------------------------------------------------------------

type NodeBatchMaterial = THREE.Material & {
  colorNode: Node;
  opacityNode: Node;
  softParticles: boolean;
  depthTexture: THREE.Texture | null;
};

/** The per-particle inputs as TSL nodes for a quarks WebGPU batch. */
export function nodeInputs(settings: { uTileCount: number; vTileCount: number; renderMode: number }, soft: boolean, hasDepth: boolean): ParticleInputs {
  const tiled = settings.uTileCount > 1 || settings.vTileCount > 1;
  const uvTile = attribute('uvTile', 'float');
  const mesh = settings.renderMode === RenderMode.Mesh;
  return {
    uv: tiled ? tileUV(uv(), floor(uvTile)) : uv(),
    // the next frame wraps past the last tile to tile 0, as the GLSL path
    uv2: tiled ? tileUV(uv(), ceil(uvTile).mod(float(settings.uTileCount * settings.vTileCount))) : uv(),
    frameBlend: tiled ? vertexStage(fract(uvTile)) : float(0),
    color: attribute('color', 'vec4'),
    age: vertexStage(attribute(AGE, 'float')),
    ndotv: mesh ? normalView.dot(positionView.normalize().negate()).abs() : float(1), // |n·v|, as the GLSL path
    depthFade: soft ? softParticleFade(hasDepth) : float(1),
    screenUv: vec2(screenUV.x, screenUV.y.oneMinus()), // TSL's screenUV has v down
  };
}

/** Rewrites one quarks WebGPU batch material for a tavlei-fx node source material (idempotent). */
function hookNodeMaterial(m: NodeBatchMaterial, build: NodeBuild, settings: { uTileCount: number; vTileCount: number; renderMode: number }): void {
  if (m.userData[HOOKED]) return;
  const out = build(nodeInputs(settings, m.softParticles, m.depthTexture !== null));
  m.colorNode = vec4(out.color, m.transparent ? out.alpha : float(1));
  m.opacityNode = float(1);
  m.userData[HOOKED] = true;
  m.needsUpdate = true;
}

/**
 * FXIR stretched length `size + speed * stretch` for WebGPU batches (the GLSL path gets it from quarks-patch.ts):
 * quarks' TSL port draws `(speed * speedFactor) * (1 + lengthFactor / speed) * size`.
 */
function fxirStretchedPositionView(): Node {
  return Fn(() => {
    const offset = attribute('offset', 'vec3');
    const size = attribute('size', 'vec3');
    const velocity = attribute('velocity', 'vec4');
    const avgSize = size.x.add(size.y).mul(0.5);
    const mvPosition = modelViewMatrix.mul(vec4(offset, 1.0)).xyz;
    const viewVelocity = cameraViewMatrix.mul(vec4(modelNormalMatrix.mul(velocity.xyz), 0.0)).xyz;
    const vlength = viewVelocity.length();
    // at rest the stretch axis is undefined: view-space +x, a round billboard of its size (same rule as quarks-patch.ts)
    const rest = vlength.lessThan(1e-6);
    const dir = select(rest, vec3(1, 0, 0), viewVelocity.div(max(vlength, 1e-6)));
    const side = cross(mvPosition, select(rest, dir, viewVelocity)).normalize().mul(positionGeometry.y).mul(avgSize);
    const along = viewVelocity
      .add(dir.mul(velocity.w).mul(avgSize))
      .mul(positionGeometry.x.add(0.5));
    return mvPosition.add(side).sub(along);
  })();
}

/** Stage 0 render semantics on a WebGPU batch material (linear colour comes from the profile; stretch here). */
function patchNodeBatchMaterial(m: THREE.Material, renderMode: number): void {
  const key = '__tavleiFxStretch';
  if (renderMode !== RenderMode.StretchedBillBoard || m.userData[key]) return;
  (m as unknown as { setupPositionView: () => Node }).setupPositionView = fxirStretchedPositionView;
  m.userData[key] = true;
  m.needsUpdate = true;
}

// ---- batches ------------------------------------------------------------------------------------------------

type Batch = THREE.Mesh & {
  settings: { material: THREE.Material; uTileCount: number; vTileCount: number; renderMode: number; renderOrder: number };
  geometry: THREE.InstancedBufferGeometry;
  maxParticles: number;
  getVisibleSystems(): { particleNum: number; particles: { age: number; life: number }[] }[];
  update(): void;
  isWebGPUBatch?: boolean;
};

/** Writes normalised particle age (age / life, 0..1) per instance, in quarks' fill order. */
function writeAges(b: Batch): void {
  const geo = b.geometry;
  let attr = geo.getAttribute(AGE) as THREE.InstancedBufferAttribute | undefined;
  if (!attr || attr.count < b.maxParticles) {
    attr = new THREE.InstancedBufferAttribute(new Float32Array(b.maxParticles), 1);
    attr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(AGE, attr);
  }
  const a = attr.array as Float32Array;
  let i = 0;
  for (const s of b.getVisibleSystems()) {
    for (let j = 0; j < s.particleNum; j++, i++) {
      const p = s.particles[j]!;
      a[i] = p.life > 0 ? Math.min(Math.max(p.age / p.life, 0), 1) : 0;
    }
  }
  if (i > 0) {
    attr.clearUpdateRanges();
    attr.addUpdateRange(0, i);
    attr.needsUpdate = true;
  }
}

/**
 * Installs the material hooks on every batch of a quarks renderer (WebGL `BatchedRenderer` or WebGPU
 * `WebGPUBatchedRenderer`); call after systems are added and after every `update` (new batches appear when systems
 * re-register). Batches whose source material is not a tavlei-fx hook material are left alone (apart from the
 * WebGPU stretch semantics), so stage 0 renders stay byte-identical.
 */
export function hookBatches(r: BaseBatchedRenderer): void {
  for (const b of (r as unknown as { batches: Batch[] }).batches) {
    const src = b.settings.material;
    if (b.isWebGPUBatch) patchNodeBatchMaterial(b.material as THREE.Material, b.settings.renderMode);
    const hook = (src as HookSource).tfxHook;
    if (!hook) continue;
    // Ground markers commonly share a plane with opaque terrain. Bias
    // only the depth comparison, keeping the authored particle positions
    // and the depth test against actors and raised surfaces intact.
    if (src.transparent && b.settings.renderMode === RenderMode.HorizontalBillBoard) {
      const material = b.material as THREE.Material;
      material.polygonOffset = true;
      material.polygonOffsetFactor = -0.25;
      material.polygonOffsetUnits = -2;
    }
    // The WebGPU and classic quarks batches derive different depth defaults.
    // The source material always selects the lane and owns the depth policy.
    if (!src.transparent) {
      const material = b.material as THREE.Material;
      material.transparent = false;
      material.depthWrite = true;
      material.blending = THREE.NoBlending;
    }
    if (hook.kind === 'glsl' && !b.isWebGPUBatch) {
      hookShaderMaterial(b.material as THREE.ShaderMaterial, hook);
      const before = hook.beforeDraw;
      if (before) b.onBeforeRender = (r) => before(r as THREE.WebGLRenderer);
    }
    else if (hook.kind === 'node' && b.isWebGPUBatch) hookNodeMaterial(b.material as NodeBatchMaterial, hook.build, b.settings);
    else
      throw new Error(
        hook.kind === 'glsl'
          ? 'a GLSL particle material is drawn by WebGPURenderer; use particleNodeMaterial (pick by rendererKind)'
          : 'a TSL particle material is drawn by WebGLRenderer; use particleShaderMaterial (pick by rendererKind)',
      );
    if (hook.drawLast) b.renderOrder = b.settings.renderOrder + 1; // after the other batches of its layer order
    if (!(b as unknown as Record<string, unknown>)[HOOKED]) {
      const update = b.update.bind(b);
      b.update = () => {
        update();
        writeAges(b);
      };
      (b as unknown as Record<string, unknown>)[HOOKED] = true;
      writeAges(b);
    }
  }
}
