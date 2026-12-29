// Renderer and particle material hook tests: one quarks particle in headless Chromium (SwiftShader), on the classic
// WebGLRenderer (GLSL hook) and on WebGPURenderer with its WebGL2 backend (TSL hook).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium, type Browser, type Page } from 'playwright';
import { NO_WEBGPU_LINE } from '../src/renderer';

// Set TAVLEI_FX_NATIVE_WEBGPU=1 to run the same assertions on an actual
// WebGPU backend. An unavailable adapter must not silently exercise GL again.
const native = process.env.TAVLEI_FX_NATIVE_WEBGPU === '1';

const PAGE = /* ts */ `
import * as THREE from 'three';
import { BatchedRenderer, ParticleSystem, ConstantValue, ConstantColor, Vector4, RenderMode, PointEmitter } from 'three.quarks';
import { WebGPUBatchedRenderer } from 'three.quarks/webgpu';
import { texture, vec3, vec4 } from 'three/tsl';
import { createRenderer, rendererKind } from './src/renderer';
import { hookBatches, particleNodeMaterial, particleShaderMaterial } from './src/material-hook';

const SIZE = 32;
// texture (1, 0, 1) magenta; vertex colour (1, 1, 0) yellow; product red
function magenta() {
  const t = new THREE.DataTexture(new Uint8Array([255, 0, 255, 255]), 1, 1, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}
const YELLOW = new Vector4(1, 1, 0, 1);

const GLSL = {
  colorTimesTexture: 'uniform sampler2D tfxTex; vec4 tfxFragment(TfxParticleInputs inp) { return inp.color * texture2D(tfxTex, inp.uv); }',
  age: 'vec4 tfxFragment(TfxParticleInputs inp) { return vec4(vec3(inp.age), 1.0); }',
};

function material(kind, what) {
  if (kind === 'glsl') {
    return particleShaderMaterial(
      { vertexExtra: '', fragment: GLSL[what], uniforms: what === 'colorTimesTexture' ? { tfxTex: magenta() } : {} },
      'alpha',
    );
  }
  const tex = magenta();
  return particleNodeMaterial(
    (inp) => what === 'colorTimesTexture'
      ? { color: inp.color.rgb.mul(texture(tex, inp.uv).rgb), alpha: inp.color.a }
      : { color: vec3(inp.age), alpha: 1 },
    'alpha',
  );
}

async function testRenderer(kind, canvas) {
  if (kind === 'glsl') return new THREE.WebGLRenderer({ canvas, antialias: false });
  const native = ${native};
  const renderer = await createRenderer(canvas, { backend: native ? 'webgpu' : 'webgl2' });
  if (native && !renderer.backend.isWebGPUBackend) throw Error('Native WebGPU requested, but no WebGPU adapter was found');
  return renderer;
}

function oneParticle(kind, scene, what, renderMode) {
  const batched = kind === 'glsl' ? new BatchedRenderer() : new WebGPUBatchedRenderer({ colorSpaceMode: 'linear' });
  scene.add(batched);
  const sys = new ParticleSystem({
    duration: 1, looping: false, shape: new PointEmitter(), startLife: new ConstantValue(1), startSpeed: new ConstantValue(0),
    startSize: new ConstantValue(4), startColor: new ConstantColor(YELLOW), emissionOverTime: new ConstantValue(0),
    emissionBursts: [{ time: 0, count: new ConstantValue(1), cycle: 1, interval: 0.01, probability: 1 }],
    material: material(kind, what), renderMode,
  });
  scene.add(sys.emitter);
  batched.addSystem(sys);
  return batched;
}

/** Red on black, first above a floor, then exactly on it and finally under a raised floor. */
async function groundCoverage(kind) {
  const side = 256;
  const canvas = document.createElement('canvas');
  const renderer = await testRenderer(kind, canvas);
  renderer.setSize(side, side, false);
  const rt = kind === 'glsl' ? new THREE.WebGLRenderTarget(side, side) : new THREE.RenderTarget(side, side);
  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 110);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0, 0, 0);
  // The stage is a triangle fan. Its edges do not follow the sprite's diagonal.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.15, 128), new THREE.MeshBasicMaterial({ color: 0 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const group = oneParticle(kind, scene, 'colorTimesTexture', RenderMode.HorizontalBillBoard);
  for (let i = 0; i < 2; i++) { group.update(1 / 60); hookBatches(group); }
  const read = async (level) => {
    floor.position.y = level;
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    const bytes = new Uint8Array(side * side * 4);
    if (kind === 'glsl') renderer.readRenderTargetPixels(rt, 0, 0, side, side, bytes);
    else bytes.set(await renderer.readRenderTargetPixelsAsync(rt, 0, 0, side, side));
    renderer.setRenderTarget(null);
    let count = 0;
    for (let j = 0; j < bytes.length; j += 4) if (bytes[j] > 128) count++;
    return count;
  };
  try {
    const frames = [];
    for (const xyz of [[1.17, 3.11, 5.99], [-0.859, 1.13, 4.5], [0, 11, 0.285]]) {
      camera.position.set(...xyz);
      camera.lookAt(0, 0, 0);
      frames.push([await read(-0.04), await read(0), await read(0.04)]);
    }
    return frames;
  } finally {
    floor.geometry.dispose();
    floor.material.dispose();
    rt.dispose();
    renderer.dispose();
  }
}

/** One particle (life 1 s, size 4, at the origin), stepped 1/60 s; centre pixel RGBA after each requested step. */
async function centrePixels(kind, what, steps) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const renderer = await testRenderer(kind, canvas);
  const rt = kind === "glsl" ? new THREE.WebGLRenderTarget(SIZE, SIZE) : new THREE.RenderTarget(SIZE, SIZE);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0, 0, 0);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);
  const batched = oneParticle(kind, scene, what, RenderMode.BillBoard);
  const out = [];
  let n = 0;
  for (const target of steps) {
    while (n < target) { batched.update(1 / 60); hookBatches(batched); n++; }
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    const px = new Uint8Array(4);
    if (kind === 'glsl') renderer.readRenderTargetPixels(rt, SIZE / 2, SIZE / 2, 1, 1, px);
    else px.set(await renderer.readRenderTargetPixelsAsync(rt, SIZE / 2, SIZE / 2, 1, 1));
    renderer.setRenderTarget(null);
    out.push(Array.from(px));
  }
  renderer.dispose();
  return out;
}

async function kinds() {
  const c1 = document.createElement('canvas');
  const c2 = document.createElement('canvas');
  const gl = new THREE.WebGLRenderer({ canvas: c1 });
  const gpu = await createRenderer(c2, { backend: 'webgl2' });
  const out = [rendererKind(gl), rendererKind(gpu)];
  gl.dispose();
  gpu.dispose();
  return out;
}

async function autoWithoutGpu() {
  Object.defineProperty(navigator, 'gpu', { value: undefined, configurable: true });
  const lines = [];
  const info = console.info;
  console.info = (...a) => lines.push(a.join(' '));
  try {
    const r = await createRenderer(document.createElement('canvas'), { backend: 'auto' });
    const webgl2 = !!r.backend.isWebGLBackend;
    r.dispose();
    return { lines, webgl2 };
  } finally {
    console.info = info;
  }
}

window.tfx = { groundCoverage, centrePixels, kinds, autoWithoutGpu };
`;

let browser: Browser;
let page: Page;
const errors: string[] = [];

type Tfx = {
  groundCoverage(kind: 'glsl' | 'tsl'): Promise<[number, number, number][]>;
  centrePixels(kind: 'glsl' | 'tsl', what: 'colorTimesTexture' | 'age', steps: number[]): Promise<number[][]>;
  kinds(): Promise<string[]>;
  autoWithoutGpu(): Promise<{ lines: string[]; webgl2: boolean }>;
};

async function call<K extends keyof Tfx>(name: K, ...args: Parameters<Tfx[K]>): Promise<Awaited<ReturnType<Tfx[K]>>> {
  return page.evaluate(
    ([n, a]) => ((window as unknown as { tfx: Record<string, (...x: unknown[]) => unknown> }).tfx[n as string]!)(...(a as unknown[])),
    [name, args] as const,
  ) as Promise<Awaited<ReturnType<Tfx[K]>>>;
}

beforeAll(async () => {
  const res = await build({
    stdin: { contents: PAGE, resolveDir: resolve(__dirname, '..'), loader: 'ts' },
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    logLevel: 'silent',
  });
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || (native ? 'chromium' : undefined),
    args: native ? ['--mute-audio'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
  page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  if (native) {
    // Use a secure context for navigator.gpu without opening a server.
    await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
    await page.goto('https://renderer.invalid/');
  } else await page.goto('about:blank');
  await page.addScriptTag({ content: res.outputFiles[0]!.text });
}, 120_000);

afterAll(async () => {
  await browser?.close();
});

// 4/255 per channel: a guess (owner did not set it).
const TOL = 4;
function expectRed(px: number[]): void {
  expect(px[0]).toBeGreaterThanOrEqual(255 - TOL);
  expect(px[1]).toBeLessThanOrEqual(TOL);
  expect(px[2]).toBeLessThanOrEqual(TOL);
}

describe('particle material hooks', () => {
  for (const kind of ['glsl', 'tsl'] as const) {
    it(kind + ' keeps ground markers visible on the floor and hidden under a raised surface', async () => {
      const frames = await call('groundCoverage', kind);
      for (const [reference, atGround, covered] of frames) {
        expect(reference).toBeGreaterThan(1000);
        expect(atGround).toBe(reference);
        expect(covered).toBe(0);
      }
      expect(errors).toEqual([]);
    }, 60_000);
  }

  it('particleShaderMaterial outputs vertex colour × texture on a quarks system under WebGLRenderer', async () => {
    const [px] = await call('centrePixels', 'glsl', 'colorTimesTexture', [2]);
    expectRed(px!);
    expect(errors).toEqual([]);
  }, 60_000);

  it('age reaches the GLSL material', async () => {
    const [a, b] = await call('centrePixels', 'glsl', 'age', [15, 45]);
    expect(b![0]! - a![0]!).toBeGreaterThan(100);
    expect(errors).toEqual([]);
  }, 60_000);

  it('particleNodeMaterial outputs vertex colour × texture on a quarks system', async () => {
    const [px] = await call('centrePixels', 'tsl', 'colorTimesTexture', [2]);
    expectRed(px!);
    expect(errors).toEqual([]);
  }, 60_000);

  it('age reaches the material', async () => {
    const [a, b] = await call('centrePixels', 'tsl', 'age', [15, 45]);
    expect(b![0]! - a![0]!).toBeGreaterThan(100);
    expect(errors).toEqual([]);
  }, 60_000);
});

describe('renderers', () => {
  it("rendererKind returns 'glsl' for WebGLRenderer and 'tsl' for WebGPURenderer", async () => {
    expect(await call('kinds')).toEqual(['glsl', 'tsl']);
  }, 60_000);

  it("backend 'auto' without navigator.gpu logs one line and uses WebGL2", async () => {
    const r = await call('autoWithoutGpu');
    expect(r.lines).toEqual([NO_WEBGPU_LINE]);
    expect(r.webgl2).toBe(true);
  }, 60_000);
});
