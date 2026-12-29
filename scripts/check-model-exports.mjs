// node scripts/check-model-exports.mjs original/preview packed/preview
// Exercise the same reader and GLB writer as the Download GLB button.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hasModel } from '../examples/previews/landmarks.mjs';
import { buildModel } from '../examples/previews/model.mjs';

const [before, after, extra] = process.argv.slice(2);
if (!before || !after || extra !== undefined)
  throw Error('Provide the original and packed preview directories');
function open(root) {
  return (path) => {
    if (!/^(?:[\w-]+\/)*[\w.-]+$/.test(path) || path.includes('..')) throw Error('Unsafe asset path');
    return readFileSync(join(root, path));
  };
}
const original = open(before),
  packed = open(after);
const index = original('index.json');
assert.ok(index.equals(packed('index.json')), 'The two preview indexes must match');
const rows = JSON.parse(index).filter(hasModel);
assert.ok(rows.length, 'No model exports found');
const seen = new Map();
let bytes = 0;
for (const row of rows) {
  const a = await buildModel(row, original);
  const b = await buildModel(row, packed);
  assert.match(a.filename, /^tavlei-[a-z0-9-]+\.glb$/);
  assert.equal(a.filename, b.filename);
  assert.ok(Buffer.from(a.bytes).equals(b.bytes), 'Changed GLB for ' + row.slug);
  const hash = createHash('sha256').update(a.bytes).digest('hex');
  if (seen.has(a.filename)) {
    assert.equal(seen.get(a.filename), hash, 'Conflicting models named ' + a.filename);
  } else {
    seen.set(a.filename, hash);
    bytes += a.bytes.length;
  }
}
console.log(
  'Checked',
  rows.length,
  'gallery entries,',
  seen.size,
  'unique GLBs and',
  bytes,
  'identical bytes.',
);
