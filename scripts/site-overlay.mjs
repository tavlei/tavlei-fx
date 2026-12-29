// Write a reviewable delta. A publish can compare the recorded input
// hashes with the destination before applying any files.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const digest = (data) => createHash('sha256').update(data).digest('hex');
export const pinned = (provenance) => /sha(?:1|2|3|5|-)|md5|hash|checksum|[0-9a-f]{32,}/i.test(provenance);

export function writeOverlay(source, destination, files, pack) {
  mkdirSync(destination);
  const changed = [];
  for (const file of files) {
    if (!/^(?:[\w-]+\/)*[\w.-]+$/.test(file) || file.includes('..')) throw Error('Unexpected site filename');
    const original = readFileSync(join(source, file));
    const packed = pack(file, original);
    if (packed.length >= original.length) continue;
    const path = join(destination, 'files', file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, packed, { flag: 'wx' });
    changed.push({
      file,
      before: original.length,
      after: packed.length,
      source: digest(original),
      packed: digest(packed),
    });
  }
  const saved = changed.reduce((n, row) => n + row.before - row.after, 0);
  const report = { scanned: files.length, saved, changed };
  writeFileSync(join(destination, 'report.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  return report;
}
