// Rebuild one animation from the rigid FXIR parts. Only listed parts are
// exported. Glints, impacts, shadows and pollen stay in the effect player.
import { animatedPart, animatedModel, stablePose } from './animated.mjs';

export const reveals = [
  ['coffer', 'coin_coffer', ['base', 'lid', ...Array.from({ length: 6 }, (_, i) => 'coin_' + i)]],
  ['mimic', 'mimic_snap', ['base', 'jaw', 'brow', 'tongue']],
  ['lotus', 'lotus_geode', ['base', ...Array.from({ length: 6 }, (_, i) => 'petal_' + i), 'heart']],
  ['shrine', 'sun_shrine', ['base', 'left', 'fan_left', 'right', 'fan_right', 'sun']],
].map(([key, id, parts]) => ({ key, parts, name: id.replaceAll('_', '-'), slug: 'spawn/' + id + '/toon' }));

export const revealFor = (row) => reveals.find((item) => item.slug === row.slug);
const check = (ok, message) => {
  if (!ok) throw Error('Reveal needs ' + message);
};

export function revealRig(item, fx) {
  check(item && item.slug === fx.id + '/' + fx.style, 'the matching prop');
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  check(parts.length === item.parts.length, 'a complete set of parts');
  const texture = 'textures/procedural/reveal_' + item.key + '.png';
  const knots = new Set([0, 1]);
  const models = parts.map((e, i) => {
    const p = animatedPart(fx, e, 'reveal', e.id.slice(5));
    const name = item.parts[i];
    const file = name.replace(/_\d+$/, '');
    check(
      p.name === name &&
        p.texture === texture &&
        p.mesh === 'meshes/reveal_' + item.key + '_' + file + '.mesh.json',
      'a matching material and mesh for ' + name,
    );
    check(e.phase === parts[0].phase && e.sizeOverLifetime.every(([, size]) => size === 1), 'rigid parts');
    for (const curve of [...e.rotation3dOverPhase, ...e.offsetOverPhase])
      for (const [u] of curve) knots.add(u);
    return p;
  });
  const events = {};
  let previous = 0;
  for (const id of ['unlock', 'release', 'accent']) {
    const emitter = fx.emitters.find((e) => e.id === id);
    const t = emitter?.bursts?.[0]?.time;
    check(emitter?.phase === parts[0].phase && t > previous && t < models[0].seconds, 'ordered event times');
    events[id] = t;
    previous = t;
  }
  return {
    models,
    textures: [texture],
    files: [...new Set(models.map((p) => p.mesh)), texture],
    knots: sampleTurns(
      [...knots].sort((a, b) => a - b),
      parts,
    ),
    events,
  };
}

// FXIR interpolates XYZ angles. glTF interpolates a single quaternion.
// Subdivide only fast turns so the coin faces land on the same side
// between keys. Preserve all authored changes of direction and timing.
function sampleTurns(knots, parts) {
  const result = [0];
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 1],
      b = knots[i];
    let steps = 1;
    for (const part of parts) {
      for (const curve of part.rotation3dOverPhase) {
        if (curve.length < 2) continue;
        const k = curve.findIndex(([t]) => t >= b);
        if (k <= 0) continue;
        const [t, value] = curve[k];
        const [start, from] = curve[k - 1];
        const change = (Math.abs(value - from) * (b - a)) / (t - start);
        check(
          Number.isFinite(change) && change <= 360,
          'finite turns of at most one revolution per interval',
        );
        steps = Math.max(steps, Math.ceil(change / 5));
      }
    }
    for (let j = 1; j < steps; j++) result.push(a + ((b - a) * j) / steps);
    result.push(b);
  }
  return result;
}

export function makeReveal(item, rig, assets) {
  const { models, textures, knots, events } = rig;
  return animatedModel(
    {
      name: item.name,
      effects: [item.slug],
      models,
      textures,
      rest: (p) => stablePose(p.pose(0)),
      clips: [
        { name: 'Open', seconds: models[0].seconds, knots, events, read: (p, t) => stablePose(p.pose(t)) },
      ],
    },
    assets,
  );
}
