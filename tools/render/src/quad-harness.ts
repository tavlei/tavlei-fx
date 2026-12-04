// Per-node quad renders (S1 T9 test helper; runs inside headless Chromium, bundled by esbuild). One material from
// `materialFor` drawn on a full-screen quad: uv across the pixels, every other particle input a uniform. The quad draws
// the hook's own code (GLSL fragment and uniforms, or TSL build) with blending off, so the bytes are the material output.
// A "scene" quad (nodes.json `scene`) draws first; refraction reads it back through the runtime's own path (GLSL
// framebuffer copy in `beforeDraw`, TSL viewportSharedTexture). Screen uv = quad uv.
import * as THREE from 'three';
import { NodeMaterial, RenderTarget } from 'three/webgpu';
import { positionGeometry, texture, uniform, uv, vec4 } from 'three/tsl';
import type { MaterialStack } from '@tavlei-fx/spec';
import { planMaterial } from '../../../compiler/src/plan';
import nodeVectors from '../../../compiler/test-vectors/nodes.json';
import { materialFor, setMaterialTime } from '../../../runtimes/web/src/material';
import { TFX_STRUCT, materialHook, type Hook } from '../../../runtimes/web/src/material-hook';
import { createRenderer } from '../../../runtimes/web/src/renderer';

/** Per-particle inputs of the quad (uv comes from the pixel; uv2 = uv + `uv2Offset`). No `depthFade`: no depth texture. */
export type QuadInputs = {
  uv2Offset?: [number, number];
  frameBlend: number;
  color: [number, number, number, number];
  age: number;
  ndotv: number;
  depthFade?: number;
  time: number;
};

/** The 8 fixed pixels (x, y; row 0 at the bottom, v = 0) the tests compare, spread over a 64-pixel quad. */
export const QUAD_PIXELS: readonly [number, number][] = [
  [3, 5], [60, 7], [12, 40], [33, 33], [50, 58], [7, 22], [45, 15], [25, 61],
];

type Quantised = { width: number; height: number; data: number[]; bytes: Uint8Array };
/** The base texture: nodes.json's 4×4 linear texels quantised to RGBA8 (bytes), and as a CPU texture (bytes / 255). */
export function quadBase(): Quantised {
  return quantise(nodeVectors.base);
}
/** The scene behind the quad (refraction), quantised like the base texture. */
export function quadScene(): Quantised {
  return quantise(nodeVectors.scene);
}
function quantise(b: { width: number; height: number; data: number[] }): Quantised {
  const bytes = Uint8Array.from(b.data, (x) => Math.round(Math.min(1, Math.max(0, x)) * 255));
  return { width: b.width, height: b.height, data: Array.from(bytes, (x) => x / 255), bytes };
}

function dataTexture(b: Quantised): THREE.DataTexture {
  const t = new THREE.DataTexture(b.bytes, b.width, b.height, THREE.RGBAFormat);
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}
let base: THREE.DataTexture | undefined;
let sceneTex: THREE.DataTexture | undefined;

const VERTEX = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function glslQuad(hook: Extract<Hook, { kind: 'glsl' }>, q: QuadInputs): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthTest: false,
    uniforms: {
      ...hook.uniforms,
      qOff: { value: new THREE.Vector2(...(q.uv2Offset ?? [0, 0])) },
      qColor: { value: new THREE.Vector4(...q.color) },
      qIn: { value: new THREE.Vector4(q.frameBlend, q.age, q.ndotv, q.depthFade ?? 1) },
    },
    vertexShader: VERTEX,
    fragmentShader: `varying vec2 vUv;
uniform vec2 qOff;
uniform vec4 qColor;
uniform vec4 qIn;
${TFX_STRUCT}
${hook.fragment}
void main() {
  gl_FragColor = tfxFragment(TfxParticleInputs(vUv, vUv + qOff, qIn.x, qColor, qIn.y, qIn.z, qIn.w, vUv));
}
`,
    blending: THREE.NoBlending,
  });
}

function tslQuad(hook: Extract<Hook, { kind: 'node' }>, q: QuadInputs): NodeMaterial {
  const out = hook.build({
    uv: uv(),
    uv2: uv().add(uniform(new THREE.Vector2(...(q.uv2Offset ?? [0, 0])))),
    frameBlend: uniform(q.frameBlend),
    color: uniform(new THREE.Vector4(...q.color)),
    age: uniform(q.age),
    ndotv: uniform(q.ndotv),
    depthFade: uniform(q.depthFade ?? 1),
    screenUv: uv(),
  });
  const m = new NodeMaterial();
  m.vertexNode = vec4(positionGeometry.xy, 0, 1);
  m.fragmentNode = vec4(out.color, out.alpha);
  m.blending = THREE.NoBlending;
  m.depthTest = false;
  return m;
}

/** The scene quad: the scene texture straight to the target (no blending, no colour conversion). */
function sceneQuad(kind: 'glsl' | 'tsl'): THREE.Mesh {
  sceneTex ??= dataTexture(quadScene());
  let m: THREE.Material;
  if (kind === 'glsl')
    m = new THREE.ShaderMaterial({
      uniforms: { qScene: { value: sceneTex } },
      vertexShader: VERTEX,
      fragmentShader: 'varying vec2 vUv;\nuniform sampler2D qScene;\nvoid main() { gl_FragColor = texture(qScene, vUv); }',
      blending: THREE.NoBlending,
      depthTest: false,
    });
  else {
    const n = new NodeMaterial();
    n.vertexNode = vec4(positionGeometry.xy, 0, 1);
    n.fragmentNode = texture(sceneTex, uv());
    n.blending = THREE.NoBlending;
    n.depthTest = false;
    m = n;
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;
  return mesh;
}

/**
 * Renders a material stack on a `size`² quad; returns RGBA8 bytes, row 0 at the bottom (v = 0). Plan blend 'alpha'
 * (straight colour), no element ramp. Without `inputs.depthFade` the material has no depth texture.
 */
export async function renderNodeQuad(
  stack: MaterialStack | null | undefined,
  inputs: QuadInputs,
  renderer: 'webgl' | 'webgpu',
  size = 64,
): Promise<Uint8Array> {
  base ??= dataTexture(quadBase());
  const plan = planMaterial(stack ?? undefined, [], 'alpha');
  const kind = renderer === 'webgl' ? 'glsl' : 'tsl';
  const src = materialFor(plan, base, kind, { depth: inputs.depthFade !== undefined });
  setMaterialTime(src, inputs.time);
  const hook = materialHook(src)!;
  const scene = new THREE.Scene();
  const behind = sceneQuad(kind);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quad.renderOrder = 1;
  scene.add(behind, quad);
  const camera = new THREE.OrthographicCamera();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const px = new Uint8Array(size * size * 4);
  if (hook.kind === 'glsl') {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false });
    const rt = new THREE.WebGLRenderTarget(size, size, { type: THREE.UnsignedByteType });
    quad.material = glslQuad(hook, inputs);
    const before = hook.beforeDraw;
    if (before) quad.onBeforeRender = (rr) => before(rr as THREE.WebGLRenderer);
    r.setRenderTarget(rt);
    r.render(scene, camera);
    r.readRenderTargetPixels(rt, 0, 0, size, size, px);
    rt.dispose();
    r.dispose();
  } else {
    const r = await createRenderer(canvas, { backend: 'webgl2' });
    const rt = new RenderTarget(size, size, { type: THREE.UnsignedByteType });
    quad.material = tslQuad(hook, inputs);
    r.setRenderTarget(rt);
    r.render(scene, camera);
    px.set(await r.readRenderTargetPixelsAsync(rt, 0, 0, size, size));
    rt.dispose();
    r.dispose();
  }
  (quad.material as THREE.Material).dispose();
  (behind.material as THREE.Material).dispose();
  return px;
}
