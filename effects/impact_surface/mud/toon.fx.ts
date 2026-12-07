// impact_surface/mud, toon (earth, water): a shot hits wet mud. Impact: a pale outlined glob of wet mud bursts out of
// the hole (the brightest thing in frames 1-2) and thick wet streaks fan up and out. Heavy outlined globs of mud are
// flung up in short arcs and land with a dead plop (no bounce); thick teardrop drips rain down around the hole. A
// sunken splatter decal (a dark rim band under a brown splat, a darker pit in its middle) spreads on the ground.
// Linger: the globs sit where they landed, the drips stop. Dissipation: the globs shrink away keeping their colour and
// outline, then the splatter shrinks back into the pit last. Earth: wet brown bands from the earth ramp; water: muddy
// water with foam-pale heads from the water ramp. Basic tier, elevated view. Numbers are art, tuned by eye; none is a
// target.
import { carry } from '../../../spec/src/bands';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Gradient } from '../../../spec/src/fxir';

type Palette = readonly [string, string, string, string, string];
/** Wet mud on the earth ramp's hues, a step darker (wet): shadow, wet mud, mud, sunlit wet, pale glint. */
const MUD_EARTH: Palette = ['#1f150c', '#4a321c', '#7a5530', '#b89060', '#ecd9b0'];
/** Muddy water: murky blue-brown body, the water ramp's light bands as foam and droplet heads. */
const MUD_WATER: Palette = ['#0e1a24', '#2c3e46', '#4f6f78', '#8ed0f7', '#eefaff'];

/** Hard-stop ramp with explicit band starts `[t, color, a]` (t0 = 0): flat bands over the particle's life. */
function bandsAt(stops: [t: number, color: string, a: number][]): Gradient {
  return stops.flatMap(([t, color, a], i) => [
    { t, color, a },
    { t: i + 1 < stops.length ? stops[i + 1]![0] : 1, color, a },
  ]);
}
const hidden: Gradient = [{ t: 0, color: '#000000', a: 0 }, { t: 1, color: '#000000', a: 0 }];

function em(o: Pick<Emitter, 'id' | 'lifetime' | 'size' | 'render' | 'colorOverLifetime'> & Partial<Emitter>): Emitter {
  return {
    anchor: 'target', loop: false, maxParticles: 1, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'local', ...o,
  };
}
/** Outlined lobed lump (dark outline, mid band, light body baked in; the gradient tints it). */
const LUMP = { file: 'textures/toon/frost_puff.png' } as const;
const lump = (order?: number) => ({ mode: 'billboard' as const, texture: LUMP, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const sprite = (order?: number) => ({ mode: 'billboard' as const, texture: 'disc' as const, blend: 'alpha' as const, intensity: 1, ...(order === undefined ? {} : { order }) });
const flat = (texture: 'puff' | 'disc', order = -1) => ({ mode: 'horizontal' as const, texture, blend: 'alpha' as const, intensity: 1, order });
const stretched = (texture: 'streak' | 'disc', stretch: number) => ({ mode: 'stretched' as const, stretch, texture, blend: 'alpha' as const, intensity: 1 });
/** Mud lands dead: no bounce. */
const plop = { plane: 'ground' as const, bounce: 0, dampen: 1, lifetimeLoss: 0.2 };

/** Splat blots: where each lands on the ground around the hole (x, z in m) and when. */
const BLOTS: [x: number, z: number, t: number][] = [[0, 0, 0], [0.6, 0.15, 0.02], [-0.55, 0.3, 0.03], [0.1, -0.6, 0.03], [-0.4, -0.4, 0.04], [0.5, -0.45, 0.05], [-0.15, 0.6, 0.04]];
const BLOT_LIFE = 0.05;
const SPLAT_LIFE: [number, number] = [1.2, 1.28];
const SPLAT_SIZE: Emitter['sizeOverLifetime'] = [[0, 0.3], [0.06, 1.12], [0.12, 1], [0.72, 1], [1, 0]];

function build(p: Palette): Emitter[] {
  return [
    // Splat decal: unseen carriers drop blots around the hole; each blot is a dark rim band under a brown splat.
    ...BLOTS.map(([x, z, t], i) => em({
      id: `splat_seed_${i}`, phase: 'impact', lifetime: BLOT_LIFE, size: 0.05, bursts: [{ time: t, count: 1 }], space: 'world',
      velocity: carry([x, 0.01, z], BLOT_LIFE), colorOverLifetime: hidden, render: sprite(),
      subEmitters: [{ trigger: 'death', emitter: 'splat_rim' }, { trigger: 'death', emitter: 'splat' }],
    })),
    em({ id: 'splat_rim', sub: true, space: 'world', maxParticles: 9, lifetime: SPLAT_LIFE, size: [0.78, 1.02], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: SPLAT_SIZE, render: flat('puff', -1) }),
    em({ id: 'splat', sub: true, space: 'world', maxParticles: 9, lifetime: SPLAT_LIFE, size: [0.62, 0.84], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[2], 1], [0.08, p[1], 1]]), sizeOverLifetime: SPLAT_SIZE, render: flat('puff', -1) }),
    // Pit: the sunken middle of the splatter, darkest; it outlasts the blots by a hair and closes last.
    em({ id: 'pit', phase: 'impact', space: 'world', lifetime: 1.3, size: 0.42, bursts: [{ time: 0.02, count: 1 }], velocity: [0, 0.0001, 0],
      colorOverLifetime: bandsAt([[0, p[0], 1]]), sizeOverLifetime: [[0, 0.2], [0.06, 1.15], [0.12, 1], [0.78, 1], [1, 0]], render: flat('disc', -1) }),
    // Crown: thick wet streaks fan up and out; foam-pale heads first, then mud.
    em({ id: 'crown', phase: 'impact', lifetime: [0.3, 0.4], size: [0.4, 0.5], speed: [2.0, 2.8], maxParticles: 12,
      bursts: [{ time: 0, count: 10 }], shape: { type: 'sphere', radius: 0.08 }, space: 'world', velocity: [0, 3.8, 0], gravity: 15,
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.2, p[3], 1], [0.5, p[2], 1], [0.8, p[1], 1]]), sizeOverLifetime: [[0, 1], [0.75, 1], [1, 0.3]], render: stretched('streak', 0.15) }),
    // Drips: thick teardrops thrown up and raining back down around the hole.
    em({ id: 'drips', phase: 'impact', lifetime: [0.45, 0.6], size: [0.13, 0.18], speed: [1.2, 2.2], maxParticles: 14,
      bursts: [{ time: 0.03, count: 12 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 4.2, 0], gravity: 15,
      colorOverLifetime: bandsAt([[0, p[3], 1], [0.3, p[2], 1], [0.7, p[1], 1]]), sizeOverLifetime: [[0, 0.6], [0.1, 1.1], [0.8, 1], [1, 0]], render: stretched('disc', 0.09) }),
    // Globs: heavy outlined lumps of mud flung up in short arcs; they land with a dead plop and sit, then shrink away.
    em({ id: 'globs', phase: 'impact', lifetime: [1.0, 1.15], size: [0.36, 0.5], speed: [0.9, 1.6], maxParticles: 8,
      bursts: [{ time: 0.01, count: 7 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 4.6, 0], gravity: 14, rotation: [0, 360],
      collision: plop, colorOverLifetime: bandsAt([[0, p[4], 1], [0.06, p[3], 1], [0.25, p[2], 1]]), sizeOverLifetime: [[0, 0.5], [0.08, 1.2], [0.2, 1], [0.85, 1], [1, 0]], render: lump(1) }),
    // Burst: a pale wet glob pops out of the hole for two frames, squashed wide: the brightest thing on screen.
    em({ id: 'burst', phase: 'impact', lifetime: [0.13, 0.15], size: [0.8, 0.95], speed: [0.4, 0.8], maxParticles: 4,
      bursts: [{ time: 0, count: 3 }], shape: { type: 'sphere', radius: 0.1 }, space: 'world', velocity: [0, 1.0, 0], rotation: [0, 360],
      colorOverLifetime: bandsAt([[0, p[4], 1], [0.5, p[3], 1]]), sizeOverLifetime: [[0, 0.5], [0.3, 1.2], [1, 0.4]], render: lump(1) }),
  ];
}

const emitters = build(MUD_EARTH);
const grads = (p: Palette) => Object.fromEntries(build(p).map((e) => [e.id, e.colorOverLifetime]));

export default defineEffect({
  id: 'impact_surface/mud',
  style: 'toon',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'mobile' },
  duration: 1.4,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.1 },
    { name: 'linger', start: 0.1, end: 0.85 },
    { name: 'dissipation', start: 0.85, end: 1.4 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: { earth: { gradients: grads(MUD_EARTH) }, water: { gradients: grads(MUD_WATER) } },
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.02, frequency: 22, seconds: 0.08 }] },
  rigView: 'elevated',
});
