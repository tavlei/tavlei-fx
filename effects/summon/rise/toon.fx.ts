// summon/rise, toon (arcane, dark, holy, nature; damage tier). Anticipation: a ground sigil (two hard rings and a spiky
// glyph) snaps open and charges in hard colour steps while motes lift off it. Impact: a banded geyser column erupts out
// of the sigil with a pale flash, spray streaks and a ground ring; the summoned stand-in rides up on it, long and thin
// while it is fast (stretch), round at the top, then pops tall with a near-white flash at the peak (brightest frame).
// Residue: the column breaks up and sinks, droplets fall back, element motes (arcane stars, dark tendrils, holy rays,
// nature leaves) leave the stand-in, which shrinks away. Light-background read: alpha-blended flat bands with an element
// outline colour (dark uses its purple, never the near-black stop). Numbers are art, tuned by eye on renders.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';
import { carried, carry } from '../../../spec/src/bands';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; ol: string; mid: string; flavor: 'star' | 'wisp' | 'ray' | 'leaf' };
/** taxonomy/element.yaml ramps, dark to light; `ol` is the outline band. */
const LOOKS: Record<string, Look> = {
  arcane: { p: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'], ol: '#1c1048', mid: '#6a2ec8', flavor: 'star' },
  dark: { p: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'], ol: '#4a1a6a', mid: '#8a3fc4', flavor: 'wisp' },
  holy: { p: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'], ol: '#b8801a', mid: '#f5c342', flavor: 'ray' },
  nature: { p: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'], ol: '#2a6a22', mid: '#5ab83a', flavor: 'leaf' },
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

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}

const ERUPT = 0.42; // impact phase start: the geyser erupts
/** Rider: thrown up at V, slowed by G, it reaches the top (V^2 / 2G = 1.15 m) after V / G = 0.44 s and dies there. */
const V = 8.2;
const G = 29.3;
const STAND_POP: [number, number][] = [[0, 0.4], [0.06, 1.3], [0.14, 0.9], [0.22, 1], [0.75, 1], [1, 0.6]];
const stand = { sub: true, space: 'world' as const, lifetime: 0.85, speed: 0, velocity: [0, -0.01, 0] as [number, number, number] };
/**
 * Concentric bands (spec/src/bands.ts). A stretched band keeps its head at its particle, so bands born at one point
 * share the head end and a wider outline shows only at the tail. Each band is therefore born at its own head: unseen
 * carriers fly the offsets and fire the bands on death. Rider bands (one stretch, so one length rule): heads half a
 * width difference apart. Stand bands (drifting down, head at the bottom): heads half a length difference apart.
 */
const LAUNCH = 0.05; // launch carrier life: the rider bands are born when it fires
const RIDE = ERUPT + 0.02; // the rider leaves the sigil (the carriers start LAUNCH earlier, in the anticipation)
const RIDER_STRETCH = 0.28;
const RIDER: [band: string, size: number][] = [['ol', 0.78], ['', 0.64], ['core', 0.32]];
const STANDS: [band: string, size: number, stretch: number][] = [['ol', 0.8, 82], ['body', 0.68, 78], ['core', 0.34, 58]];
/** Where the rider dies (relative to the anchor): the stand-in grows up from here. */
const APEX = carried([0, V, 0], V / G, G)[1];
/** Stand band `b` head height: the body's head sits at the apex, the others centre on the body at full size. */
const standHead = (size: number, stretch: number): number => {
  const len = (sz: number, st: number) => sz + Math.abs(stand.velocity[1]) * st;
  return APEX + (len(0.68, 78) - len(size, stretch)) / 2;
};

const build = ({ p, ol, mid, flavor }: Look): Emitter[] => [
  // ---- Anticipation: the sigil opens and charges in steps.
  em({
    id: 'sig_back', phase: 'anticipation', lifetime: 1.0, size: 2.55,
    colorOverLifetime: bandsAt([[0, ol, 0.9], [0.45, ol, 0.45], [0.7, ol, 0.2]]),
    sizeOverLifetime: [[0, 0.3], [0.05, 1.12], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sig_glyph', phase: 'anticipation', lifetime: 0.65, size: 1.9, rotation: 0, bursts: [{ time: 0.05, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[1], 0.85], [0.37, p[3], 1], [0.58, p[2], 0.5], [0.8, p[2], 0.25]]),
    sizeOverLifetime: [[0, 0.2], [0.08, 1.15], [0.16, 1], [0.54, 1.05], [0.6, 1.2], [1, 1.25]],
    render: { mode: 'horizontal', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sig_inner', phase: 'anticipation', lifetime: 0.62, size: 1.25, bursts: [{ time: 0.1, count: 1 }],
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[4], 1], [0.56, p[3], 0.7], [0.8, p[2], 0.3]]),
    sizeOverLifetime: [[0, 0.2], [0.1, 1.15], [0.2, 1], [0.48, 0.9], [0.56, 1.35], [1, 1.6]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'sig_ring', phase: 'anticipation', lifetime: 1.0, size: 2.35,
    colorOverLifetime: bandsAt([[0, p[2], 1], [0.21, p[3], 1], [0.37, p[4], 1], [0.48, p[2], 0.45]]),
    sizeOverLifetime: [[0, 0.3], [0.05, 1.12], [0.1, 1], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes', phase: 'anticipation', lifetime: [0.35, 0.5], size: [0.13, 0.2], maxParticles: 16, rotation: [-20, 20],
    bursts: [{ time: 0.08, count: 6 }, { time: 0.25, count: 6 }], shape: { type: 'circle', radius: 1.05 }, space: 'world',
    velocity: [0, 1.4, 0],
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[2], 0.6]]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [1, 0.4]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  // ---- Impact: the geyser erupts, the rider goes up with it.
  // Geyser: a dense stream of lobed puffs (outline band behind, body, bright streak core) shot up out of the sigil.
  em({
    id: 'col_ol', phase: 'impact', lifetime: 0.5, size: [1.05, 1.15], speed: [0, 0.25], rate: 55, bursts: [{ time: 0, count: 3 }],
    maxParticles: 40, shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 6.8, 0], gravity: 6.5, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, ol, 0.95], [0.75, ol, 0.6]]),
    sizeOverLifetime: [[0, 0.45], [0.12, 1.1], [0.6, 0.85], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
  }),
  em({
    id: 'col_body', phase: 'impact', lifetime: 0.48, size: [0.85, 0.95], speed: [0, 0.25], rate: 60, bursts: [{ time: 0, count: 3 }],
    maxParticles: 40, shape: { type: 'sphere', radius: 0.12 }, space: 'world', velocity: [0, 6.8, 0], gravity: 6.5, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.12, p[3], 1], [0.4, p[2], 1], [0.75, p[1], 0.85]]),
    sizeOverLifetime: [[0, 0.45], [0.12, 1.1], [0.6, 0.85], [1, 0.2]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'col_core', phase: 'impact', lifetime: 0.32, size: [0.32, 0.4], speed: 0, rate: 40, maxParticles: 24,
    shape: { type: 'sphere', radius: 0.06 }, space: 'world', velocity: [0, 8.5, 0], gravity: 5,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[3], 0.6]]),
    sizeOverLifetime: [[0, 0.6], [0.2, 1], [1, 0.3]],
    render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  // The stream thins out under the floating stand-in (lower value and saturation than the burst).
  em({
    id: 'col_tail', phase: 'hold', lifetime: 0.36, size: [0.42, 0.52], speed: [0, 0.15], rate: 26, maxParticles: 16,
    shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 4.4, 0], gravity: 3, rotation: [0, 360],
    colorOverLifetime: bandsAt([[0, p[3], 0.75], [0.4, mid, 0.6], [0.75, mid, 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.2, 1], [1, 0.3]],
    render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'ring', phase: 'impact', lifetime: 0.38, size: 3.6,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.7], [0.8, p[2], 0.35]]),
    sizeOverLifetime: [[0, 0.3], [0.3, 0.8], [1, 1]],
    render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'spray', phase: 'impact', lifetime: [0.35, 0.5], size: [0.16, 0.24], speed: [0.5, 1.2], maxParticles: 24,
    bursts: [{ time: 0, count: 14 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 10, velocity: [0, 7.5, 0],
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]]),
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0.2]],
    render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'droplets', phase: 'impact', lifetime: [0.7, 0.9], size: [0.13, 0.2], speed: [1.6, 2.6], maxParticles: 20,
    bursts: [{ time: 0.08, count: 12 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', gravity: 11, velocity: [0, 4.6, 0],
    collision: { plane: 'ground', bounce: 0.2, dampen: 0.6, lifetimeLoss: 0.4 },
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, mid, 0.7]]),
    sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0.2]],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'erupt_flash', phase: 'impact', lifetime: 0.12, size: 2.2, velocity: [0, 3, 0], rotation: 0,
    colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 0.9], [0.75, p[2], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1 },
  }),
  // The rider: a stretched capsule, long while fast, round at the top; dies at the apex and hands over to the stand-in.
  ...RIDER.map(([band, size]) => em({
    id: `launch${band ? `_${band}` : ''}`, phase: 'anticipation', lifetime: LAUNCH, size: 0.01, space: 'world', bursts: [{ time: RIDE - LAUNCH, count: 1 }],
    velocity: carry([0, (size - 0.64) / 2, 0], LAUNCH), colorOverLifetime: hidden(p[2]),
    subEmitters: [{ trigger: 'death', emitter: band ? `rider_${band}` : 'rider' }],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  ...RIDER.map(([band, size]) => em({
    id: band ? `rider_${band}` : 'rider', sub: true, lifetime: V / G, size, space: 'world', velocity: [0, V, 0], gravity: G,
    colorOverLifetime: band === 'ol' ? bandsAt([[0, ol, 1]]) : band === 'core' ? bandsAt([[0, p[4], 1], [0.5, p[3], 1]]) : bandsAt([[0, p[3], 1], [0.4, p[2], 1]]),
    render: { mode: 'stretched', stretch: RIDER_STRETCH, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  })),
  // ---- At the apex: carriers that land when the rider dies (launch + rider flight) fire the stand-in bands, each at
  // its own head, and the peak flash and motes at the apex.
  ...STANDS.map(([band, size, stretch]) => em({
    id: `apex_${band}`, phase: 'anticipation', lifetime: LAUNCH + V / G, size: 0.01, space: 'world', bursts: [{ time: RIDE - LAUNCH, count: 1 }],
    velocity: carry([0, standHead(size, stretch), 0], LAUNCH + V / G), colorOverLifetime: hidden(p[2]),
    subEmitters: [
      { trigger: 'death' as const, emitter: `stand_${band}` },
      ...(band === 'body'
        ? ['peak_flash_back', 'peak_flash', 'motes_star', 'motes_wisp', 'motes_ray', 'motes_leaf'].map((e) => ({ trigger: 'death' as const, emitter: e }))
        : []),
    ],
    render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
  })),
  em({
    id: 'stand_ol', ...stand, size: 0.8,
    colorOverLifetime: fadeOut(bandsAt([[0, ol, 1], [0.75, ol, 0.7]])),
    sizeOverLifetime: STAND_POP,
    render: { mode: 'stretched', stretch: 82, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'stand_body', ...stand, size: 0.68,
    colorOverLifetime: fadeOut(bandsAt([[0, p[4], 1], [0.1, p[3], 1], [0.22, p[2], 1], [0.75, mid, 0.8]])),
    sizeOverLifetime: STAND_POP,
    render: { mode: 'stretched', stretch: 78, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'stand_core', ...stand, size: 0.34,
    colorOverLifetime: fadeOut(bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.75, p[2], 0.8]])),
    sizeOverLifetime: STAND_POP,
    render: { mode: 'stretched', stretch: 58, texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'peak_flash_back', sub: true, space: 'world', lifetime: 0.16, size: 2.0, rotation: 18,
    colorOverLifetime: bandsAt([[0, p[3], 1], [0.5, p[2], 0.75], [0.85, p[1], 0.3]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'peak_flash', sub: true, space: 'world', lifetime: 0.13, size: 1.55, rotation: 18,
    colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.45, p[4], 0.9], [0.8, p[3], 0.5]]),
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1, order: 1 },
  }),
  em({
    id: 'motes_star', sub: true, lifetime: [0.5, 0.75], size: [0.16, 0.24], speed: [0.8, 1.5], maxParticles: 12,
    bursts: [{ time: 0.1, count: 9 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.8, 0], rotation: [-25, 25],
    colorOverLifetime: flavor === 'star' ? bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.7]]) : hidden(p[3]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.2], [0.45, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_wisp', sub: true, lifetime: [0.5, 0.7], size: [0.4, 0.55], speed: [1, 1.6], maxParticles: 10,
    bursts: [{ time: 0.1, count: 7 }], shape: { type: 'sphere', radius: 0.35 }, space: 'world', velocity: [0, 1.4, 0], rotation: [0, 360],
    colorOverLifetime: flavor === 'wisp' ? bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.6, p[2], 0.7]]) : hidden(p[2]),
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.6, 0.9], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_ray', sub: true, lifetime: [0.4, 0.55], size: [0.2, 0.28], speed: [1.2, 1.8], maxParticles: 12,
    bursts: [{ time: 0.08, count: 9 }], shape: { type: 'sphere', radius: 0.3 }, space: 'world', velocity: [0, 2.6, 0],
    colorOverLifetime: flavor === 'ray' ? bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.6, p[1], 0.65]]) : hidden(p[3]),
    sizeOverLifetime: [[0, 0.4], [0.2, 1], [1, 0]],
    render: { mode: 'stretched', stretch: 0.12, texture: 'streak', blend: 'alpha', intensity: 1 },
  }),
  em({
    id: 'motes_leaf', sub: true, lifetime: [0.6, 0.85], size: [0.22, 0.3], speed: [1, 1.6], maxParticles: 12,
    bursts: [{ time: 0.1, count: 8 }], shape: { type: 'sphere', radius: 0.5 }, space: 'world', velocity: [0, 0.6, 0], rotation: [0, 360],
    gravity: 2,
    colorOverLifetime: flavor === 'leaf' ? bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.75, p[1], 0.8]]) : hidden(p[2]),
    sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.4, 1], [1, 0]],
    render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
  }),
];

const grads = (l: Look) => Object.fromEntries(build(l).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'summon/rise',
  style: 'toon',
  taxonomy: { role: 'summon', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: ERUPT },
    { name: 'impact', start: ERUPT, end: ERUPT + 0.36 },
    { name: 'hold', start: ERUPT + 0.36, end: 1.42 },
    { name: 'dissipation', start: 1.42, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(LOOKS).map(([k, l]) => [k, { gradients: grads(l) }])),
  emitters: build(LOOKS.arcane!),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 18, seconds: 0.3 }] },
});
