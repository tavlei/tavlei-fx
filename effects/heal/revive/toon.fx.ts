// heal/revive, toon (holy, nature; game_changer tier): a column of light comes down on a fallen ally, motes and the
// element's flavour rise inside it, and it ends in a bright pulse. Telegraph: a ground ring with a dark edge snaps open
// over a star sigil and a lit pool. Anticipation: the column slams in (a stretched band from the ground up out of frame:
// dark edge, mid body, near-white core) with a scale pop, halo rings climb it, motes and feathers or leaves rise. Impact
// (the peak): the column squeezes in and a burst of light fills the frame (a near-white flash over a darker backing
// burst, a ring wave on the ground and a ring in the air, holy rays or nature petals thrown out). Dissipation: the
// flavour drifts up and away, sparkles rise off the ground, the pool fades in steps. Large, saturated, everything
// rises (easy to tell from damage). Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'holy' | 'nature';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  holy: ['#3a2606', '#b8801a', '#f5c342', '#fde998', '#fffbea'],
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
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

const DUR = 2.2;
const ANT = 0.12; // the column comes down
const PEAK = 0.82; // the pulse
const CY = 0.9; // pulse centre height
const CL = 0.04; // carrier life (two steps)

/** An invisible carrier that rises to `at` and fires `subs` there, once per burst time (phase-relative). */
const carrier = (id: string, phase: Emitter['phase'], times: number[], at: [number, number], subs: string[]): Emitter => em({
  id, phase, lifetime: CL, size: 0.01, maxParticles: 3, bursts: times.map((time) => ({ time, count: 1 })),
  velocity: carry([at[0], at[1], 0], CL), subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: R('disc'),
});

const COL_LIFE = PEAK - ANT + 0.06;
/** Column width: slams in with a pop, breathes, squeezes into the pulse. */
const COL: [number, number][] = [[0, 0], [0.05, 1.3], [0.11, 0.88], [0.17, 1.06], [0.24, 1], [0.6, 0.94], [0.85, 1.05], [0.93, 0.55], [1, 0]];
const SQUARE = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** A flat-coloured cylinder standing on the ground and reaching up out of the frame (a solid cell of `disc`). */
const column = (id: string, r: number, c: Gradient, order: number): Emitter => em({
  id, phase: 'anticipation', lifetime: COL_LIFE, size: 1, colorOverLifetime: c, sizeOverLifetime: COL, textureSheet: SQUARE,
  render: {
    mode: 'mesh', mesh: { procedural: 'cone', radiusBottom: r, radiusTop: r * 1.25, height: 2.7, segments: 32 },
    texture: 'disc', blend: 'alpha', intensity: 1, cull: 'none', order,
  },
});

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const ol = p[1];
  const MOTE_TIMES = Array.from({ length: 8 }, (_, i) => i * 0.085);
  return [
    // ---- Ground: a lit pool, a star sigil, a ring with a dark edge.
    em({
      id: 'pool', phase: 'telegraph', lifetime: 1.15, size: 2.6,
      colorOverLifetime: bandsAt([[0, p[2], 0.55], [0.6, p[3], 0.7], [0.78, p[2], 0.35]]),
      sizeOverLifetime: [[0, 0.2], [0.08, 1.1], [0.16, 1], [0.66, 1.05], [0.78, 1.25], [1, 0]], render: FLATR('disc', -3),
    }),
    em({
      id: 'sigil', phase: 'telegraph', lifetime: 1.0, size: 2.5, rotation: 22,
      colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.75, p[4], 1], [0.88, p[3], 0.5]]),
      sizeOverLifetime: [[0, 0.2], [0.08, 1.12], [0.16, 1], [0.78, 1], [0.88, 1.3], [1, 0]], render: FLATR('star', -2),
    }),
    ...([['circle_back', 3.4, bandsAt([[0, ol, 1], [0.8, ol, 0.7]])], ['circle', 3.2, bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.78, p[4], 1]])]] as const).map(
      ([id, size, c]) => em({
        id, phase: 'telegraph', lifetime: 0.98, size, colorOverLifetime: c,
        sizeOverLifetime: [[0, 0.25], [0.08, 1.15], [0.15, 1], [0.78, 0.92], [0.86, 1.15], [1, 0]], render: FLATR('ring_hard', -1),
      })),
    // ---- The column.
    column('column_ol', 0.6, bandsAt([[0, ol, 0.95]]), 0),
    column('column', 0.5, bandsAt([[0, p[4], 1], [0.06, p[3], 1], [0.14, p[2], 1], [0.8, p[3], 1]]), 1),
    column('column_core', 0.22, bandsAt([[0, p[4], 1]]), 2),
    // Halo rings climb the column.
    ...([['halo_back', 2.05, bandsAt([[0, ol, 1], [0.7, ol, 0.6]]), 3], ['halo', 1.9, bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 0.8]]), 4]] as const).map(
      ([id, size, c, order]) => em({
        id, phase: 'anticipation', maxParticles: 4, lifetime: 0.55, size, velocity: [0, 3.4, 0], colorOverLifetime: c,
        bursts: [0.08, 0.28, 0.48].map((time) => ({ time, count: 1 })),
        sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.25, 1], [0.75, 0.8], [1, 0]], render: FLATR('ring_hard', order),
      })),
    // Motes and flavour rise inside the column.
    carrier('rise_seed', 'anticipation', MOTE_TIMES, [0, 0.25], ['motes', 'holy_feather', 'nature_leaf']),
    em({
      id: 'motes', sub: true, maxParticles: 40, lifetime: [0.6, 0.8], size: [0.1, 0.15], speed: [0.2, 0.5],
      bursts: [{ time: 0, count: 4 }], shape: { type: 'sphere', radius: 0.5 }, velocity: [0, 3.0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.8, p[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.7, 0.9], [1, 0]], render: R('disc', 5),
    }),
    em({
      id: 'holy_feather', sub: true, maxParticles: 16, lifetime: [0.8, 1.0], size: [0.3, 0.38], speed: [0.3, 0.6], rotation: [-50, 50],
      bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.6 }, velocity: [0.1, 1.8, 0],
      colorOverLifetime: only(el, 'holy', bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.8, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.75, 0.9], [1, 0]], render: R('crescent', 5),
    }),
    em({
      id: 'nature_leaf', sub: true, maxParticles: 16, lifetime: [0.8, 1.0], size: [0.3, 0.38], speed: [0.3, 0.6], rotation: [0, 360],
      bursts: [{ time: 0, count: 1 }], shape: { type: 'sphere', radius: 0.6 }, velocity: [0.1, 1.8, 0],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.45, p[2], 1], [0.8, p[1], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.75, 0.9], [1, 0]], render: R('crescent', 5),
    }),
    // ---- Impact: the pulse fills the frame.
    ...([['wave_back', 3.95, bandsAt([[0, ol, 1], [0.5, ol, 0.7], [0.8, ol, 0.3]])], ['wave', 3.78, bandsAt([[0, p[3], 1], [0.25, p[2], 1], [0.55, p[2], 0.85], [0.8, p[2], 0.4]])]] as const).map(
      ([id, size, c]) => em({
        id, phase: 'impact', lifetime: 0.55, size, colorOverLifetime: c, sizeOverLifetime: [[0, 0.15], [0.3, 0.75], [1, 1]],
        render: FLATR('ring_hard', -1),
      })),
    carrier('pulse_seed', 'impact', [0], [0, CY], ['flash_back', 'flash', 'shell_back', 'shell', 'holy_ray', 'nature_petal', 'burst_motes']),
    em({
      id: 'shell_back', sub: true, lifetime: 0.4, size: 4.0,
      colorOverLifetime: bandsAt([[0, ol, 1], [0.55, ol, 0.7], [0.8, ol, 0.3]]),
      sizeOverLifetime: [[0, 0.2], [0.35, 0.85], [1, 1.05]], render: R('ring_hard', 6),
    }),
    em({
      id: 'shell', sub: true, lifetime: 0.4, size: 3.82,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.6, p[2], 0.8], [0.8, p[2], 0.4]]),
      sizeOverLifetime: [[0, 0.2], [0.35, 0.85], [1, 1.05]], render: R('ring_hard', 7),
    }),
    em({
      id: 'flash_back', sub: true, lifetime: 0.24, size: 4.6, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.4, p[2], 0.9], [0.75, p[1], 0.5]]),
      sizeOverLifetime: [[0, 0.4], [0.25, 1.12], [1, 0.6]], render: R('flash', 8),
    }),
    em({
      id: 'flash', sub: true, lifetime: 0.18, size: 3.6, rotation: 15,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.75, p[3], 0.7]]),
      sizeOverLifetime: [[0, 0.4], [0.25, 1.12], [1, 0.5]], render: R('flash', 9),
    }),
    em({
      id: 'holy_ray', sub: true, maxParticles: 14, lifetime: [0.26, 0.34], size: [0.26, 0.34], speed: [4.2, 5.2],
      bursts: [{ time: 0, count: 12 }], shape: { type: 'circle', radius: 0.15 },
      colorOverLifetime: only(el, 'holy', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 0.85]])),
      sizeOverLifetime: [[0, 0.5], [0.15, 1.1], [0.7, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.07, texture: 'streak', blend: 'alpha', intensity: 1, order: 9 },
    }),
    em({
      id: 'nature_petal', sub: true, maxParticles: 16, lifetime: [0.7, 0.95], size: [0.3, 0.4], speed: [1.9, 2.5], rotation: [0, 360],
      bursts: [{ time: 0, count: 14 }], shape: { type: 'circle', radius: 0.2 }, velocity: [0, 1.0, 0], gravity: 2.5,
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.7, 0.9], [1, 0]], render: R('puff', 9),
    }),
    em({
      id: 'burst_motes', sub: true, maxParticles: 20, lifetime: [0.7, 0.9], size: [0.12, 0.17], speed: [1.2, 2.0],
      bursts: [{ time: 0, count: 16 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 1.0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.7, 0.9], [1, 0]], render: R('disc', 9),
    }),
    // ---- Dissipation: sparkles rise off the ground and the flavour floats up and away.
    carrier('after_seed', 'dissipation', [0, 0.15, 0.3, 0.45, 0.6], [0, 0.3], ['sparkle', 'holy_down', 'nature_down']),
    em({
      id: 'sparkle', sub: true, maxParticles: 16, lifetime: [0.55, 0.7], size: [0.26, 0.32], speed: [0.2, 0.5], rotation: 45,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.9 }, velocity: [0, 1.4, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1], [0.75, p[2], 1]]),
      sizeOverLifetime: [[0, 0], [0.15, 1.2], [0.3, 0.7], [0.45, 1.05], [0.65, 0.6], [1, 0]], render: R('star', 9),
    }),
    em({
      id: 'holy_down', sub: true, maxParticles: 12, lifetime: [0.7, 0.9], size: [0.26, 0.32], speed: [0.5, 1.0], rotation: [-60, 60],
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.8 }, velocity: [0.1, 1.2, 0],
      colorOverLifetime: only(el, 'holy', bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 0.9]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.05], [0.7, 0.85], [1, 0]], render: R('crescent', 8),
    }),
    em({
      id: 'nature_down', sub: true, maxParticles: 12, lifetime: [0.7, 0.9], size: [0.26, 0.32], speed: [0.5, 1.0], rotation: [0, 360],
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.8 }, velocity: [0.15, 1.2, 0],
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 0.9]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.05], [0.7, 0.85], [1, 0]], render: R('crescent', 8),
    }),
  ];
};

const ELS: El[] = ['holy', 'nature'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'heal/revive',
  style: 'toon',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'game_changer', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'telegraph', start: 0, end: ANT },
    { name: 'anticipation', start: ANT, end: PEAK },
    { name: 'impact', start: PEAK, end: PEAK + 0.2 },
    { name: 'dissipation', start: PEAK + 0.2, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('holy'),
  rigView: 'elevated',
});
