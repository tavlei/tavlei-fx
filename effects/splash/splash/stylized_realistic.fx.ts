// splash/splash, stylized_realistic: a bold water splash crown from a generated clip (toon prompt; Kandinsky 6 Lite
// video -> 8x8 flipbook, textures/flipbooks/k6lite/toon_water_splash_s713.png) with authored layers: flat round drops
// thrown up that fall and a hard ripple ring on the ground. The flipbook carries its own
// colour (white tint) and plays once over the particle's life; it rises a little (velocity slowed by gravity to a stop
// at the end of its life) so the crown's base sits on the ground. Numbers are art, tuned by eye on the renders; none
// is a target.
import { defineEffect } from '../../../spec/src/dsl';
import type { Gradient } from '../../../spec/src/fxir';

/** taxonomy/element.yaml water ramp, dark to light. */
const W = ['#08224a', '#1650b0', '#2f8fe6', '#8ed0f7', '#eefaff'] as const;
const white = (keys: [t: number, a: number][]): Gradient => keys.map(([t, a]) => ({ t, color: '#ffffff', a }));
const CROWN = { file: 'textures/flipbooks/k6lite/toon_water_splash_s713.png' } as const;

/** The crown's life and the height it rises to: v = 2h / life, g = v / life (stops at the top). */
const LIFE = 1.1;
const RISE = 0.75;

export default defineEffect({
  id: 'splash/splash',
  style: 'stylized_realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  duration: 1.5,
  seed: 1,
  phases: [
    { name: 'impact', start: 0, end: 0.2 },
    { name: 'hold', start: 0.2, end: 0.7 },
    { name: 'linger', start: 0.7, end: 1.1 },
    { name: 'dissipation', start: 1.1, end: 1.5 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: { water: { gradients: {} } },
  // recolor: its own element keeps the clip's colour; any other element maps the clip's brightness onto its ramp.
  materials: { clip: { nodes: [{ node: 'flipbook', blend: true, recolor: true }] } },
  emitters: [
    {
      // The generated crown, played once over its life.
      id: 'crown', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: LIFE, size: 2.2, bursts: [{ time: 0, count: 1 }], shape: { type: 'point' }, space: 'world',
      velocity: [0, (2 * RISE) / LIFE, 0], gravity: (2 * RISE) / LIFE / LIFE,
      colorOverLifetime: white([[0, 1], [0.6, 1], [1, 0]]),
      textureSheet: { cols: 8, rows: 8, mode: 'lifetime' },
      render: { mode: 'billboard', texture: CROWN, blend: 'alpha', intensity: 1, material: 'clip' },
    },
    {
      // Ripple: a hard ring snapping out on the ground.
      id: 'ripple', phase: 'impact', anchor: 'target', loop: false, rate: 0, speed: 0, maxParticles: 1,
      lifetime: 0.6, size: 2.8, bursts: [{ time: 0.03, count: 1 }], shape: { type: 'point' }, space: 'local',
      colorOverLifetime: [{ t: 0, color: W[3], a: 1 }, { t: 0.6, color: W[2], a: 0.8 }, { t: 1, color: W[2], a: 0 }],
      sizeOverLifetime: [[0, 0.25], [1, 1]],
      render: { mode: 'horizontal', texture: 'ring_hard', blend: 'alpha', intensity: 1 },
    },
    {
      // Drops: flat round drops thrown up, falling back.
      id: 'drops', phase: 'impact', anchor: 'target', loop: false, rate: 0, maxParticles: 24,
      lifetime: [0.6, 0.9], speed: [2.5, 4], size: [0.06, 0.11], bursts: [{ time: 0.03, count: 18 }],
      shape: { type: 'cone', angle: 40, radius: 0.3 }, space: 'world', gravity: 9.8,
      colorOverLifetime: [{ t: 0, color: W[4], a: 1 }, { t: 0.5, color: W[3], a: 1 }, { t: 0.9, color: W[2], a: 1 }, { t: 1, color: W[2], a: 0 }],
      sizeOverLifetime: [[0, 1], [0.8, 0.9], [1, 0]],
      render: { mode: 'billboard', texture: 'disc', blend: 'alpha', intensity: 1 },
    },
  ],
});
