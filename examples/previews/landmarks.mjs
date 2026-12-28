// The same paired FXIR files generate the standalone GLB and the gallery
// download. Mesh particles have a single spawn and a stationary pivot anchor.
import { Euler, Quaternion, Vector3 } from 'three';
import { glbBuffers } from './glb.mjs';
import { hasDiorama } from './diorama.mjs';

export const landmarks = [
  ['windmill', 'raise_windmill', 'windmill_burst'],
  ['gatehouse', 'raise_gatehouse', 'gatehouse_breach'],
  ['observatory', 'raise_star_dome', 'star_dome_rupture'],
  ['tea-house', 'raise_tea_house', 'tea_house_fall'],
].map(([name, raise, breakup]) => ({
  name,
  build: 'spawn/' + raise + '/toon',
  break: 'explosion/' + breakup + '/toon',
}));

export function pairFor(row) {
  return landmarks.find((p) => p.build === row.slug || p.break === row.slug);
}
export const hasModel = (row) => Boolean(hasDiorama(row) || pairFor(row));
const degrees = Math.PI / 180;
const check = (ok, message) => {
  if (!ok) throw Error('Landmark ' + message);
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
const include = (e) => e.id.startsWith('part_');
function part(fx, e) {
  const phase = fx.phases.find((p) => p.name === e.phase);
  const mesh = e.render.mesh?.file,
    texture = e.render.texture?.file;
  check(
    phase?.start === 0 &&
      phase.end > 0 &&
      e.space === 'local' &&
      e.anchor === 'target' &&
      !e.aim &&
      e.speed === 0 &&
      e.rate === 0 &&
      e.size === 1 &&
      e.lifetime > phase.end &&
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
    /^meshes\/yard_[a-z0-9_]+\.mesh\.json$/.test(mesh) &&
      /^textures\/procedural\/yard_[a-z0-9_]+\.png$/.test(texture),
    'file path',
  );
  return {
    name: e.id.slice(5),
    mesh,
    texture,
    seconds: phase.end,
    pose(t) {
      const translation = e.offsetOverPhase.map((keys) => sample(keys, t));
      const angles = e.rotation3dOverPhase.map((keys) => sample(keys, t) * degrees);
      const rotation = new Quaternion().setFromEuler(new Euler(...angles, 'XYZ'));
      const size = sample(e.sizeOverLifetime, (t * phase.end) / e.lifetime);
      return { translation, rotation, scale: [size, size, size] };
    },
  };
}
export function landmarkRig(pair, build, breakup) {
  check(
    build.id + '/' + build.style === pair.build && breakup.id + '/' + breakup.style === pair.break,
    'pair',
  );
  const up = build.emitters.filter(include).map((e) => part(build, e));
  const down = breakup.emitters.filter(include).map((e) => part(breakup, e));
  check(up.length > 0 && up.length === down.length, 'pieces');
  for (const [i, model] of up.entries()) {
    const mate = down[i];
    check(model.name === mate.name && model.mesh === mate.mesh && model.texture === mate.texture, 'identity');
    const a = model.pose(1),
      b = mate.pose(0);
    check(
      a.rotation.angleTo(b.rotation) < 1e-5 &&
        a.translation.every((v, k) => Math.abs(v - b.translation[k]) < 1e-5) &&
        Math.abs(a.scale[0] - b.scale[0]) < 1e-5,
      'rest pose',
    );
    check(model.seconds === up[0].seconds && mate.seconds === down[0].seconds, 'timing');
  }
  const textures = [...new Set(up.map((k) => k.texture))],
    meshes = [...new Set(up.map((k) => k.mesh))];
  return { up, down, meshes, textures, files: [...meshes, ...textures] };
}
const yAxis = new Vector3(0, 1, 0),
  zAxis = new Vector3(0, 0, 1);
function idle(model, t) {
  const pose = model.pose(1),
    a = 2 * Math.PI * t;
  const pivot = pose.rotation;
  if (model.name.startsWith('sail_')) pivot.multiply(new Quaternion().setFromAxisAngle(zAxis, -a));
  if (['dome_east', 'dome_west', 'dome_scope'].includes(model.name))
    pivot.premultiply(new Quaternion().setFromAxisAngle(yAxis, 0.381 * Math.sin(a)));
  if (model.name.endsWith('_lantern'))
    pivot.multiply(
      new Quaternion().setFromAxisAngle(
        zAxis,
        0.127 * Math.sin(a * 3) * (model.name.startsWith('left') ? 1 : -1),
      ),
    );
  if (model.name === 'gate_grille') pose.translation[1] += 0.224 * (1 - Math.cos(a)) * 0.5;
  return pose;
}

export function makeLandmark(pair, rig, assets) {
  const { textures, up, down } = rig;
  const doc = {
    asset: {
      version: '2.0',
      generator: 'Tavlei FX',
      copyright: 'Tavlei FX contributors. Mesh and texture CC0-1.0, animation MIT.',
      extras: { effects: [pair.build, pair.break], source: 'https://github.com/tavlei/tavlei-fx' },
    },
    extensionsUsed: ['KHR_materials_unlit'],
    scene: 0,
    scenes: [{ name: pair.name, nodes: up.map((_, i) => i) }],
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
  for (const p of up) {
    const key = p.mesh + '|' + p.texture;
    if (!indicesByMesh.has(key)) {
      const bytes = assets.get(p.mesh);
      const { positions, normals, uvs, indices } = JSON.parse(new TextDecoder().decode(bytes));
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
    const { translation, rotation, scale } = p.pose(1);
    doc.nodes.push({
      name: p.name,
      mesh: indicesByMesh.get(key),
      translation: vector(translation),
      rotation: rotation.toArray(),
      scale: vector(scale),
    });
  }

  function clip(name, models, seconds, read) {
    // Keep the original 128 authored intervals. Quaternion signs must stay
    // continuous across the long way round a wheel, including its last key.
    const intervals = 128;
    const times = Array.from({ length: intervals + 1 }, (_, i) => i / intervals);
    const clock = accessor(
      times.map((t) => t * seconds),
      1,
      undefined,
      true,
    );
    const samplers = [],
      channels = [];
    for (const [node, piece] of models.entries()) {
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
    return { name, samplers, channels };
  }
  doc.animations = [
    clip('Build', up, up[0].seconds, (model, t) => model.pose(t)),
    clip('Idle', up, 4, idle),
    clip('Break', down, down[0].seconds, (model, t) => model.pose(t)),
  ];
  return finish();
}
