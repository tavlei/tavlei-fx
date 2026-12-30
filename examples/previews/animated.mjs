// Bake rigid, single-burst FXIR mesh particles into embedded glTF tracks.
// The caller supplies the rest pose and chooses which clips to include.
import { Euler, Quaternion } from 'three';
import { glbBuffers, glbMesh } from './glb.mjs';

const degrees = Math.PI / 180;
const check = (ok, message) => {
  if (!ok) throw Error('Animated mesh ' + message);
};
const vector = (v) => v.map((n) => Number(n.toFixed(7)));
function sample(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, y] = keys[i];
    if (t > b) continue;
    const [a, x] = keys[i - 1];
    return x + (y - x) * ((t - a) / (b - a));
  }
  return keys.at(-1)[1];
}
// Node and browser trigonometry can disagree on the last few bits of a
// quaternion. Canonicalise below float32 precision, including signed zero,
// so downloading in the player yields the same bytes as the offline file.
export function stablePose({ translation, rotation, scale }) {
  const stable = (n) => Number(n.toFixed(10)) + 0;
  return {
    translation: translation.map(stable),
    rotation: new Quaternion().fromArray(rotation.toArray().map(stable)),
    scale: scale.map(stable),
  };
}

export function animatedPart(fx, e, family, name) {
  const phase = fx.phases.find((p) => p.name === e.phase);
  const seconds = phase?.end - phase?.start;
  const anchored =
    family === 'wood'
      ? e.anchor === 'source' && e.aim
      : e.anchor === (family === 'device' ? 'source' : 'target') && !e.aim;
  const mesh = e.render.mesh?.file,
    texture = e.render.texture?.file;
  check(
    (phase?.start === 0 || (family === 'device' && phase?.start > 0)) &&
      seconds > 0 &&
      e.space === 'local' &&
      anchored &&
      e.speed === 0 &&
      e.rate === 0 &&
      (e.size === 1 || (family === 'caravan' && Number.isFinite(e.size) && e.size > 0)) &&
      e.lifetime > seconds &&
      e.bursts.length === 1 &&
      e.bursts[0].time === 0 &&
      e.bursts[0].count === 1 &&
      e.render.mode === 'mesh' &&
      e.render.blend === 'opaque' &&
      e.render.intensity === 1 &&
      e.offsetOverPhase &&
      e.rotation3dOverPhase &&
      e.sizeOverLifetime,
    'needs an animated local part',
  );
  check(
    [
      'yard',
      'flight',
      'wood',
      'reveal',
      'caravan',
      'switches',
      'seafront',
      'sentries',
      'patrol',
      'festival',
      'upgrade',
      'crossing',
      'device',
    ].includes(family) &&
      /^meshes\/[a-z0-9_]+\.mesh\.json$/.test(mesh) &&
      mesh.startsWith('meshes/' + family + '_') &&
      /^textures\/procedural\/[a-z0-9_]+\.png$/.test(texture) &&
      texture.startsWith('textures/procedural/' + family + '_'),
    'file path',
  );
  return {
    name,
    mesh,
    texture,
    seconds,
    pose(t) {
      const translation = e.offsetOverPhase.map((keys) => sample(keys, t));
      const angles = e.rotation3dOverPhase.map((keys) => sample(keys, t) * degrees);
      const rotation = new Quaternion().setFromEuler(new Euler(...angles, 'XYZ'));
      const size = e.size * sample(e.sizeOverLifetime, (t * seconds) / e.lifetime);
      return { translation, rotation, scale: [size, size, size] };
    },
  };
}

export function animatedModel({ name, effects, models, textures, rest, clips, socket }, assets) {
  const doc = {
    asset: {
      version: '2.0',
      generator: 'Tavlei FX',
      copyright: 'Tavlei FX contributors. Mesh and texture CC0-1.0, animation MIT.',
      extras: { effects, source: 'https://github.com/tavlei/tavlei-fx' },
    },
    extensionsUsed: ['KHR_materials_unlit'],
    scene: 0,
    scenes: [{ name, nodes: models.map((_, i) => i) }],
    nodes: [],
    meshes: [],
    bufferViews: [],
    accessors: [],
    samplers: [{ wrapS: 33071, wrapT: 33071 }],
    textures: textures.map((_, i) => ({ source: i, sampler: 0 })),
    materials: textures.map((file, i) => ({
      name: file.split('/').at(-1).split('.')[0],
      extensions: { KHR_materials_unlit: {} },
      pbrMetallicRoughness: { baseColorTexture: { index: i }, metallicFactor: 0, roughnessFactor: 1 },
    })),
  };
  const { buffer, accessor, finish } = glbBuffers(doc);
  doc.images = textures.map((tex) => {
    const bytes = assets.get(tex);
    check(bytes?.[0] === 137 && bytes[1] === 80, 'missing texture');
    return { bufferView: buffer(bytes), mimeType: 'image/png' };
  });
  // Repeated parts, such as the four sails, share geometry and UVs.
  const indicesByMesh = new Map();
  for (const p of models) {
    const key = p.mesh + '|' + p.texture;
    if (!indicesByMesh.has(key)) {
      const bytes = assets.get(p.mesh);
      const { positions, normals, uvs, indices } = glbMesh(JSON.parse(new TextDecoder().decode(bytes)));
      const n = positions.length / 3;
      check(
        n > 0 && n <= 65535 && normals.length === positions.length && uvs.length === n * 2,
        'vertex count',
      );
      check(
        indices.length % 3 === 0 && indices.every((i) => Number.isInteger(i) && i >= 0 && i < n),
        'triangle',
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
        material: textures.indexOf(p.texture),
      };
      indicesByMesh.set(key, doc.meshes.push({ name: p.name, primitives: [primitive] }) - 1);
    }
    const { translation, rotation, scale } = rest(p);
    doc.nodes.push({
      name: p.name,
      mesh: indicesByMesh.get(key),
      translation: vector(translation),
      rotation: rotation.toArray(),
      scale: vector(scale),
    });
  }

  if (socket) {
    const { parent, name, translation, rotation } = socket;
    const owner = doc.nodes.find((node) => node.name === parent);
    check(owner && !doc.nodes.some((node) => node.name === name), 'a unique socket under a moving part');
    owner.children = [doc.nodes.push({ name, translation, rotation }) - 1];
  }
  function clip({ name, parts = models, seconds, read, intervals, knots, events }) {
    // Keep quaternion signs continuous through the final key.
    const times = knots ?? Array.from({ length: intervals + 1 }, (_, i) => i / intervals);
    check(
      times[0] === 0 && times.at(-1) === 1 && times.every((t, i) => !i || t > times[i - 1]),
      'clip times',
    );
    const clock = accessor(
      times.map((t) => t * seconds),
      1,
      undefined,
      true,
    );
    const samplers = [],
      channels = [];
    for (const [node, piece] of parts.entries()) {
      const rows = times.map((t) => read(piece, t));
      const q = [];
      let previous;
      for (const { rotation } of rows) {
        const key = rotation.toArray();
        if (previous && previous.reduce((s, n, i) => s + n * key[i], 0) < 0)
          key.forEach((v, i) => {
            key[i] = -v;
          });
        q.push(...key);
        previous = key;
      }
      for (const [path, data, dim] of [
        ['translation', rows.flatMap((p) => p.translation), 3],
        ['rotation', q, 4],
        ['scale', rows.flatMap((p) => p.scale), 3],
      ]) {
        const sampler =
          samplers.push({ input: clock, output: accessor(data, dim), interpolation: 'LINEAR' }) - 1;
        channels.push({ sampler, target: { node, path } });
      }
    }
    return { name, samplers, channels, ...(events ? { extras: { events } } : {}) };
  }
  doc.animations = clips.map(clip);
  return finish();
}
