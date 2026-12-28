// Make a portable MCP Bundle with a local catalog, a single Node.js server,
// and all runtime dependencies included. No installation scripts or native code.
import { execFileSync } from 'node:child_process';
import { buildSync } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';
import { strToU8, zipSync } from 'three/addons/libs/fflate.module.js';
import { addFrames } from './pack-frames.mjs';
import { addCatalog } from './cli-data.mjs';

const [version, ...extra] = process.argv.slice(2);
if (!process.env.npm_execpath || extra.length || !/^\d+\.\d+\.\d+-preview\.\d+$/.test(version ?? ''))
  throw Error('Usage: npm run cli:bundle -- 0.1.0-preview.5');
const read = (file) => readFileSync(file, 'utf8');
const manifest = JSON.parse(read('scripts/templates/mcpb.json').replaceAll('{{version}}', version));
const bin = manifest.server.entry_point;
for (const check of ['fx:check', 'catalog:check', 'cli:frames'])
  execFileSync(process.execPath, [process.env.npm_execpath, 'run', check], { stdio: 'inherit' });

const files = Object.create(null);
function add(path, content) {
  if (!/^[a-zA-Z0-9_@-]+(?:\.[\w-]+)*(?:\/[\w@-]+(?:\.[\w-]+)*)*$/.test(path) || Object.hasOwn(files, path))
    throw Error('Duplicate or invalid entry ' + path);
  if (
    typeof content === 'string' &&
    /\/Users\/|\/home\/|\/private\/var\/|file:\/\/\/|gh[pousr]_[a-zA-Z0-9]{20,}/.test(content)
  )
    throw Error('Machine-specific content in ' + path);
  files[path] = typeof content === 'string' ? strToU8(content) : content;
}
const engine = buildSync({
  stdin: {
    contents: "import {serveStdio} from './tools/cli/src/mcp.ts'; import {repoRoot} from './tools/cli/src/core.ts'; import {readFrames} from './tools/cli/src/frames.ts'; await serveStdio(readFrames(repoRoot));",
    resolveDir: process.cwd(),
    sourcefile: 'mcp.mjs',
  },
  bundle: true,
  write: false,
  metafile: true,
  minify: true,
  legalComments: 'inline',
  target: 'node22',
  platform: 'node',
  format: 'esm',
  banner: {
    js: "import {createRequire as _require} from 'node:module';const require=_require(import.meta.url);",
  },
  define: { __TAVLEI_CLI_VERSION__: JSON.stringify(version) },
});
add(bin, engine.outputFiles[0].text);
add('manifest.json', JSON.stringify(manifest, null, 2) + '\n');
add('LICENSE', read('LICENSE'));
const deps = new Set();
for (const file of Object.keys(engine.metafile.inputs)) {
  const path = file.replaceAll('\\', '/').match(/^(?:.*\/)?node_modules\/(?:@[^/]+\/)?[^/]+/);
  if (path) deps.add(path[0]);
}
const notices = [];
for (const path of [...deps].sort()) {
  const { name, version: v, license } = JSON.parse(read(join(path, 'package.json')));
  if (!['MIT', 'ISC', 'BSD-3-Clause'].includes(license))
    throw Error('Unexpected dependency license for ' + name);
  notices.push(name + ' ' + v + ' (' + license + ')\n' + read(join(path, 'LICENSE')).trim());
}
add('THIRD-PARTY-NOTICES.txt', notices.join('\n\n') + '\n');
const count = addCatalog(add);
const cards = addFrames(add);

// Use the same original mark as the public arena.
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await browser.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: 2 });
  await page.setContent(
    '<style>body{margin:0;background:#101014;display:grid;place-items:center;height:100vh}svg{width:190px}</style>' +
      read('examples/home/mark.svg'),
  );
  add('icon.png', new Uint8Array(await page.screenshot({ type: 'png' })));
} finally {
  await browser.close();
}
const data = zipSync(files, { level: 8, mtime: new Date(2000, 0, 1) });
mkdirSync('out', { recursive: true });
const file = 'tavlei-fx-' + version + '.mcpb';
writeFileSync(join('out', file), data);
console.log('Bundle', file, count, 'definitions,', cards, 'motion previews,', deps.size, 'licenses,', data.length, 'bytes');
console.log('SHA-256', createHash('sha256').update(data).digest('hex'));
