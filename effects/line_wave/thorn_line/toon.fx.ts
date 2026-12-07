// line_wave/thorn_line, toon (earth, nature; damage): thorns burst out of the ground one after another along a line from
// the caster. Anticipation: a hard ring pops at the caster's feet and pebbles hop. Travel: a bright head (the hit edge)
// runs forward over a dark backing; at every spot it passes a vine scar tears the ground (a dark lip under a body band)
// and a clump of three thorns bursts up in turn, left, centre, right (dark outline, saturated body, pale core, each its
// own concentric shell), with the element's own debris: earth throws rock chips and a lobed dust puff, nature sheds
// leaves and a spore puff. Impact: at the far end the head bursts in a six-ray flash, a ring snaps out and a tall fan of
// big thorns erupts. Linger and dissipation: the thorns sink back into the ground in the order they rose, the scar fades
// last, in steps.
// One look, recoloured per element (taxonomy/element.yaml ramps); the debris layers show only for their own element.
// Placement: every clump sits where a head carrier dies (sub emitters on death); carriers share one speed and differ in
// lifetime (one per even stratum of the line), so each clump fires exactly as the front passes it. Forward is local +X (aimed at `to`).
// Shells: every band of a thorn or a puff shares one fixed velocity, rotation and point origin, so the billboards scale
// about one centre and stay concentric. Numbers are art, tuned by eye on the factory renders; none is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type Look = { p: Palette; puff: readonly [string, string] };
/** taxonomy/element.yaml ramps, dark to light; puff pair (light, dark), lower in saturation than the thorns. */
const LOOKS: Record<string, Look> = {
  earth: { p: ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'], puff: ['#a8916e', '#83704f'] },
  nature: { p: ['#0c2810', '#2a6a22', '#5ab83a', '#b4e68a', '#f0ffd8'], puff: ['#9cc488', '#6f9a5e'] },
};
type El = keyof typeof LOOKS;
/** textures/toon/leaf.png: a pointed leaf, lit above the midrib and shaded below (its own dark edge). */
const LEAF = { file: 'textures/toon/leaf.png' } as const;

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
/** Sub emitter: fires once per head death, where the head died. Listed after its parents. */
const sub = (o: Parameters<typeof em>[0]): Emitter => {
  const e = em(o);
  delete e.phase;
  return { ...e, sub: true };
};

/** Line length (m) and travel time (s): the head runs from the caster to the far end at a constant speed. */
const LEN = 2.2;
const RUN = 0.6;
const V = LEN / RUN;
const HEADS = 9;

/** Thorn arc: up at v0 under gravity g, apex (full height) after `apex` s, back at the ground after twice that. */
const arc = (apex: number, height: number) => ({ v0: (2 * height) / apex, g: (2 * height) / apex ** 2 });
/** Thorn shape over life: pops past full size, settles, holds, shrinks away over the last frames. */
const THORN_SIZE: [number, number][] = [[0, 0.2], [0.07, 1.25], [0.16, 1], [0.8, 0.95], [1, 0.3]];

type Thorn = { life: number; rot: number; size: number; t: number; a: { v0: number; g: number } };

const build = (el: El): Emitter[] => {
  const { p, puff } = LOOKS[el]!;
  /** One thorn: dark outline, saturated body, pale core, all from one centre. */
  const thorn = (id: string, s: Thorn, maxParticles = 16): Emitter[] => {
    const band = (suffix: string, k: number, g: Gradient): Emitter => sub({
      id: `${id}${suffix}`, lifetime: s.life, size: s.size * k, rotation: s.rot, maxParticles,
      bursts: [{ time: s.t, count: 1 }], velocity: [0, s.a.v0, 0], gravity: s.a.g,
      colorOverLifetime: g, sizeOverLifetime: THORN_SIZE,
      render: { mode: 'billboard', texture: 'streak', blend: 'alpha', intensity: 1 },
    });
    return [
      band('_o', 1, bandsAt([[0, p[1], 1], [0.15, p[0], 1], [0.8, p[0], 0.8], [0.9, p[0], 0.4]])),
      band('', 0.76, bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.6, p[1], 1], [0.88, p[1], 0.5]])),
      band('_core', 0.38, bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.7, p[2], 1], [0.88, p[2], 0.5]])),
    ];
  };
  const clump = [
    'scar_back', 'scar', 'puff_o', 'puff',
    'th_l_o', 'th_l', 'th_l_core', 'th_c_o', 'th_c', 'th_c_core', 'th_r_o', 'th_r', 'th_r_core', 'rocks', 'leaves',
  ];
  return [
    // ---- Anticipation: a ring pops at the caster's feet, pebbles hop.
    em({
      id: 'pre_ring', phase: 'anticipation', lifetime: 0.22, size: 1.0,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.35, p[2], 1], [0.7, p[1], 0.6]]),
      sizeOverLifetime: [[0, 0.2], [0.35, 1.1], [1, 1.2]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    em({
      id: 'pre_pebbles', phase: 'anticipation', lifetime: [0.2, 0.26], size: [0.07, 0.1], speed: [0.4, 0.8], maxParticles: 8,
      bursts: [{ time: 0.01, count: 6 }], shape: { type: 'sphere', radius: 0.28 }, velocity: [0, 1.5, 0], gravity: 12,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.6, p[1], 1]]),
      sizeOverLifetime: [[0, 1], [0.8, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    }),
    // The running head on a darker backing (it reads on the light background too).
    em({
      id: 'head_back', phase: 'travel', lifetime: [0.04, RUN - 0.03], size: 0.52, maxParticles: HEADS, rotation: [0, 60],
      bursts: [{ time: 0, count: HEADS }], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[1], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // The running heads, spread evenly along the line (one per stratum, so clumps never bunch or leave a gap): bright
    // flashes moving together; each dies at its own point and a clump bursts there.
    ...Array.from({ length: HEADS }, (_, k): Emitter => em({
      id: `head_${k}`, phase: 'travel', lifetime: [(RUN * (k + 0.2)) / HEADS, (RUN * (k + 0.9)) / HEADS], size: 0.38,
      maxParticles: 1, rotation: [0, 60], velocity: [V, 0, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1]],
      subEmitters: clump.map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    })),
    // The tip head: dies exactly at the far end and fires the impact.
    em({
      id: 'tip', phase: 'travel', lifetime: RUN, size: 0.46, rotation: [0, 0], velocity: [V, 0, 0], maxParticles: 1,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 1.3], [0.2, 1], [1, 1.15]],
      subEmitters: [
        'scar_back', 'scar', 'puff_o', 'puff', 'rocks', 'leaves', 'tip_ring',
        'tip_l_o', 'tip_l', 'tip_l_core', 'tip_r_o', 'tip_r', 'tip_r_core', 'tip_c_o', 'tip_c', 'tip_c_core',
        'tip_flash_back', 'tip_flash',
      ].map((emitter) => ({ trigger: 'death' as const, emitter })),
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    // ---- Each clump: a torn scar along the line (dark lip under a body band; under everything, fades last).
    sub({
      id: 'scar_back', lifetime: [1.35, 1.45], size: [0.72, 0.82], rotation: [-18, 18], maxParticles: 20,
      colorOverLifetime: bandsAt([[0, p[0], 0.95], [0.6, p[0], 0.7], [0.82, p[0], 0.3], [0.94, p[0], 0]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.1], [0.15, 1], [1, 0.96]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    sub({
      id: 'scar', lifetime: [1.05, 1.15], size: [0.5, 0.58], rotation: [-18, 18], maxParticles: 20,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.12, p[2], 1], [0.5, p[1], 1], [0.82, p[1], 0.4]]),
      sizeOverLifetime: [[0, 0.3], [0.06, 1.15], [0.15, 1], [0.75, 0.9], [1, 0.55]],
      render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
    }),
    // A lobed puff (dust or spores) over a dark shell, kicked up as the thorns break the ground.
    sub({
      id: 'puff_o', lifetime: 0.75, size: 0.4, rotation: 30, maxParticles: 20,
      bursts: [{ time: 0.04, count: 1 }], velocity: [0, 0.5, 0],
      colorOverLifetime: bandsAt([[0, p[0], 0.8], [0.5, p[0], 0.55], [0.78, p[0], 0.22]]),
      sizeOverLifetime: [[0, 0.25], [0.2, 0.9], [0.7, 1.15], [1, 0.45]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'puff', lifetime: 0.75, size: 0.33, rotation: 30, maxParticles: 20,
      bursts: [{ time: 0.04, count: 1 }], velocity: [0, 0.5, 0],
      colorOverLifetime: bandsAt([[0, puff[0], 0.95], [0.45, puff[1], 0.75], [0.78, puff[1], 0.3]]),
      sizeOverLifetime: [[0, 0.25], [0.2, 0.9], [0.7, 1.15], [1, 0.45]],
      render: { mode: 'billboard', texture: 'puff', blend: 'alpha', intensity: 1 },
    }),
    // Three thorns per clump, bursting up one after another (left, centre, right) and sinking back.
    ...thorn('th_l', { life: 0.86, rot: -120, size: 0.62, t: 0, a: arc(0.43, 0.18) }),
    ...thorn('th_c', { life: 0.9, rot: -90, size: 0.86, t: 0.05, a: arc(0.45, 0.26) }),
    ...thorn('th_r', { life: 0.84, rot: -60, size: 0.56, t: 0.1, a: arc(0.42, 0.16) }),
    // Element debris, one layer per element (transparent for the other).
    sub({
      id: 'rocks', lifetime: [0.6, 0.72], size: [0.11, 0.15], speed: [0.5, 1.0], rotation: [0, 360], maxParticles: 40,
      bursts: [{ time: 0, count: 2 }], shape: { type: 'sphere', radius: 0.08 }, velocity: [0, 3.0, 0], gravity: 9,
      colorOverLifetime: only(el, 'earth', bandsAt([[0, p[2], 1], [0.35, p[1], 1], [0.7, p[0], 1]])),
      sizeOverLifetime: [[0, 1], [0.85, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: 'star', blend: 'alpha', intensity: 1 },
    }),
    sub({
      id: 'leaves', lifetime: [0.7, 0.85], size: [0.2, 0.26], speed: [0.4, 0.8], rotation: [0, 360], maxParticles: 40,
      bursts: [{ time: 0.06, count: 2 }], shape: { type: 'sphere', radius: 0.1 }, velocity: [0, 1.6, 0], gravity: 2.5,
      colorOverLifetime: only(el, 'nature', bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]])),
      sizeOverLifetime: [[0, 0.4], [0.12, 1.15], [0.25, 1], [0.85, 1], [1, 0.3]],
      render: { mode: 'billboard', texture: LEAF, blend: 'alpha', intensity: 1 },
    }),
    // ---- Impact at the far end: a ring snaps out, a fan of big thorns erupts, a six-ray flash.
    sub({
      id: 'tip_ring', lifetime: 0.42, size: 1.35,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 0.9], [0.8, p[1], 0.4]]),
      sizeOverLifetime: [[0, 0.2], [0.25, 1.1], [0.5, 1], [1, 1.05]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1, order: -1 },
    }),
    ...thorn('tip_l', { life: 0.96, rot: -128, size: 0.72, t: 0, a: arc(0.48, 0.2) }, 1),
    ...thorn('tip_r', { life: 0.96, rot: -52, size: 0.72, t: 0.03, a: arc(0.48, 0.2) }, 1),
    ...thorn('tip_c', { life: 1.04, rot: -90, size: 1.0, t: 0.06, a: arc(0.52, 0.3) }, 1),
    sub({
      id: 'tip_flash_back', lifetime: 0.14, size: 1.5, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[1], 1], [0.5, p[1], 0.8]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
    sub({
      id: 'tip_flash', lifetime: 0.14, size: 1.25, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]),
      sizeOverLifetime: [[0, 0.6], [0.35, 1.1], [1, 0.8]],
      render: { mode: 'billboard', texture: 'flash', blend: 'alpha', intensity: 1, order: 1 },
    }),
  ];
};

const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'line_wave/thorn_line',
  style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 2.0,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: 0.18 },
    { name: 'travel', start: 0.18, end: 0.18 + RUN },
    { name: 'impact', start: 0.18 + RUN, end: 1.0 },
    { name: 'linger', start: 1.0, end: 1.5 },
    { name: 'dissipation', start: 1.5, end: 2.0 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: Object.fromEntries((Object.keys(LOOKS) as El[]).map((k) => [k, { gradients: grads(k) }])),
  emitters: build('earth'),
  rigView: 'elevated',
  feel: { shake: [{ phase: 'impact', amplitude: 0.1, frequency: 20, seconds: 0.28 }] },
});
