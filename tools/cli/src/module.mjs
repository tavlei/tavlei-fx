// The normal lookup commands and the MCP server never invoke this writer.
// A tools archive includes code, credits and checksums, but no artwork.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { packModule, moduleFilename } from '../../../examples/previews/module.mjs';
import { assetMime } from '../../../scripts/fx-assets.mjs';

const version = typeof __TAVLEI_CLI_VERSION__ === 'string' ? __TAVLEI_CLI_VERSION__ : undefined;

export async function artwork(path, entry, tag, local, signal) {
  assetMime(path);
  const verify = (data) => {
    if (data.length !== entry.bytes || createHash('sha256').update(data).digest('hex') !== entry.sha256)
      throw Error('Artwork differs from the tools release: ' + path);
    return data;
  };
  if (local) return verify(readFileSync(join(local, path)));
  if (!/^\d+\.\d+\.\d+-preview\.\d+$/.test(tag)) throw Error('Invalid release');
  const url = 'https://raw.githubusercontent.com/tavlei/tavlei-fx/v' + tag + '/' + path;
  const res = await fetch(url, { signal, redirect: 'error', credentials: 'omit' });
  if (!res.ok || !res.body) throw Error('Could not download ' + path + ' (HTTP ' + res.status + ').');
  const chunks = [];
  let total = 0;
  for await (const chunk of res.body) {
    total += chunk.byteLength;
    if (total > entry.bytes) throw Error('Oversized artwork: ' + path);
    chunks.push(chunk);
  }
  return verify(Buffer.concat(chunks));
}

async function runtime(root) {
  if (version) return readFileSync(join(root, 'kit/effect.mjs.txt'));
  // Only source checkouts have esbuild. Never load code from the game directory.
  const kit = new URL('../../../scripts/module-kit.mjs', import.meta.url);
  const { buildEffectTemplate } = await import(kit.href);
  return Buffer.from(buildEffectTemplate(root));
}

export async function saveModule(root, example, options) {
  const { registryKey: slug, element, gameplay, assets } = example;
  const { out = '.', assets: local, fetch: download } = options;
  const event = gameplay?.event;
  if (local !== undefined && (!local || download)) throw Error('Use either --assets DIR or --fetch.');
  if (!out || !statSync(out, { throwIfNoEntry: false })?.isDirectory())
    throw Error('Choose an existing directory with --out DIR.');
  const selected = new Set(assets);
  if (version && assets.length && !local && !download) {
    throw Error(
      'This effect needs artwork. Use --assets DIR for local files or --fetch for the selected release assets.',
    );
  }

  // The slug and element are from showEffect. Do not use command-line
  // strings for paths, filenames, generated code or remote requests.
  const filename = moduleFilename(slug, element);
  const output = join(out, filename);
  if (lstatSync(output, { throwIfNoEntry: false })) throw Error('File exists: ' + filename);
  const manifest = version ? JSON.parse(readFileSync(join(root, 'kit/assets.json'), 'utf8')) : undefined;
  const signal = AbortSignal.timeout(30000);
  const read = async (path) => {
    if (path === 'kit/effect.mjs.txt') return runtime(root);
    if (path === 'data/' + slug + '.json') return readFileSync(join(root, 'effects', slug + '.fx.json'));
    const file = path.replace(/\.provenance\.json$/, '');
    if (!selected.has(file) || !file.startsWith('assets/')) throw Error('Unexpected asset');
    const source = file.slice('assets/'.length);
    assetMime(source);
    if (!version) return readFileSync(join(local ?? root, path.slice('assets/'.length)));
    const entry = manifest[source];
    if (!entry) throw Error('Missing artwork record for ' + source);
    if (file !== path) return Buffer.from(JSON.stringify(entry.provenance));
    return artwork(source, entry, version, local, signal);
  };
  const result = await packModule({ slug, element, event }, read, signal);
  if (result.filename !== filename) throw Error('Unexpected module filename');
  // Exclusive creation also covers another process winning the race
  // between the initial check and the last asset arriving.
  writeFileSync(output, result.bytes, { flag: 'wx' });
  return {
    filename,
    ref: slug.slice(0, slug.lastIndexOf('/')) + ':' + element,
    style: example.style,
    ...(event ? { event } : {}),
    assets,
    bytes: result.bytes.length,
    task: result.task,
  };
}
