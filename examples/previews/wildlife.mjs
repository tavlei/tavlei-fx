// One self-contained GLB per authored flight. Takeoff follows every
// authored transform. Fly extracts one wingbeat in the leader's local frame.
import { Quaternion, Vector3 } from 'three';
import { animatedPart, animatedModel } from './animated.mjs';

export const wildlife = [
  ['swallow', 'swallow_flush', 3],
  ['crane', 'crane_pair', 2],
  ['bat', 'roost_bats', 4],
  ['monarch', 'meadow_wake', 4],
].map(([name, variant, count]) => ({ name, count, slug: 'spawn/' + variant + '/toon' }));
export const wildlifeFor = (row) => wildlife.find((w) => w.slug === row.slug);
const check = (ok, label) => {
  if (!ok) throw Error('Flight model requires ' + label);
};
const point = (p) => new Vector3(...p.translation);
function relative(p, anchor) {
  const inverse = anchor.rotation.clone().invert();
  return {
    translation: point(p).sub(point(anchor)).applyQuaternion(inverse).divideScalar(anchor.scale[0]).toArray(),
    rotation: inverse.multiply(p.rotation),
    scale: [1, 1, 1],
  };
}

export function wildlifeRig(animal, fx) {
  check(animal && animal.slug === fx.id + '/' + fx.style, 'the named effect');
  const insect = animal.name === 'monarch';
  const models = fx.emitters
    .filter((e) => e.id.startsWith('flier_'))
    .map((e) => animatedPart(fx, e, 'flight', e.id));
  const index = new Map(models.map((p) => [p.name, p]));
  const textures = [...new Set(models.map((p) => p.texture))],
    meshes = [...new Set(models.map((p) => p.mesh))];
  check(models.length === animal.count * 5 && index.size === models.length, 'five unique parts per animal');
  check(textures.length === 1 && meshes.length === 5, 'shared wings, body and pigment');
  const inner = insect ? 'fore' : 'arm',
    outer = insect ? 'hind' : 'hand';
  const joints = ['body', 'left_' + inner, 'left_' + outer, 'right_' + inner, 'right_' + outer];
  const each = (i) => joints.map((j) => index.get('flier_' + i + '_' + j));
  const lead = each(0),
    body = lead[0];
  for (let i = 0; i < animal.count; i++) {
    for (const [j, part] of each(i).entries()) {
      check(
        part &&
          part.mesh === lead[j]?.mesh &&
          part.seconds === body?.seconds &&
          part.mesh === 'meshes/flight_' + animal.name + (j ? '_' + joints[j] : '') + '.mesh.json' &&
          part.texture === 'textures/procedural/flight_' + animal.name + '.png',
        'matching wing identities',
      );
    }
  }
  return { models, lead, insect, textures, files: [...meshes, ...textures] };
}

// Find two consecutive upper reversals of the inner right wing. Taking
// the angle relative to the body filters out banking and the launch pitch.
function cycle(lead) {
  const height = (t) => {
    const q = relative(lead[3].pose(t), lead[0].pose(t)).rotation;
    return 2 * Math.atan2(q.z, q.w);
  };
  const peaks = [];
  for (let k = 24; k < 180; k++) {
    const a = height((k - 1) / 240),
      b = height(k / 240),
      c = height((k + 1) / 240);
    if (b > a && b >= c) peaks.push(k / 240);
    if (peaks.length === 2) break;
  }
  check(peaks.length === 2 && peaks[1] - peaks[0] > 0.066, 'an uninterrupted wingbeat');
  return peaks;
}

function flightLoop({ lead, insect }) {
  const [start, end] = cycle(lead);
  const span = end - start;
  const atRest = lead.map((p) => p.pose(start));
  const hinges = atRest.map((pose, i) => {
    const parent = insect || i === 0 || i % 2 ? 0 : i - 1;
    return { parent, offset: point(relative(pose, atRest[parent])) };
  });
  // Two adjacent wingbeats need not have the same period or amplitude.
  // Blend rotations across their shared reversal, then rebuild the wrist
  // from its parent so that changing direction cannot open a gap.
  function rotation(i, t) {
    const read = (u) => relative(lead[i].pose(u), lead[0].pose(u)).rotation;
    const a = read(start + span * t);
    if (t < 0.835) return a;
    const w = (t - 0.835) / 0.165;
    return a.slerp(read(start + span * (t - 1)), w * w * (3 - 2 * w));
  }
  const zero = [0, 0, 0];
  function frame(i, t) {
    if (i === 0)
      return {
        translation: [0, -0.036 * Math.cos(2 * Math.PI * t), 0],
        rotation: new Quaternion(),
        scale: [1, 1, 1],
      };
    const { parent, offset } = hinges[i];
    const root = frame(parent, t);
    return {
      translation: offset.clone().applyQuaternion(root.rotation).add(point(root)).toArray(),
      rotation: rotation(i, t),
      scale: [1, 1, 1],
    };
  }
  return {
    name: 'Fly',
    intervals: 64,
    seconds: lead[0].seconds * span,
    read(piece, t) {
      const i = lead.indexOf(piece);
      if (i < 0) return { translation: zero, rotation: new Quaternion(), scale: zero };
      return stablePose(frame(i, t === 1 ? 0 : t));
    },
  };
}

// Node and browser trigonometry can disagree on the last few bits of a
// quaternion. Canonicalise below float32 precision, including signed zero,
// so downloading in the player yields the same bytes as the offline file.
function stablePose({ translation, rotation, scale }) {
  const stable = (n) => Number(n.toFixed(10)) + 0;
  return {
    translation: translation.map(stable),
    rotation: new Quaternion().fromArray(rotation.toArray().map(stable)),
    scale: scale.map(stable),
  };
}

export function makeWildlife(animal, rig, assets) {
  const { models, textures } = rig;
  return animatedModel(
    {
      name: animal.name,
      effects: [animal.slug],
      models,
      textures,
      rest: (p) => stablePose(p.pose(0.61)),
      clips: [
        {
          name: 'Takeoff',
          seconds: models[0].seconds,
          read: (p, t) => stablePose(p.pose(t)),
          intervals: 240,
        },
        flightLoop(rig),
      ],
    },
    assets,
  );
}
