// The rim opens before the central jet rises. The last drop falls
// from the jet back into the pool, leaving only a pair of low rings.
import { model, waters, pool, spray, eddy, times } from '../../../spec/src/waterworks';
import { gradient, ring, solid } from '../../../spec/src/layers';
const hit = 0.582;
export default waters(
  'drop_coronet',
  1379,
  2.31,
  [
    ...pool('still', 'impact', [0, 0.027, 0], 3.935, 2.18),
    ...spray('drop', [0, 2.34, 0], {
      phase: 'impact',
      frames: [0],
      life: hit,
      v: [0, -0.956, 0],
      gravity: 10.21,
      spread: 0.001,
      size: 0.345,
      stretch: 0.023,
      hue: solid('#ffffff'),
      gain: 1.479,
    }),
    ...model('lip', 'crown', 'impact', [0, 0.032, 0], 0.735, {
      time: hit,
      spin: [0, 9, 0],
      order: 2,
      curve: [
        [0, 0.063],
        [0.087, 0.547],
        [0.288, 1.112],
        [0.479, 1.173],
        [0.724, 0.879],
        [1, 0.647],
      ],
      hue: gradient(
        [0, '#ffffff', 0.61],
        [0.221, '#ffffff', 0.918],
        [0.608, '#ffffff', 0.941],
        [1, '#a3feff', 0],
      ),
    }),
    ...ring(12, (a, i) => {
      const r = 0.866;
      return spray('pearl_' + i, [r * Math.cos(a), 0.937 + 0.096 * Math.cos(3 * a), r * Math.sin(a)], {
        phase: 'impact',
        frames: [hit + 0.193],
        life: [0.481, 0.829],
        v: [0.821 * Math.cos(a), 1.667 + 0.612 * Math.sin(5 * a + 0.119), 0.821 * Math.sin(a)],
        speed: [0.033, 0.446],
        size: [0.044, 0.139],
        count: 4,
      });
    }),
    ...model('rebound', 'spire', 'impact', [0, 0.051, 0], 0.736, {
      time: 0.904,
      order: 3,
      curve: [
        [0, 0.064],
        [0.184, 0.682],
        [0.403, 1.036],
        [0.574, 0.941],
        [0.801, 0.462],
        [1, 0.024],
      ],
      hue: gradient(
        [0, '#ffffff', 0],
        [0.168, '#ffffff', 0.917],
        [0.692, '#ffffff', 0.946],
        [1, '#c2efff', 0.198],
      ),
    }),
    ...spray('apex', [0, 1.611, 0], {
      phase: 'impact',
      frames: [1.212],
      v: [0.087, 1.547, 0.05],
      life: 0.732,
      spread: 0.005,
      size: 0.216,
      hue: solid('#ffffff'),
      order: 6,
    }),
    ...eddy('ripples', 'impact', [0, 0.047, 0], 3.627, 1.01, times(3, 0.665, hit)),
    ...eddy('return', 'impact', [0.062, 0.054, 0.027], 1.673, 0.371, [1.928]),
    ...spray('pinch', [0.062, 0.054, 0.027], {
      phase: 'impact',
      frames: [1.922],
      v: [0, 1.139, 0],
      life: 0.308,
      speed: [0.36, 0.971],
      shape: { type: 'cone', radius: 0.022, angle: 46 },
      size: [0.025, 0.066],
      count: 9,
    }),
  ],
  1.971,
);
