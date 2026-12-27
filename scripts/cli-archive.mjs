// Package the read-only CLI and MCP server as a GitHub release asset.
// Only authored JSON, the catalog, taxonomy and code needed to read them
// belong here. No studio files, media, installation hooks or build tools.
import { execFileSync } from 'node:child_process';
import { buildSync } from 'esbuild';
import { globSync, readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';

const [version, ...extra] = process.argv.slice(2);
const npm = process.env.npm_execpath;
if (!npm || extra.length || !/^\d+\.\d+\.\d+-preview\.\d+$/.test(version ?? ''))
  throw Error('Usage: npm run cli:archive -- 0.1.0-preview.1');
const dir = resolve('out');
const read = (f) => readFileSync(f, 'utf8');
const json = (f) => JSON.parse(read(f));
const cli = json('tools/cli/package.json'),
  spec = json('spec/package.json');
const dependencies = {
  '@modelcontextprotocol/sdk': cli.dependencies['@modelcontextprotocol/sdk'],
  'js-yaml': spec.dependencies['js-yaml'],
  zod: cli.dependencies.zod,
};
if (
  !Object.values(dependencies).every((v) => /^\d+\.\d+\.\d+$/.test(v)) ||
  dependencies.zod !== spec.dependencies.zod
)
  throw Error('Expected matching, pinned runtime dependencies');
const command = (args, options = {}) =>
  execFileSync(process.execPath, [npm, ...args], { stdio: 'inherit', ...options });
command(['run', 'fx:check']);
command(['run', 'catalog:check']);
const stage = mkdtempSync(join(tmpdir(), 'tavlei-tools-'));
try {
  mkdirSync(dir, { recursive: true });
  function add(name, body, mode = 0o644) {
    const target = join(stage, name);
    if (!/^[\w/-]+(?:\.[\w-]+)*$/.test(name) || relative(stage, target).startsWith('..'))
      throw Error('Bad package path ' + name);
    if (/\/Users\/|\/home\/|\/private\/var\/|file:\/\/\/|gh[pousr]_[a-zA-Z0-9]{20,}/.test(body))
      throw Error('Machine-specific content in ' + name);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body, { flag: 'wx', mode });
  }
  const bundle = buildSync({
    stdin: {
      contents:
        "import {main} from './tools/cli/src/main.ts'; process.exitCode=await main(process.argv.slice(2));",
      resolveDir: process.cwd(),
      sourcefile: 'entry.mjs',
    },
    bundle: true,
    target: 'node22',
    platform: 'node',
    format: 'esm',
    write: false,
    metafile: true,
    banner: { js: '#!/usr/bin/env node' },
    external: Object.keys(dependencies),
    define: { __TAVLEI_CLI_VERSION__: JSON.stringify(version) },
  });
  for (const path of Object.keys(bundle.metafile.inputs)) {
    if (path.includes('node_modules/')) throw Error('Unexpected bundled dependency ' + path);
  }
  const bin = 'tools/cli/bin/tavlei-fx.mjs';
  add(bin, bundle.outputFiles[0].text, 0o755);
  add('LICENSE', read('LICENSE'));
  add('README.md', read('scripts/templates/cli-archive.md').replaceAll('{{version}}', version));
  add(
    'package.json',
    JSON.stringify(
      {
        name: 'tavlei-fx-tools',
        version,
        description: 'Search the Tavlei FX game VFX catalog from the command line or an MCP client.',
        bin: { 'tavlei-fx': bin },
        license: 'MIT',
        type: 'module',
        private: true,
        engines: { node: '>=22.23.0' },
        repository: { type: 'git', url: 'git+https://github.com/tavlei/tavlei-fx.git' },
        homepage: 'https://tavlei.github.io/tavlei-fx/catalog/',
        dependencies,
      },
      null,
      2,
    ) + '\n',
  );
  for (const name of ['catalog.yaml', 'spec/render-rig.json', ...globSync('taxonomy/*.yaml').sort()])
    add(name, read(name));
  const definitions = globSync('effects/*/*/*.fx.json').sort();
  if (!definitions.length) throw Error('No definitions');
  for (const f of definitions) {
    const fx = json(f),
      canonical = 'effects/' + fx.id + '/' + fx.style + '.fx.json';
    if (canonical !== f.replaceAll('\\', '/') || !Object.hasOwn(fx.elements, fx.defaultElement))
      throw Error('Inconsistent definition ' + f);
    add(canonical, JSON.stringify(fx) + '\n');
  }
  const packed = JSON.parse(
    command(['pack', '--json', '--ignore-scripts', '--pack-destination', dir], {
      cwd: stage,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    }),
  );
  const result = packed[0];
  console.log(result.filename, result.size, 'bytes,', definitions.length, 'definitions,', result.integrity);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
