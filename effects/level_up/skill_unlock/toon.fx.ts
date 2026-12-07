// level_up/skill_unlock, toon (arcane, neutral; damage tier): a ring of glyphs closes around the player and flashes as a
// new skill opens. Anticipation: a hard ground ring with a dark back band pops open wide and pinches in, six glyphs
// (star runes: dark outline band, mid body, light core) pop in on a wide circle at chest height, spin and close in on
// the player, while motes streak inward (arcane adds crescent ribbons whirling round the chest). Impact: the glyphs
// flash white and pop, a near-white six-ray flash over a darker backing burst at the chest, a ground ring snaps out,
// and the unlocked skill pops in over the head with overshoot: a fat star in three bands (outline, body, core) inside a
// ring. Hold: star sparks spray up and fall (arcane adds a sparkle field and crescent ribbons that drift down), a halo
// ring rises up the body. Dissipation: the skill star steps down in value and shrinks away; a low ground glow goes last.
// Numbers are art, tuned by eye on the factory renders; none is a target.
//
// Parts above the ground are fired by invisible carriers (`carry`) at their centres: glyphs, flash and the skill star
// centre on the body, not on the anchor at the feet.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
type El = 'arcane' | 'neutral';
/** taxonomy/element.yaml ramps, dark to light. */
const RAMPS: Record<El, Palette> = {
  arcane: ['#1c1048', '#6a2ec8', '#c04adc', '#f09af0', '#fff2ff'],
  neutral: ['#26262b', '#6b6b73', '#a8a8b0', '#dcdce0', '#fafafc'],
};
/** Neutral's light end is near the light rig sky, so its bands sit one step darker (judgment): the same greys between
 * the ramp's stops, the white core kept. */
const BANDS: Record<El, Palette> = {
  arcane: RAMPS.arcane,
  neutral: ['#26262b', '#4c4c54', '#8a8a92', '#c2c2c8', '#fafafc'],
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

const HIT = 0.55; // impact: the glyphs meet and flash
const DUR = 2.0;
const CY = 1.0; // chest height: the glyph ring and the flash
const SY = 2.1; // the skill star over the head
const CL = 0.04; // carrier life (two steps)

/** An invisible carrier that flies to `at` and fires `subs` there, once per burst time (phase-relative). */
const carrier = (id: string, phase: string, times: number[], at: [number, number, number], subs: string[]): Emitter => em({
  id, phase: phase as Emitter['phase'], lifetime: CL, size: 0.01, maxParticles: 3,
  bursts: times.map((time) => ({ time, count: 1 })), velocity: carry(at, CL),
  subEmitters: subs.map((emitter) => ({ trigger: 'death' as const, emitter })),
  render: R('disc'),
});

/** Glyph ring: six slots on a circle, radius GR0 at birth, closing to about GR1 at the hit. */
const SLOTS = 6;
const GR0 = 1.75;
const GR1 = 0.62;
const GLYPH_LIFE = HIT - 0.04 + 0.16; // closes in during the anticipation, flashes and pops at the hit
const CLOSE = (GR0 - GR1) / (HIT - 0.04);
/** Pop in with overshoot, hold while closing, flash-pop at the hit, shrink away. */
const h = (HIT - 0.04) / GLYPH_LIFE;
const GLYPH_POP: [number, number][] = [[0, 0.1], [0.08, 1.35], [0.15, 0.9], [0.22, 1.05], [0.3, 1], [h, 0.9], [h + 0.06, 1.55], [1, 0]];
/** Skill star: pops in past full size, wobbles, holds, then shrinks away. */
const STAR_POP: [number, number][] = [[0, 0.1], [0.06, 1.4], [0.12, 0.85], [0.18, 1.08], [0.25, 1], [0.7, 1], [0.85, 0.75], [1, 0]];
const STAR_LIFE = DUR - HIT - 0.05;

const build = (el: El): Emitter[] => {
  const p = BANDS[el];
  const ol = p[0];
  const gh = (k: number): Emitter[] => {
    const a = (k / SLOTS) * Math.PI * 2 + 0.3;
    const dir: [number, number, number] = [Math.cos(a), 0, Math.sin(a)];
    const at: [number, number, number] = [dir[0] * GR0, CY, dir[2] * GR0];
    const v: [number, number, number] = [-dir[0] * CLOSE, 0, -dir[2] * CLOSE];
    const subs = [`glyph${k}_ol`, `glyph${k}`, `glyph${k}_core`];
    const rot = k * 37;
    return [
      carrier(`glyph${k}_seed`, 'anticipation', [0.02 + k * 0.015], at, subs),
      em({
        id: subs[0]!, sub: true, lifetime: GLYPH_LIFE, size: 0.62, rotation: rot, velocity: v,
        colorOverLifetime: bandsAt([[0, ol, 1], [h + 0.06, p[1], 1]]), sizeOverLifetime: GLYPH_POP, render: R('star', 2),
      }),
      em({
        id: subs[1]!, sub: true, lifetime: GLYPH_LIFE, size: 0.46, rotation: rot, velocity: v,
        colorOverLifetime: bandsAt([[0, p[4], 1], [0.08, p[2], 1], [h, p[4], 1], [h + 0.06, p[3], 1]]),
        sizeOverLifetime: GLYPH_POP, render: R('star', 3),
      }),
      em({
        id: subs[2]!, sub: true, lifetime: GLYPH_LIFE, size: 0.2, rotation: rot, velocity: v,
        colorOverLifetime: bandsAt([[0, p[4], 1], [h, '#ffffff', 1], [h + 0.06, p[4], 1]]),
        sizeOverLifetime: GLYPH_POP, render: R('disc', 4),
      }),
    ];
  };
  return [
    // ---- Ground: a low glow decal that goes last, the closing ring, the impact ring.
    em({
      id: 'decal', phase: 'impact', lifetime: DUR - HIT, size: 2.4,
      colorOverLifetime: bandsAt([[0, p[2], 0.3], [0.3, p[1], 0.22], [0.65, p[1], 0.12]]),
      sizeOverLifetime: [[0, 0.3], [0.08, 1.08], [0.15, 1], [0.75, 0.9], [1, 0.3]], render: FLATR('disc', -3),
    }),
    em({
      id: 'circle_back', phase: 'anticipation', lifetime: HIT + 0.04, size: 3.75,
      colorOverLifetime: bandsAt([[0, ol, 0.95]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.2, 1.0], [0.92, 0.42], [1, 0.3]], render: FLATR('ring_hard', -2),
    }),
    em({
      id: 'circle', phase: 'anticipation', lifetime: HIT + 0.04, size: 3.55,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.15, p[2], 1], [0.7, p[3], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.1], [0.2, 1.0], [0.92, 0.42], [1, 0.3]], render: FLATR('ring_hard', -2),
    }),
    em({
      id: 'ring_back', phase: 'impact', lifetime: 0.5, size: 4.2,
      colorOverLifetime: bandsAt([[0, ol, 1], [0.55, ol, 0.6], [0.8, ol, 0.3]]),
      sizeOverLifetime: [[0, 0.15], [0.3, 0.85], [1, 1]], render: FLATR('ring_hard', -1),
    }),
    em({
      id: 'ring', phase: 'impact', lifetime: 0.5, size: 4.0,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.25, p[3], 1], [0.55, p[2], 0.8], [0.8, p[2], 0.4]]),
      sizeOverLifetime: [[0, 0.15], [0.3, 0.85], [1, 1]], render: FLATR('ring_hard', -1),
    }),
    // ---- Anticipation: motes streak in to the chest; arcane ribbons whirl round it; the glyphs close in.
    carrier('in_seed', 'anticipation', [0, 0.12, 0.24, 0.36], [0, CY, 0], ['streak_in']),
    em({
      id: 'streak_in', sub: true, maxParticles: 40, lifetime: 0.26, size: [0.1, 0.15], speed: -5.5,
      bursts: [{ time: 0, count: 7 }], shape: { type: 'sphere', radius: 1.6 },
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[3], 1], [0.75, p[4], 1]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1], [0.8, 0.8], [1, 0]],
      render: { mode: 'stretched', stretch: 0.06, texture: 'streak', blend: 'alpha', intensity: 1, order: 1 },
    }),
    ...[0, 1, 2, 3].flatMap((k) => {
      const subs = [`ribbon${k}_back`, `ribbon${k}`];
      const size = 1.6 - k * 0.2;
      return [
        carrier(`ribbon${k}_seed`, 'anticipation', [0.06 + k * 0.1], [0, CY, 0], subs),
        em({
          id: subs[0], sub: true, lifetime: 0.24, size: size + 0.16, rotation: k * 95,
          colorOverLifetime: only(el, 'arcane', bandsAt([[0, ol, 1], [0.7, ol, 0.7]])),
          sizeOverLifetime: [[0, 1.1], [0.5, 0.75], [1, 0.2]], render: R('crescent', 1),
        }),
        em({
          id: subs[1], sub: true, lifetime: 0.24, size, rotation: k * 95,
          colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[2], 1], [0.35, p[3], 1], [0.7, p[4], 1]])),
          sizeOverLifetime: [[0, 1.1], [0.5, 0.75], [1, 0.2]], render: R('crescent', 2),
        }),
      ];
    }),
    ...Array.from({ length: SLOTS }, (_, k) => gh(k)).flat(),
    // ---- Impact: the flash at the chest, then the skill star pops in over the head inside a ring.
    carrier('flash_seed', 'impact', [0], [0, CY, 0], ['flash_back', 'flash']),
    em({
      id: 'flash_back', sub: true, lifetime: 0.2, size: 3.6, rotation: 15,
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.4, p[1], 0.9], [0.75, p[0], 0.5]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.7]], render: R('flash', 6),
    }),
    em({
      id: 'flash', sub: true, lifetime: 0.15, size: 2.8, rotation: 15,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.4, p[4], 1], [0.75, p[3], 0.6]]),
      sizeOverLifetime: [[0, 0.5], [0.3, 1.1], [1, 0.6]], render: R('flash', 7),
    }),
    carrier('star_seed', 'impact', [0.04], [0, SY, 0], ['halo_back', 'halo', 'star_ol', 'star', 'star_core']),
    em({
      id: 'halo_back', sub: true, lifetime: STAR_LIFE, size: 1.3,
      colorOverLifetime: bandsAt([[0, ol, 1], [0.75, ol, 0.8]]), sizeOverLifetime: STAR_POP, render: R('ring_hard', 8),
    }),
    em({
      id: 'halo', sub: true, lifetime: STAR_LIFE, size: 1.2,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.08, p[3], 1], [0.6, p[2], 1]]), sizeOverLifetime: STAR_POP, render: R('ring_hard', 8),
    }),
    em({
      id: 'star_ol', sub: true, lifetime: STAR_LIFE, size: 1.02,
      colorOverLifetime: bandsAt([[0, ol, 1]]), sizeOverLifetime: STAR_POP, render: R('star', 9),
    }),
    em({
      id: 'star', sub: true, lifetime: STAR_LIFE, size: 0.82,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.06, p[2], 1], [0.7, p[1], 1]]), sizeOverLifetime: STAR_POP, render: R('star', 10),
    }),
    em({
      id: 'star_core', sub: true, lifetime: STAR_LIFE, size: 0.4,
      colorOverLifetime: bandsAt([[0, '#ffffff', 1], [0.06, p[4], 1], [0.7, p[3], 1]]), sizeOverLifetime: STAR_POP, render: R('star', 10),
    }),
    // ---- Hold: star sparks spray up from the chest and fall; a halo ring rises up the body.
    carrier('spark_seed', 'impact', [0.02], [0, CY, 0], ['sparks']),
    em({
      id: 'sparks', sub: true, maxParticles: 24, lifetime: [0.8, 1.1], size: [0.12, 0.2], speed: [1.0, 1.6], rotation: [-30, 30],
      bursts: [{ time: 0, count: 18 }], shape: { type: 'sphere', radius: 0.3 }, velocity: [0, 1.7, 0], gravity: 4,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.3, p[3], 1], [0.6, p[2], 1], [0.82, p[1], 1]]),
      sizeOverLifetime: [[0, 0.3], [0.1, 1.25], [0.25, 1], [0.8, 0.8], [1, 0]], render: R('star', 5),
    }),
    em({
      id: 'rise_back', phase: 'hold', lifetime: 0.6, size: 1.75, velocity: [0, 2.6, 0],
      colorOverLifetime: bandsAt([[0, ol, 0.9], [0.6, ol, 0.5]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.35, 1], [1, 0.5]], render: FLATR('ring_hard', 0),
    }),
    em({
      id: 'rise', phase: 'hold', lifetime: 0.6, size: 1.62, velocity: [0, 2.6, 0],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.6, p[2], 0.7]]),
      sizeOverLifetime: [[0, 0.4], [0.2, 1.1], [0.35, 1], [1, 0.5]], render: FLATR('ring_hard', 0),
    }),
    // Arcane: a sparkle field twinkles round the body and crescent ribbons drift down.
    em({
      id: 'sparkle', phase: 'hold', maxParticles: 30, lifetime: [0.4, 0.6], size: [0.08, 0.13], rate: 30, rotation: [0, 45],
      bursts: [{ time: 0, count: 6 }], shape: { type: 'sphere', radius: 1.0 }, velocity: [0, 1.0 + 0.3, 0],
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[4], 1], [0.4, p[3], 1], [0.75, p[2], 1]])),
      sizeOverLifetime: [[0, 0], [0.15, 1.3], [0.3, 1], [1, 0]], render: R('star', 5),
    }),
    carrier('drift_seed', 'impact', [0.06], [0, SY - 0.3, 0], ['ribbon_drift']),
    em({
      id: 'ribbon_drift', sub: true, maxParticles: 12, lifetime: [1.0, 1.25], size: [0.22, 0.3], speed: [0.4, 0.9], rotation: [0, 360],
      bursts: [{ time: 0, count: 8 }], shape: { type: 'sphere', radius: 0.4 }, velocity: [0, 0.5, 0], gravity: 1.6,
      noise: { strength: 0.6, frequency: 1.2, scrollSpeed: 0.5, octaves: 1 },
      colorOverLifetime: only(el, 'arcane', bandsAt([[0, p[4], 1], [0.35, p[3], 1], [0.75, p[2], 0.8]])),
      sizeOverLifetime: [[0, 0.3], [0.12, 1.15], [0.3, 1], [0.85, 0.85], [1, 0]], render: R('crescent', 5),
    }),
  ];
};

const ELS: El[] = ['arcane', 'neutral'];
const grads = (el: El) => Object.fromEntries(build(el).map((e) => [e.id, e.colorOverLifetime])) as Record<string, Gradient>;

export default defineEffect({
  id: 'level_up/skill_unlock',
  style: 'toon',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: DUR,
  seed: 1,
  phases: [
    { name: 'anticipation', start: 0, end: HIT },
    { name: 'impact', start: HIT, end: HIT + 0.25 },
    { name: 'hold', start: HIT + 0.25, end: 1.45 },
    { name: 'dissipation', start: 1.45, end: DUR },
  ],
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: Object.fromEntries(ELS.map((el) => [el, { gradients: grads(el) }])),
  emitters: build('arcane'),
  rigView: 'elevated',
});
