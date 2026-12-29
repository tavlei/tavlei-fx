// One target-anchored prop is a set of rigid parts. Validate files and
// joints against a collection's list before reading any external asset.
import { animatedModel, animatedPart, stablePose } from './animated.mjs';

const check = (ok, message) => {
  if (!ok) throw Error('Prop needs ' + message);
};

export function propRig(item, fx, family, markers) {
  check(item && item.slug === fx.id + '/' + fx.style, 'the matching prop');
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  check(parts.length === item.parts.length, 'a complete set of parts');
  const animatedScale = ['sentries', 'patrol', 'festival', 'upgrade', 'crossing'].includes(family);
  const prefix = family + '_' + item.key;
  const texture = 'textures/procedural/' + prefix + '.png';
  const knots = new Set([0, 1]);
  const models = parts.map((e, i) => {
    const p = animatedPart(fx, e, family, e.id.slice(5));
    const part = item.parts[i];
    const [name, file] = Array.isArray(part) ? part : [part, part.replace(/_\d+$/, '')];
    check(
      p.name === name && p.texture === texture && p.mesh === 'meshes/' + prefix + '_' + file + '.mesh.json',
      'a matching material and mesh for ' + name,
    );
    check(
      e.phase === parts[0].phase && (animatedScale || e.sizeOverLifetime.every(([, size]) => size === 1)),
      'rigid parts',
    );
    for (const curve of [...e.rotation3dOverPhase, ...e.offsetOverPhase])
      for (const [u] of curve) knots.add(u);
    return p;
  });
  const events = {};
  let previous = 0;
  for (const id of markers) {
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
    knots: animatedScale
      ? scaledKnots(parts, models[0].seconds)
      : sampleTurns(
          [...knots].sort((a, b) => a - b),
          parts,
        ),
    events,
  };
}

// Size keys have their own clock on props that grow or vanish.
export function scaledKnots(parts, seconds) {
  const times = new Set([0, 1]);
  for (const p of parts) {
    for (const curve of [...p.rotation3dOverPhase, ...p.offsetOverPhase])
      for (const [u] of curve) times.add(u);
    // Size keys use the longer particle lifetime. A normalized phase
    // position is needed before they can share a glTF sampler clock.
    for (const [life] of p.sizeOverLifetime) {
      const u = (life * p.lifetime) / seconds;
      if (u > 0 && u < 1) times.add(u);
    }
  }
  // Coalesce only sub-microsecond duplicates created by FXIR rounding.
  // Very close glTF times can otherwise alias after conversion to Float32.
  const unique = [0];
  for (const u of [...times].sort((a, b) => a - b)) {
    if (u - unique.at(-1) > 4e-7 && 1 - u > 4e-7) unique.push(u);
  }
  unique.push(1);
  return sampleTurns(unique, parts, 2);
}

// Use the same poses in both directions. A marker at t seconds on the
// opening action is at duration - t on the return journey.
export function reversibleModel(item, rig, assets, forward, reverse, markers) {
  const { models, textures, knots, events } = rig;
  const seconds = models[0].seconds;
  const backwards = {};
  for (const [name, event] of Object.entries(markers)) {
    check(Object.hasOwn(events, event), 'a forward event for ' + name);
    backwards[name] = Number((seconds - events[event]).toFixed(7));
  }
  return animatedModel(
    {
      name: item.name,
      effects: [item.slug],
      socket: item.socket,
      models,
      textures,
      rest: (p) => stablePose(p.pose(0)),
      clips: [
        { name: forward, seconds, knots, events, read: (p, t) => stablePose(p.pose(t)) },
        {
          name: reverse,
          seconds,
          knots: knots.map((t) => 1 - t).reverse(),
          events: backwards,
          read: (p, t) => stablePose(p.pose(1 - t)),
        },
      ],
    },
    assets,
  );
}

// FXIR interpolates XYZ angles. glTF interpolates a single quaternion.
// Subdivide only fast turns so the coin faces land on the same side
// between keys. Preserve all authored changes of direction and timing.
export function sampleTurns(knots, parts, limit = 5) {
  check(Number.isFinite(limit) && limit >= 1 && limit <= 5, 'an angular step of 1 to 5 degrees');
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
        steps = Math.max(steps, Math.ceil(change / limit));
      }
    }
    for (let j = 1; j < steps; j++) result.push(a + ((b - a) * j) / steps);
    result.push(b);
  }
  return result;
}
