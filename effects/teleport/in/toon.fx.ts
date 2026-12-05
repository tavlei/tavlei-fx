// teleport/in, toon (lightning, arcane, dark, void; basic): the unit warps in. Pairs with teleport/out: the same ground
// ring, slit and star in reverse order, so leave and arrive read as one move.
// Anticipation: the element's flavour gathers (lightning forks, arcane twinkles, dark smoke, void specks falling into a
// black core) and a star pops over the arrival point. Impact (the arrival): a unit-tall banded slit (dark outline, mid
// band, light core) opens from a line to body width and a hard ring snaps out on the ground. Dissipation: the slit
// thins away, the ground ring settles and shrinks, motes fall off the body. Small and low saturation (basic tier).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<string, Palette> = {
  lightning: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'],
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  dark: ['#14081c', '#4a1a6a', '#8a3fc4', '#c79af0', '#f4e8ff'],
  void: ['#0a0620', '#2c1a78', '#6a48d8', '#a8b4ff', '#fff0c8'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for the listed elements, zero alpha for the rest. */
const only = (el: string, els: string[], g: Gradient): Gradient => (els.includes(el) ? g : g.map((k) => ({ ...k, a: 0 })));

const look = (p: Palette, el: string): Record<string, Gradient> => ({
  fl_forks: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.65, p[2], 0.8]])),
  fl_twinkles: only(el, ['arcane'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]])),
  fl_smoke: only(el, ['dark'], bandsAt([[0, p[0], 0.35], [0.25, p[0], 0.75], [0.6, p[1], 0.9]])),
  fl_core: only(el, ['void'], bandsAt([[0, p[0], 0.5], [0.2, p[0], 0.85], [0.5, p[0], 1]])),
  fl_specks: only(el, ['void'], bandsAt([[0, p[2], 0.9], [0.4, p[3], 1], [0.75, p[4], 1]])),
  gather: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
  star_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]),
  star: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
  slit_back: bandsAt([[0, p[0], 0.95], [0.8, p[0], 0.6]]),
  slit: bandsAt([[0, p[3], 1], [0.4, p[2], 1], [0.8, p[1], 0.7]]),
  slit_core: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 0.7]]),
  ring_back: bandsAt([[0, p[0], 1], [0.5, p[0], 0.7], [0.8, p[0], 0.35]]),
  ring: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.85], [0.8, p[1], 0.5]]),
  pad_back: bandsAt([[0, p[0], 0.9], [0.7, p[0], 0.5]]),
  pad: bandsAt([[0, p[3], 1], [0.35, p[2], 0.9], [0.7, p[1], 0.55]]),
  motes: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.9]]),
});

const ELEMENTS = Object.fromEntries(Object.entries(RAMPS).map(([k, p]) => [k, look(p, k)]));
const BASE = ELEMENTS.arcane!;

function em(o: Pick<Emitter, 'id' | 'phase' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
type Tex = 'disc' | 'ring_hard' | 'star' | 'puff' | 'flash';
const ALPHA = (texture: Tex) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1 });
const FLAT = (texture: Tex) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1 });
/** The slit: an upright stretched disc standing on the ground ring, about the unit's height (it drifts down 0.05 m/s and
 * the stretch trails behind the motion, so it reaches up 0.05 x 38 = 1.9 m); width over life. */
const SLIT = { mode: 'stretched' as const, stretch: 38, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1 };
/** Opens from a line past full width, settles, then thins away through the dissipation. */
const slit = (id: string, width: number, life: number) =>
  em({
    id, phase: 'impact', lifetime: life, size: width, velocity: [0, -0.05, 0], space: 'world',
    sizeOverLifetime: [[0, 0.05], [0.22, 1.12], [0.35, 1], [0.6, 0.7], [1, 0.03]], render: SLIT,
  });

/** Star: pop past full size, settle, collapse to a point. */
const STAR: [number, number][] = [[0, 0.3], [0.3, 1.25], [0.45, 1], [0.75, 0.5], [1, 0.05]];
const T_ARRIVE = 0.3;
const T_OPEN = 0.42;

const emitters: Emitter[] = [
  // Anticipation: the element gathers over the arrival point.
  em({
    id: 'fl_forks', phase: 'anticipation', lifetime: [0.1, 0.16], size: [0.45, 0.6], maxParticles: 6, rate: 16, loop: true, bursts: [{ time: 0.06, count: 1 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', rotation: [0, 180],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]], render: ALPHA('flash'),
  }),
  em({
    id: 'fl_twinkles', phase: 'anticipation', lifetime: [0.18, 0.24], size: [0.16, 0.24], maxParticles: 8, rate: 22, loop: true, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.55 }, space: 'world', rotation: [-20, 20], speed: -1,
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [1, 0]], render: ALPHA('star'),
  }),
  em({
    id: 'fl_smoke', phase: 'anticipation', lifetime: [0.28, 0.32], size: [0.3, 0.38], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', speed: -1.6, rotation: [0, 360],
    sizeOverLifetime: [[0, 1.2], [0.7, 0.8], [1, 0.1]], render: ALPHA('puff'),
  }),
  em({
    id: 'fl_core', phase: 'anticipation', lifetime: T_ARRIVE + 0.02, size: 0.45, sizeOverLifetime: [[0, 0.1], [0.6, 1], [0.85, 1.15], [1, 0.2]], render: ALPHA('disc'),
  }),
  em({
    id: 'fl_specks', phase: 'anticipation', lifetime: [0.24, 0.28], size: [0.05, 0.08], maxParticles: 10, bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.8 }, space: 'world', speed: -2.6, sizeOverLifetime: [[0, 0.8], [1, 1]], render: ALPHA('disc'),
  }),
  em({
    id: 'gather', phase: 'anticipation', lifetime: [0.2, 0.24], size: [0.06, 0.09], maxParticles: 10, bursts: [{ time: 0.05, count: 8 }],
    shape: { type: 'sphere', radius: 0.9 }, space: 'world', speed: -3.4, sizeOverLifetime: [[0, 0.6], [1, 1]], render: ALPHA('disc'),
  }),
  // The star pops over the point just before the slit opens, then collapses into it over three frames.
  em({ id: 'star_back', phase: 'anticipation', lifetime: 0.27, size: 1.0, bursts: [{ time: T_ARRIVE - 0.12, count: 1 }], sizeOverLifetime: STAR, render: ALPHA('star') }),
  em({ id: 'star', phase: 'anticipation', lifetime: 0.27, size: 0.8, bursts: [{ time: T_ARRIVE - 0.12, count: 1 }], sizeOverLifetime: STAR, render: ALPHA('star') }),
  // Impact: the slit opens, the ground ring snaps out.
  slit('slit_back', 0.5, 0.5),
  slit('slit', 0.4, 0.49),
  slit('slit_core', 0.18, 0.48),
  em({ id: 'ring_back', phase: 'impact', lifetime: 0.34, size: 1.8, sizeOverLifetime: [[0, 0.15], [0.3, 0.85], [1, 1.1]], render: FLAT('ring_hard') }),
  em({ id: 'ring', phase: 'impact', lifetime: 0.34, size: 1.7, sizeOverLifetime: [[0, 0.15], [0.3, 0.85], [1, 1.1]], render: FLAT('ring_hard') }),
  // Dissipation: the pad settles and shrinks under the unit, motes fall off it.
  em({ id: 'pad_back', phase: 'dissipation', lifetime: 0.55, size: 1.3, sizeOverLifetime: [[0, 1.05], [0.3, 1], [1, 0.3]], render: FLAT('ring_hard') }),
  em({ id: 'pad', phase: 'dissipation', lifetime: 0.55, size: 1.22, sizeOverLifetime: [[0, 1.05], [0.3, 1], [1, 0.3]], render: FLAT('ring_hard') }),
  em({
    id: 'motes', phase: 'dissipation', lifetime: [0.4, 0.55], size: [0.06, 0.09], maxParticles: 12, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.4 }, space: 'world', speed: [0.6, 1.2], velocity: [0, 0.9, 0], gravity: 2,
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], render: ALPHA('disc'),
  }),
];

export default defineEffect({
  id: 'teleport/in',
  style: 'toon',
  taxonomy: { role: 'teleport', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_ARRIVE },
    { name: 'impact', start: T_ARRIVE, end: T_OPEN },
    { name: 'dissipation', start: T_OPEN, end: 1 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
