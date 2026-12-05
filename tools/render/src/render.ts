import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, sep } from 'node:path';
import { build } from 'esbuild';
import { chromium, type Page } from 'playwright';
import { validateFxir } from '@tavlei-fx/spec';
import { viewFor } from './view';

const here = dirname(fileURLToPath(import.meta.url));
const rigPath = resolve(here, '../../../spec/render-rig.json');

const ASSET_ORIGIN = 'http://tavlei-fx.invalid';
const publishedAssets = resolve(here, '../../../runtimes/web/assets');
const MIME: Record<string, string> = { '.png': 'image/png', '.json': 'application/json' };

async function bundleHarness(): Promise<string> {
  const res = await build({
    entryPoints: [resolve(here, 'harness.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    alias: { '@tavlei-fx/spec': resolve(here, 'spec-shim.ts') },
    // The runtime resolves `{ file }` URLs against import.meta.url; in the iife it is a fixed fake origin served by the route.
    define: { 'import.meta.url': JSON.stringify(`${ASSET_ORIGIN}/web/src/textures.js`) },
    logLevel: 'silent',
  });
  return res.outputFiles[0]!.text;
}

/** `renderer`: 'webgl' (default, the stage 0 classic WebGLRenderer) or 'webgpu' (WebGPURenderer, WebGL2 backend). */
export type RenderOptions = {
  fxPath: string;
  element?: string;
  seed: number;
  renderer?: 'webgl' | 'webgpu';
  /** Folder served as the published assets (default runtimes/web/assets). */
  assetRoot?: string;
  /** Rig view (view.ts): overrides the effect's `rigView`; default side. */
  view?: string;
  /** Scene background colour (default the rig's `background`); the light pass of the checks uses `lightBackground`. */
  background?: string;
  /** Also return `seam`: two frames one loop period apart (loop/compound only). */
  seam?: boolean;
  /** Preview video: one frame per 1/fps over the whole effect (loops: two cycles) instead of the 12 rig frames. */
  video?: { fps: number };
  /** Frame size [w, h] (default the rig's 512x512). */
  size?: [number, number];
};

/** events.json entry: a clock event and the step it came out of (0 for the start events). */
export type EventOut = { kind: string; step: number; phase?: string; seconds?: number; index?: number };
export type Metrics = { peakParticles: number; drawCalls: number; overdraw: number };
export type RunOutput = {
  frames: Buffer[];
  events: EventOut[];
  counts: { frames: { particles: number; systems: number }[] };
  metrics: Metrics;
  seam?: Buffer[];
};

/** spec/render-rig.json. */
export function loadRig(): { lightBackground: string } & Record<string, unknown> {
  return JSON.parse(readFileSync(rigPath, 'utf8'));
}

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
      const view = viewFor(fx, opts.view);
      const page: Page = await browser.newPage({ viewport: { width: 640, height: 640 } }); // a fresh page per render
      try {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(String(e)));
        const root = resolve(opts.assetRoot ?? publishedAssets);
        await page.route(`${ASSET_ORIGIN}/web/assets/**`, (route) => {
          const rel = decodeURIComponent(new URL(route.request().url()).pathname.slice('/web/assets/'.length));
          const file = resolve(root, rel);
          const ext = file.slice(file.lastIndexOf('.')).toLowerCase();
          if (!file.startsWith(root + sep) || !(ext in MIME) || !existsSync(file) || !statSync(file).isFile())
            return route.fulfill({ status: 404, body: 'not found' });
          return route.fulfill({ status: 200, contentType: MIME[ext]!, headers: { 'access-control-allow-origin': '*' }, body: readFileSync(file) });
        });
        await page.goto('about:blank');
        await page.addScriptTag({ content: code });
        const res = (await page.evaluate(
          ([f, r, e, s, k, v, b, m, vd]) => (window as unknown as { renderRun: (...a: unknown[]) => Promise<unknown> }).renderRun(f, r, e, s, k, v, b, m, vd),
          [fx, opts.size ? { ...rig, size: opts.size } : rig, element, opts.seed, opts.renderer ?? 'webgl', view, opts.background, opts.seam ?? false, opts.video] as const,
        )) as Omit<RunOutput, 'frames' | 'seam'> & { frames: string[]; seam?: string[] };
        if (errors.length) throw new Error(errors.join('\n'));
        const frames = res.frames.map((u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
        return { ...res, frames, seam: res.seam?.map((u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64')) };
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
