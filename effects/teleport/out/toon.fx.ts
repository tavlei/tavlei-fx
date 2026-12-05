// teleport/out, toon (lightning, arcane, dark, void; basic): the unit warps away. Pairs with teleport/in: the same
// ground ring, slit and star, played in reverse there, so leave and arrive read as one move.
// Anticipation: a hard ring on the ground closes in on the unit and motes rush into its body. Impact (the vanish): a
// unit-tall banded slit (dark outline, mid band, light core) pinches from body width to a line, then a star pops where
// it closed. Dissipation: sparks fly up and out, a thin ring snaps out on the ground, and the element's flavour hangs
// a moment (lightning forks, arcane twinkles, dark smoke puffs, void specks around a black core). Small and low
// saturation (basic tier). Numbers are art, tuned by eye on the factory renders; none is a target.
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
  pad_back: bandsAt([[0, p[0], 0.9], [0.8, p[0], 0.6]]),
  pad: bandsAt([[0, p[2], 0.95], [0.5, p[3], 1], [0.8, p[3], 0.7]]),
  motes: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
  slit_back: bandsAt([[0, p[0], 0.95]]),
  slit: bandsAt([[0, p[2], 1], [0.5, p[3], 1]]),
  slit_core: bandsAt([[0, p[3], 1], [0.4, p[4], 1]]),
  star_back: bandsAt([[0, p[0], 1], [0.6, p[1], 0.8]]),
  star: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.8]]),
  ring: bandsAt([[0, p[3], 1], [0.3, p[2], 0.8], [0.6, p[1], 0.5], [0.85, p[1], 0.2]]),
  sparks: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.9]]),
  fl_forks: only(el, ['lightning'], bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.65, p[2], 0.8]])),
  fl_twinkles: only(el, ['arcane'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]])),
  fl_smoke: only(el, ['dark'], bandsAt([[0, p[1], 0.9], [0.45, p[0], 0.75], [0.8, p[0], 0.35]])),
  fl_core: only(el, ['void'], bandsAt([[0, p[0], 1], [0.6, p[0], 0.8], [0.85, p[0], 0.4]])),
  fl_specks: only(el, ['void'], bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 0.9]])),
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
const T_VANISH = 0.18;
const T_GONE = 0.36;

/** Starts in the anticipation, while the pad is still closing (the hand-off overlaps); pinches shut into the star. */
const slit = (id: string, width: number, life: number) =>
  em({
    id, phase: 'anticipation', lifetime: life, size: width, velocity: [0, -0.05, 0], space: 'world',
    bursts: [{ time: T_VANISH - 0.06, count: 1 }], shape: { type: 'point' },
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.35, 1], [0.75, 0.55], [1, 0.12]], render: SLIT,
  });


const emitters: Emitter[] = [
  // Anticipation: the ground ring closes in, outlined.
  em({ id: 'pad_back', phase: 'anticipation', lifetime: T_VANISH + 0.05, size: 1.65, sizeOverLifetime: [[0, 1.05], [0.85, 0.3], [1, 0.2]], render: FLAT('ring_hard') }),
  em({ id: 'pad', phase: 'anticipation', lifetime: T_VANISH + 0.05, size: 1.55, sizeOverLifetime: [[0, 1.05], [0.85, 0.3], [1, 0.2]], render: FLAT('ring_hard') }),
  em({
    id: 'motes', phase: 'anticipation', lifetime: [0.18, 0.22], size: [0.07, 0.1], maxParticles: 12, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.9 }, space: 'world', speed: -3.6, velocity: [0, 0.8, 0], sizeOverLifetime: [[0, 0.6], [1, 1]], render: ALPHA('disc'),
  }),
  // The slit opens on the closing pad and pinches shut, dark band outside, light core inside.
  slit('slit_back', 0.56, 0.14),
  slit('slit', 0.46, 0.13),
  slit('slit_core', 0.22, 0.12),
  // The star where the slit closes: pops while the slit is still pinching (overlap), into the dissipation.
  em({ id: 'star_back', phase: 'impact', bursts: [{ time: 0.02, count: 1 }], lifetime: 0.26, size: 1.0, velocity: [0, 0.9, 0], space: 'world', sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.3]], render: ALPHA('star') }),
  em({ id: 'star', phase: 'impact', bursts: [{ time: 0.02, count: 1 }], lifetime: 0.26, size: 0.8, velocity: [0, 0.9, 0], space: 'world', sizeOverLifetime: [[0, 0.4], [0.25, 1.25], [1, 0.3]], render: ALPHA('star') }),
  em({ id: 'ring', phase: 'dissipation', lifetime: 0.34, size: 1.7, sizeOverLifetime: [[0, 0.15], [0.3, 0.85], [1, 1.1]], render: FLAT('ring_hard') }),
  em({
    id: 'sparks', phase: 'dissipation', lifetime: [0.3, 0.45], size: [0.06, 0.09], maxParticles: 12, bursts: [{ time: 0, count: 10 }],
    shape: { type: 'sphere', radius: 0.2 }, space: 'world', speed: [1.2, 2.2], velocity: [0, 1.6, 0], gravity: 1.5,
    sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], render: ALPHA('disc'),
  }),
  // Flavour.
  em({
    id: 'fl_forks', phase: 'dissipation', lifetime: [0.1, 0.16], size: [0.45, 0.6], maxParticles: 6, rate: 14, loop: true, bursts: [{ time: 0, count: 2 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', rotation: [0, 180], velocity: [0, 1, 0],
    sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.8]], render: ALPHA('flash'),
  }),
  em({
    id: 'fl_twinkles', phase: 'dissipation', lifetime: [0.25, 0.35], size: [0.16, 0.24], maxParticles: 8, rate: 18, loop: true, bursts: [{ time: 0, count: 3 }],
    shape: { type: 'sphere', radius: 0.5 }, space: 'world', rotation: [-20, 20], velocity: [0, 0.8, 0],
    sizeOverLifetime: [[0, 0.3], [0.25, 1.15], [1, 0]], render: ALPHA('star'),
  }),
  em({
    id: 'fl_smoke', phase: 'dissipation', lifetime: [0.4, 0.5], size: [0.3, 0.4], maxParticles: 6, bursts: [{ time: 0, count: 5 }],
    shape: { type: 'sphere', radius: 0.35 }, space: 'world', speed: [0.3, 0.6], velocity: [0, 1.0, 0], rotation: [0, 360],
    sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 1.2]], render: ALPHA('puff'),
  }),
  em({
    id: 'fl_core', phase: 'dissipation', lifetime: 0.4, size: 0.5, velocity: [0, 0.9, 0], space: 'world',
    sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.5, 0.9], [1, 0]], render: ALPHA('disc'),
  }),
  em({
    id: 'fl_specks', phase: 'dissipation', lifetime: [0.3, 0.4], size: [0.05, 0.08], maxParticles: 10, bursts: [{ time: 0, count: 9 }],
    shape: { type: 'sphere', radius: 0.6 }, space: 'world', speed: -1.2, velocity: [0, 0.9, 0],
    sizeOverLifetime: [[0, 1], [0.8, 0.8], [1, 0]], render: ALPHA('disc'),
  }),
];

export default defineEffect({
  id: 'teleport/out',
  style: 'toon',
  taxonomy: { role: 'teleport', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: T_VANISH },
    { name: 'impact', start: T_VANISH, end: T_GONE },
    { name: 'dissipation', start: T_GONE, end: 0.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(Object.entries(ELEMENTS).map(([k, g]) => [k, { gradients: g }])),
  emitters: emitters.map((e) => ({ ...e, colorOverLifetime: BASE[e.id]! })),
  rigView: 'elevated',
});
