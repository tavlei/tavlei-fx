// Export the two-piece clockwork rig from a review effect. Both the web
// button and the download pack use the same reader and binary writer.
import { Euler, Quaternion } from 'three';
export const townSets = ['Wonders', 'Crossings', 'Guilds', 'Outpost'];
const collections = [...townSets, 'Highlands'];
export function hasDiorama(row) {
  return row.role === 'environment_loop' && row.style === 'realistic' && collections.includes(row.collection);
}
const check = (value, reason) => {
  if (!value) throw Error('Invalid diorama: ' + reason);
};
const triplet = (p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);

// Each carrier travels for two live 60 Hz ticks. On the third it emits the
// child before it moves. This is the 50 ms case of spec/src/bands.ts.
function frame(fx, id) {
  const e = fx.emitters.find((item) => item.id === id);
  const carrier = fx.emitters.find((item) => item.id === id + '_place');
  check(
    carrier?.lifetime === 0.05 &&
      triplet(carrier.velocity) &&
      !carrier.gravity &&
      carrier.subEmitters?.some((row) => row.emitter === id && row.trigger === 'death'),
    'carrier for ' + id,
  );
  check(
    e?.size === 1 && triplet(e.rotation3d) && !e.sizeOverLifetime && e.render.mode === 'mesh',
    'transform for ' + id,
  );
  const path = e.render.mesh?.file;
  const texture = e.render.texture?.file;
  check(
    /^meshes\/[a-z0-9_]+\.mesh\.json$/.test(path) && /^textures\/procedural\/[a-z0-9_]+\.png$/.test(texture),
    'asset path',
  );
  const [x, y, z] = e.rotation3d.map((q) => (q * Math.PI) / 180);
  return {
    path,
    texture,
    p: carrier.velocity.map((v) => v / 30),
    q: new Quaternion().setFromEuler(new Euler(x, y, z, 'XYZ')),
    t: carrier.bursts[0].time - 1 / 120,
  };
}
export function dioramaRig(row, fx) {
  check(hasDiorama(row) && fx.id + '/' + fx.style === row.slug && /^[a-z_0-9]+$/.test(row.variant), 'collection');
  const base = frame(fx, 'structure');
  const count = fx.emitters.filter((e) => /^joint_\d+$/.test(e.id)).length;
  check(count >= 2 && count <= 96 && Math.abs(fx.duration - 0.05 * count) < 1e-5, 'frame timing');
  const poses = Array.from({ length: count }, (_, i) => frame(fx, 'joint_' + i));
  const joint = poses[0];
  for (const [i, s] of poses.entries()) {
    check(Math.abs(s.t - 0.05 * i) < 1e-5 && s.path === joint.path && s.texture === joint.texture, 'pose ' + i);
    s.p = s.p.map((v, j) => v - base.p[j]);
  }
  base.p = [0, 0, 0];
  return { base, poses, files: [base.path, joint.path, ...new Set([base.texture, joint.texture])] };
}
// Buffer views and chunks in GLB 2.0 are four-byte aligned. Accessors
// describe the actual data and leave padding out of the element count.
const pad = (n) => Math.ceil(n / 4) * 4;
function finish(doc, chunks, length) {
  doc.buffers = [{ byteLength: length }];
  const json = new TextEncoder().encode(JSON.stringify(doc)),
    end = 20 + pad(json.length);
  const bytes = new Uint8Array(end + 8 + pad(length)),
    view = new DataView(bytes.buffer);
  const put = (offset, n) => view.setUint32(offset, n, true);
  put(0, 0x46546c67);
  put(4, 2);
  put(8, bytes.length);
  put(12, end - 20);
  put(16, 0x4e4f534a);
  bytes.set(json, 20);
  bytes.fill(32, 20 + json.length, end);
  put(end, pad(length));
  put(end + 4, 0x004e4942);
  chunks.forEach((chunk, i) => bytes.set(chunk, end + 8 + doc.bufferViews[i].byteOffset));
  return bytes;
}
export function makeDiorama(row, fx, assets) {
  const { base, poses, files } = dioramaRig(row, fx);
  const bytes = files.map((f) => assets.get(f));
  const decode = (buf) => JSON.parse(new TextDecoder().decode(buf));
  const bitmaps = bytes.slice(2);
  check(
    bitmaps.every((tex) => tex?.[0] === 137 && tex?.[1] === 80),
    'PNG',
  );
  const doc = {
    asset: {
      version: '2.0',
      generator: 'Tavlei FX',
      copyright: 'Tavlei FX contributors. Mesh and texture CC0-1.0, animation MIT.',
      extras: { effect: row.slug, source: 'https://github.com/tavlei/tavlei-fx' },
    },
    scene: 0,
    scenes: [{ name: row.variant, nodes: [0, 1] }],
    nodes: [],
    meshes: [],
    bufferViews: [],
    accessors: [],
    textures: bitmaps.map((_, i) => ({ source: i, sampler: 0 })),
    samplers: [{ wrapS: 33071, wrapT: 33071 }],
    materials: bitmaps.map((_, i) => ({
      name: 'Glaze_' + i,
      doubleSided: true,
      pbrMetallicRoughness: { baseColorTexture: { index: i }, metallicFactor: 0, roughnessFactor: 0.78 },
    })),
  };
  let length = 0;
  const chunks = [];
  function buffer(array, target) {
    length = pad(length);
    const data = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    const id =
      doc.bufferViews.push({
        buffer: 0,
        byteOffset: length,
        byteLength: data.byteLength,
        ...(target ? { target } : {}),
      }) - 1;
    length += data.byteLength;
    chunks.push(data);
    return id;
  }
  function accessor(data, dim, target, limits = false) {
    check(data.length > 0 && data.length % dim === 0 && data.every(Number.isFinite), 'attribute');
    const indices = target === 34963;
    const values = indices ? new Uint16Array(data) : new Float32Array(data);
    const item = {
      bufferView: buffer(values, target),
      componentType: indices ? 5123 : 5126,
      type: dim === 1 ? 'SCALAR' : 'VEC' + dim,
      count: values.length / dim,
    };
    if (limits) {
      item.min = Array(dim).fill(Infinity);
      item.max = Array(dim).fill(-Infinity);
      values.forEach((v, i) => {
        const j = i % dim;
        item.min[j] = Math.min(v, item.min[j]);
        item.max[j] = Math.max(v, item.max[j]);
      });
    }
    return doc.accessors.push(item) - 1;
  }
  doc.images = bitmaps.map((tex) => ({ bufferView: buffer(tex), mimeType: 'image/png' }));
  for (const [i, node] of [base, poses[0]].entries()) {
    const mesh = decode(bytes[i]);
    const { indices, uvs, positions, normals } = mesh;
    const count = positions.length / 3;
    check(count <= 65535 && normals.length === positions.length && uvs.length === 2 * count, 'mesh size');
    check(
      indices.length % 3 === 0 && indices.every((x) => Number.isInteger(x) && x >= 0 && x < count),
      'triangle index',
    );
    const primitive = {
      attributes: {
        POSITION: accessor(positions, 3, 34962, true),
        NORMAL: accessor(normals, 3, 34962),
        TEXCOORD_0: accessor(
          uvs.map((v, j) => (j % 2 ? 1 - v : v)),
          2,
          34962,
        ),
      },
      indices: accessor(indices, 1, 34963),
      material: files.indexOf(node.texture) - 2,
    };
    const name = (i ? 'Moving_' : 'Base_') + row.variant;
    doc.meshes.push({ name, primitives: [primitive] });
    doc.nodes.push({ name, mesh: i, translation: node.p, rotation: node.q.toArray() });
  }
  const loop = [...poses, poses[0]];
  const input = accessor(
    loop.map((_, i) => (i * fx.duration) / poses.length),
    1,
    undefined,
    true,
  );
  const channels = [],
    samplers = [];
  let previous;
  const rotations = loop.flatMap(({ q }) => {
    const values = q.toArray();
    if (previous && values.reduce((a, v, k) => a + v * previous[k], 0) < 0)
      for (let i = 0; i < 4; i++) values[i] *= -1;
    previous = values;
    return values;
  });
  for (const [path, data, dim] of [
    ['translation', loop.flatMap((s) => s.p), 3],
    ['rotation', rotations, 4],
  ]) {
    const sampler = samplers.push({ input, output: accessor(data, dim), interpolation: 'LINEAR' }) - 1;
    channels.push({ sampler, target: { node: 1, path } });
  }
  doc.animations = [{ name: 'Loop', samplers, channels }];
  return finish(doc, chunks, length);
}
