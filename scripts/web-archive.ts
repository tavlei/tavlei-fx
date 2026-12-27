// Builds an npm-installable GitHub release asset. No registry login or npm publish.
import { execFileSync } from 'node:child_process';
import { copyFileSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { viteTextures } from './vite-textures';

const [version, ...extra] = process.argv.slice(2);
const npm = process.env.npm_execpath;
if (!npm || extra.length || !version || !/^\d+\.\d+\.\d+-preview\.\d+$/.test(version)) {
  throw Error('Usage: npm run web:archive -- 0.1.0-preview.1');
}
const web = resolve('runtimes/web');
const output = resolve('out');
const read = (file: string) => readFileSync(file, 'utf8');
const base = JSON.parse(read(join(web, 'package.json')));
for (const args of [
  ['run', 'fx:check'],
  ['run', 'build', '-w', 'tavlei-fx'],
]) {
  execFileSync(process.execPath, [npm, ...args], { stdio: 'inherit' });
}
mkdirSync(output, { recursive: true });
const stage = mkdtempSync(join(tmpdir(), 'tavlei-fx-archive-'));
try {
  const write = (name: string, body: string) => {
    const file = join(stage, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body, { flag: 'wx' });
  };
  const files = new Set<string>();
  for (const path of globSync('effects/*/*/*.fx.json')) {
    JSON.parse(read(path), (key, value) => {
      if (key === 'file') {
        if (typeof value !== 'string' || !/^textures\/[\w/-]+\.png$/.test(value))
          throw Error('Unsupported asset in ' + path);
        files.add(value);
      }
      return value;
    });
  }
  for (const texture of files) {
    for (const suffix of ['', '.provenance.json']) {
      const source = texture + suffix;
      const packaged = join(web, 'assets', source);
      if (!readFileSync(packaged).equals(readFileSync(source))) throw Error('Outdated web asset: ' + source);
      const dest = join(stage, 'assets', source);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(packaged, dest);
    }
  }
  write('dist/index.js', read(join(web, 'dist/index.js')).replace(/^\/\/# sourceMappingURL=.*$/gm, ''));
  for (const file of ['game.js', 'dist/index.d.ts', 'dist/game.d.ts']) write(file, read(join(web, file)));
  write('LICENSE', read('LICENSE'));
  write('ZOD-LICENSE.txt', read('node_modules/zod/LICENSE'));
  write('vite.js', viteTextures(files));
  write(
    'vite.d.ts',
    "import type { Plugin } from 'vite';\ndeclare const textures: Plugin;\nexport default textures;\n",
  );
  write('README.md', read('scripts/templates/web-archive.md').replaceAll('{{version}}', version));
  const {
    name,
    description,
    license,
    type,
    main,
    module: entry,
    types,
    sideEffects,
    dependencies,
    peerDependencies,
  } = base;
  write(
    'package.json',
    JSON.stringify(
      {
        name,
        version,
        private: true,
        description,
        license,
        type,
        main,
        module: entry,
        types,
        sideEffects,
        repository: {
          type: 'git',
          url: 'git+https://github.com/tavlei/tavlei-fx.git',
          directory: 'runtimes/web',
        },
        exports: { ...base.exports, './vite': { types: './vite.d.ts', default: './vite.js' } },
        dependencies,
        peerDependencies,
      },
      null,
      2,
    ) + '\n',
  );

  const pack = execFileSync(
    process.execPath,
    [npm, 'pack', '--ignore-scripts', '--json', '--pack-destination', output],
    { cwd: stage, encoding: 'utf8' },
  );
  const [result] = JSON.parse(pack);
  if (result.filename !== 'tavlei-fx-' + version + '.tgz') throw Error('Unexpected package filename');
  console.log(
    'Created out/' + result.filename + ' with ' + files.size + ' textures, ' + result.size + ' bytes.',
  );
} finally {
  rmSync(stage, { recursive: true, force: true });
}
