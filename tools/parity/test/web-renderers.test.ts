// The same effect through createFx on the classic WebGLRenderer and on WebGPURenderer (WebGL2 backend under
// SwiftShader): parity metrics between the two renders stay within the thresholds (tools/parity/thresholds.json,
// guess). The orb is the only authored effect so far.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium, type Browser } from 'playwright';
import { PNG } from 'pngjs';
import { compareFrames, thresholds } from '../src/compare';

const webDir = resolve(__dirname, '../../../runtimes/web');
const BG = '#101418';
const PAGE = /* ts */ `
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createFx, createRenderer } from './src/index';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function frames(which, steps) {
  Math.random = mulberry32(1);
  THREE.ColorManagement.enabled = true;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const renderer = which === 'webgl'
    ? new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true })
    : await createRenderer(canvas, { backend: 'webgl2' });
  renderer.setPixelRatio(1);
  renderer.setSize(256, 256, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('${BG}');
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 1.5, 8);
  camera.lookAt(0, 1, 0);
  camera.updateMatrixWorld(true);
  // FXIR blends in linear light: the classic renderer draws into a half-float target and encodes once (as the stage 0 harness does)
  let composer = null;
  if (which === 'webgl') {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType }));
    composer.setPixelRatio(1);
    composer.setSize(256, 256);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new OutputPass());
  }
  const fx = createFx({ scene, renderer, camera });
  fx.play('projectile/orb:fire', { from: [-3, 1, 0], to: [3, 1, 0] });
  const out = [];
  let n = 0;
  for (const target of steps) {
    while (n < target) { fx.update(1 / 60); n++; }
    if (composer) composer.render(); else renderer.render(scene, camera);
    out.push(canvas.toDataURL('image/png'));
  }
  fx.dispose();
  renderer.dispose();
  return out;
}
window.tfx = { frames };
`;

let browser: Browser;
const errors: string[] = [];
const STEPS = [30, 60, 90]; // anticipation end, travel, impact (hit at 1.1 s = step 66; frames at 0.5, 1.0, 1.5 s)

async function frames(which: 'webgl' | 'webgpu'): Promise<PNG[]> {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('about:blank');
  const res = await build({
    stdin: { contents: PAGE, resolveDir: webDir, loader: 'ts' },
    bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022', logLevel: 'silent',
    alias: { '@tavlei-fx/spec': resolve(webDir, 'src/spec-shim.ts') },
  });
  await page.addScriptTag({ content: res.outputFiles[0]!.text });
  const urls = (await page.evaluate(([w, s]) => (window as unknown as { tfx: { frames(...a: unknown[]): Promise<string[]> } }).tfx.frames(w, s), [which, STEPS] as const)) as string[];
  await page.close();
  return urls.map((u) => PNG.sync.read(Buffer.from(u.slice(u.indexOf(',') + 1), 'base64')));
}

beforeAll(async () => {
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
}, 60_000);
afterAll(async () => {
  await browser?.close();
});

describe('createFx on both renderers', () => {
  it('the orb keeps parity metrics between WebGLRenderer and WebGPURenderer within the thresholds (guess)', async () => {
    const a = await frames('webgl');
    const b = await frames('webgpu');
    expect(errors).toEqual([]);
    a.forEach((frame, i) => {
      const m = compareFrames(frame, b[i]!, BG);
      expect(m.iou, `frame ${i}`).toBeGreaterThanOrEqual(thresholds.iouMin);
      expect(m.colorDelta, `frame ${i}`).toBeLessThanOrEqual(thresholds.colorDeltaMax);
      expect(m.centroidPx, `frame ${i}`).toBeLessThanOrEqual(thresholds.centroidMaxPx);
    });
    // negative control: an empty frame does not pass against a drawn one
    const empty = new PNG({ width: a[1]!.width, height: a[1]!.height });
    for (let i = 0; i < empty.data.length; i += 4) empty.data.set([0x10, 0x14, 0x18, 255], i);
    expect(compareFrames(a[1]!, empty, BG).iou).toBeLessThan(thresholds.iouMin);
  }, 180_000);
});
