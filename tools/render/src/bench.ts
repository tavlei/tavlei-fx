import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { opt } from './args';
import { listJobs } from './set';
import { viewFor } from './view';

// Web frame time with N simultaneous plays on WebGPURenderer, real GPU (installed Chrome; the bundled headless Chromium
// only has SwiftShader). Usage: npm run bench -- [--plays 100] [--frames 300] [--warmup 60] [--batching shared|own]
// [--only role/variant] [--json out.json]. `--batching own`: every play owns its batches (the runtime before #130).
const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const base = process.env.INIT_CWD ?? process.cwd();
const plays = Number(opt(args, 'plays') ?? 100), frames = Number(opt(args, 'frames') ?? 300), warmup = Number(opt(args, 'warmup') ?? 60);
const batching = opt(args, 'batching') ?? 'shared';
if (batching !== 'shared' && batching !== 'own') throw new Error(`--batching ${batching}: use shared or own`);
const ORIGIN = 'https://bench.test'; // a secure context, so navigator.gpu exists
const rig = JSON.parse(readFileSync(resolve(here, '../../../spec/render-rig.json'), 'utf8'));

const bundle = await build({
  entryPoints: [resolve(here, 'bench-page.ts')], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022',
  alias: { '@tavlei-fx/spec': resolve(here, 'spec-shim.ts') },
  define: { 'import.meta.url': JSON.stringify(`${ORIGIN}/web/src/textures.js`) },
  logLevel: 'silent',
});
const code = bundle.outputFiles[0]!.text;
const publishedAssets = resolve(here, '../../../runtimes/web/assets');

const browser = await chromium.launch({ headless: true, channel: process.env.TAVLEI_FX_BROWSER_CHANNEL ?? 'chrome', args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const out: unknown[] = [];
try {
  // one job per authored variant, default element
  const seen = new Set<string>();
  for (const j of listJobs(resolve(base, opt(args, 'effects') ?? 'effects'), opt(args, 'only'))) {
    const key = `${j.id}/${j.style}`;
    const fx = JSON.parse(readFileSync(j.fxPath, 'utf8'));
    if (seen.has(key) || j.element !== fx.defaultElement) continue;
    seen.add(key);
    const page = await browser.newPage({ viewport: { width: 640, height: 640 } });
    try {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.route(`${ORIGIN}/**`, (route) => {
        const p = decodeURIComponent(new URL(route.request().url()).pathname);
        if (p.startsWith('/web/assets/')) {
          try {
            return route.fulfill({ status: 200, contentType: p.endsWith('.json') ? 'application/json' : 'image/png', body: readFileSync(resolve(publishedAssets, p.slice('/web/assets/'.length))) });
          } catch {
            return route.fulfill({ status: 404, body: 'not found' });
          }
        }
        return route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' });
      });
      await page.goto(`${ORIGIN}/`);
      if (out.length === 0) {
        const info = await page.evaluate(async () => {
          const gpu = (navigator as unknown as { gpu: { requestAdapter(): Promise<{ info: { vendor: string; architecture: string } } | null> } }).gpu;
          const a = await gpu.requestAdapter();
          return a ? `${a.info.vendor} ${a.info.architecture}` : 'none';
        });
        console.log('adapter:', info);
      }
      await page.addScriptTag({ content: code });
      const res = await page.evaluate(
        ([f, r, e, v, n, wu, fr, b]) => (window as unknown as { bench: (...a: unknown[]) => Promise<unknown> }).bench(f, r, e, v, n, wu, fr, b),
        [fx, rig, fx.defaultElement, viewFor(fx, undefined), plays, warmup, frames, batching] as const,
      );
      if (errors.length) throw new Error(errors.join('\n'));
      out.push({ variant: key, ...(res as object) });
      const r = res as { frameMs: number; cpuMs: number; p95Ms: number; peakParticles: number; drawCalls: number };
      console.log(`${key}: ${r.frameMs.toFixed(2)} ms/frame (cpu ${r.cpuMs.toFixed(2)}, p95 ${r.p95Ms.toFixed(2)}), peak ${r.peakParticles} particles over ${plays} plays, ${r.drawCalls} draw calls (${batching})`);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
const j = opt(args, 'json');
if (j) writeFileSync(resolve(base, j), JSON.stringify(out, null, 2) + '\n');
