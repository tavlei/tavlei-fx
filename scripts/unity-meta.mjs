// Unity's package cache is read-only. Give new resources stable GUIDs before
// distributing them and leave every existing importer and GUID untouched.
import { createHash } from 'node:crypto';
import { existsSync, globSync, lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';

export const packageRoot = 'runtimes/unity/';
const resources = 'Runtime/Resources/TavleiFx/';
const clean = (text) => text.replace(/\r\n/g, '\n').replace(/ +$/gm, '');
const read = (rel) => clean(readFileSync(packageRoot + rel, 'utf8'));

// Reference importers come from an Editor import in this package. Texture
// sheets need different sampling settings from ordinary sprite textures.
const templates = {
  directory: resources + 'Effects/projectile.meta',
  json: resources + 'Effects/projectile/orb/toon.fx.json.meta',
  png: resources + 'Textures/toon/bolt_a_body.png.meta',
  sheet: resources + 'Textures/flipbooks/k6lite/candle_flame_a_s701.png.meta',
};
export function metadata(rel, kind) {
  const guid = createHash('sha256')
    .update('com.tavlei.fx/' + rel)
    .digest('hex')
    .slice(0, 32);
  const template = read(templates[kind]);
  if (!/^guid: [a-f0-9]{32}$/m.test(template)) throw Error('Missing template GUID for ' + rel);
  return template.replace(/^guid: [a-f0-9]{32}$/m, 'guid: ' + guid);
}

export function runtimeFiles(root = packageRoot) {
  return [
    'package.json',
    'package.json.meta',
    ...globSync('{Runtime,Editor,Shaders}{,.meta,/**}', { cwd: root })
      .map((p) => p.replaceAll('\\', '/'))
      .filter((p) => !p.split('/').some((c) => c.startsWith('.')))
      .sort(),
  ];
}

export function checkMetadata(write = false, root = packageRoot) {
  const paths = new Set(runtimeFiles(root));
  const seen = new Map(),
    missing = [];
  for (const rel of paths) {
    const info = lstatSync(posix.join(root, rel));
    if (info.isSymbolicLink()) throw Error('Unexpected symlink ' + rel);
    if (rel.endsWith('.meta')) {
      if (!paths.has(rel.slice(0, -5))) throw Error('Orphan metadata ' + rel);
      continue;
    }
    const target = posix.join(root, rel + '.meta');
    if (!existsSync(target)) {
      if (!write) {
        missing.push(rel);
        continue;
      }
      const kind = info.isDirectory()
        ? 'directory'
        : rel.endsWith('.json')
          ? 'json'
          : rel.endsWith('.png')
            ? rel.includes('/flipbooks/')
              ? 'sheet'
              : 'png'
            : null;
      if (!kind || !rel.startsWith(resources)) throw Error('Import ' + rel + ' with the Unity Editor');
      writeFileSync(target, metadata(rel, kind), { flag: 'wx' });
      missing.push(rel);
    }
    const text = clean(readFileSync(target, 'utf8'));
    const guid = /^guid: ([0-9a-f]{32})$/m.exec(text)?.[1];
    if (!guid || seen.has(guid)) throw Error('Invalid or reused GUID ' + rel + ' ' + (seen.get(guid) || ''));
    seen.set(guid, rel);
    if (info.isDirectory() !== /^folderAsset: yes$/m.test(text)) throw Error('Folder flag mismatch ' + rel);
    if (rel.endsWith('.png') && !/^TextureImporter:/m.test(text)) throw Error('No texture importer ' + rel);
    if (rel.endsWith('.json') && rel.startsWith(resources) && !/^TextScriptImporter:/m.test(text))
      throw Error('No text importer ' + rel);
  }
  if (!write && missing.length)
    throw Error(
      missing.length + ' missing .meta files including ' + missing[0] + '. Run npm run unity:meta.',
    );
  return { checked: seen.size, created: missing.length };
}
