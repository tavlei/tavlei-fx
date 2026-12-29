// Package only the instructions a game needs. Team skills are deliberately
// outside the allowlist, even when both are visible in a contributor checkout.
import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync, unzipSync } from 'three/addons/libs/fflate.module.js';

const docs = [
  'SKILL.md',
  'references/threejs.md',
  'references/unity.md',
  'references/combos.md',
  'references/adapt.md',
];

export function skillFiles() {
  const files = {};
  for (const name of [...docs, 'LICENSE']) {
    const from = name === 'LICENSE' ? name : 'skills/tavlei-fx/' + name;
    if (!lstatSync(from).isFile() || realpathSync(from) !== resolve(from))
      throw Error('Expected a regular skill file at ' + from);
    const bytes = readFileSync(from);
    if (
      !bytes.length ||
      /project-memory|\/Users\/|\/private\/var\/|\.env\b|@gmail\.|^name:\s*(?!tavlei-fx\s*$)\S+/im.test(
        bytes.toString('utf8'),
      )
    )
      throw Error('Check the public contents of ' + from);
    files['tavlei-fx/' + name] = bytes;
  }
  return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [output = 'out/Tavlei-FX-Skill.zip', ...extra] = process.argv.slice(2);
  if (extra.length || !output.endsWith('.zip'))
    throw Error('Usage: node scripts/pack-skill.mjs [output.zip]');
  const files = skillFiles();
  const data = zipSync(files, { level: 9, mtime: new Date(2000, 0, 1) });
  const copy = unzipSync(data);
  if (
    Object.keys(copy).length !== Object.keys(files).length ||
    Object.keys(files).some((k) => !files[k].equals(copy[k]))
  )
    throw Error('Skill archive verification failed');
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, data, { flag: 'wx' });
  console.log(output, Object.keys(files).length, 'files', data.length, 'bytes');
}
