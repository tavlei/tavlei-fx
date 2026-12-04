import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium, type Page } from 'playwright';
import { validateFxir } from '@tavlei-fx/spec';

const here = dirname(fileURLToPath(import.meta.url));
const rigPath = resolve(here, '../../../spec/render-rig.json');

async function bundleHarness(): Promise<string> {
  const res = await build({
    entryPoints: [resolve(here, 'harness.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    alias: { '@tavlei-fx/spec': resolve(here, 'spec-shim.ts') },
    logLevel: 'silent',
  });
  return res.outputFiles[0]!.text;
}

/** `renderer`: 'webgl' (default, the stage 0 classic WebGLRenderer) or 'webgpu' (WebGPURenderer, WebGL2 backend). */
export type RenderOptions = { fxPath: string; element?: string; seed: number; renderer?: 'webgl' | 'webgpu' };

/** events.json entry: a clock event and the step it came out of (0 for the start events). */
export type EventOut = { kind: string; step: number; phase?: string; seconds?: number; index?: number };
export type Metrics = { peakParticles: number; drawCalls: number; overdraw: number };
export type RunOutput = {
  frames: Buffer[];
  events: EventOut[];
  counts: { frames: { particles: number; systems: number }[] };
  metrics: Metrics;
};

export type Runner = { run(opts: RenderOptions): Promise<RunOutput>; close(): Promise<void> };

/** One headless Chromium for many renders (a batch pays the launch once). Call `close()` when done. */
export async function createRunner(): Promise<Runner> {
  const code = await bundleHarness();
  const rig = JSON.parse(readFileSync(rigPath, 'utf8'));
  const browser = await chromium.launch({
    headless: true,
    // default: Playwright's headless Chromium; TAVLEI_FX_BROWSER_CHANNEL=chrome|msedge uses an installed browser instead
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
  return {
    async run(opts) {
      const raw = JSON.parse(readFileSync(opts.fxPath, 'utf8'));
      const checked = validateFxir(raw);
      if (!checked.ok) throw new Error(`invalid FXIR ${opts.fxPath}: ${checked.errors.join('; ')}`);
      const fx = checked.fx;
      const element = opts.element ?? fx.defaultElement;
      const page: Page = await browser.newPage({ viewport: { width: 640, height: 640 } }); // a fresh page per render
      try {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(String(e)));
        await page.goto('about:blank');
        await page.addScriptTag({ content: code });
        const res = (await page.evaluate(
          ([f, r, e, s, k]) => (window as unknown as { renderRun: (...a: unknown[]) => Promise<unknown> }).renderRun(f, r, e, s, k),
          [fx, rig, element, opts.seed, opts.renderer ?? 'webgl'] as const,
        )) as Omit<RunOutput, 'frames'> & { frames: string[] };
        if (errors.length) throw new Error(errors.join('\n'));
        const frames = res.frames.map((u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
        return { ...res, frames };
      } finally {
        await page.close();
      }
    },
    close: () => browser.close(),
  };
}

/** Renders one effect with the rig; returns frames, events, counts and metrics. */
export async function renderRun(opts: RenderOptions): Promise<RunOutput> {
  const runner = await createRunner();
  try {
    return await runner.run(opts);
  } finally {
    await runner.close();
  }
}

/** Renders the rig frames of an .fx.json in headless Chromium; returns PNG bytes per frame. */
export async function renderFrames(opts: RenderOptions): Promise<Buffer[]> {
  return (await renderRun(opts)).frames;
}
