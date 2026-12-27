// Exercise the public npm install instructions in a consumer outside all workspaces.
import { execFileSync } from 'node:child_process';
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { strict as assert } from 'node:assert';
import { chromium } from 'playwright';

const target = process.argv[2];
if (!target) throw Error('Pass a local preview .tgz or its GitHub release URL');
const release =
  /^https:\/\/github\.com\/tavlei\/tavlei-fx\/releases\/download\/v[\d.]+-preview\.\d+\/tavlei-fx-[\d.]+-preview\.\d+\.tgz$/;
const archive = release.test(target) ? target : resolve(target);
const dir = mkdtempSync(join(tmpdir(), 'tavlei-preview-consumer-'));
const write = (name, source) => writeFileSync(join(dir, name), source);
const read = (file) => readFileSync(file, 'utf8');
const versions = JSON.parse(read('examples/vite/package.json'));
const root = JSON.parse(read('package.json'));
const web = JSON.parse(read('runtimes/web/package.json'));
const require = createRequire(join(dir, 'package.json'));
const load = (path) => import(pathToFileURL(path).href);
const npm = (...args) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd: dir, stdio: 'inherit' });
let browser;
try {
  write('package.json', JSON.stringify({ private: true, type: 'module' }));
  npm(
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--prefer-offline',
    archive,
    'three@' + web.devDependencies.three,
    '@types/three@' + web.devDependencies['@types/three'],
    'typescript@' + root.devDependencies.typescript,
    'vite@' + versions.devDependencies.vite,
    '@types/node@' + versions.devDependencies['@types/node'],
  );
  const installed = dirname(require.resolve('tavlei-fx/package.json'));
  const pkg = JSON.parse(read(join(installed, 'package.json')));
  assert.ok(!pkg.scripts && !pkg.devDependencies);
  for (const file of ['LICENSE', 'ZOD-LICENSE.txt', 'README.md'])
    assert.ok(read(join(installed, file)).length > 100);
  const { defaultRegistry } = await load(require.resolve('tavlei-fx/game'));
  const registry = defaultRegistry();
  const selected = globSync('effects/*/*/*.fx.json');
  assert.equal(
    selected.length,
    registry.ids().reduce((n, id) => n + registry.styles(id).length, 0),
  );
  const textures = new Set();
  for (const file of selected) {
    const text = read(file);
    const definition = JSON.parse(text, (key, value) => {
      if (key === 'file') textures.add(value);
      return value;
    });
    assert.equal(
      JSON.stringify(registry.get(definition.id, definition.style)),
      JSON.stringify(definition),
      file,
    );
  }
  for (const file of textures)
    for (const suffix of ['', '.provenance.json']) {
      assert.ok(
        readFileSync(join(installed, 'assets', file + suffix)).equals(readFileSync(file + suffix)),
        file + suffix,
      );
    }
  write(
    'index.html',
    '<!doctype html><link rel="icon" href="data:,"><script type="module" src="./main.ts"></script>',
  );
  write(
    'vite.config.ts',
    `import textures from 'tavlei-fx/vite'
export default {base: '/games/spells/', plugins:[textures],appType:'mpa'}`,
  );
  write(
    'main.ts',
    `import { Scene, PerspectiveCamera, WebGLRenderer } from 'three';
import { createFx, texturesReady } from 'tavlei-fx/game';
const renderer=new WebGLRenderer();
renderer.setSize(420,320);
const scene=new Scene();
const camera=new PerspectiveCamera(45,420/320,.1,50);
camera.position.set(0,1.5,6);
camera.lookAt(0,1,0);
document.body.append(renderer.domElement);
const fx=createFx({renderer,scene,camera});
let hits=0;
fx.play('projectile/orb:fire',{from:[-1,1,0],to:[1,1,0]}).onHit(({position})=>{
  hits++;
  fx.play('aoe/blizzard:ice',{at:position});
});
async function run(){
  for(let i=0;i<114;i++)fx.update(1/60);
  await texturesReady();
  renderer.render(scene,camera);
  document.body.dataset.hits=String(hits);
}
void run();`,
  );
  execFileSync(
    process.execPath,
    [
      require.resolve('typescript/bin/tsc'),
      '--noEmit',
      '--strict',
      '--target',
      'es2022',
      '--module',
      'esnext',
      '--moduleResolution',
      'bundler',
      'main.ts',
      'vite.config.ts',
    ],
    { cwd: dir, stdio: 'inherit' },
  );
  const vite = await load(require.resolve('vite'));
  const options = {
    root: dir,
    logLevel: 'error',
    configFile: join(dir, 'vite.config.ts'),
    configLoader: 'runner',
  };
  browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
  async function verify(server) {
    const page = await browser.newPage();
    const pngs = new Set(),
      errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('response', (r) => {
      const name = new URL(r.url()).pathname;
      if (!r.ok()) errors.push([r.status(), name]);
      if (name.endsWith('.png')) pngs.add(name.split('/').at(-1));
    });
    try {
      await page.goto(server.resolvedUrls.local[0]);
      await page.locator('body[data-hits="1"]').waitFor({ state: 'attached', timeout: 15000 });
      assert.deepEqual(errors, []);
      assert.deepEqual([...pngs].sort(), ['frost_flake.png', 'frost_shard.png']);
    } finally {
      await page.close();
      await server.close();
    }
  }
  const dev = await vite.createServer({ ...options, server: { host: '127.0.0.1', port: 0 } });
  await dev.listen();
  await verify(dev);
  await vite.build(options);
  for (const file of textures) {
    assert.ok(readFileSync(join(dir,'dist/assets',file)).equals(readFileSync(file)),file);
  }
  await verify(await vite.preview({ ...options, preview: { host: '127.0.0.1', port: 0 } }));
  console.log(
    'Verified ' +
      pkg.version +
      ', ' +
      selected.length +
      ' FXIR definitions and ' +
      textures.size +
      ' assets in an isolated Vite app (dev and production).',
  );
} finally {
  if (browser) await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
