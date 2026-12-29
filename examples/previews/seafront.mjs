// Pair the authored release poses, measure clip times from the actual FXIR
// and bake a four-second glTF-only idle for each building.
import { Quaternion, Vector3 } from 'three';
import { sampleTurns } from './prop-rig.mjs';
import { stablePose } from './animated.mjs';

export const seafront = [
  [
    'shell_opera',
    'fall',
    ['opera_house', 'opera_arch', ...Array.from({ length: 7 }, (_, i) => 'shell_' + i), 'opera_lyre'],
  ],
  [
    'crab_cannery',
    'burst',
    ['cannery_floor', 'cannery_roof', 'stack_l', 'stack_r', 'tin', 'crab', 'claw_l', 'claw_r'],
  ],
  [
    'whale_dock',
    'breach',
    ['dock_slip', 'dock_l', 'dock_r', 'dock_back', 'dock_roof', 'fin_l', 'fin_r', 'dock_flukes', 'dinghy'],
  ],
  [
    'tide_clock',
    'shatter',
    [
      'clock_socket',
      'clock_body',
      'curl_l',
      'curl_r',
      'clock_bezel',
      'clock_dome',
      'clock_crown',
      'moon_hand',
    ],
  ],
].map(([name, end, pieces]) => ({
  name: name.replaceAll('_', '-'),
  family: 'seafront',
  pieces: ['quay', ...pieces],
  build: 'spawn/raise_' + name + '/toon',
  break: 'explosion/' + name + '_' + end + '/toon',
}));

function track(fx, models, marker, finish) {
  const seconds = models[0].seconds;
  const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
  const emitter = fx.emitters.find((e) => e.id === marker);
  const t = emitter?.bursts?.[0]?.time;
  if (emitter?.phase !== parts[0].phase || !(t > 0 && t < seconds)) throw Error('Missing ' + marker + ' cue');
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
  const knots = sampleTurns(unique, parts, 2);
  return {
    parts: models,
    seconds,
    knots,
    events: { [marker]: t, [finish]: seconds },
    read: (p, t) => stablePose(p.pose(t)),
  };
}
const forward = new Vector3(0, 0, 1),
  up = new Vector3(0, 1, 0);
function idle(p, t) {
  const pose = p.pose(1);
  const a = t * 2 * Math.PI;
  const oscillate = (amplitude, cycles = 1, axis = forward) => {
    pose.rotation.multiply(new Quaternion().setFromAxisAngle(axis, Math.sin(a * cycles) * amplitude));
  };
  switch (p.name) {
    case 'opera_lyre':
      oscillate(0.155, 2);
      break;
    case 'claw_l':
      oscillate(-0.204, 2);
      break;
    case 'claw_r':
      oscillate(0.204, 2);
      break;
    case 'fin_l':
      oscillate(0.137);
      break;
    case 'fin_r':
      oscillate(-0.137);
      break;
    case 'dock_flukes':
      oscillate(0.095);
      break;
    case 'dinghy':
      pose.translation[1] += 0.014 * (1 - Math.cos(2 * a));
      oscillate(0.043, 2);
      break;
    case 'moon_hand':
      oscillate(0.693);
      break;
    case 'clock_crown':
      oscillate(0.332, 2, up);
      break;
  }
  return stablePose(pose);
}

export function coastClips(pair, build, breakup, up, down) {
  if (pair.pieces.length !== up.length || pair.pieces.some((name, i) => up[i].name !== name))
    throw Error('Unexpected parts in ' + pair.name);
  return [
    { name: 'Build', ...track(build, up, 'seal', 'ready') },
    { name: 'Idle', seconds: 4, read: idle, intervals: 128 },
    { name: 'Break', ...track(breakup, down, 'crack', 'clear') },
  ];
}
