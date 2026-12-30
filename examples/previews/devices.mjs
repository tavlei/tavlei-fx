// One rigid hierarchy for both FXIR phases. Each transition has to
// preserve the contact position and the rest pose of every part.
import { Vector3 } from 'three';
import { animatedModel, animatedPart, stablePose } from './animated.mjs';
import { scaledKnots } from './prop-rig.mjs';

export const devices = [
  ['forge', 'forge_press', 'press', [0, 0, 0.591], [['base', 'gate'], ['press', 'die'], 'sleeve']],
  [
    'iris',
    'iris_spikes',
    'spines',
    [0, 2.161, 0],
    [['base', 'well'], ...Array.from({ length: 6 }, (_, i) => ['leaf_' + i, 'leaf']), ['spines', 'thorns']],
  ],
  [
    'rams',
    'twin_bumpers',
    'west',
    [0.812, 1.163, 0.403],
    [
      ['base', 'rails'],
      ['west', 'cart'],
      ['east', 'cart'],
    ],
  ],
  [
    'owl',
    'thunder_idol',
    'bird',
    [0, 0.022, 0.548],
    [
      ['base', 'drum'],
      ['bird', 'mask'],
      ['west', 'wing'],
      ['east', 'wing'],
    ],
  ],
].map(([key, id, parent, translation, parts]) => ({
  key,
  parts,
  slug: 'ground_slam/' + id + '/toon',
  name: id.replaceAll('_', '-'),
  socket: { parent, name: 'contact', translation, rotation: [0, 0, 0, 1] },
}));
export const deviceFor = (row) => devices.find((d) => d.slug === row.slug);
const check = (ok, reason) => {
  if (!ok) throw Error('Trap needs ' + reason);
};
function near(a, b) {
  return (
    a.translation.every((x, i) => Math.abs(x - b.translation[i]) < 1e-6) &&
    a.scale.every((x, i) => Math.abs(x - b.scale[i]) < 1e-6) &&
    a.rotation.angleTo(b.rotation) < 1e-5
  );
}
export function deviceRig(item, fx) {
  check(item && item.slug === fx.id + '/' + fx.style, 'a matching study');
  const [first, second] = fx.phases;
  check(
    first?.name === 'anticipation' &&
      first.start === 0 &&
      second?.name === 'impact' &&
      first.end === second.start &&
      second.end > second.start,
    'consecutive arming and impact phases',
  );
  const arm = 1,
    hit = second.start,
    seconds = second.end;
  const find = (id) => fx.emitters.find((e) => e.id === id);
  const marker = (id, phase) => {
    const e = find(id);
    check(
      e?.phase === phase.name && e.anchor === 'source' && e.bursts.length === 1 && e.bursts[0].count === 1,
      'a single ' + id + ' marker',
    );
    return e.bursts[0].time;
  };
  const warning = marker('warning', first);
  check(
    warning > 0 && warning < arm && arm < hit && marker('hit', second) === 0,
    'a warning, hold and contact',
  );
  const meshParts = fx.emitters.filter((e) => e.render.mode === 'mesh');
  const texture = 'textures/procedural/device_' + item.key + '.png';
  const used = new Set();
  function read(phase, key, file) {
    const e = find((phase === first ? 'part_' : 'return_') + key);
    check(e?.phase === phase.name && !used.has(e), 'a unique ' + key);
    used.add(e);
    const p = animatedPart(fx, e, 'device', key);
    check(
      p.texture === texture && p.mesh === 'meshes/device_' + item.key + '_' + file + '.mesh.json',
      'the ' + key + ' mesh and texture',
    );
    return p;
  }
  const models = item.parts.map((part) => {
    const [key, file] = Array.isArray(part) ? part : [part, part];
    const a = read(first, key, file);
    if (key === 'base') {
      check(find('part_base').lifetime > seconds && near(a.pose(0), a.pose(1)), 'a fixed base');
      return { ...a, seconds, pose: () => a.pose(0) };
    }
    const b = read(second, key, file);
    check(
      near(a.pose(1), b.pose(0)) && near(a.pose(0), b.pose(1)),
      'matching impact and rest poses for ' + key,
    );
    return {
      ...a,
      seconds,
      pose(t) {
        const time = t * seconds;
        return time < hit ? a.pose(time / hit) : b.pose((time - hit) / (seconds - hit));
      },
    };
  });
  check(used.size === meshParts.length, 'matching parts on each stroke');
  const pose = models.find((m) => m.name === item.socket.parent).pose(hit / seconds);
  const point = new Vector3(...item.socket.translation)
    .multiply(new Vector3(...pose.scale))
    .applyQuaternion(pose.rotation)
    .add(new Vector3(...pose.translation));
  const at = find('hit').offsetOverPhase;
  check(
    at?.every((axis) => axis.length === 1) &&
      point.distanceTo(new Vector3(...at.map((axis) => axis[0][1]))) < 0.00001,
    'the hit marker at contact',
  );
  const times = [];
  for (const phase of [first, second]) {
    const parts = meshParts.filter((e) => e.phase === phase.name);
    const length = phase.end - phase.start;
    for (const u of scaledKnots(parts, length))
      if (!times.length || u > 0) times.push((phase.start + u * length) / seconds);
  }
  return {
    models,
    knots: times,
    textures: [texture],
    files: [...new Set(models.map((p) => p.mesh)), texture],
    events: { warning, arm, hit, ready: seconds },
  };
}

export function makeDevice(item, rig, assets) {
  const { models, events, knots, textures } = rig;
  const { warning, arm, hit, ready } = events;
  const diff = (a, b) => Number((a - b).toFixed(7));
  function slice(name, start, end, events) {
    const seconds = Math.abs(diff(end, start));
    const times = knots
      .map((u) => (u * ready - start) / (end - start))
      .filter((u) => u > 1e-6 && u < 1 - 1e-6);
    for (const value of Object.values(events)) {
      const u = value / seconds;
      if (u > 0 && u < 1 && !times.some((t) => Math.abs(t - u) < 1e-6)) times.push(u);
    }
    return {
      name,
      seconds,
      events,
      knots: [0, ...times.sort((a, b) => a - b), 1],
      read: (m, u) => stablePose(m.pose((start + (end - start) * u) / ready)),
    };
  }
  return animatedModel(
    {
      name: item.name,
      effects: [item.slug],
      models,
      textures,
      socket: item.socket,
      rest: (p) => stablePose(p.pose(0)),
      clips: [
        slice('Trigger', 0, ready, events),
        slice('Arm', 0, arm, { warning, arm }),
        slice('Strike', arm, ready, { hit: diff(hit, arm), ready: diff(ready, arm) }),
        slice('Cancel', arm, 0, { ready: arm }),
      ],
    },
    assets,
  );
}
