// Pack only the explicit inputs requested on the command line. A passing render
// makes a study eligible for this viewer, never for a release on its own.
import { packTexture, publishPoster } from '../site/scripts/poster-png.mjs';
import { packMesh } from './mesh-json.mjs';
import { framing } from '../site/scripts/framing.mjs';
import { writeProjectKit } from './study-kit';
import { assetsFor } from './fx-assets.mjs';
import { buildSync } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { BatchManifest, CheckReport, readRecord } from '../tools/factory/src/records';
import { fxHash, variantPath } from '../tools/factory/src/repo';
import type { Fxir } from '../spec/src/fxir';

const yaml = createRequire(resolve('tools/factory/package.json'))('yaml');
const args = process.argv.slice(2);
// Keep a standalone test build and its incremental patch isolated when
// reviewing multiple collections from one checkout.
const destination = args[0] === '--out' ? args.splice(0, 2)[1] ?? '' : undefined;
if (destination !== undefined && (!/^out\/[a-zA-Z0-9_-]+$/.test(destination) || existsSync(destination)))
  throw Error('--out needs a new directory directly under out/');
const playerOnly = args[0] === '--player-only';
if (playerOnly && (!destination || args.length !== 1))
  throw Error('Use --out out/<new-folder> --player-only without any collections or --extend.');
const extend = args[0] === '--extend' ? args.splice(0, 2)[1] : undefined;
// An incremental build emits a patch alongside the complete small gallery.
// Do not rewrite the old gallery, its thumbnails or its authored source links.
const root = destination ?? (extend ? 'out/preview-patch' : 'out/preview');
const rig = JSON.parse(readFileSync('spec/render-rig.json', 'utf8'));
// In these shots the widest silhouette is water after the prop has left.
// Select an existing checked frame while the moving object is still visible.
const actionFrames = new Map([
  ['ground_slam/forge_press/toon', 'frame_03.png'],
  ['ground_slam/iris_spikes/toon', 'frame_05.png'],
  ['ground_slam/twin_bumpers/toon', 'frame_05.png'],
  ['ground_slam/thunder_idol/toon', 'frame_03.png'],
  ['spawn/maple_drawbridge/toon', 'frame_05.png'],
  ['spawn/sun_turntable/toon', 'frame_05.png'],
  ['spawn/pine_tram/toon', 'frame_04.png'],
  ['spawn/quarry_lift/toon', 'frame_05.png'],
  ['level_up/harbor_beacon/toon', 'frame_09.png'],
  ['level_up/lily_spring/toon', 'frame_08.png'],
  ['level_up/clock_hall/toon', 'frame_08.png'],
  ['level_up/sky_harbor/toon', 'frame_07.png'],
  ['spawn/waffle_roost/toon', 'frame_07.png'],
  ['spawn/snow_cone/toon', 'frame_07.png'],
  ['spawn/panda_steamer/toon', 'frame_07.png'],
  ['spawn/popcorn_parade/toon', 'frame_07.png'],
  ['impact/clack_crab/toon', 'frame_10.png'],
  ['impact/puffer_blimp/toon', 'frame_10.png'],
  ['impact/spring_ram/toon', 'frame_09.png'],
  ['impact/copper_snail/toon', 'frame_10.png'],
  ['summon/koi_spout/toon', 'frame_04.png'],
  ['summon/acorn_sling/toon', 'frame_04.png'],
  ['summon/prism_spire/toon', 'frame_04.png'],
  ['summon/storm_belfry/toon', 'frame_07.png'],
  ['spawn/finch_lever/toon', 'frame_08.png'],
  ['spawn/lily_plate/toon', 'frame_07.png'],
  ['spawn/sun_mirror/toon', 'frame_08.png'],
  ['spawn/owl_door/toon', 'frame_02.png'],
  ['spawn/ridge_tent/toon', 'frame_06.png'],
  ['spawn/orchard_cart/toon', 'frame_07.png'],
  ['spawn/cuckoo_tower/toon', 'frame_07.png'],
  ['spawn/moon_stage/toon', 'frame_08.png'],
  ['spawn/coin_coffer/toon', 'frame_04.png'],
  ['spawn/mimic_snap/toon', 'frame_02.png'],
  ['spawn/lotus_geode/toon', 'frame_06.png'],
  ['spawn/sun_shrine/toon', 'frame_08.png'],
  ['movement/snow_print/toon', 'frame_01.png'],
  ['movement/mud_print/toon', 'frame_01.png'],
  ['movement/fox_print/toon', 'frame_01.png'],
  ['movement/hoof_print/toon', 'frame_01.png'],
  ['spawn/swallow_flush/toon', 'frame_07.png'],
  ['spawn/crane_pair/toon', 'frame_03.png'],
  ['spawn/roost_bats/toon', 'frame_07.png'],
  ['spawn/meadow_wake/toon', 'frame_07.png'],
  ['splash/anchor_plunge/realistic', 'frame_02.png'],
  ['splash/oar_pull/realistic', 'frame_05.png'],
]);
// For a projectile with moving parts the impact can be much brighter
// than the prop. The rig samples the middle of each frame interval.
function travelFrame(fx: Fxir): string | undefined {
  if (fx.motion.kind !== 'homing' || !fx.emitters.some((e) => e.phase === 'travel' && e.rotation3dOverPhase))
    return;
  const phase = fx.phases.find((p) => p.name === 'travel');
  if (!phase) return;
  const index = Math.floor(((phase.start + phase.end) * rig.frames) / (2 * fx.duration));
  const time = ((index + 0.5) * fx.duration) / rig.frames;
  if (time < phase.start || time >= phase.end) return;
  return 'frame_' + String(index).padStart(2, '0') + '.png';
}

if (playerOnly) {
  buildPlayer();
  console.log('Built the viewer and download kit in ' + root);
  process.exit(0);
}

if (!args.length || args.length % 3)
  throw Error('Supply triples of collection name, PR number and path to the batch YAML.');
const entries = [];
const seen = new Set<string>();
const assets = new Map<string, string>();
const revisions = new Map<string, string>();
// A draft can have its own vocabulary. Read the same committed taxonomy
// as the selected definition, even when several batches share a checkout.
type Alias = { variant?: string; terms: Record<string, string[]> };
type Role = { id: string; variant_briefs?: Record<string, string> };
const dictionaries = new Map<string, { roles: Role[]; names: Map<string, Set<string>> }>();
function dictionary(repo: string) {
  const known = dictionaries.get(repo);
  if (known) return known;
  const names = new Map<string, Set<string>>();
  const rows: Alias[] = yaml.parse(read(join(repo, 'taxonomy/search-aliases.yaml'))).aliases;
  for (const { variant, terms } of rows) {
    if (!variant) continue;
    const aliases = names.get(variant) ?? new Set<string>();
    for (const phrase of Object.values(terms).flat())
      if (
        typeof phrase === 'string' &&
        phrase !== variant.slice(variant.indexOf('/') + 1).replaceAll('_', ' ')
      )
        aliases.add(phrase);
    names.set(variant, aliases);
  }
  // Older studies predate per-variant aliases. Keep their search names
  // outside the generated runtime and prefer the author's own translation.
  for (const [id, name] of Object.entries(earlyRussian)) {
    const terms = names.get(id) ?? new Set<string>();
    if (![...terms].some((x) => /[а-яё]/i.test(x))) terms.add(name);
    names.set(id, terms);
  }
  const result = { roles: yaml.parse(read(join(repo, 'taxonomy/role.yaml'))).values as Role[], names };
  dictionaries.set(repo, result);
  return result;
}
const read = (file: string) => readFileSync(file, 'utf8');
const earlyRussian: Record<string, string> = JSON.parse(read('examples/previews/keywords.ru.json'));
function copy(source: string, relative: string) {
  const to = join(root, relative);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(source, to);
}
function revision(repo: string) {
  if (!revisions.has(repo)) {
    const git = (...params: string[]) =>
      execFileSync('git', ['-C', repo, ...params], { encoding: 'utf8' }).trim();
    if (
      git(
        'status',
        '--porcelain',
        '--',
        'effects',
        'textures',
        'meshes',
        'taxonomy/role.yaml',
        'taxonomy/search-aliases.yaml',
        'factory/batches',
      )
    )
      throw Error('Commit the review inputs before building previews in ' + repo);
    revisions.set(repo, git('rev-parse', 'HEAD'));
  }
  return revisions.get(repo)!;
}

const prior = extend ? JSON.parse(read(join(extend, 'index.json'))) : [];
if (!Array.isArray(prior)) throw Error('Expected a preview index');
for (const item of prior) {
  if (
    !item ||
    typeof item.slug !== 'string' ||
    !/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(item.slug) ||
    seen.has(item.slug)
  )
    throw Error('Invalid or duplicate prior preview');
  seen.add(item.slug);
}

for (let i = 0; i < args.length; i += 3) {
  const [collection, pr, manifest] = args.slice(i, i + 3);
  if (!/^[\w -]{1,32}$/.test(collection) || !/^\d+$/.test(pr))
    throw Error('Expected a collection and numeric PR number.');
  const repo = resolve(dirname(manifest), '../..');
  const commit = revision(repo);
  const { batch, jobs } = readRecord(manifest, BatchManifest);
  if (!/^[a-z0-9_-]+$/.test(batch) || basename(manifest) !== batch + '.yaml')
    throw Error('Unexpected batch name');
  const { roles, names } = dictionary(repo);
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

    // A paired destruction study starts with the complete structure.
    const landmark = fx.emitters.some((e) => e.id.startsWith('part_') && e.render.blend === 'opaque');
    const frame =
      (landmark && key.id.startsWith('explosion/') ? 'frame_01.png' : undefined) ??
      actionFrames.get(slug) ??
      (landmark && key.id.startsWith('spawn/') ? 'frame_10.png' : undefined) ??
      travelFrame(fx) ??
      report.results.find((r) => r.name === 'silhouette')?.detail.match(/frame_\d\d\.png/)?.[0] ??
      'frame_04.png';
    publishPoster(join(dir, frame), join(root, 'thumbs', slug + '.png'));
    copy(join(dir, 'anim.gif'), 'motion/' + slug + '.gif');
    // Format JSON for editing only when a player downloads the project.
    const data = join(root, 'data', slug + '.json');
    mkdirSync(dirname(data), { recursive: true });
    writeFileSync(data, JSON.stringify(fx));
    const files = assetsFor(fx);
    for (const file of files) {
      const original = join(repo, file);
      if (assets.has(file)) {
        if (assets.get(file) !== fxHash(original)) throw Error('Asset collision: ' + file);
        continue;
      }
      let published = original;
      if (extend) {
        const priorAsset = join(extend, 'assets', file);
        for (const suffix of ['', '.provenance.json']) {
          if (!existsSync(priorAsset + suffix) || fxHash(priorAsset + suffix) === fxHash(original + suffix))
            continue;
          // Compare the exact packed form. The source receipt must still match separately.
          if (!suffix) {
            const source = readFileSync(original);
            const receipt = read(original + '.provenance.json');
            const prior = readFileSync(priorAsset);
            const packed = file.endsWith('.png')
              ? packTexture(source, receipt)
              : packMesh(source, receipt, { model: JSON.parse(prior.toString()).glbOrder === 'corners' });
            if (packed.equals(prior)) {
              published = priorAsset;
              continue;
            }
          }
          throw Error('Conflicting gallery asset: ' + file + suffix);
        }
      }
      assets.set(file, fxHash(original));
      if (!existsSync(original + '.provenance.json')) throw Error('Missing provenance ' + file);
      // A new mesh may later be shared with a GLB study. Pack it only if
      // the original corner order can be restored byte for byte. Leave
      // assets already served by the extended gallery untouched.
      if (file.endsWith('.mesh.json') && (!extend || !existsSync(join(extend, 'assets', file)))) {
        const target = join(root, 'assets', file);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, packMesh(readFileSync(original), read(original + '.provenance.json'), { model: true }));
      } else copy(published, 'assets/' + file);
      copy(original + '.provenance.json', 'assets/' + file + '.provenance.json');
    }
    const [role, variant] = key.id.split('/');
    const author = path.replace(/\.json$/, '.ts');
    const brief = roles.find((r: { id: string }) => r.id === role)?.variant_briefs?.[variant];
    const authored = read(join(repo, author)).match(/^\/\/ ([^\r\n]{10,240}\.)\r?\n/)?.[1];
    const description =
      authored ?? (brief ? brief[0].toUpperCase() + brief.slice(1).replace(/[.]?$/, '.') : '');
    entries.push({
      slug,
      crop: framing(join(dir, frame), rig.background, 3.25),
      ...(files.some((f) => f.endsWith('.mesh.json')) ? { hasMesh: true } : {}),
      collection,
      pr: Number(pr),
      element: el,
      elements: Object.keys(fx.elements),
      role,
      style: key.style,
      variant,
      duration: fx.duration,
      lifecycle: fx.taxonomy.lifecycle,
      description,
      ...(names.get(key.id)?.size ? { aliases: [...names.get(key.id)!] } : {}),
      source: 'https://github.com/tavlei/tavlei-fx/blob/' + commit + '/' + author,
    });
  }
}
if (!entries.length) throw Error('No preview entries');
writeFileSync(join(root, 'index.json'), JSON.stringify([...prior, ...entries]));
buildPlayer();
console.log('Built ' + entries.length + ' studies with ' + assets.size + ' assets in ' + root);

function buildPlayer() {
  for (const name of ['index.html', 'viewer.css', 'descriptions.ru.json'])
    copy('examples/previews/' + name, name);
  writeProjectKit(root, copy);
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
}
