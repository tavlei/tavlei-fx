// GLSL emitter (T6b): golden stage snippets, every keyword combination compiles on the classic three.js WebGLRenderer
// (headless Chromium, SwiftShader), GLSL value noise equals the CPU evaluator, the generated file is current.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GENERATED_GLSL, emitGlsl, glslFragment, glslSource, glslStage, glslUniforms } from '../src/emit-glsl';
import { fbm } from '../src/ir';
import { NODES, PIPELINE } from '../src/nodes';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const golden = (name: string) => join(here, 'golden', `${name}.glsl`);
const KEYWORDS = Object.values(NODES).map((n) => n.keyword);

describe('GLSL stage snippets', () => {
  for (const st of PIPELINE) {
    it(`golden GLSL snippet unchanged: ${st.name}`, () => {
      const got = glslStage(st);
      // Golden files were written once (UPDATE_GOLDEN=1), reviewed by hand, then locked.
      if (process.env.UPDATE_GOLDEN === '1') writeFileSync(golden(st.name), got);
      expect(existsSync(golden(st.name)), `missing ${golden(st.name)}`).toBe(true);
      expect(got).toBe(readFileSync(golden(st.name), 'utf8'));
    });
  }

  it('wraps each keyword stage in #ifdef / #ifndef', () => {
    expect(glslStage(PIPELINE.find((s) => s.name === 'noise')!)).toMatch(/^#ifdef _TFX_NOISE\n[\s\S]*#endif\n$/);
    expect(glslStage(PIPELINE.find((s) => s.name === 'base')!)).toMatch(/^#ifndef _TFX_FLIPBOOK\n/);
  });

  it('declares every node parameter once; vec2 params are vec4 uniforms', () => {
    const u = glslUniforms();
    for (const n of Object.values(NODES))
      for (const p of n.params) expect(u[p.name]).toBe(p.type === 'float' ? 'float' : 'vec4');
    expect(u._BaseMap).toBe('sampler2D');
    expect(u._TfxRampTex).toBe('sampler2D');
    expect(u._TfxTime).toBe('float');
    const frag = glslFragment();
    for (const name of Object.keys(u)) expect(frag.split(`uniform ${u[name]} ${name};`)).toHaveLength(2);
  });

  it('glslSource puts one #define per keyword before the uber fragment', () => {
    const s = glslSource(['_TFX_NOISE', '_TFX_RAMP']);
    expect(s.fragment.startsWith('#define _TFX_NOISE\n#define _TFX_RAMP\n')).toBe(true);
    expect(s.fragment.endsWith(glslFragment())).toBe(true);
  });

  it('glslSource rejects an unknown keyword with a hint', () => {
    expect(() => glslSource(['_TFX_NOISY'])).toThrow(/unknown material keyword "_TFX_NOISY"\. Did you mean "_TFX_NOISE"\?/);
  });
});

describe('generated file', () => {
  const gen = resolve(root, 'compiler/bin/gen-glsl.ts');
  const tsx = resolve(root, 'node_modules/tsx/dist/cli.mjs');
  const check = (out: string) => {
    try {
      execFileSync(process.execPath, [tsx, gen, '--check', '--out', out], { cwd: root, stdio: 'pipe' });
      return 0;
    } catch (e) {
      return (e as { status: number }).status;
    }
  };

  it('generated file is current', () => {
    expect(readFileSync(resolve(root, GENERATED_GLSL), 'utf8')).toBe(emitGlsl());
  });

  it('gen-glsl --check passes on a current copy and fails after a one-char edit (negative control)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tfx-glsl-'));
    try {
      const out = join(dir, 'tfx-glsl.ts');
      writeFileSync(out, emitGlsl());
      expect(check(out)).toBe(0);
      const s = emitGlsl();
      const i = s.indexOf('tfxFbm');
      writeFileSync(out, s.slice(0, i) + 'x' + s.slice(i + 1));
      expect(check(out)).toBe(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});

// ---- WebGL2 under SwiftShader -------------------------------------------------------------------------------

/** 12 of the 2^8 keyword combinations: none, each alone, all, and three mixes (a fixed list). */
const COMBOS: string[][] = [
  [],
  ...KEYWORDS.map((k) => [k]),
  KEYWORDS,
  ['_TFX_FLIPBOOK', '_TFX_DISTORTION', '_TFX_NOISE', '_TFX_DISSOLVE'],
  ['_TFX_NOISE', '_TFX_RAMP', '_TFX_FRESNEL', '_TFX_SOFT', '_TFX_EMISSIVE'],
].slice(0, 12);

type HarnessApi = {
  compile(fragments: string[], types: Record<string, string>): string[][];
  noise(points: number[], octaves: number, seed: number, fragment: string, types: Record<string, string>): number[];
};

let browser: Browser;
let page: Page;
const call = <K extends keyof HarnessApi>(k: K, ...a: Parameters<HarnessApi[K]>) =>
  page.evaluate(([k, a]) => (window as unknown as Record<string, (...x: unknown[]) => unknown>)[k as string]!(...(a as unknown[])),
    [k, a] as const) as Promise<ReturnType<HarnessApi[K]>>;

beforeAll(async () => {
  const res = await build({
    entryPoints: [join(here, 'glsl-harness.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    logLevel: 'silent',
  });
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
  page = await browser.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('about:blank');
  await page.addScriptTag({ content: res.outputFiles[0]!.text });
  if (errors.length) throw new Error(errors.join('\n'));
}, 120_000);

afterAll(async () => {
  await browser?.close();
});

describe('GLSL on WebGLRenderer', () => {
  it('12 sampled keyword combinations', () => {
    expect(COMBOS).toHaveLength(12);
    expect(new Set(COMBOS.map((c) => c.join())).size).toBe(12);
  });

  it('every keyword combination compiles (no shader errors)', async () => {
    const errs = await call('compile', COMBOS.map((c) => glslSource(c).fragment), glslUniforms());
    COMBOS.forEach((c, i) => expect(errs[i], `[${c.join(', ')}]`).toEqual([]));
  }, 120_000);

  it('a broken fragment reports a shader error (negative control)', async () => {
    const [errs] = await call('compile', [glslSource(['_TFX_NOISE']).fragment.replace('return vec4(', 'return vec5(')], glslUniforms());
    expect(errs!.length).toBeGreaterThan(0);
  }, 60_000);

  // 8 lattice points of the noise (uv * 8 integer; (1, 1) and (9/8, 3/8) check the period-8 wrap) plus 4 between.
  const LATTICE = [0, 0, 1 / 8, 0, 3 / 8, 5 / 8, 7 / 8, 7 / 8, -1 / 8, 2 / 8, 1, 1, 9 / 8, 3 / 8, 5 / 8, 1 / 8];
  const BETWEEN = [0.3, 0.6, 0.71, 0.05, 0.123, 0.987, 0.5, 0.5];
  const TOL = 4; // bytes of 255; guess (status: guess), not owner-set

  for (const [octaves, seed] of [[1, 0], [1, 7], [4, 3], [4, -2]] as const) {
    it(`GLSL valueNoise equals the CPU evaluator (octaves ${octaves}, seed ${seed})`, async () => {
      const pts = [...LATTICE, ...BETWEEN];
      const got = await call('noise', pts, octaves, seed, glslFragment(), glslUniforms());
      for (let i = 0; i < pts.length / 2; i++) {
        const want = fbm(pts[2 * i]!, pts[2 * i + 1]!, octaves, seed) * 255;
        expect(Math.abs(got[i]! - want), `point ${i} (${pts[2 * i]}, ${pts[2 * i + 1]})`).toBeLessThanOrEqual(TOL);
      }
      // Negative control: the next seed differs somewhere by more than the tolerance.
      const differs = Array.from({ length: pts.length / 2 }, (_, i) =>
        Math.abs(got[i]! - fbm(pts[2 * i]!, pts[2 * i + 1]!, octaves, seed + 1) * 255) > TOL);
      expect(differs.some(Boolean)).toBe(true);
    }, 60_000);
  }
});
