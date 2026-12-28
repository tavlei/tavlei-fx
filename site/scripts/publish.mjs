// Build /catalog/ in a clean output directory, never in the public branch.
import { copyFileSync, readFileSync, mkdirSync, globSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildSync } from 'esbuild';
import { publishPoster } from './poster-png.mjs';
import { stillName } from '../../scripts/still-name.mjs';
import { publicIndex } from '../../spec/src/search/browser.ts';
import { loadCore } from '../../tools/cli/src/core.ts';
import { framing } from './framing.mjs';
import { writeProjectKit } from '../../scripts/study-kit.ts';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { placementFor, viewFor, cameraFor, isSingleAnchor } from '../../tools/render/src/view.ts';
import { loadSiteData } from '../src/data.ts';
import { writeSite } from '../src/build.ts';
import { buildAgentFiles } from '../src/agent-data.mjs';
import { base, buildPublic, project } from '../src/live.mjs';

const root = 'out/catalog',
  cache = 'out/catalog-posters';
const data = loadSiteData(process.cwd()),
  registry = new Map(),
  assets = new Set();
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const rig = read('spec/render-rig.json');
const revision = execFileSync('git', ['log', '-1', '--format=%H', '--', 'effects', 'textures', 'meshes'], {
  encoding: 'utf8',
}).trim();
if (!/^[a-f0-9]{40}$/.test(revision)) throw Error('No source revision available');
const clean = execFileSync('git', ['status', '--porcelain', '--', 'effects', 'textures', 'meshes'], {
  encoding: 'utf8',
});
if (clean.trim()) throw Error('Commit authored inputs before building the public catalog.');
const paths = globSync('effects/*/*/*.fx.json').sort();
const inputs = new Map();
for (const path of paths) {
  const fx = read(path),
    slug = fx.id + '/' + fx.style;
  if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug) || registry.has(slug))
    throw Error('Unexpected definition ' + slug);
  const crops = {}, frames = {};
  for (const element of Object.keys(fx.elements)) {
    const stem = stillName(slug, fx.defaultElement, element);
    const still = read(join(cache, stem + '.json'));
    if (still.slug !== slug || still.element !== element || !still.pixels ||
        !Number.isInteger(still.index) || still.index < 0 || still.index >= rig.frames)
      throw Error('Rerun the poster build for ' + stem);
    crops[element] = framing(join(cache, stem + '.png'), rig.background);
    frames[element] = (fx.duration * (still.index + 0.5)) / rig.frames;
  }
  const files = assetsFor(fx);
  for (const file of files) assets.add(file);
  const url = project + '/blob/' + revision + '/' + path.split('\\').join('/');
  const pos = placementFor(fx, rig);
  const [role, variant] = fx.id.split('/');
  const brief = data.roles[role]?.variant_briefs?.[variant] ?? '';
  registry.set(slug, {
    id: fx.id,
    slug,
    role,
    variant,
    style: fx.style,
    brief,
    elements: Object.keys(fx.elements),
    element: fx.defaultElement,
    source: url.slice(0, -4) + 'ts',
    definition: url,
    duration: fx.duration,
    lifecycle: fx.taxonomy.lifecycle,
    attach: fx.taxonomy.attach,
    count: fx.emitters.length,
    phases: fx.phases.map((p) => p.name),
    files,
    crop: crops[fx.defaultElement],
    frame: frames[fx.defaultElement],
    crops, frames,
    single: isSingleAnchor(fx),
    ...pos,
    fov: rig.fovDegrees,
    camera: cameraFor(rig, viewFor(fx)),
  });
  inputs.set(slug, path);
}
const { files, pages, all } = buildPublic(data, registry);
const responses = buildAgentFiles(all, base, revision, (slug) => read(inputs.get(slug)));
for (const [path, text] of responses) files.set(path, text);
const publicSlugs = new Set(all.flatMap((group) => group.rows.map((r) => r.slug)));
if (publicSlugs.size !== registry.size) throw Error('CLI availability and FXIR style count differ');
for (const [key, text] of files) {
  if (
    /data-placeholder|placeholder \(render pending\)|Заглушка|\/Users\/|localhost:\d+|tavlei-fx-lab|\/fx-lab\//i.test(
      text,
    )
  )
    throw Error('Unpublished content in ' + key);
}
writeSite(files, resolve(root));
function copy(src, relative) {
  const target = join(root, relative);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(src, target);
}
for (const [slug, path] of inputs) {
  copy(path, 'data/' + slug + '.json');
  const row = registry.get(slug);
  for (const element of row.elements) {
    const stem = stillName(slug, row.element, element);
    publishPoster(join(cache, stem + '.png'), join(root, 'thumbs', stem + '.png'));
  }
}
for (const file of assets)
  for (const suffix of ['', '.provenance.json']) copy(file + suffix, 'assets/' + file + suffix);
copy('docs/media/arena-preview.webp', 'arena.webp');
copy('site/public/catalog.css', 'catalog.css');
writeProjectKit(root, copy);
buildSync({
  entryPoints: ['site/public/detail.js', 'site/public/directory.js'],
  define: { __SEARCH_DATA__: JSON.stringify(publicIndex(loadCore().index)) },
  outdir: join(root, 'assets'),
  bundle: true,
  target: 'es2022',
  format: 'esm',
  minify: true,
  legalComments: 'inline',
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
});
for (const [key, text] of files) {
  if (!key.endsWith('.html')) continue;
  const refs = text.matchAll(/(?:href|src)="\/tavlei-fx\/catalog\/([^"?#]*)[^"]*"/g);
  for (const [, ref] of refs)
    if (!existsSync(join(root, !ref || ref.endsWith('/') ? ref + 'index.html' : ref)))
      throw Error(key + ' missing ' + ref);
}
console.log('Catalog ready', {
  pages: pages.length,
  ids: all.length,
  styles: registry.size,
  assets: assets.size,
  revision,
});
