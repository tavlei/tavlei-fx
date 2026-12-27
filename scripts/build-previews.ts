// Pack only the explicit inputs requested on the command line. A passing render
// makes a study eligible for this viewer, never for a release on its own.
import { buildSync } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { BatchManifest, CheckReport, readRecord } from '../tools/factory/src/records';
import { fxHash, variantPath } from '../tools/factory/src/repo';
import type { Fxir } from '../spec/src/fxir';

const yaml = createRequire(resolve('tools/factory/package.json'))('yaml');
const root = 'out/preview';
const args = process.argv.slice(2);
if (!args.length || args.length % 3)
  throw Error('Supply triples of collection name, PR number and path to the batch YAML.');
const entries = [];
const seen = new Set<string>();
const textures = new Map<string, string>();
const revisions = new Map<string, string>();
const read = (file: string) => readFileSync(file, 'utf8');
function copy(source: string, relative: string) {
  const to = join(root, relative);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(source, to);
}
function revision(repo: string) {
  if (!revisions.has(repo)) {
    const git = (...params: string[]) => execFileSync('git', ['-C', repo, ...params], { encoding: 'utf8' }).trim();
    if (git('status', '--porcelain', '--', 'effects', 'textures', 'taxonomy/role.yaml', 'factory/batches'))
      throw Error('Commit the review inputs before building previews in ' + repo);
    revisions.set(repo, git('rev-parse', 'HEAD'));
  }
  return revisions.get(repo)!;
}

for (let i = 0; i < args.length; i += 3) {
  const [collection, pr, manifest] = args.slice(i, i + 3);
  if (!/^[\w -]{1,32}$/.test(collection) || !/^\d+$/.test(pr))
    throw Error('Expected a collection and numeric PR number.');
  const repo = resolve(dirname(manifest), '../..');
  const commit = revision(repo);
  const { batch, jobs } = readRecord(manifest, BatchManifest);
  if (!/^[a-z0-9_-]+$/.test(batch) || basename(manifest) !== batch + '.yaml') throw Error('Unexpected batch name');
  const roles = yaml.parse(read(join(repo, 'taxonomy/role.yaml'))).values;
  for (const job of jobs) {
    const { key } = job;
    const slug = key.id + '/' + key.style;
    if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug) || seen.has(slug))
      throw Error('Unexpected or duplicate key ' + slug);
    seen.add(slug);
    const path = variantPath(key);
    const src = join(repo, path);
    const hash = fxHash(src);
    if (hash !== job.renderedHash || !job.checks?.length || job.checks.some((c) => c.status === 'fail'))
      throw Error('Incomplete batch for ' + slug);
    const fx: Fxir = JSON.parse(read(src));
    if (fx.id !== key.id || fx.style !== key.style) throw Error('Unexpected effect in ' + path);
    const el = fx.defaultElement;
    const dir = join(repo, 'out/factory', batch, 'web', slug, el);
    const report = readRecord(join(dir, 'check.json'), CheckReport);
    if (
      report.fxHash !== hash ||
      report.element !== el ||
      report.key.id !== key.id ||
      report.key.style !== key.style ||
      !report.results.some((r) => r.name === 'determinism' && r.status === 'pass') ||
      report.results.some((r) => r.status === 'fail')
    )
      throw Error('Missing or stale render for ' + slug);

    const frame =
      report.results.find((r) => r.name === 'silhouette')?.detail.match(/frame_\d\d\.png/)?.[0] ?? 'frame_04.png';
    copy(join(dir, frame), 'thumbs/' + slug + '.png');
    copy(join(dir, 'anim.gif'), 'motion/' + slug + '.gif');
    copy(src, 'data/' + slug + '.json');
    for (const e of fx.emitters) {
      if (typeof e.render.texture === 'string') continue;
      const file = e.render.texture.file;
      if (!/^textures\/[a-zA-Z0-9_/-]+\.png$/.test(file)) throw Error('Unexpected texture ' + file);
      const original = join(repo, file);
      if (textures.has(file)) {
        if (textures.get(file) !== fxHash(original)) throw Error('Texture collision: ' + file);
        continue;
      }
      textures.set(file, fxHash(original));
      copy(original, 'assets/' + file);
      if (!existsSync(original + '.provenance.json')) throw Error('Missing provenance ' + file);
      copy(original + '.provenance.json', 'assets/' + file + '.provenance.json');
    }
    const [role, variant] = key.id.split('/');
    const author = path.replace(/\.json$/, '.ts');
    const brief = roles.find((r: { id: string }) => r.id === role)?.variant_briefs?.[variant];
    const authored = read(join(repo, author)).match(/^\/\/ ([^\r\n]{10,240}\.)\r?\n/)?.[1];
    const description = authored ?? (brief ? brief[0].toUpperCase() + brief.slice(1).replace(/[.]?$/, '.') : '');
    entries.push({
      slug,
      collection,
      pr: Number(pr),
      element: el,
      role,
      style: key.style,
      variant,
      duration: fx.duration,
      lifecycle: fx.taxonomy.lifecycle,
      description,
      source: 'https://github.com/tavlei/tavlei-fx/blob/' + commit + '/' + author,
    });
  }
}
if (!entries.length) throw Error('No preview entries');
writeFileSync(join(root, 'index.json'), JSON.stringify(entries));
for (const name of ['index.html', 'viewer.css']) copy('examples/previews/' + name, name);
copy('LICENSE', 'LICENSE.txt');
for (const dep of ['three', 'three.quarks', 'quarks.core'])
  copy('node_modules/' + dep + '/LICENSE', dep + '-license.txt');
buildSync({
  entryPoints: ['examples/previews/main.js'],
  outfile: join(root, 'assets/viewer.js'),
  format: 'esm',
  target: 'es2022',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
});
// Separate build outputs let every ZIP share the same runtime on the site.
// Downloaders fetch the compact ESM build, an offline player, and one study.
const kit = 'examples/previews/kit/';
for (const name of ['index.html', 'scene.js', 'main.js']) copy(kit + name, 'kit/' + name);
copy('node_modules/zod/LICENSE', 'zod-license.txt');
copy('node_modules/fflate/LICENSE', 'fflate-license.txt');
const common = {
  target: 'es2022',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
} as const;
buildSync({
  ...common,
  entryPoints: [kit + 'runtime.js'],
  outfile: join(root, 'kit/runtime.js'),
  format: 'esm',
  external: ['three', 'three.quarks', 'quarks.core'],
});
buildSync({
  ...common,
  entryPoints: [kit + 'scene.js'],
  outfile: join(root, 'kit/player.js'),
  format: 'iife',
  globalName: 'TavleiStudy',
  define: { 'import.meta.url': 'document.baseURI' },
});

console.log('Built ' + entries.length + ' studies with ' + textures.size + ' textures in ' + root);
