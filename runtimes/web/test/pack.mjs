// Run via npm run test:pack -w tavlei-fx. Use the actual archive outside the monorepo
// so workspace links and the repo's skipLibCheck cannot hide broken declarations.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const workspace = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'tavlei-fx-consumer-'));
const npm = (cwd, ...args) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, stdio: 'inherit' });

try {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const root = JSON.parse(readFileSync('../../package.json', 'utf8'));
  npm(process.cwd(), 'pack', '--pack-destination', dir, '--silent');
  const manifest = join(dir, 'package.json');
  writeFileSync(manifest, JSON.stringify({ private: true, type: 'module' }));
  npm(dir, 'install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline',
    `./${pkg.name}-${pkg.version}.tgz`, `typescript@${root.devDependencies.typescript}`,
    `three@${pkg.devDependencies.three}`, `@types/three@${pkg.devDependencies['@types/three']}`);

  const example = readFileSync('../../examples/vite/main.ts', 'utf8');
  // TypeScript searches for ambient @types from the current directory, even with an absolute entry path.
  process.chdir(dir);
  const ts = createRequire(manifest)('typescript');
  const input = join(dir, 'main.ts');
  function check(source) {
    writeFileSync(input, source);
    const program = ts.createProgram([input], {
      strict: true, skipLibCheck: false, noEmit: true,
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    });
    return ts.getPreEmitDiagnostics(program).map(d => ({
      file: d.file?.fileName.replaceAll('\\', '/'), code: d.code, start: d.start,
      message: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
    }));
  }

  // three.quarks 0.18.0 declares a five-argument override of the four-argument ObjectLoader method.
  // Check that dependency on its own and compare every diagnostic. Allow it to be fixed upstream.
  const baseline = check("import type { ParticleSystem } from 'three.quarks';");
  for (const d of baseline) {
    assert.ok(d.file?.endsWith('/three.quarks/dist/types/QuarksLoader.d.ts') && d.code === 2416 &&
      d.message.includes('parseObject'), JSON.stringify(d));
    console.warn('Dependency-only diagnostic:', d.message);
  }
  assert.deepEqual(check(example), baseline);
  const game = example.replaceAll("'tavlei-fx'", "'tavlei-fx/game'");
  assert.deepEqual(check(game), []);
  const badGame = check(game + `
    declare const player: import('tavlei-fx/game').Fx;
    player.play('projectile/not-an-effect:fire', {});
  `);
  assert.deepEqual(badGame.map(d => d.code), [2345]);
  const slim = `
    import { createFxWithRegistry, createRegistry } from 'tavlei-fx';
    declare const options: import('tavlei-fx').FxOptions;
    createFxWithRegistry({ ...options, registry: createRegistry({}) });
  `;
  assert.deepEqual(check(slim), baseline);
  assert.deepEqual(check(slim + 'createFxWithRegistry(options);')
    .filter(d => d.file?.endsWith('/main.ts')).map(d => d.code), [2345]);
  const negative = check(example + `
    declare const fx: import('tavlei-fx').Fx;
    fx.play('projectile/not-an-effect:fire', {});
    fx.play('projectile/orb:not-an-element', {});
  `);
  assert.deepEqual(negative.filter(d => d.file?.endsWith('/main.ts')).map(d => d.code), [2345, 2345]);
  assert.deepEqual(negative.filter(d => !d.file?.endsWith('/main.ts')), baseline);
  console.log(`No added errors in the packed example. Invalid id and element rejected (TS2345). Dependency errors: ${baseline.length}.`);
} finally {
  process.chdir(workspace);
  rmSync(dir, { recursive: true, force: true });
}
