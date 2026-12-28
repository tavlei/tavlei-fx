// Launch, a single gravity arc and a second splash at nose contact.
// Tail root remains pinned to the fish while the caudal fin beats sideways.
import { animate, waters, burst, pool, spray, eddy } from '../../../spec/src/waterworks';
import { tau } from '../../../spec/src/layers';
import type { Vec3 } from '../../../spec/src/fxir';
function flight(u: number) {
  const pitch = Math.atan2(7.12 * (1 - 2 * u), 2.129);
  const pos: Vec3 = [-1.094 + 2.129 * u, 7.12 * u * (1 - u) - 0.236, 0.068 * Math.sin(tau * u)];
  const opacity = Math.min(1, Math.max(0, Math.min(u, 1 - u) * 13));
  return { pos, pitch, opacity };
}
const tailBeat = (u: number) => Math.sin(u * tau * 3.15 - 0.71);
export default waters(
  'koi_breach',
  1374,
  2.3,
  [
    ...pool('shoal', 'impact', [0, 0.021, 0], 3.824, 2.18),
    ...eddy('surface', 'impact', [-0.971, 0.044, 0], 1.43, 0.719, [0, 0.162]),
    ...animate('carp', 'impact', 0.101, 1.2, 36, (u) => {
      const { pos, pitch, opacity } = flight(u);
      return { p: pos, spin: [0, 0, (pitch * 180) / Math.PI], opacity };
    }),
    ...animate('tail', 'impact', 0.101, 1.2, 36, (u) => {
      const { pos, pitch, opacity } = flight(u);
      return {
        p: [pos[0] - 0.558 * Math.cos(pitch), pos[1] - 0.558 * Math.sin(pitch), pos[2]],
        spin: [5, 8 * tailBeat(u), (pitch * 180) / Math.PI + 21 * tailBeat(u)],
        opacity,
      };
    }),
    ...burst('launch', [-0.936, 0.058, 0.072], 0.195, 0.844, -0.388),
    ...spray('traces', [-0.742, 0.351, 0.02], {
      phase: 'impact',
      frames: [0.285, 0.354],
      count: 14,
      size: [0.025, 0.067],
      speed: [0.167, 1.337],
      v: [2.257, 4.661, 0],
      life: [0.427, 0.94],
      stretch: 0.018,
    }),
    ...burst('dive', [0.993, 0.082, 0], 1.127, 1.033, 0.218),
    ...eddy('wake', 'impact', [0.821, 0.06, 0], 2.372, 0.851, [1.238, 1.386]),
  ],
  1.499,
);
