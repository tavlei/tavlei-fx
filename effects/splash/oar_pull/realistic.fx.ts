// The blade enters edge first, accelerates through the water and
// feathers at recovery. Spray and eddies sample the blade's path.
import { animate, waters, pool, spray, eddy, times, burst } from '../../../spec/src/waterworks';
import { fade } from '../../../spec/src/layers';
import type { Vec3 } from '../../../spec/src/fxir';
function stroke(u: number): Vec3 {
  const v = Math.min(1, Math.max(0, (u - 0.16) / 0.609));
  return [
    -1.116 + 2.291 * (0.5 - 0.5 * Math.cos(v * Math.PI)),
    0.867 * Math.max(0, 1 - u / 0.211) ** 2 + 0.867 * Math.max(0, (u - 0.688) / 0.312) ** 2 - 0.183,
    0.318 * Math.sin(Math.PI * v),
  ];
}
const curl = times(9, 0.474, 0.201).flatMap((u, i) => {
  const [x, , z] = stroke(u),
    t = u * 1.4;
  return [
    ...eddy('eddy_' + i, 'impact', [x, 0.063, z + (i % 2 ? 0.154 : -0.154)], 0.86, 0.732, [t], 0.9),
    ...spray('foam_' + i, [x, 0.086, z], {
      phase: 'impact',
      frames: [t],
      life: [0.167, 0.461],
      size: [0.076, 0.244],
      count: 6,
      kind: 'froth',
      v: [-0.564, 0.91, 0],
      speed: [0.328, 1.194],
      hue: fade('#e2fcff', '#6ebcc7', 0.883),
      gravity: 7.651,
      order: 4,
    }),
  ];
});
export default waters(
  'oar_pull',
  1387,
  2.377,
  [
    ...pool('river', 'impact', [0, 0.044, 0], 3.474, 2.23),
    ...animate('paddle', 'impact', 0, 1.4, 42, (u) => ({
      p: stroke(u),
      spin: [0, 36 * Math.sin(Math.PI * u) + 46 * Math.max(0, (u - 0.7) / 0.3), -36 + 75 * u],
      opacity: Math.min(1, u * 8, (1 - u) * 9),
    })),
    ...burst('catch', [-1.027, 0.093, 0], 0.222, 0.618, -0.479),
    ...curl,
    ...burst('release', [1.082, 0.059, 0.022], 1.073, 0.901, 0.567),
    ...spray('trailing', [1.144, 0.366, 0.038], {
      phase: 'impact',
      frames: [1.185, 1.263, 1.326],
      v: [-0.222, 1.76, 0.24],
      count: 4,
      speed: [0.235, 1.089],
      size: [0.03, 0.115],
      life: [0.358, 0.547],
      stretch: 0.032,
    }),
    ...eddy('last', 'impact', [1.139, 0.061, 0.044], 1.686, 0.723, [1.484]),
  ],
  1.533,
);
