// cast/whirl, toon (water, wind; basic tier): a charge-up at the caster's hands where spiral streams wind inward and
// tighten into the hands. Intro: the swirl opens past full size round the hands and a banded core pops in with
// overshoot. Loop: two spiral streams (dark mid-band stripes with a pale line down each) turn round the hands and run
// inward into the core (dark outline, mid band, pale heart: the brightest value), which pulses at the centre; droplets
// (water) or leaf crescents (wind) are sucked in. Outro: the swirl wrings shut into the core, which swells and pops
// into a star flash and a ring, the hand-off to the delivery effect. Basic tier: small, the element ramp greyed down a
// little, few layers. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// The swirl is a flat ring mesh facing the camera with the whirlwind's spiral-stripe flipbook; one particle per spin
// (64 frames), two spins per loop, so the loop seam does not show.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'water' | 'wind';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
  wind: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'],
};
/** Basic tier: pull each colour a little toward the grey of its own value (lower saturation, same value order). */
const desat = (hex: string, k: number): string => {
  const c = [0, 1, 2].map((i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16));
  const y = 0.299 * c[0]! + 0.587 * c[1]! + 0.114 * c[2]!;
  return `#${c.map((v) => Math.round(v + (y - v) * k).toString(16).padStart(2, '0')).join('')}`;
};
const muted = (p: Palette): Palette => p.map((c) => desat(c, 0.3)) as unknown as Palette;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.25;
const LOOP = 1.44;
const LOOP_END = INTRO + LOOP;
const END = LOOP_END + 0.6;
/** Frames to shift the thin sheet so its line runs down the middle of a wide stripe (by eye on the renders). */
const THIN_SHIFT = 27;

/** Swirl: a flat annulus facing the camera (tipped back a little) wrapped in the whirlwind's code-drawn spiral-stripe
 * flipbook (tools/textures/procedural/whirl_stripes.py). The `down` sheets run their stripes inward as the frames
 * advance, so the two spiral arms wind in toward the hands. One sheet pass (64 frames) per SPIN; LOOP is two spins. */
const SPIN = LOOP / 2;
const STRIPES = (w: 'wide' | 'thin') => ({ file: `textures/procedural/whirl_${w}_down.png` });
const turning = (startFrame = 0) => ({ cols: 8, rows: 8, mode: 'fps' as const, fps: 64 / SPIN, startFrame });
const ring = { procedural: 'ring' as const, inner: 0.1, outer: 0.9, segments: 64 };
const TIP: [number, number, number] = [72, 0, 0];

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 3, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, space: 'world', ...o,
});
const bill = (texture: 'disc' | 'star' | 'ring_hard' | 'crescent', order: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });

const PULSE = LOOP / 4;
const pulse: Curve = [[0, 0.92], [0.5, 1.06], [1, 0.92]];

const build = (el: El): Emitter[] => {
  const p = muted(RAMPS[el]);
  const out: Emitter[] = [];
  // Swirl: dark wide spiral stripes (the streams) with a pale thin line running inside each, turning inward.
  const swirl = (id: string, kind: 'wide' | 'thin', c: string, start: number, phase: 'intro' | 'loop' | 'outro', o: Partial<Emitter> = {}) => em({
    id, phase, loop: phase === 'loop', space: 'local', maxParticles: 2, lifetime: SPIN + 0.04, size: 1, rate: phase === 'loop' ? 1 / SPIN : 0,
    bursts: [{ time: 0, count: 1 }], rotation3d: TIP, textureSheet: turning(start), colorOverLifetime: bandsAt([[0, c, 1]]),
    render: { mode: 'mesh', mesh: ring, texture: STRIPES(kind), blend: 'alpha', intensity: 1, cull: 'none', order: kind === 'wide' ? 0 : 1 },
    ...o,
  });
  // Depth: a mid-band rim over the arms' outer ends, so no arm stops on a bare texture edge;
  // it opens with the swirl and wrings shut with it.
  const frame = (id: string, texture: 'disc' | 'ring_hard', size: number, c: string, order: number) => {
    const one = (name: string, phase: 'intro' | 'loop' | 'outro', o: Partial<Emitter>) => em({
      id: `${id}${name}`, phase, loop: phase === 'loop', lifetime: SPIN + 0.04, size, rate: phase === 'loop' ? 1 / SPIN : 0,
      bursts: [{ time: 0, count: 1 }], colorOverLifetime: bandsAt([[0, c, 1]]), render: bill(texture, order), ...o,
    });
    return [
      one('', 'loop', {}),
      one('_in', 'intro', { lifetime: INTRO + 0.02, sizeOverLifetime: [[0, 0], [0.55, 1.15], [0.8, 0.95], [1, 1]] }),
      one('_out', 'outro', { lifetime: 0.16, sizeOverLifetime: [[0, 1], [1, 0.1]] }),
    ];
  };
  out.push(...frame('rim', 'ring_hard', 1.95, p[1], 3));
  out.push(
    swirl('swirl', 'wide', p[1], 0, 'loop'),
    swirl('swirl_hi', 'thin', p[3], THIN_SHIFT, 'loop'),
    swirl('in_swirl', 'wide', p[1], 0, 'intro', { lifetime: INTRO + 0.02, sizeOverLifetime: [[0, 0], [0.55, 1.15], [0.8, 0.95], [1, 1]] }),
    swirl('in_swirl_hi', 'thin', p[3], THIN_SHIFT, 'intro', { lifetime: INTRO + 0.02, sizeOverLifetime: [[0, 0], [0.55, 1.15], [0.8, 0.95], [1, 1]] }),
    swirl('out_swirl', 'wide', p[1], 0, 'outro', { lifetime: 0.16, sizeOverLifetime: [[0, 1], [1, 0.1]] }),
    swirl('out_swirl_hi', 'thin', p[3], THIN_SHIFT, 'outro', { lifetime: 0.16, sizeOverLifetime: [[0, 1], [1, 0.1]] }),
  );
  out.push(
    // Inflow flavour: water droplets or wind leaf crescents sucked in from round the hands.
    em({
      id: 'drops', phase: 'loop', loop: true, maxParticles: 16, rate: 22, lifetime: [0.4, 0.46], size: [0.08, 0.11], speed: -2.0,
      shape: { type: 'sphere', radius: 0.85 }, sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.8, 1], [1, 0]],
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[3], 1], [0.5, p[4], 1]])), render: bill('disc', 1),
    }),
    em({
      id: 'leaves', phase: 'loop', loop: true, maxParticles: 16, rate: 18, lifetime: [0.4, 0.46], size: [0.15, 0.19], speed: -2.0,
      rotation: [0, 360], shape: { type: 'sphere', radius: 0.85 }, sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.8, 1], [1, 0]],
      colorOverLifetime: only(el, 'wind', bandsAt([[0, p[2], 1], [0.5, p[3], 1]])), render: bill('crescent', 1),
    }),
    // Core: three flat bands pulsing at the hands, over the arms.
    ...([['core_back', 0.5, p[0]], ['core', 0.4, p[2]], ['core_hot', 0.2, p[4]]] as const).map(([id, size, c]) => em({
      id, phase: 'loop', loop: true, lifetime: PULSE + 0.03, size, rate: 1 / PULSE, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: pulse, colorOverLifetime: bandsAt([[0, c, 1]]), render: bill('disc', 3),
    })),
    // Intro: the core pops in past full size while the swirl opens.
    ...([['in_back', 0.5, p[0]], ['in_core', 0.4, p[2]], ['in_hot', 0.2, p[4]]] as const).map(([id, size, c]) => em({
      id, phase: 'intro', lifetime: INTRO + 0.02, size, bursts: [{ time: 0.05, count: 1 }],
      sizeOverLifetime: [[0, 0], [0.45, 1.3], [1, 0.92]], colorOverLifetime: bandsAt([[0, c, 1]]), render: bill('disc', 3),
    })),
    // Outro: the core swells, then pops into a star flash and a ring (the release hand-off).
    ...([['out_back', 0.5, p[0]], ['out_core', 0.4, p[2]], ['out_hot', 0.2, p[4]]] as const).map(([id, size, c]) => em({
      id, phase: 'outro', lifetime: 0.16, size, bursts: [{ time: 0, count: 1 }],
      sizeOverLifetime: [[0, 0.92], [0.7, 1.4], [1, 0]], colorOverLifetime: bandsAt([[0, c, 1]]), render: bill('disc', 3),
    })),
    em({
      id: 'pop_ring', phase: 'outro', lifetime: 0.4, size: 1.8, bursts: [{ time: 0.14, count: 1 }],
      sizeOverLifetime: [[0, 0.3], [0.3, 0.9], [1, 1.1]],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 1], [0.75, p[1], 0.6]]), render: bill('ring_hard', 3),
    }),
    em({
      id: 'pop_back', phase: 'outro', lifetime: 0.32, size: 1.45, bursts: [{ time: 0.14, count: 1 }],
      sizeOverLifetime: [[0, 0.4], [0.15, 1.25], [0.6, 1], [1, 0]], colorOverLifetime: bandsAt([[0, p[1], 1]]), render: bill('star', 4),
    }),
    em({
      id: 'pop', phase: 'outro', lifetime: 0.3, size: 1.15, bursts: [{ time: 0.14, count: 1 }],
      sizeOverLifetime: [[0, 0.4], [0.15, 1.25], [0.6, 1], [1, 0]], colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]),
      render: bill('star', 4),
    }),
  );
  return out;
};

const ELS: El[] = ['water', 'wind'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'cast/whirl',
  style: 'toon',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'loop', intensity: 'basic', perf: 'mobile' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('water'),
});
