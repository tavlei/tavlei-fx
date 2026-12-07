// summon/elemental_form, toon (fire, earth, water; damage tier): matter swirls together into a body, then the body
// solidifies with a burst. Anticipation: a ground ring with a dark edge snaps open, element matter streaks in from all
// sides toward the body's centre while banded crescents whirl round it, and a seed ball swells in steps. Impact: a
// near-white flash over a darker backing burst, a ground ring and a scorch snap out, and the elemental's body pops in
// with overshoot: five lobed parts (base, torso, two arms, head), each a dark outline band under a mid body band under a
// light highlight. Hold and dissipation: the element's flavour comes off the body (fire flame licks and embers, earth
// rock chunks that fall and bounce plus dust, water droplets that fall and bounce plus ground ripples), then the body
// steps down in value and shrinks away. Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Parts sitting above the ground are fired by invisible carriers (`carry`) at their centres: the swirl, the streaks, the
// seed, the flash and the flavour all centre on the torso, not on the anchor on the ground.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'fire' | 'earth' | 'water';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  fire: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'],
  earth: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'],
  water: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const HIDDEN = bandsAt([[0, '#ffffff', 0]]);
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter => ({
  anchor: 'source', loop: false, maxParticles: 2, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' },
  space: 'world', colorOverLifetime: HIDDEN, ...o,
});
type Tex = 'disc' | 'ring_hard' | 'star' | 'crescent' | 'puff' | 'flash' | 'streak';
const R = (texture: Tex, order?: number) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const FLATR = (texture: Tex, order?: number) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const SQUARE = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };

const LAND = 0.62; // impact: the body appears
const DUR = 2.0;
const CY = 1.15; // body centre height
const CL = 0.04; // carrier life (two steps)

/** An invisible carrier that rises to `at` and fires `subs` there, once per burst time (phase-relative). */
const carrier = (id: string, phase: string, times: number[], at: [number, number], subs: string[]): Emitter => em({
  id, phase: phase as Emitter['phase'], lifetime: CL, size: 0.01, maxParticles: 3,
  bursts: times.map((time) => ({ time, count: 1 })), velocity: carry([at[0], at[1], 0], CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: R('disc'),
});

/** Body parts: centre x, y, size, puff rotation, birth delay after LAND. */
const PARTS: [name: string, x: number, y: number, s: number, rot: number, delay: number][] = [
  ['base', 0, 0.42, 1.05, 10, 0],
  ['torso', 0, CY, 1.4, 35, 0],
  ['arm_l', -0.82, 1.38, 0.66, 0, 0.03],
  ['arm_r', 0.82, 1.38, 0.66, 50, 0.03],
  ['head', 0, 2.02, 0.82, 20, 0.05],
];
const BODY_LIFE = DUR - LAND - 0.08;
/** Pop in with overshoot, hold, then shrink away. */
const POP: [number, number][] = [[0, 0.15], [0.05, 1.28], [0.11, 0.9], [0.17, 1.04], [0.24, 1], [0.62, 0.98], [0.8, 0.8], [1, 0]];
const CORE_POP: [number, number][] = [[0, 0.15], [0.05, 1.3], [0.11, 0.9], [0.17, 1.04], [0.24, 1], [0.55, 0.95], [0.7, 0]];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const ol = p[1];
  return [
    // ---- Ground: scorch / wet / dust decal under everything, then the telegraph ring.
    em({
      id: 'decal', phase: 'impact', lifetime: DUR - LAND, size: 2.3,
      colorOverLifetime: bandsAt([[0, p[1], 0.5], [0.45, p[1], 0.3], [0.75, p[1], 0.14]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.05], [0.15, 1], [0.7, 0.9], [1, 0.4]], rotation: 15, render: FLATR('puff', -2),
    }),
    em({
      id: 'circle_back', phase: 'anticipation', lifetime: LAND + 0.08, size: 3.0,
      colorOverLifetime: bandsAt([[0, ol, 0.95], [0.85, ol, 0.6]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.18, 1.0], [0.85, 0.82], [1, 0]], render: FLATR('ring_hard', -1),
    }),
    em({
      id: 'circle', phase: 'anticipation', lifetime: LAND + 0.08, size: 2.82,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[3], 1], [0.85, p[4], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.15], [0.18, 1.0], [0.85, 0.82], [1, 0]], render: FLATR('ring_hard', -1),
    }),
    // ---- Anticipation: streaks rush in to the centre, crescents whirl round it, the seed swells in steps.
    carrier('in_seed', 'anticipation', [0, 0.12, 0.24, 0.36], [0, CY], ['streak_in']),
    em({
      id: 'streak_in', sub: true, maxParticles: 40, lifetime: 0.3, size: [0.14, 0.2], speed: -4.6,
      bursts: [{ time: 0, count: 8 }], shape: { type: 'circle', radius: 1.9 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    ...[0, 1, 2, 3, 4, 5].flatMap((k) => {
      const subs = [`swirl${k}_back`, `swirl${k}`];
      const size = 2.6 - k * 0.22;
      return [
        carrier(`swirl${k}_seed`, 'anticipation', [0.03 + k * 0.085], [0, CY], subs),
        ...([[subs[0]!, size + 0.18, bandsAt([[0, ol, 1], [0.7, ol, 0.7]]), 1], [subs[1]!, size, bandsAt([[0, p[2], 1], [0.35, p[3], 1], [0.7, p[4], 1]]), 2]] as const).map(
          ([id, s, c, order]) => em({
            id, sub: true, lifetime: 0.26, size: s, rotation: k * 68, colorOverLifetime: c,
            sizeOverLifetime: [[0, 1.1], [0.5, 0.75], [1, 0.25]], render: R('crescent', order),
          })),
      ];
    }),
    carrier('ball_seed', 'anticipation', [0.1], [0, CY], ['ball_back', 'ball']),
    em({
      id: 'ball_back', sub: true, lifetime: LAND - 0.1 + 0.02, size: 1.0, rotation: 20,
      colorOverLifetime: bandsAt([[0, ol, 1]]),
      sizeOverLifetime: [[0, 0.15], [0.3, 0.35], [0.33, 0.45], [0.62, 0.55], [0.65, 0.7], [0.92, 0.85], [1, 0.95]], render: R('puff', 3),
    }),
    em({
      id: 'ball', sub: true, lifetime: LAND - 0.1 + 0.02, size: 0.82, rotation: 20,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.33, p[3], 1], [0.65, p[4], 1]]),
      sizeOverLifetime: [[0, 0.15], [0.3, 0.35], [0.33, 0.45], [0.62, 0.55], [0.65, 0.7], [0.92, 0.85], [1, 0.95]], render: R('puff', 4),
    }),
    // ---- Impact: ground ring, flash, body.
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.45, size: 3.95,
      colorOverLifetime: bandsAt([[0, ol, 1], [0.55, ol, 0.7], [0.8, ol, 0.35]]),
      sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1]], render: FLATR('ring_hard', -1),
    }),
    em({
      id: 'ring', phase: 'impact', lifetime: 0.45, size: 3.78,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.8], [0.8, p[2], 0.4]]),
      sizeOverLifetime: [[0, 0.2], [0.3, 0.8], [1, 1]], render: FLATR('ring_hard', -1),
    }),
    carrier('flash_seed', 'impact', [0], [0, CY], ['flash_back', 'flash']),
    em({
      id: 'flash_back', sub: true, lifetime: 0.2, size: 4.2, rotation: 12,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.5]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.7]], render: R('flash', 7),
    }),
    em({
      id: 'flash', sub: true, lifetime: 0.15, size: 3.3, rotation: 12,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.75, p[3], 0.6]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.6]], render: R('flash', 8),
    }),
    ...PARTS.flatMap(([name, x, y, s, rot, delay]) => {
      const subs = [`${name}_ol`, name];
      const core = `${name}_core`;
      const life = BODY_LIFE - delay;
      return [
        carrier(`${name}_seed`, 'impact', [delay], [x, y], subs),
        carrier(`${name}_cseed`, 'impact', [delay], [x - 0.1 * s, y + 0.12 * s], [core]),
        em({
          id: subs[0]!, sub: true, lifetime: life, size: s + 0.24, rotation: rot,
          colorOverLifetime: bandsAt([[0, ol, 1], [0.8, ol, 0.85]]), sizeOverLifetime: POP, render: R('puff', 4),
        }),
        em({
          id: subs[1]!, sub: true, lifetime: life, size: s, rotation: rot,
          colorOverLifetime: bandsAt([[0, p[4], 1], [0.05, p[3], 1], [0.14, p[2], 1]]), sizeOverLifetime: POP, render: R('puff', 5),
        }),
        em({
          id: core, sub: true, lifetime: life, size: s * 0.5, rotation: rot + 40,
          colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1]]), sizeOverLifetime: CORE_POP, render: R('puff', 6),
        }),
      ];
    }),
    // Lobed dust / smoke puffs roll out low at the burst (low saturation, the outro).
    em({
      id: 'dust', phase: 'impact', maxParticles: 12, lifetime: [0.7, 1.0], size: [0.5, 0.7], speed: [1.8, 2.6],
      bursts: [{ time: 0.02, count: 10 }], shape: { type: 'circle', radius: 0.5 }, velocity: [0, 0.6, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.25, p[2], 0.7], [0.6, p[1], 0.45]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.6, 0.9], [1, 0]], render: R('puff', 7),
    }),
    // ---- Flavour. Fire: flame licks rise off the body, embers float up.
    carrier('fl_seed', 'hold', [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], [0, CY + 0.2], ['fire_lick', 'fire_ember', 'water_drop']),
    em({
      id: 'fire_lick', sub: true, maxParticles: 40, lifetime: [0.3, 0.4], size: [0.26, 0.36], speed: [0.3, 0.6],
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.85 }, velocity: [0, 3.0, 0],
      colorOverLifetime: only(el, 'fire', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.6, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.12, texture: 'disc', blend: 'alpha', intensity: 1, order: 7 },
    }),
    em({
      id: 'fire_ember', sub: true, maxParticles: 30, lifetime: [0.5, 0.7], size: [0.09, 0.13], speed: [0.6, 1.2],
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.6 }, velocity: [0, 1.2, 0],
      noise: { strength: 1.2, frequency: 1.5, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: only(el, 'fire', bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 1], [0.7, 0.8], [1, 0]], render: R('disc', 8),
    }),
    // Earth: rock chunks burst out of the body, fall and bounce; water reuses the same burst as fat droplets.
    carrier('chunk_seed', 'impact', [0.01], [0, CY], ['earth_rock']),
    em({
      id: 'earth_rock', sub: true, maxParticles: 14, lifetime: 1.0, size: [0.2, 0.3], speed: [1.5, 2.1], rotation: [0, 90],
      bursts: [{ time: 0, count: 11 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 2.2, 0], gravity: 9,
      collision: { plane: 'ground', bounce: 0.35, dampen: 0.5, lifetimeLoss: 0 }, textureSheet: SQUARE,
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.5, p[1], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.08, 1.15], [0.15, 1], [0.8, 0.9], [1, 0]], render: R('disc', 9),
    }),
    em({
      id: 'water_drop', sub: true, maxParticles: 30, lifetime: [0.55, 0.75], size: [0.14, 0.2], speed: [2.2, 3.2],
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 2.2, 0], gravity: 9,
      collision: { plane: 'ground', bounce: 0.3, dampen: 0.5, lifetimeLoss: 0.2 },
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1]])),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.75, 0.9], [1, 0]],
      render: { mode: 'stretched', stretch: 0.03, texture: 'disc', blend: 'alpha', intensity: 1, order: 8 },
    }),
    // Water: ripples ring out on the ground under the body.
    em({
      id: 'water_ripple', phase: 'hold', maxParticles: 4, lifetime: 0.6, size: 3.2,
      bursts: [{ time: 0, count: 1 }, { time: 0.25, count: 1 }, { time: 0.5, count: 1 }],
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[3], 1], [0.4, p[2], 0.8], [0.75, p[1], 0.45]])),
      sizeOverLifetime: [[0, 0.35], [1, 1]], render: FLATR('ring_hard', -1),
    }),
  ];
};

const ELS: El[] = ['fire', 'earth', 'water'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'summon/elemental_form',
  style: 'toon',
  taxonomy: { role: 'summon', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: LAND },
    { name: 'impact', start: LAND, end: LAND + 0.2 },
    { name: 'hold', start: LAND + 0.2, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('fire'),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 20, seconds: 0.25 }], hitstop: { seconds: 0.05 } },
});
