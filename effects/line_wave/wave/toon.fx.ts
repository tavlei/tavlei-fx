// line_wave/wave, toon: a crest rolls forward from the caster and crashes at the far end. Anticipation: a ring
// gathers in at the caster's feet while a small hump swells. Travel: one lobed wave body sweeps forward; its profile is
// five lobed masses (dark back band, saturated body, pale foam cap) that move at stepped speeds, so the body stretches
// out behind a tall leading crest with a pale curl leaning forward; it rises, rolls high and drops as it arrives. A flat
// wake and foam are left on the ground behind it, with the element's own life (fire embers, lightning arcs, ice shards,
// earth rocks, water drops, wind swirls). Impact: the crest crashes: a lobed white splash, curls flung out, spray up and
// a spiky splat on the ground. Linger and dissipation: foam drifts up and fades, the wake and splat go last.
// Motion: every profile mass rides one ballistic arc (up, over, down) over the travel time; the wake sits where ground
// carriers die (sub emitters on death). Forward is local +X (aimed at `to`).
// Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; smoke: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; smoke pair (light, dark), lower in value and saturation than the crest. */
const LOOKS: Record<string, Look> = {
  fire: { p: ['#3a0a08', '#a3200c', '#ee5a14', '#ffb23a', '#fff2c8'], smoke: ['#7a625a', '#56443e'] },
  lightning: { p: ['#1e1a44', '#5148c8', '#8fa8ff', '#cfe0ff', '#fbfcff'], smoke: ['#6a6a96', '#4a4a74'] },
  ice: { p: ['#0c2438', '#2a6f9c', '#5ec4e6', '#b5ebf7', '#f2fcff'], smoke: ['#9cbccc', '#7898aa'] },
  earth: { p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'], smoke: ['#a8916e', '#83704f'] },
  water: { p: ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'], smoke: ['#98c0da', '#7299b6'] },
  wind: { p: ['#1a3a3c', '#4a8f94', '#8fd3d4', '#cdf1ee', '#f6fffd'], smoke: ['#a8cac8', '#84a8a6'] },
};
type El = keyof typeof LOOKS;

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A layer that only one element shows: its own bands there, fully transparent elsewhere. */
const only = (el: El, want: El, g: Gradient): Gradient => (el === want ? g : g.map((k) => ({ ...k, a: 0 })));

/** Every emitter is aimed: local +X points at `to`. */
function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'source', aim: true, loop: false, maxParticles: 16, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world', ...o,
  };
}
/** Sub emitter: fires once per carrier death, where it died. Listed after its parents (a sub listed first draws its
 * fresh particles one frame in the start colour, white). */
const sub = (o: Parameters<typeof em>[0]): Emitter => ({ ...em(o), sub: true });

/** Travel length (m) and time (s). */
const LEN = 2.2;
const RUN = 0.8;
const V = LEN / RUN;
/** Ballistic arc over a life `T`: up at `vy`, gravity `g`, apex `h` at mid-life, back at ground level at its end. */
const arc = (h: number, T: number) => ({ vy: (4 * h) / T, g: (8 * h) / T ** 2 });
/** Wave profile, front to back: launch delay (s; all move at V, so a delay is a fixed gap behind the crest and every
 * mass lands together on arrival), arc height, mass size. */
const PROFILE: [d: number, h: number, size: number][] = [
  [0, 0.44, 0.92],
  [0.08, 0.36, 0.8],
  [0.16, 0.28, 0.68],
  [0.24, 0.21, 0.56],
  [0.32, 0.15, 0.46],
  [0.4, 0.1, 0.36],
];
const WAKE = 14;

const build = (el: El): Emitter[] => {
  const { p, smoke } = LOOKS[el]!;
  const POP: [number, number][] = [[0, 0.3], [0.14, 1.12], [0.26, 1], [0.86, 1], [1, 0.55]];
  /** One profile mass layer riding the arc. */
  const mass = (id: string, i: number, scale: number, lift: number, g: Gradient, tex: 'puff' | 'crescent' = 'puff', rot = 0): Emitter => {
    const [d, h, size] = PROFILE[i]!;
    const a = arc(h + lift, RUN - d);
    return em({
      id, phase: 'travel', lifetime: RUN - d, size: size * scale, rotation: rot, velocity: [V, a.vy, 0], gravity: a.g,
      maxParticles: 1, bursts: [{ time: d, count: 1 }], colorOverLifetime: g, sizeOverLifetime: POP,
      render: { mode: 'billboard', texture: tex, blend: 'alpha', intensity: 1 },
    });
  };
  const wakeSubs = ['wake', 'wake_foam', 'embers', 'arcs', 'shards', 'rocks', 'drops', 'swirls'];
  const back = bandsAt([[0, p[2], 1], [0.12, p[1], 1], [0.9, p[1], 0.5], [0.95, p[1], 0]]);
  const body = bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.9, p[2], 0.5], [0.95, p[2], 0]]);
  const foam = bandsAt([[0, p[4], 1], [0.5, p[3], 1], [0.9, p[3], 0.5], [0.95, p[3], 0]]);
  return [
    // ---- Anticipation: a ring gathers in at the caster's feet; a small hump swells where the wave will rise.
    em({
      id: 'gather', phase: 'anticipation', lifetime: 0.2, size: 1.3,
      colorOverLifetime: bandsAt([[0, p[1], 0.8], [0.4, p[2], 1], [0.75, p[3], 1]]),
      sizeOverLifetime: [[0, 1.1], [1, 0.3]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'hump', phase: 'anticipation', lifetime: 0.22, size: 0.5, velocity: [0, 0.4, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[2], 1]]),
      sizeOverLifetime: [[0, 0.2], [1, 1]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // ---- Travel: ground carriers (invisible) leave the wake where they die; the tip one crashes at the far end.
    em({
      id: 'front', phase: 'travel', lifetime: [0.05, RUN - 0.04], size: 0.1, maxParticles: WAKE,
      bursts: [{ time: 0, count: WAKE }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[3], 0]]),
      subEmitters: wakeSubs.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    em({
      id: 'tip', phase: 'travel', lifetime: RUN, size: 0.1, maxParticles: 1, velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[3], 0]]),
      subEmitters: ['splat', 'crash_column', 'crash_flash_back', 'crash_flash', 'crash_curls', 'crash_spray', 'crash_foam'].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // The wave body, back to front so the crest draws on top: dark back band, body, foam cap per mass.
    ...[5, 4, 3, 2, 1, 0].flatMap((i) => [
      mass(`back_${i}`, i, 1.18, 0, back),
      mass(`body_${i}`, i, 1, 0.02, body),
      mass(`foam_${i}`, i, 0.42, 0.36 * PROFILE[i]![2], foam),
    ]),
    // The curl: a pale crescent leaning forward over the crest, on a darker one.
    mass('curl_back', 0, 1.02, 0.4, bandsAt([[0, p[2], 1], [0.15, p[1], 1], [0.9, p[1], 0.5], [0.95, p[1], 0]]), 'crescent', 40),
    mass('curl', 0, 0.86, 0.42, bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.9, p[3], 0.5], [0.95, p[3], 0]]), 'crescent', 40),
    // ---- Wake on the ground behind the crest (sub emitters of the carriers, under everything).
    sub({
      id: 'wake', lifetime: [0.75, 0.9], size: [0.75, 0.85], rotation: [-5, 5], maxParticles: 16,
      colorOverLifetime: bandsAt([[0, p[3], 0.9], [0.3, p[2], 0.8], [0.6, p[1], 0.55], [0.85, p[1], 0.25]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'wake_foam', lifetime: [0.6, 0.75], size: [0.22, 0.3], speed: [0.1, 0.3], rotation: [0, 360], maxParticles: 32,
      bursts: [{ time: 0.06, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 0.5, 0],
      colorOverLifetime: bandsAt([[0, p[4], 0.95], [0.3, smoke[0], 0.8], [0.65, smoke[1], 0.4]]),
      sizeOverLifetime: [[0, 0.3], [0.25, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Element life in the wake, one layer per element (transparent for the others).
    sub({
      id: 'embers', lifetime: [0.6, 0.85], size: [0.07, 0.1], speed: [0.3, 0.7], rotation: [0, 90], maxParticles: 48,
      bursts: [{ time: 0.02, count: 2 }, { time: 0.2, count: 1 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.5, 0],
      colorOverLifetime: only(el, 'fire', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.6, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'arcs', lifetime: [0.14, 0.2], size: [0.08, 0.1], speed: [3, 4.5], maxParticles: 64,
      bursts: [{ time: 0, count: 2 }, { time: 0.08, count: 2 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 2.2, 0],
      colorOverLifetime: only(el, 'lightning', bandsAt([[0, p[4], 1], [0.35, p[3], 0], [0.5, p[3], 1], [0.8, p[2], 1]])),
      render: { mode: 'stretched', stretch: 0.09, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'shards', lifetime: [0.7, 0.85], size: [0.16, 0.22], speed: [0.2, 0.5], rotation: [0, 360], maxParticles: 32,
      bursts: [{ time: 0.03, count: 2 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 0.25, 0],
      colorOverLifetime: only(el, 'ice', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.65, p[2], 1], [0.88, p[2], 0]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.3, 1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'rocks', lifetime: [0.55, 0.65], size: [0.12, 0.17], speed: [0.4, 0.8], rotation: [0, 360], maxParticles: 32,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 2.6, 0], gravity: 9,
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'drops', lifetime: [0.5, 0.62], size: [0.08, 0.11], speed: [0.6, 1.2], maxParticles: 48,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 3, 0], gravity: 9,
      colorOverLifetime: only(el, 'water', bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.7, p[2], 1]])),
      sizeOverLifetime: [[0, 1.2], [0.7, 1], [1, 0.4]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'swirls', lifetime: [0.5, 0.65], size: [0.3, 0.38], speed: [0.2, 0.4], rotation: [0, 360], maxParticles: 32,
      bursts: [{ time: 0.03, count: 2 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.2, 0],
      colorOverLifetime: only(el, 'wind', bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.8]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [1, 1.3]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    // ---- Impact: the crest crashes at the far end.
    sub({
      id: 'splat', lifetime: 0.7, size: 1.4, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.2, p[2], 0.85], [0.5, p[1], 0.5], [0.75, p[1], 0.2]]),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.3, 1], [1, 1.1]],
      render: { mode: 'horizontal', texture: 'puff', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // The crest slams down: a column of lobed masses thrown up out of the splash.
    sub({
      id: 'crash_column', lifetime: [0.42, 0.5], size: [0.5, 0.62], speed: [0.2, 0.5], rotation: [0, 360], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.12 }, velocity: [0, 2.6, 0], gravity: 6,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 1], [0.85, p[2], 0]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [1, 0.5]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'crash_flash_back', lifetime: 0.13, size: 1.45, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.55, p[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.7]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'crash_flash', lifetime: 0.13, size: 1.2, rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.55, p[3], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.7]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'crash_curls', lifetime: [0.45, 0.55], size: [0.42, 0.52], speed: [1.6, 2.4], rotation: [0, 360], maxParticles: 8,
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 0.15 }, velocity: [0, 1.8, 0], gravity: 5,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1], [0.85, p[2], 0]]),
      sizeOverLifetime: [[0, 0.4], [0.15, 1.1], [1, 0.6]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'crash_spray', lifetime: [0.5, 0.6], size: [0.1, 0.13], speed: [0.8, 1.6], maxParticles: 12,
      bursts: [{ time: 0.02, count: 10 }], shape: { type: 'sphere', radius: 0.2 }, velocity: [0, 3.8, 0], gravity: 9,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'crash_foam', lifetime: [0.8, 1], size: [0.42, 0.5], speed: [0.3, 0.6], rotation: [0, 360], maxParticles: 6,
      bursts: [{ time: 0.08, count: 4 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 0.7, 0],
      colorOverLifetime: bandsAt([[0, p[3], 0.95], [0.25, smoke[0], 0.85], [0.6, smoke[1], 0.5], [0.85, smoke[1], 0.2]]),
      sizeOverLifetime: [[0, 0.3], [0.2, 1], [0.7, 1.15], [1, 0.4]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'line_wave/wave',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.9,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.2 },
    { name: 'travel', start: 0.2, end: 0.2 + RUN },
    { name: 'impact', start: 0.2 + RUN, end: 1.2 },
    { name: 'linger', start: 1.2, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 1.9 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: Object.fromEntries((Object.keys(LOOKS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  emitters: build('water'),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.12, frequency: 18, seconds: 0.3 }] },
});
