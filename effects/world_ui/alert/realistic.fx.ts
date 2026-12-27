// The warning jumps up above a short red flare. A brass exclamation point bobs once and sheds a fan of small sparks.
import { thread, inks, nib, haze } from '../../../spec/src/channel';
import { stage, solidify } from '../../../spec/src/summoning';
import { targetSpark } from '../../../spec/src/wayfinding';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const answerFlash = nib('flash', [0, 1.024, 0.26], 1.366, 0.296, fade('#fff2b6', '#ff991b'), { time: 0.171 });
const emitters: Emitter[] = [
  ...haze('burn', [0, 1.377, -0.152], 1.611, 1.314, { tint: '#83261d', gain: 0.937 }),
  ...stage('sign', 'signal', [0, 0.642, 0.01], 0, 1.346, 1.34, {
    velocity: [0, 2.219, 0],
    gravity: 3.04,
    spin: [-4, -8, -7],
    hue: solidify('#fff3cf', 0.051, 0.783),
    curve: [
      [0, 0.092],
      [0.144, 1.166],
      [0.232, 0.967],
      [0.348, 1],
      [0.76, 1],
      [1, 0.446],
    ],
  }),
  ...ring(5, (a, i) => {
    const t = 0.293 + i * 0.645;
    return thread(
      'spark_' + i,
      [0.376 * Math.cos(t), 1.613 + 0.461 * Math.sin(t), 0],
      [1.016 * Math.cos(t), 1.663 + 0.768 * Math.sin(t), 0],
      0.087,
      0.314,
      fade('#ffe2aa', '#fa4b12'),
      { time: 0.186 + 0.016 * i, count: 3, spread: 0.054, stretch: 0.161 },
    );
  }),
  ...answerFlash,
  ...targetSpark(
    'alerted',
    [0, 1.154, 0.079],
    16,
    0.426,
    0.773,
    0.639,
    fade('#ffdf65', '#e85412'),
    0.191,
    'anticipation',
  ),
];
export default defineEffect({
  id: 'world_ui/alert',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 1.498,
  phases: phases(['anticipation', 0.667], ['hold', 1.103], ['dissipation', 1.498]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      burn: swell('#5a4761', '#3f2b34', 0.929),
      sign: solidify('#ffd1ab', 0.051, 0.783),
      spark: fade('#fffde7', '#f9be67'),
      alerted: fade('#fffce4', '#dabf82'),
      flash: fade('#fffdf4', '#d9c1a1'),
    }),
  }),
  emitters,
});
