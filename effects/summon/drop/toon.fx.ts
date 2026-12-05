// summon/drop, toon (arcane, dark, holy, nature; damage tier). Anticipation: a hard ring snaps open on the ground and a
// shadow grows inside it while a banded capsule falls from above the frame (a ballistic particle, hidden while it is
// thrown up, so it lands exactly on the ring). Impact: a 2-frame near-white flash, a flat squash blob on the ground, a
// hard ground ring snapping out, debris chunks and lobed dust; out of the squash the summoned stand-in (a tall banded
// capsule) pops up with overshoot and settles. Residue: element motes (arcane stars, dark wisps, holy rays, nature
// leaves) drift off while the dust and the stand-in shrink away. Light-background read: alpha-blended flat bands with an
// element outline colour (dark uses its purple, never the near-black stop). Numbers are art, tuned by eye on renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; ol: string; dust: string; flavor: 'star' | 'wisp' | 'ray' | 'leaf' };
/** taxonomy/element.yaml ramps, dark to light; `ol` is the outline band. */
const LOOKS: Record<string, Look> = {
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], ol: '#1c1048', dust: '#6a2ec8', flavor: 'star' },
  dark: { p: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'], ol: '#4a1a6a', dust: '#8a3fc4', flavor: 'wisp' },
  holy: { p: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'], ol: '#b8801a', dust: '#f5c342', flavor: 'ray' },
  nature: { p: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'], ol: '#2a6a22', dust: '#5ab83a', flavor: 'leaf' },
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden = (c: string): Gradient => bandsAt([[0, c, 0]]);
/** The last band fades to nothing at the end of life (no pop-off, no shrinking sliver). */
const fadeOut = (g: Gradient): Gradient => [...g.slice(0, -1), { ...g[g.length - 1]!, a: 0 }];

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const LAND = 0.75; // the faller lands (impact phase start)
/** Fall: thrown up at V0, pulled back by G, back on the ground at 2 * V0 / G = LAND; hidden until HIDE of its life. */
const V0 = 20;
const G = (2 * V0) / LAND;
const HIDE = 0.8;
const fallGrad = (c: string, c2: string): Gradient => bandsAt([[0, c, 0], [HIDE, c, 1], [0.86, c2, 1]]);
const ballistic = { space: 'world' as const, velocity: [0, V0, 0] as [number, number, number], gravity: G, lifetime: LAND };
/** The summoned stand-in: a disc stretched up from the ground along a tiny downward drift. */
const standIn = { sub: true, phase: undefined, space: 'world' as const, speed: 0, velocity: [0, -0.01, 0] as [number, number, number], lifetime: 0.8 };
/** An invisible carrier thrown up at impact dies at its apex (STAND_Y); the stand-in layers are born there. */
const STAND_Y = 0.85;
const CARRIER_T = 0.05;
const POP: [number, number][] = [[0, 0.45], [0.07, 1.25], [0.16, 0.92], [0.24, 1], [0.8, 1], [1, 0.6]];

const build = ({ p, ol, dust, flavor }: Look): Emitter[] => [
  // ---- Anticipation: ring snaps open, shadow grows, the faller drops in.
  em({
    id: 'circle_back', phase: 'anticipation', lifetime: LAND + 0.06, size: 2.45,
    colorOverLifetime: bandsAt([[0, ol, 0.9]]),
    sizeOverLifetime: [[0, 0.3], [0.08, 1.18], [0.16, 1.08], [0.92, 0.9], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'shadow', phase: 'anticipation', lifetime: LAND, size: 1.7,
    colorOverLifetime: bandsAt([[0, dust, 0.45], [0.5, dust, 0.6], [0.8, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0.12], [0.5, 0.3], [0.8, 0.6], [1, 1]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'sigil', phase: 'anticipation', lifetime: LAND + 0.04, size: 1.45, rotation: 22, bursts: [{ time: 0.04, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[2], 0.55], [0.6, p[3], 0.7]]),
    sizeOverLifetime: [[0, 0.3], [0.1, 1.1], [0.2, 1], [1, 0.9]],
    render: { mode: 'horizontal', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // Charge: rings shrink into the centre in three beats.
  em({
    id: 'pulse', phase: 'anticipation', lifetime: 0.22, size: 2.1, maxParticles: 4,
    bursts: [{ time: 0.08, count: 1 }, { time: 0.3, count: 1 }, { time: 0.52, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.5, p[4], 1], [0.8, p[3], 0.7]]),
    sizeOverLifetime: [[0, 1], [1, 0.15]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'circle', phase: 'anticipation', lifetime: LAND + 0.06, size: 2.3,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.55, p[3], 1], [0.85, p[4], 1]]),
    sizeOverLifetime: [[0, 0.3], [0.08, 1.18], [0.16, 1.08], [0.92, 0.9], [1, 1.2]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fall_trail', phase: 'anticipation', size: 0.62, ...ballistic,
    colorOverLifetime: fallGrad(p[2], p[3]),
    render: { mode: 'stretched', stretch: 0.045, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fall_ol', phase: 'anticipation', size: 0.78, ...ballistic,
    colorOverLifetime: fallGrad(ol, ol),
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fall_body', phase: 'anticipation', size: 0.64, ...ballistic,
    colorOverLifetime: fallGrad(p[2], p[2]),
    render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'fall_core', phase: 'anticipation', size: 0.36, ...ballistic,
    colorOverLifetime: fallGrad(p[3], p[4]),
    render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  // ---- Impact: squash, flash, ground ring, stand-in pop, debris, dust.
  em({
    id: 'dust', phase: 'impact', lifetime: [0.7, 0.95], size: [0.45, 0.62], maxParticles: 12, speed: [1.6, 2.4],
    rotation: [0, 360], bursts: [{ time: 0.02, count: 9 }], shape: { type: 'circle', radius: 0.55 }, space: 'world',
    velocity: [0, 0.35, 0],
    colorOverLifetime: bandsAt([[0, p[3], 0.85], [0.2, dust, 0.55], [0.55, dust, 0.3]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'squash_ol', phase: 'impact', lifetime: 0.16, size: 1.95,
    colorOverLifetime: bandsAt([[0, ol, 1], [0.6, ol, 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'squash', phase: 'impact', lifetime: 0.16, size: 1.75,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]),
    sizeOverLifetime: [[0, 0.6], [0.3, 1.1], [1, 0.7]],
    render: { mode: 'horizontal', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring_back', phase: 'impact', lifetime: 0.42, size: 4,
    colorOverLifetime: bandsAt([[0, ol, 0.9], [0.5, ol, 0.5], [0.8, ol, 0.2]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.8], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.4, size: 3.85,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.7], [0.8, p[2], 0.35]]),
    sizeOverLifetime: [[0, 0.25], [0.3, 0.8], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'stand_carrier', phase: 'impact', lifetime: CARRIER_T, size: 0.1, space: 'world',
    velocity: [0, (2 * STAND_Y) / CARRIER_T, 0], gravity: (2 * STAND_Y) / CARRIER_T ** 2,
    colorOverLifetime: hidden(p[2]),
    subEmitters: [
      { trigger: 'death', emitter: 'stand_ol' },
      { trigger: 'death', emitter: 'stand_body' },
      { trigger: 'death', emitter: 'stand_core' },
    ],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'stand_ol', size: 0.82, ...standIn, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: fadeOut(bandsAt([[0, ol, 1], [0.8, ol, 0.7]])),
    sizeOverLifetime: POP,
    render: { mode: 'stretched', stretch: 110, texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'stand_body', size: 0.7, ...standIn, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: fadeOut(bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.18, p[2], 1], [0.8, dust, 0.8]])),
    sizeOverLifetime: POP,
    render: { mode: 'stretched', stretch: 105, texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'stand_core', size: 0.36, ...standIn, bursts: [{ time: 0, count: 1 }],
    colorOverLifetime: fadeOut(bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.8, p[2], 0.8]])),
    sizeOverLifetime: POP,
    render: { mode: 'stretched', stretch: 80, texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'debris', phase: 'impact', lifetime: [0.5, 0.7], size: [0.12, 0.2], speed: [1.6, 2.6], maxParticles: 14,
    bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 9,
    velocity: [0, 3.4, 0], rotation: [0, 360], collision: { plane: 'ground', bounce: 0.3, dampen: 0.6, lifetimeLoss: 0.2 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 0.8]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash_back', phase: 'impact', lifetime: 0.15, size: 2.7, velocity: [0, 3, 0], rotation: 10,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.75], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'flash', phase: 'impact', lifetime: 0.12, size: 2.1, velocity: [0, 3, 0], rotation: 10,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.45, p[4], 0.9], [0.8, p[3], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // ---- Residue: element motes leave the stand-in (one flavour per element; the others stay hidden).
  em({
    id: 'motes_star', phase: 'dissipation', lifetime: [0.5, 0.75], size: [0.16, 0.24], speed: [0.5, 1.1], maxParticles: 12,
    bursts: [{ time: 0, count: 9 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 1.6, 0], rotation: [-25, 25],
    colorOverLifetime: flavor === 'star' ? bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]) : hidden(p[3]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_wisp', phase: 'dissipation', lifetime: [0.5, 0.7], size: [0.4, 0.55], speed: [1, 1.6], maxParticles: 10,
    bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 2.4, 0], rotation: [0, 360],
    colorOverLifetime: flavor === 'wisp' ? bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.7]]) : hidden(p[2]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_ray', phase: 'dissipation', lifetime: [0.45, 0.65], size: [0.2, 0.28], speed: [0.2, 0.4], maxParticles: 12,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'circle', radius: 0.55 }, space: 'world', velocity: [0, 3.4, 0],
    colorOverLifetime: flavor === 'ray' ? bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 0.65]]) : hidden(p[3]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.16, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_leaf', phase: 'dissipation', lifetime: [0.6, 0.85], size: [0.22, 0.3], speed: [0.6, 1.2], maxParticles: 12,
    bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 1.4, 0], rotation: [0, 360],
    gravity: 1.5,
    colorOverLifetime: flavor === 'leaf' ? bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 0.8]]) : hidden(p[2]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'summon/drop',
  style: 'toon',
  taxonomy: { role: 'summon', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAND },
    { name: 'impact', start: LAND, end: LAND + 0.2 },
    { name: 'dissipation', start: LAND + 0.2, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.arcane!),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 20, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
});
