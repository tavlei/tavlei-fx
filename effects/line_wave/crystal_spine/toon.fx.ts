import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { carry } from '../../../spec/src/bands';

function layer(id: string, phase: Emitter['phase'], texture: 'disc' | 'streak' | 'star' | 'ring_hard' | 'facet',
  lifetime: number, size: number, color: string, order: number, extra: Partial<Emitter> = {}): Emitter {
  return {
    id, ...(phase ? { phase } : { sub: true }), anchor: 'source', aim: true, loop: false, maxParticles: 2,
    lifetime, size, speed: 0, rate: 0, bursts: [{ time: 0, count: 1 }],
    shape: { type: 'point' }, space: 'world',
    sizeOverLifetime: [[0,.12],[.19,1],[.72,.96],[1,.05]],
    colorOverLifetime: [{ t: 0, color, a: 1 }, { t: .82, color, a: 1 }, { t: 1, color, a: 0 }],
    render: {
      mode: texture === 'ring_hard' ? 'horizontal' : 'billboard',
      texture: texture === 'facet' ? { file: 'textures/toon/facet.png' } : texture,
      blend: 'alpha', intensity: 1, order,
    },
    ...extra,
  };
}

const emitters: Emitter[] = [
  layer('warning', 'anticipation', 'ring_hard', .24, .69, '#42dbff', 0),
  ...Array.from({ length: 8 }, (_, i) => {
    const delay = .1 + i * .1;
    const size = i === 7 ? 1.65 : .86 + (i % 3) * .19;
    const id = 'facet_' + i;
    return [
      layer('runner_' + i, 'impact', 'star', delay, .26, '#89faff', 2, {
        velocity: carry([i * .29,0,0], delay), subEmitters: [{ trigger: 'death', emitter: id }],
      }),
      layer(id, undefined, 'facet', .88, size, '#ffffff', 1, {
        rotation: i % 2 ? -14 : 11, velocity: [0,2.25*size,0], gravity: 5.1*size,
        sizeOverLifetime: [[0,.02],[.2,.72],[.48,1],[.75,.78],[1,.03]],
      }),
    ];
  }).flat(),
  layer('wake', 'hold', 'streak', .56, .37, '#7cecff', 0, { velocity: [3.6,0,0] }),
];

export default defineEffect({
  id: 'line_wave/crystal_spine', style: 'toon',
  taxonomy: { role: 'line_wave', attach: ['caster', 'direction'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  duration: 1.86, seed: 1, rigView: 'elevated',
  phases: [
    { name: 'anticipation', start: 0, end: 0.14 },
    { name: 'impact', start: 0.14, end: 0.86 },
    { name: 'hold', start: 0.86, end: 1.86 },
  ],
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: { ice: { gradients: Object.fromEntries(emitters.map(e => [e.id, e.colorOverLifetime])) } },
  emitters,
});
