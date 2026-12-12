import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

function layer(id: string, phase: Emitter['phase'], texture: 'disc' | 'streak' | 'star' | 'ring_hard' | 'braid',
  lifetime: number, size: number, color: string, order: number, extra: Partial<Emitter> = {}): Emitter {
  return {
    id, ...(phase ? { phase } : { sub: true }), anchor: 'target', loop: phase === 'loop', maxParticles: 2,
    lifetime, size, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0,.12],[.19,1],[.72,.96],[1,.05]],
    colorOverLifetime: [{ t: 0, color, a: 1 }, { t: .82, color, a: 1 }, { t: 1, color, a: 0 }],
    render: {
      mode: 'billboard',
      texture: texture === 'braid' ? { file: 'textures/toon/braid.png' } : texture,
      blend: 'alpha', intensity: 1, order,
    },
    ...extra,
  };
}

const emitters: Emitter[] = [
  ...(['intro','loop','outro'] as const).map((phase,i) =>
    layer('helix_' + phase, phase, 'braid', [.32,1,.4][i]!, 3.38, '#ffffff', 1, {
      textureSheet: { cols: 6, rows: 4, mode: 'lifetime' },
      sizeOverLifetime: i === 1 ? [[0,1],[1,1]] : [[0,i ? 1 : .06],[1,i ? .04 : 1]],
      colorOverLifetime: [{ t: 0, color: '#ffffff', a: 1 }, { t: 1, color: '#ffffff', a: 1 }],
    })),
];

export default defineEffect({
  id: 'vortex/fire_whirl', style: 'toon',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  duration: 1.72, seed: 1, rigView: 'side',
  phases: [
    { name: 'intro', start: 0, end: 0.32 },
    { name: 'loop', start: 0.32, end: 1.32 },
    { name: 'outro', start: 1.32, end: 1.72 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: { fire: { gradients: Object.fromEntries(emitters.map(e => [e.id, e.colorOverLifetime])) } },
  emitters,
});
