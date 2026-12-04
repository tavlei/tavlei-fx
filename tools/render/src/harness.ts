// Runs inside headless Chromium (bundled by esbuild). Renders the 12 rig frames and returns PNG data URLs.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { playFx } from '../../../runtimes/web/src/effect';
import { createRenderer } from '../../../runtimes/web/src/renderer';
import type { Fxir } from '@tavlei-fx/spec';

export type Rig = {
  size: [number, number];
  background: string;
  fovDegrees: number;
  camera: { position: [number, number, number]; lookAt: [number, number, number] };
  from: [number, number, number];
  to: [number, number, number];
  frames: number;
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STEP = 1 / 60;

/** 'webgl' (default): the stage 0 classic WebGLRenderer, the parity reference. 'webgpu': WebGPURenderer (WebGL2 backend). */
export type HarnessRenderer = 'webgl' | 'webgpu';

async function renderFrames(fx: Fxir, rig: Rig, element: string, seed: number, kind: HarnessRenderer = 'webgl'): Promise<string[]> {
  if (kind === 'webgpu') return renderFramesWebGpu(fx, rig, element, seed);
  return renderFramesWebGl(fx, rig, element, seed);
}

function renderFramesWebGl(fx: Fxir, rig: Rig, element: string, seed: number): string[] {
  Math.random = mulberry32(seed); // whole simulation, instance creation included
  THREE.ColorManagement.enabled = true;
  const [w, h] = rig.size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  // Scene background, not setClearColor: three converts a clear colour for the target bound when it is set (the canvas).
  scene.background = new THREE.Color(rig.background);
  const camera = new THREE.PerspectiveCamera(rig.fovDegrees, w / h, 0.1, 100);
  camera.position.fromArray(rig.camera.position);
  camera.lookAt(new THREE.Vector3().fromArray(rig.camera.lookAt));
  camera.updateMatrixWorld(true);

  // FXIR blends in linear light (spec/src/semantics/render.ts): draw into a linear half-float target, then encode to
  // sRGB once in the output pass. Drawing straight to the canvas would blend sRGB-encoded values.
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }));
  composer.setPixelRatio(1);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());

  const inst = playFx(fx, { element, from: rig.from, to: rig.to, seed });
  scene.add(inst.object);

  const out: string[] = [];
  let steps = 0;
  for (let i = 0; i < rig.frames; i++) {
    const target = Math.floor((fx.duration * (i + 0.5)) / rig.frames / STEP + 1e-9); // rounded down to whole steps
    while (steps < target) {
      inst.step(STEP);
      steps++;
    }
    composer.render();
    out.push(canvas.toDataURL('image/png'));
  }
  composer.dispose();
  renderer.dispose();
  return out;
}

function rigCamera(rig: Rig): THREE.PerspectiveCamera {
  const [w, h] = rig.size;
  const camera = new THREE.PerspectiveCamera(rig.fovDegrees, w / h, 0.1, 100);
  camera.position.fromArray(rig.camera.position);
  camera.lookAt(new THREE.Vector3().fromArray(rig.camera.lookAt));
  camera.updateMatrixWorld(true);
  return camera;
}

// WebGPURenderer with its WebGL2 backend (headless Chromium has no WebGPU adapter under SwiftShader). With an sRGB
// output it draws into its own linear half-float target and encodes once at the end, like the composer above.
async function renderFramesWebGpu(fx: Fxir, rig: Rig, element: string, seed: number): Promise<string[]> {
  Math.random = mulberry32(seed);
  THREE.ColorManagement.enabled = true;
  const [w, h] = rig.size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const renderer = await createRenderer(canvas, { backend: 'webgl2' });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(rig.background);
  const camera = rigCamera(rig);
  const inst = playFx(fx, { element, from: rig.from, to: rig.to, seed, kind: 'tsl' });
  scene.add(inst.object);
  const out: string[] = [];
  let steps = 0;
  for (let i = 0; i < rig.frames; i++) {
    const target = Math.floor((fx.duration * (i + 0.5)) / rig.frames / STEP + 1e-9);
    while (steps < target) {
      inst.step(STEP);
      steps++;
    }
    renderer.render(scene, camera);
    out.push(canvas.toDataURL('image/png'));
  }
  renderer.dispose();
  return out;
}

(window as unknown as { renderFx: typeof renderFrames }).renderFx = renderFrames;
