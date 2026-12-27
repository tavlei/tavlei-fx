import { assetMime } from './fx-assets.mjs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { globSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { buildSync } from 'esbuild';

// The generated demo uses the checkout's source definitions alongside the built runtime.
// Validate both sides of the build, even when a branch switch preserves output files.
function buildFingerprint() {
  const hash = createHash('sha256');
  const files = globSync([
    'runtimes/web/src/**/*.ts', 'spec/src/**/*.ts', 'runtimes/web/tsup.config.ts', 'runtimes/web/tsup.game.config.ts',
    'runtimes/web/tsconfig.json', 'runtimes/web/package.json', 'package-lock.json',
    'runtimes/web/dist/index.js', 'runtimes/web/dist/game.d.ts',
  ]);
  for (const file of files.sort()) {
    const data = readFileSync(file);
    hash.update(JSON.stringify([file, data.length])).update(data);
  }
  return hash.digest('hex');
}

export function ensureStarterBuild(textures: Set<string>, npm: string) {
  const stamp = 'out/starter-build.sha256';
  const required = ['dist/index.js', 'dist/game.d.ts'];
  for (const texture of textures) {
    required.push('assets/' + texture, 'assets/' + texture + '.provenance.json');
  }
  const outdated = () => required.find(file => {
    const built = join('runtimes/web', file);
    if (!existsSync(built)) return true;
    return file.startsWith('assets/') && !readFileSync(built).equals(readFileSync(file.slice(7)));
  });
  if (!outdated() && existsSync(stamp) && readFileSync(stamp, 'utf8') === buildFingerprint()) return;
  console.error('Building the web runtime for the starter...');
  execFileSync(process.execPath, [npm, 'run', 'build', '-w', 'tavlei-fx'], { stdio: 'inherit' });
  const absent = outdated();
  if (absent) throw Error('Web build did not produce runtimes/web/' + absent);
  mkdirSync(dirname(stamp), { recursive: true });
  writeFileSync(stamp, buildFingerprint());
}

// Keep the full library and its registry untouched. This private package belongs to one demo.
export function packStarter(target: string, textures: Set<string>, npm: string) {
  const web = resolve('runtimes/web');
  const { name, version, license, dependencies, peerDependencies } =
    JSON.parse(readFileSync(join(web, 'package.json'), 'utf8'));
  const stage = mkdtempSync(join(tmpdir(), 'tavlei-starter-'));
  try {
    const dist = join(stage, 'dist');
    mkdirSync(dist);
    copyFileSync('LICENSE', join(stage, 'LICENSE'));
    copyFileSync('node_modules/zod/LICENSE', join(stage, 'ZOD-LICENSE.txt'));
    const exports = 'export { createFxWithRegistry, createRegistry, texturesReady }';
    buildSync({
      stdin: { contents: exports + " from './dist/index.js';", resolveDir: web },
      bundle: true, packages: 'external', format: 'esm', target: 'es2022',
      outfile: join(dist, 'index.js'),
    });
    copyFileSync(join(web, 'dist/game.d.ts'), join(dist, 'types.d.ts'));
    writeFileSync(join(dist, 'index.d.ts'), exports + " from './types.js';\n" +
      "export type { Fx, FxRegistry, FxOptions, FxLoop, FxPlay, EffectRef } from './types.js';\n");
    for (const texture of textures) {
      assetMime(texture); // Reject paths outside the package asset folders.
      const dest = join(stage, 'assets', texture);
      mkdirSync(dirname(dest), { recursive: true });
      const src = join(web, 'assets', texture);
      for (const suffix of ['', '.provenance.json']) copyFileSync(src + suffix, dest + suffix);
    }
    writeFileSync(join(stage, 'package.json'), JSON.stringify({
      name, version: version + '-starter', private: true, license, dependencies, peerDependencies,
      description: 'Private arena demo runtime. Only the selected assets and explicit registry API are included.',
      type: 'module', sideEffects: false, main: './dist/index.js', types: './dist/index.d.ts',
      exports: {
        '.': { types: './dist/index.d.ts', default: './dist/index.js' },
        './game': { types: './dist/index.d.ts', default: './dist/index.js' },
        './package.json': './package.json',
      },
    }, null, 2));
    const output = execFileSync(process.execPath, [npm, 'pack', '--ignore-scripts', '--json'],
      { cwd: stage, encoding: 'utf8' });
    const [{ filename }] = JSON.parse(output);
    if (!/^[\w.-]+\.tgz$/.test(filename)) throw Error('Unexpected package filename');
    copyFileSync(join(stage, filename), target);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
