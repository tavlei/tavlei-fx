// cone/spore, toon (nature, poison; damage tier): spore clouds blown forward in a wedge that bloom and hang in the air.
// Intro: a lobed puff pops at the mouth. Loop: a short pale plume at the mouth (the brightest value) shoots small spore
// pellets forward; each pellet flies out fast, then bursts into a lobed spore cloud with a scale pop, and the cloud hangs
// almost still, drifting a little forward and up, before it shrinks away. Pellets that fly further bloom into bigger
// clouds, so the clouds fill a clear wedge whose width shows the reach. Each cloud is a dark outline band under a
// saturated body band under a pale highlight lobe, stepping down in value as it hangs. Spore motes drift through the
// clouds; nature adds tumbling leaf crescents, poison rising bubbles. Outro: the mouth stops and the last clouds hang
// and shrink out. Everything is alpha with hard masks, so it holds on the light background. Forward is local +X (aimed
// at `to`). Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Clouds are fired by their pellets (`subEmitters` on death), so each cloud is born where its pellet stopped; the three
// bands of a cloud share its spawn point, size rule and rotation, so the outline shows round every lobe.
import { defineEffect } from '../../../spec/src/dsl';
import type { Curve, Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'nature' | 'poison';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  nature: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'],
  poison: ['#142408', '#3f7a14', '#8cd41f', '#d2f060', '#fafde0'],
};

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** A flavour layer: shown only for its element, zero alpha for the rest. */
const only = (el: El, mine: El, g: Gradient): Gradient => (el === mine ? g : g.map((k) => ({ ...k, a: 0 })));

const INTRO = 0.2;
const LOOP_END = 3.0;
const END = 3.4;
/** Every emitter is aimed: local +X points at `to`. */
const at = { anchor: 'source' as const, aim: true, space: 'world' as const };
/** Pellet forward speed (m/s): a pellet of life L blooms about PELLET * L in front of the mouth. */
const PELLET = 3.9;
/** Cloud: pop in past full size, hang (slow swell), shrink away over the last fifth of its life. */
const CLOUD_POP: Curve = [[0, 0.2], [0.07, 1.2], [0.14, 0.9], [0.22, 1.0], [0.74, 1.08], [0.86, 0.85], [1, 0]];
const HI_POP: Curve = [[0, 0.2], [0.07, 1.2], [0.14, 0.9], [0.22, 1.0], [0.5, 0.95], [0.66, 0.5], [0.72, 0]];

const puff = (order?: number) => ({ mode: 'billboard' as const, texture: 'puff' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });

const em = (o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter => ({
  ...at, loop: false, maxParticles: 4, speed: 0, rate: 0, bursts: [], shape: { type: 'point' }, ...o,
});

/** Pellet groups: id, pellet life, emission rate, cloud size, cloud rotation, cloud life. Further pellets, bigger clouds. */
const GROUPS: [id: string, life: [number, number], rate: number, size: number, rot: number, cloudLife: number][] = [
  ['near', [0.08, 0.1], 4, 0.44, 15, 0.8],
  ['mid', [0.17, 0.2], 4, 0.62, 75, 0.88],
  ['far', [0.27, 0.3], 4, 0.8, 140, 0.94],
];

/** The loop streams also run through the intro (copies `<id>_i`), so the first frame is already a full stream. */
const withIntro = (list: Emitter[]): Emitter[] => [
  ...list.filter((e) => e.phase === 'loop').map((e) => ({ ...e, id: `${e.id}_i`, phase: 'intro' as const, loop: false })),
  ...list,
];

const build = (el: El): Emitter[] => {
  const p = RAMPS[el];
  const out: Emitter[] = [];
  // Clouds, back to front by group (far clouds first, so nearer clouds sit over them).
  for (const [id, life, rate, size, rot, cl] of [...GROUPS].reverse()) {
    const subs = [`${id}_ol`, `${id}_cloud`, `${id}_hi`];
    out.push(
      em({
        // The pellet: a small pale spore streak shooting out, spreading sideways into the wedge.
        id: `${id}_pellet`, phase: 'loop', loop: true, maxParticles: 6, rate, bursts: [{ time: 0, count: 1 }],
        lifetime: life, speed: [1.4, 2.3], size: 0.09, shape: { type: 'sphere', radius: 0.04 }, velocity: [PELLET, 0, 0],
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1], [1, 0.8]],
        subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
        render: { mode: 'stretched', stretch: 0.025, texture: 'disc', blend: 'alpha', intensity: 1 },
      }),
      em({
        id: subs[0]!, sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: cl, size: size * 1.2, rotation: rot,
        velocity: [0.24, 0.14, 0], sizeOverLifetime: CLOUD_POP,
        colorOverLifetime: bandsAt([[0, p[0], 1]]), render: puff(),
      }),
      em({
        id: subs[1]!, sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: cl, size, rotation: rot,
        velocity: [0.24, 0.14, 0], sizeOverLifetime: CLOUD_POP,
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.06, p[3], 1], [0.16, p[2], 1], [0.62, p[1], 1]]), render: puff(),
      }),
      em({
        id: subs[2]!, sub: true, maxParticles: 8, bursts: [{ time: 0, count: 1 }], lifetime: cl, size: size * 0.52,
        rotation: rot + 55, velocity: [0.24, 0.14, 0], sizeOverLifetime: HI_POP,
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1]]), render: puff(),
      }),
    );
  }
  out.push(
    // Spore motes: tiny pale dots wandering through the clouds.
    em({
      id: 'motes', phase: 'loop', loop: true, maxParticles: 30, rate: 22, lifetime: [0.7, 0.9], size: [0.05, 0.08],
      speed: [0.6, 1.2], shape: { type: 'sphere', radius: 0.1 }, velocity: [1.35, 0.2, 0],
      noise: { strength: 0.9, frequency: 1.6, scrollSpeed: 0.8, octaves: 1 },
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.3], [0.15, 1.1], [0.75, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Nature: leaf crescents tumble forward through the wedge.
    em({
      id: 'leaf', phase: 'loop', loop: true, maxParticles: 12, rate: 8, lifetime: [0.8, 0.95], size: [0.15, 0.2],
      speed: [0.6, 1.1], rotation: [0, 360], shape: { type: 'sphere', radius: 0.1 }, velocity: [1.25, 0.15, 0],
      noise: { strength: 0.7, frequency: 1.2, scrollSpeed: 1, octaves: 1 },
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.4, p[2], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.15, 1.15], [0.8, 1], [1, 0]],
      render: { mode: 'billboard', texture: 'crescent', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Poison: small bubbles rise out of the clouds.
    em({
      id: 'bubble', phase: 'loop', loop: true, maxParticles: 12, rate: 9, lifetime: [0.8, 1.0], size: [0.11, 0.16],
      speed: [0.5, 1.0], shape: { type: 'sphere', radius: 0.1 }, velocity: [1.1, 0.55, 0],
      colorOverLifetime: only(el, 'poison', bandsAt([[0, p[4], 1], [0.35, p[3], 1]])),
      sizeOverLifetime: [[0, 0.3], [0.2, 1.1], [0.8, 1], [0.9, 1.25], [1, 0]],
      render: { mode: 'billboard', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // Mouth plume: a dark-edged pale tongue at the mouth, the brightest value of the effect.
    em({
      id: 'mouth_ol', phase: 'loop', loop: true, maxParticles: 16, rate: 40, bursts: [{ time: 0, count: 3 }], lifetime: [0.2, 0.22],
      speed: [0.15, 0.35], size: 0.36, rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, velocity: [2.0, 0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]), sizeOverLifetime: [[0, 0.45], [0.3, 1], [0.7, 0.9], [1, 0]], render: puff(2),
    }),
    em({
      id: 'mouth', phase: 'loop', loop: true, maxParticles: 16, rate: 40, bursts: [{ time: 0, count: 3 }], lifetime: [0.18, 0.2],
      speed: [0.15, 0.35], size: 0.29, rotation: [0, 360], shape: { type: 'sphere', radius: 0.03 }, velocity: [2.0, 0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.45, p[3], 1]]), sizeOverLifetime: [[0, 0.45], [0.3, 1], [0.7, 0.85], [1, 0]],
      render: puff(2),
    }),
    // Intro: a lobed puff overshoots at the mouth as the first pellets leave.
    em({
      id: 'pop_back', phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.26, size: 0.95, rotation: 20,
      velocity: [1.4, 0, 0], colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff(2),
    }),
    em({
      id: 'pop', phase: 'intro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.26, size: 0.76, rotation: 20,
      velocity: [1.4, 0, 0], colorOverLifetime: bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.7, p[2], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.3, 1.15], [0.6, 0.85], [1, 0]], render: puff(2),
    }),
    // Outro: the mouth coughs out one last small cloud that drifts off and shrinks.
    em({
      id: 'last_ol', phase: 'outro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.5, size: 0.62, rotation: 100,
      velocity: [0.9, 0.2, 0], colorOverLifetime: bandsAt([[0, p[0], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.05], [0.6, 0.9], [1, 0]], render: puff(2),
    }),
    em({
      id: 'last', phase: 'outro', maxParticles: 1, bursts: [{ time: 0, count: 1 }], lifetime: 0.5, size: 0.52, rotation: 100,
      velocity: [0.9, 0.2, 0], colorOverLifetime: bandsAt([[0, p[2], 1], [0.5, p[1], 1]]),
      sizeOverLifetime: [[0, 0.5], [0.2, 1.05], [0.6, 0.9], [1, 0]], render: puff(2),
    }),
  );
  return withIntro(out);
};

const ELS: El[] = ['nature', 'poison'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'cone/spore',
  style: 'toon',
  taxonomy: { role: 'cone', attach: ['caster', 'direction'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: END,
  seed: 1,
  phases: [
    { name: 'intro', start: 0, end: INTRO },
    { name: 'loop', start: INTRO, end: LOOP_END },
    { name: 'outro', start: LOOP_END, end: END },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('nature'),
});
