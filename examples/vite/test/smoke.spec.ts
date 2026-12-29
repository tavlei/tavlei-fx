// Install the example outside this checkout. Test both a linked working copy and a packed runtime.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Response } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const example = fileURLToPath(new URL('../', import.meta.url));
const repo = resolve(example, '../..');
const webPkg = resolve(repo, 'runtimes/web');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const pngs = ['assets/textures/toon/frost_flake.png', 'assets/textures/toon/frost_shard.png'];
let browser: Browser | undefined;

function run(cmd: string, args: string[], cwd: string): void {
  // npm.cmd needs a shell on Windows
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' && cmd.endsWith('.cmd') });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed:\n${r.stdout}\n${r.stderr}`);
}

function freePort(): Promise<number> {
  return new Promise((ok, fail) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => {
      const p = (s.address() as { port: number }).port;
      s.close(() => ok(p));
    });
    s.on('error', fail);
  });
}

async function waitFor(url: string): Promise<void> {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${url} did not come up`);
}

beforeAll(async () => {
  run(npm, ['run', 'build', '-w', 'tavlei-fx'], repo);
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
}, 600_000);
afterAll(async () => { await browser?.close(); });

async function serve(dir: string, base: string, preview: boolean, test: (url: string) => Promise<void>) {
  const port = await freePort();
  const url = `http://127.0.0.1:${port}${base}`;
  const server = spawn(process.execPath, [
    join(dir, 'node_modules/vite/bin/vite.js'), ...(preview ? ['preview'] : []),
    '--base', base, '--port', String(port), '--strictPort', '--host', '127.0.0.1',
  ], { cwd: dir, stdio: 'ignore' });
  const exited = new Promise((resolve) => server.once('exit', resolve));
  try {
    await waitFor(url);
    await test(url);
  } finally {
    server.kill();
    await exited;
  }
}

async function play(url: string, mode: 'dev' | 'preview' | 'missing' = 'preview') {
  const page = await browser!.newPage();
  const errors: string[] = [];
  const images: Response[] = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.request().resourceType() === 'image') images.push(r); });
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.__ready, undefined, { timeout: 60_000 });
    // The demo caps simulation steps at 100 ms. A slow renderer can still
    // be mid-flight after two wall-clock seconds. Count hits at completion.
    await page.waitForFunction(() => window.__done > 0, undefined, { timeout: 30_000 });
    expect(await page.evaluate(() => [window.__hits, window.__done])).toEqual([1, 1]);
    if (mode === 'missing') {
      expect(images.find(r => r.url().endsWith('/frost_flake.png'))?.status()).toBe(404);
      expect(errors.some(e => e.includes('frost_flake.png') && e.includes('failed to load'))).toBe(true);
      return;
    }
    expect(errors).toEqual([]);
    if (!url.includes('blizzard')) return;
    expect(images).toHaveLength(pngs.length);
    for (const path of pngs) {
      const response = images.find(r => new URL(r.url()).pathname.endsWith('/' + path))!;
      expect(response?.status(), path).toBe(200);
      if (mode === 'preview') expect(response.url()).toBe(new URL(path, url).href);
      expect(response.headers()['content-type']).toMatch(/^image\/png/);
      expect(await response.body()).toEqual(readFileSync(join(webPkg, path)));
      expect(await page.evaluate(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      }, response.url())).toEqual([128, 128]);
    }
  } finally {
    await page.close();
  }
}

declare global {
  interface Window {
    __hits: number;
    __ready: boolean;
    __done: number;
  }
}

describe.each(['linked', 'packed'])('%s Vite project', (mode) => {
  let dir = '';
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'tavlei-fx-vite-'));
    for (const f of ['package.json', 'index.html', 'main.ts', 'vite.config.ts', 'tsconfig.json']) cpSync(join(example, f), join(dir, f));
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    if (mode === 'packed') {
      // The runtime was built once above.
      run(npm, ['pack', '--ignore-scripts', '--silent', '-w', 'tavlei-fx', '--pack-destination', dir], repo);
      pkg.dependencies['tavlei-fx'] = 'file:./' + readdirSync(dir).find(f => f.endsWith('.tgz'));
    } else {
      pkg.dependencies['tavlei-fx'] = `file:${webPkg.split(sep).join('/')}`;
    }
    writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
    run(npm, ['install', '--no-audit', '--no-fund', '--loglevel=error'], dir);
  }, 300_000);
  afterAll(() => {
    if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  });

  it.each(['/', '/demo/'])('loads PNGs in dev and production at %s', async base => {
    await serve(dir, base, false, url => play(url + '?effect=blizzard', 'dev'));
    run(process.execPath, [join(dir, 'node_modules/vite/bin/vite.js'), 'build', '--base', base], dir);
    const dist = join(dir, 'dist');
    const files = readdirSync(dist, { recursive: true, encoding: 'utf8' });
    expect(files.filter(f => f.endsWith('.png')).map(f => f.split(sep).join('/')).sort()).toEqual(pngs);
    await serve(dir, base, true, async url => {
      await play(url + '?effect=blizzard');
      if (mode === 'linked' && base === '/') {
        await play(url);
        await play(url + '?renderer=webgpu');
      }
      if (mode === 'packed' && base === '/demo/') {
        rmSync(join(dist, pngs[0]!));
        await play(url + '?effect=blizzard', 'missing');
      }
    });
  }, 300_000);
});
