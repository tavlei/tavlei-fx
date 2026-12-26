import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';

function layer(id: string, phase: Emitter['phase'], texture: 'disc' | 'streak' | 'star' | 'ring_hard' | 'lotus',
  lifetime: number, size: number, color: string, order: number, extra: Partial<Emitter> = {}): Emitter {
  return {
    id, ...(phase ? { phase } : { sub: true }), anchor: 'target', loop: false, maxParticles: 2,
    lifetime, size, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0,.12],[.19,1],[.72,.96],[1,.05]],
    colorOverLifetime: [{ t: 0, color, a: 1 }, { t: .82, color, a: 1 }, { t: 1, color, a: 0 }],
    render: {
      mode: 'horizontal',
      texture: texture === 'lotus' ? { file: 'textures/toon/lotus.png' } : texture,
      blend: 'alpha', intensity: 1, order,
    },
    ...extra,
  };
}

const emitters: Emitter[] = [
  ...[1.25, 2.48, 3.55].map((size, i) =>
    layer('whorl_' + i, (['anticipation','impact','hold'] as const)[i]!, 'lotus',
      [1.46, 1.28, 1.1][i]!, size, ['#fffab7','#c5ffe1','#88f7da'][i]!, 3-i, {
        rotation: i * 22.5, textureSheet: { cols: 4, rows: 4, mode: 'lifetime' },
        sizeOverLifetime: [[0,.08],[.24,1.04],[.36,1],[.8,1],[1,.55]],
      })),
  layer('pollen', 'hold', 'star', .92, .85, '#ffdd49', 5),
  layer('heart', 'impact', 'disc', 1.3, .35, '#fffdb7', 6),
];

export default defineEffect({
  id: 'aoe/lotus', style: 'toon',
  taxonomy: { role: 'aoe', attach: ['point', 'area'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.8, seed: 1, rigView: 'elevated',
  phases: [
    { name: 'anticipation', start: 0, end: 0.32 },
    { name: 'impact', start: 0.32, end: 0.68 },
    { name: 'hold', start: 0.68, end: 1.8 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: { nature: { gradients: Object.fromEntries(emitters.map(e => [e.id, e.colorOverLifetime])) } },
  emitters,
});
