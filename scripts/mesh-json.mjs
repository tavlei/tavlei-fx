// Deduplicate only complete vertices in the web copy. Equal positions
// on different UV islands or on opposite sides of a crease stay separate.
import { isDeepStrictEqual } from 'node:util';
import { glbMesh } from '../examples/previews/glb.mjs';
import { pinned } from './site-overlay.mjs';
const attributes = { positions: 3, normals: 3, uvs: 2 };
const fields = Object.entries(attributes);

function check(mesh) {
  const { positions, indices } = mesh;
  const n = positions?.length / 3;
  if (
    !Number.isInteger(n) ||
    n < 3 ||
    !Array.isArray(indices) ||
    !indices.length ||
    indices.length % 3 ||
    !indices.every((i) => Number.isInteger(i) && i >= 0 && i < n) ||
    !fields.every(
      ([key, size]) =>
        Array.isArray(mesh[key]) && mesh[key].length === size * n && mesh[key].every(Number.isFinite),
    )
  )
    throw Error('Invalid mesh data');
  return n;
}

// Read both versions in draw order. Compare the values before Float32
// conversion so even a sub-pixel difference will fail the build.
export function checkFaces(a, b) {
  check(a);
  check(b);
  if (a.indices.length !== b.indices.length) throw Error('Triangle count changed');
  for (const [key, size] of fields) {
    for (let i = 0; i < a.indices.length; i++) {
      const u = size * a.indices[i],
        v = size * b.indices[i];
      for (let j = 0; j < size; j++)
        if (!Object.is(a[key][u + j], b[key][v + j])) throw Error('Changed ' + key + ' at corner ' + i);
    }
  }
}

export function packMesh(original, provenance, { model = false } = {}) {
  if (pinned(provenance)) return original;
  const m = JSON.parse(original);
  if (Object.keys(m).some((key) => key !== 'indices' && !Object.hasOwn(attributes, key))) return original;
  const n = check(m);
  // Arbitrary source indexing is significant to an existing model. Only
  // the trivial 0,1,... ordering can be recovered with no remap table.
  if (model && (n > 65535 || m.indices.length !== n || !m.indices.every((v, i) => v === i))) return original;
  const unique = new Map(),
    remap = [];
  const result = { positions: [], normals: [], indices: [], uvs: [] };
  for (let i = 0; i < n; i++) {
    const rows = fields.map(([key, size]) => m[key].slice(size * i, size * i + size));
    if (rows.some((row) => row.some((v) => Object.is(v, -0)))) return original;
    const tuple = rows.join(',');
    if (!unique.has(tuple)) {
      unique.set(tuple, unique.size);
      fields.forEach(([key], j) => result[key].push(...rows[j]));
    }
    remap.push(unique.get(tuple));
  }
  if (unique.size === n || unique.size < 3) return original;
  result.indices = m.indices.map((i) => remap[i]);
  if (model) result.glbOrder = 'corners';
  const bytes = Buffer.from(JSON.stringify(result) + '\n');
  if (bytes.length >= original.length) return original;
  const published = JSON.parse(bytes);
  checkFaces(m, published);
  if (model && !isDeepStrictEqual(m, glbMesh(published))) throw Error('GLB buffer layout changed');
  return bytes;
}
