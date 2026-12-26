// Per-node quad tests (S1 T9): every material node renders on a full-screen quad on both three.js renderers (classic
// WebGLRenderer with the GLSL uber fragment, WebGPURenderer's WebGL2 backend with the TSL graph) and matches the CPU
// evaluator; the two renderers agree; soft without depth is a no-op with one warning; the stage 0 orb keeps its bytes.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MaterialStack } from '@tavlei-fx/spec';
import { evalMaterial, planMaterial, textureFromSrgb, type CpuInputs, type CpuTexture } from '@tavlei-fx/compiler';
import { QUAD_PIXELS, quadBase, quadScene, type QuadInputs } from '../src/quad-harness';
import { renderFrames } from '../src/render';

type Case = { node: string; name?: string; stack: MaterialStack; inputs: CpuInputs[] };
type Tolerance = { status: 'guess'; webgl: number; webgpu: number; between: number };
const vectors = JSON.parse(readFileSync(resolve(__dirname, '../../../compiler/test-vectors/nodes.json'), 'utf8')) as {
  quadTolerance: Tolerance;
  cases: Case[];
};
const TOL = vectors.quadTolerance;
const SIZE = 64;
const RENDERERS = ['webgl', 'webgpu'] as const;
type R = (typeof RENDERERS)[number];

let browser: Browser;
let page: Page;
const errors: string[] = [];
const warnings: string[] = [];

beforeAll(async () => {
  const res = await build({
    stdin: {
      contents: "import { renderNodeQuad } from './src/quad-harness';\n" +
        'window.tfxQuad = async (s, i, r, n) => Array.from(await renderNodeQuad(s, i, r, n));',
      resolveDir: resolve(__dirname, '..'),
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    alias: { '@tavlei-fx/spec': resolve(__dirname, '../src/spec-shim.ts') },
    logLevel: 'silent',
  });
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
  page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
    if (m.type() === 'warning') warnings.push(m.text());
  });
  await page.goto('about:blank');
  await page.addScriptTag({ content: res.outputFiles[0]!.text });
}, 120_000);

afterAll(async () => {
  await browser?.close();
});

async function quad(stack: MaterialStack | undefined, inputs: QuadInputs, r: R): Promise<number[]> {
  return page.evaluate(
    ([s, i, k, n]) =>
      (window as unknown as { tfxQuad: (...a: unknown[]) => Promise<number[]> }).tfxQuad(s, i, k, n),
    [stack ?? null, inputs, r, SIZE] as const,
  );
}

/** The quad inputs of a vector case: its first input, uv from the pixel, uv2 at the case's uv2 − uv offset. */
function quadInputs(c: Case): QuadInputs {
  const i = c.inputs[0]!;
  return {
    uv2Offset: [i.uv2[0] - i.uv[0], i.uv2[1] - i.uv[1]],
    frameBlend: i.frameBlend, color: i.color, age: i.age, ndotv: i.ndotv, depthFade: i.depthFade, time: i.time,
  };
}

const base: CpuTexture = quadBase();
const scene: CpuTexture = quadScene();
/** CPU reference at one quad pixel, as 0..255 (clamped like the RGBA8 target). */
function reference(stack: MaterialStack | undefined, q: QuadInputs, x: number, y: number): number[] {
  const uv: [number, number] = [(x + 0.5) / SIZE, (y + 0.5) / SIZE];
  const off = q.uv2Offset ?? [0, 0];
  const ramp = stack ? planMaterial(stack, [], 'alpha').ramp : null;
  const out = evalMaterial(
    stack,
    { ...q, uv, uv2: [uv[0] + off[0], uv[1] + off[1]], depthFade: q.depthFade ?? 1e9, screenUv: uv },
    { base, scene, ramp: ramp ? textureFromSrgb(ramp) : null },
  );
  return out.map((v) => Math.min(1, Math.max(0, v)) * 255);
}
const at = (bytes: number[], x: number, y: number) => bytes.slice((y * SIZE + x) * 4, (y * SIZE + x) * 4 + 4);
/** Largest per-channel difference at the 8 fixed pixels. */
function worst(a: (x: number, y: number) => number[], b: (x: number, y: number) => number[]): number {
  let m = 0;
  for (const [x, y] of QUAD_PIXELS) a(x, y).forEach((v, k) => (m = Math.max(m, Math.abs(v - b(x, y)[k]!))));
  return m;
}

const cases: Case[] = [{ node: 'none', stack: { nodes: [] }, inputs: vectors.cases[0]!.inputs }, ...vectors.cases];
const key = (c: Case) => c.name ?? c.node;
const renders = new Map<string, number[]>();

describe('per-node quads', () => {
  it('tolerances are recorded as guesses in nodes.json', () => {
    expect(TOL).toMatchObject({ status: 'guess', webgl: 4, webgpu: 4, between: 4 });
    expect(QUAD_PIXELS).toHaveLength(8);
  });

  for (const c of cases)
    for (const r of RENDERERS)
      it(`${key(c)} on ${r} matches evalMaterial at 8 pixels`, async () => {
        const q = quadInputs(c);
        const bytes = await quad(c.stack, q, r);
        renders.set(`${key(c)}:${r}`, bytes);
        expect(bytes).toHaveLength(SIZE * SIZE * 4);
        expect(worst((x, y) => at(bytes, x, y), (x, y) => reference(c.stack, q, x, y))).toBeLessThanOrEqual(TOL[r]);
        expect(errors).toEqual([]);
      }, 60_000);

  for (const c of cases)
    it(`the two renderers agree: ${key(c)}`, () => {
      const gl = renders.get(`${key(c)}:webgl`);
      const gpu = renders.get(`${key(c)}:webgpu`);
      expect(gl && gpu, 'both renders ran').toBeTruthy();
      expect(worst((x, y) => at(gl!, x, y), (x, y) => at(gpu!, x, y))).toBeLessThanOrEqual(TOL.between);
    });

  it('negative control: the plain quad misses every node reference by more than the tolerance', () => {
    for (const r of RENDERERS) {
      const plain = renders.get(`none:${r}`)!;
      for (const c of vectors.cases) {
        const q = quadInputs(c);
        expect(worst((x, y) => at(plain, x, y), (x, y) => reference(c.stack, q, x, y)), `${key(c)} ${r}`)
          .toBeGreaterThan(TOL[r]);
      }
    }
  });
});

describe('soft without a depth texture', () => {
  const soft = vectors.cases.find((c) => c.node === 'soft')!;
  for (const r of RENDERERS)
    it(`alpha unchanged and one console.warn on ${r}`, async () => {
      const { depthFade: _, ...q } = quadInputs(soft);
      const before = warnings.length;
      const bytes = await quad(soft.stack, q, r);
      const lines = warnings.slice(before).filter((l) => l.startsWith('tavlei-fx'));
      expect(lines, JSON.stringify(lines)).toHaveLength(1);
      expect(lines[0]).toMatch(/soft/);
      expect(worst((x, y) => at(bytes, x, y), (x, y) => reference(undefined, q, x, y))).toBeLessThanOrEqual(TOL[r]);
      expect(errors).toEqual([]);
    }, 60_000);
});

describe('stage 0 look through the uber path', () => {
  // sha256 of frame 6 of the stage 0 orb (fire, seed 1, WebGLRenderer), rendered on main before this task (37c72c9).
  // Re-taken for the rig from/to change (+-1.4 -> +-1, branch orb-coin-quality): frame 6 is travel, so only the rig
  // moved it (the orb's spark change plays at impact); the old hash matches the frame rendered from d82d71d.
  // Re-taken for the spawn spread (runtime-fixes-1): the orb's world-space trail now lays each step's rate particles
  // along its path; with spreadSpawns off this frame still hashes 090a310b… (the pre-change value).
  // Re-taken for shape distribution (web-subemitters): the orb's sphere emitters now spawn uniform in volume (shapes.ts);
  // with the old quarks SphereEmitter this frame still hashes 1e40c9b3� (the pre-change value).
  // The toon orb now includes mantle and streak. Rendering a3c6bde4's FXIR with this renderer
  // still gives a2f0d889e1175a79d5a7df31965e9fbf569539918b4bebb13d964c15b17cba69.
  const BEFORE = '10d64bd27bc6196acd1d402f074002207dc94745fdd70e94746e38c0ee57261b';
  it('no-material emitter renders the same bytes as before this task (orb, frame 6, WebGLRenderer)', async () => {
    const fxPath = resolve(__dirname, '../../../effects/projectile/orb/toon.fx.json');
    const frames = await renderFrames({ fxPath, element: 'fire', seed: 1 });
    expect(createHash('sha256').update(frames[6]!).digest('hex')).toBe(BEFORE);
  }, 180_000);
});
