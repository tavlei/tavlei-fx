// Fresh-project smoke test: copies this example into a temp folder, installs it from the npm registry (three, vite) and
// from the local package (`file:`; the repo is private), builds it with Vite, serves the build and plays the orb in
// headless Chromium: once with WebGLRenderer (default) and once with WebGPURenderer (WebGL2 backend under SwiftShader).
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const example = resolve(here, '..');
const repo = resolve(example, '../..');
const webPkg = resolve(repo, 'runtimes/web');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

let dir = '';
let preview: ChildProcess | undefined;
let browser: Browser | undefined;
let port = 0;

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
  dir = mkdtempSync(join(tmpdir(), 'tavlei-fx-vite-'));
  for (const f of ['package.json', 'index.html', 'main.ts', 'vite.config.ts', 'tsconfig.json']) cpSync(join(example, f), join(dir, f));
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  pkg.dependencies['tavlei-fx'] = `file:${webPkg.split(sep).join('/')}`; // the temp folder is not next to the checkout
  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
  run(npm, ['install', '--no-audit', '--no-fund', '--loglevel=error'], dir);
  run(process.execPath, [join(dir, 'node_modules/vite/bin/vite.js'), 'build'], dir);
  port = await freePort();
  preview = spawn(process.execPath, [join(dir, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], {
    cwd: dir,
    stdio: 'ignore',
  });
  await waitFor(`http://127.0.0.1:${port}/`);
  browser = await chromium.launch({
    headless: true,
    channel: process.env.TAVLEI_FX_BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
  });
}, 600_000);

afterAll(async () => {
  await browser?.close();
  if (preview) {
    const exited = new Promise((r) => preview!.once('exit', r));
    preview.kill();
    await exited;
  }
  if (dir) rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
});

async function play(query: string): Promise<{ hits: number; errors: string[] }> {
  const page = await browser!.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(`http://127.0.0.1:${port}/${query}`);
  await page.waitForFunction(() => window.__ready === true, undefined, { timeout: 60_000 });
  await page.waitForTimeout(2000);
  const hits = await page.evaluate(() => window.__hits);
  await page.close();
  return { hits, errors };
}

declare global {
  interface Window {
    __hits: number;
    __ready: boolean;
  }
}

describe('fresh Vite project', () => {
  it('plays projectile/orb:fire with WebGLRenderer: one hit after 2 s, no console errors', async () => {
    expect(await play('')).toEqual({ hits: 1, errors: [] });
  }, 120_000);

  it('plays projectile/orb:fire with WebGPURenderer: one hit after 2 s, no console errors', async () => {
    expect(await play('?renderer=webgpu')).toEqual({ hits: 1, errors: [] });
  }, 120_000);
});
