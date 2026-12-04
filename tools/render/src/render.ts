import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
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

/** Renders the rig frames of an .fx.json in headless Chromium; returns PNG bytes per frame. */
export async function renderFrames(opts: RenderOptions): Promise<Buffer[]> {
  const raw = JSON.parse(readFileSync(opts.fxPath, 'utf8'));
  const checked = validateFxir(raw);
  if (!checked.ok) throw new Error(`invalid FXIR ${opts.fxPath}: ${checked.errors.join('; ')}`);
  const fx = checked.fx;
  const element = opts.element ?? fx.defaultElement;
  const rig = JSON.parse(readFileSync(rigPath, 'utf8'));
  const code = await bundleHarness();

  const browser = await chromium.launch({
    headless: true,
    // default: Playwright's headless Chromium; TAVLEI_FX_BROWSER_CHANNEL=chrome|msedge uses an installed browser instead
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 640 } });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('about:blank');
    await page.addScriptTag({ content: code });
    const urls = (await page.evaluate(
      ([f, r, e, s, k]) => (window as unknown as { renderFx: (...a: unknown[]) => Promise<string[]> }).renderFx(f, r, e, s, k),
      [fx, rig, element, opts.seed, opts.renderer ?? 'webgl'] as const,
    )) as string[];
    if (errors.length) throw new Error(errors.join('\n'));
    return urls.map((u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
  } finally {
    await browser.close();
  }
}
