// A brass pressure joint hisses through its split. The red valve shudders
// at the limit of travel, the water gathers into a second shallow pool.
import { animate, waters, fixture, jet, pool, spray, times, landing } from '../../../spec/src/waterworks';
import { fade, tau } from '../../../spec/src/layers';
const period = 2.8;
export default waters('valve_leak', 1361, period, [
  ...fixture('pipeline', period, 2.776),
  ...pool('puddle', 'loop', [1.337, 0.054, 0.285], 1.371, period),
  ...animate('valve', 'loop', 0, period, 56, (u) => ({
    p: [-0.812, 1.029, 0.539],
    spin: [0, 0, 15 + 77 * Math.sin(u * tau) ** 3 + 3 * Math.sin(u * 9 * tau)],
  })),
  ...jet('pressure', [0.227, 1.402, 0.04], [1.438, 4.531, 0.267], 0.955, period, 0.118, 12.5),
  ...spray('vapour', [0.262, 1.452, 0.062], {
    kind: 'froth',
    frames: times(39, period),
    life: [0.22, 0.513],
    size: [0.104, 0.301],
    v: [0.736, 1.946, 0],
    speed: [0.34, 0.94],
    gravity: 4.093,
    hue: fade('#d9f3ff', '#9bc1cf', 0.494),
  }),
  ...spray('spit', [0.238, 1.461, 0.076], {
    frames: times(36, period),
    count: 2,
    v: [1.994, 2.484, 0.014],
    speed: [0.176, 0.94],
    life: [0.392, 0.716],
    size: [0.027, 0.073],
    stretch: 0.024,
  }),
  ...landing('patter', [1.519, 0.087, 0.268], period, 0.981),
]);
