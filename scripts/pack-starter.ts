import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { buildSync } from 'esbuild';

// npm ci publishes assets but does not build the JS entry or declarations.
export function ensureStarterBuild(textures: Set<string>, npm: string) {
  const required = ['dist/index.js', 'dist/index.d.ts'];
  for (const texture of textures) {
    required.push('assets/' + texture, 'assets/' + texture + '.provenance.json');
  }
  const missing = () => required.find(file => !existsSync(join('runtimes/web', file)));
  if (!missing()) return;
  console.error('Building the web runtime for the starter...');
  execFileSync(process.execPath, [npm, 'run', 'build', '-w', 'tavlei-fx'], { stdio: 'inherit' });
  const absent = missing();
  if (absent) throw Error('Web build did not produce runtimes/web/' + absent);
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
    const exports = 'export { createFxWithRegistry, createRegistry, texturesReady }';
    buildSync({
      stdin: { contents: exports + " from './dist/index.js';", resolveDir: web },
      bundle: true, packages: 'external', format: 'esm', target: 'es2022',
      outfile: join(dist, 'index.js'),
    });
    copyFileSync(join(web, 'dist/index.d.ts'), join(dist, 'types.d.ts'));
    writeFileSync(join(dist, 'index.d.ts'), exports + " from './types.js';\n" +
      "export type { Fx, FxRegistry, FxOptions, FxLoop, FxPlay, EffectRef } from './types.js';\n");
    for (const texture of textures) {
      if (!/^textures\/[\w/-]+\.png$/.test(texture)) throw Error('Invalid texture path');
      const dest = join(stage, 'assets', texture);
      mkdirSync(dirname(dest), { recursive: true });
      const src = join(web, 'assets', texture);
      for (const suffix of ['', '.provenance.json']) copyFileSync(src + suffix, dest + suffix);
    }
    writeFileSync(join(stage, 'package.json'), JSON.stringify({
      name, version: version + '-starter', private: true, license, dependencies, peerDependencies,
      description: 'Private arena demo runtime. Only the selected textures and explicit registry API are included.',
      type: 'module', sideEffects: false, main: './dist/index.js', types: './dist/index.d.ts',
      exports: {
        '.': { types: './dist/index.d.ts', default: './dist/index.js' },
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
