// movement/skid, toon (earth; basic): a stop skid at the feet (attach to the unit; the body was moving along +X and
// brakes). The feet bite: a near-white star pops at the toes and a flat bow of dirt (tan, stepping down to brown) piles
// up in front of them; two tapered scrape marks grow backward from the feet over the first frames; a few big lobed
// dust puffs (a dark backing under lighter puffs) fly forward and up, then shrink and fade. The scrape marks fade last,
// staying brown (lower value) on a light ground. Basic tier:
// small, low, pale; never over the body. Numbers are art, tuned by eye on the factory renders; none is a target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** taxonomy/element.yaml ramp, dark to light. */
const EARTH: Palette = ['#2a1c10', '#6b4a26', '#b0803c', '#dcc07a', '#f7ecc8'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
/** `bandsAt`, but the last band's alpha ramps to 0 by t = 1: a short fade-out instead of a one-frame cut. */
function bandsFade(stops: [t: number, color: string, a: number][]): Gradient {
  const g = bandsAt(stops);
  g[g.length - 1] = { ...g[g.length - 1]!, a: 0 };
  return g;
}

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render'> & Partial<Emitter>): Emitter {
  return {
    phase: 'impact', anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', colorOverLifetime: [], ...o,
  };
}
/** Samples the solid middle of `disc`, so a procedural mesh draws as one flat fill. */
const FLAT = { cols: 4, rows: 4, mode: 'fps' as const, fps: 0.001, startFrame: 5 };
/** Flat crescent on the ground, centred on +X (ahead of the feet). */
const arc = (radius: number, width: number, deg: number, order: number) => ({
  mode: 'mesh' as const, mesh: { procedural: 'crescent' as const, radius, width, arc: deg, segments: 32 },
  texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, order,
});
const sprite = (texture: 'disc' | 'puff' | 'star', order = 0) => ({ mode: 'billboard' as const, texture, blend: 'alpha' as const, intensity: 1, order });
/** Unseen carriers that fire the scrape marks behind the feet, one per foot and growth stage. */
const CARRIER_LIFE = 0.05;
const LINES = [['l', 0.17], ['r', -0.17]] as const;
/** Contact point of the toes (x): every stage keeps the mark's round head here (streak head tip at +0.425 size). */
const CONTACT = -0.06;
/** Growth stages: carrier burst time (seconds from the effect start) and mark size. Each longer stage covers the one before (same head, draws on top);
 * the earlier stage dies hidden under it. The last stage holds and fades. */
const STAGES = [[0, 0.45], [0.06, 0.7], [0.12, 0.92], [0.18, 1.1]] as const;
const MARK_END = 0.76;
/** The impact phase ends at 0.09 s: later carriers fire in the dissipation phase, times counted from its start. */
const IMPACT_END = 0.09;

const look = (p: Palette): Record<string, Gradient> => {
  const g: Record<string, Gradient> = {
    // Core: the toes bite, the one near-white beat.
    bite: bandsAt([[0, p[4], 1], [0.45, p[3], 0.9]]),
    // Residue: the dirt bow ahead of the feet, a tan band stepping down to brown (set below).
    // Body: the forward spray, a darker under-band first so it reads on a light ground too; it steps down to brown at
    // high alpha (no grey see-through) and fades only in its last band.
    spray_back: bandsFade([[0, p[1], 1], [0.45, p[1], 0.95], [0.86, p[0], 0.9]]),
    spray: bandsFade([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.86, p[1], 0.95]]),
  };
  g.bow = bandsFade([[0, p[3], 1], [0.15, p[2], 1], [0.45, p[1], 1], [0.88, p[1], 0.9]]);
  for (const [s] of LINES) {
    STAGES.forEach((_, i) => {
      g[`seed_${s}${i}`] = bandsAt([[0, '#ffffff', 0]]);
      g[`scrape_${s}${i}`] = i < STAGES.length - 1
        ? bandsAt([[0, p[2], 1]])
        // Brown at a lower value, alpha kept high, so it stays brown (not grey) on a light ground until its last band.
        : bandsFade([[0, p[2], 1], [0.3, p[1], 1], [0.6, '#5c3a14', 1], [0.9, '#5c3a14', 0.95]]);
    });
  }
  return g;
};

const build = (p: Palette): Emitter[] => {
  const g = look(p);
  return [
    // Scrape marks behind the feet: per stage, a carrier slides back so a longer flat streak lands with its head still
    // at the toes; the stages grow the mark backward from the contact point and taper to its tail.
    ...LINES.flatMap(([s, z]) => STAGES.flatMap(([time, size], i) => {
      const last = i === STAGES.length - 1;
      const born = time + CARRIER_LIFE;
      return [
        em({
          id: `seed_${s}${i}`, lifetime: CARRIER_LIFE, size: 0.01, space: 'world',
          phase: time < IMPACT_END ? 'impact' : 'dissipation',
          bursts: [{ time: time < IMPACT_END ? time : time - IMPACT_END, count: 1 }],
          velocity: carry([CONTACT - 0.425 * size, 0.005 + i * 0.001, z], CARRIER_LIFE),
          colorOverLifetime: g[`seed_${s}${i}`]!, subEmitters: [{ trigger: 'death', emitter: `scrape_${s}${i}` }], render: sprite('disc'),
        }),
        em({
          id: `scrape_${s}${i}`, sub: true, phase: undefined, lifetime: last ? MARK_END - born : 0.07, size, space: 'world',
          rotation: 0, colorOverLifetime: g[`scrape_${s}${i}`]!,
          render: { mode: 'horizontal', texture: 'streak', blend: 'alpha', intensity: 1, order: -1 },
        }),
      ];
    })),
    // The dirt bow piled up in front of the feet (flat on the ground).
    ...([['bow', 0.42, 0.11, 120, -1]] as const).map(([id, r, w, deg, order]) => em({
      id, lifetime: 0.56, size: 1, textureSheet: FLAT, colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.4], [0.15, 1.15], [0.3, 1], [0.7, 1.05], [1, 0.45]], render: arc(r, w, deg, order),
    })),
    // The spray: lobed dust flung forward and up, then settling.
    // The spray: four big lobed puffs flung forward and up, then settling; they shrink to a third and fade (no specks).
    ...([['spray_back', [0.36, 0.42], -1], ['spray', [0.26, 0.3], 0]] as const).map(([id, size, order]) => em({
      id, lifetime: [0.5, 0.56], size, maxParticles: 4, bursts: [{ time: 0.01, count: 3 }, { time: 0.04, count: 1 }],
      shape: { type: 'sphere', radius: 0.06 }, space: 'world', speed: [0.2, 0.4], velocity: [2, 1, 0], gravity: 3.5,
      rotation: [0, 360], colorOverLifetime: g[id]!,
      sizeOverLifetime: [[0, 0.3], [0.15, 0.95], [0.45, 1.15], [0.86, 0.6], [1, 0.3]], render: sprite('puff', order),
    })),
    // Core last in its draw order (own batch on top of the dust): the toes bite.
    em({
      id: 'bite', lifetime: 0.14, size: 0.4, rotation: 15, colorOverLifetime: g.bite!,
      sizeOverLifetime: [[0, 0.5], [0.3, 1.25], [1, 0.5]], render: sprite('star'),
    }),
  ];
};

export default defineEffect({
  id: 'movement/skid',
  style: 'toon',
  taxonomy: { role: 'movement', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 0.8,
  seed: 11,
  phases: [
    { name: 'impact', start: 0, end: 0.09 },
    { name: 'dissipation', start: 0.09, end: 0.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: look(EARTH) } },
  emitters: build(EARTH),
  rigView: 'elevated',
});
