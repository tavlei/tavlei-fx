// The angled bamboo tube takes on water, tips quickly and rebounds on a peg.
import { animate, waters, fixture, pool, spray, times, eddy } from '../../../spec/src/waterworks';
import { fade } from '../../../spec/src/layers';
const period = 3;
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
const tilt = (t: number) =>
  17 -
  7 * ease(t / 1.636) -
  45 * ease((t - 1.636) / 0.476) +
  52 * ease((t - 2.262) / 0.403) +
  (t > 2.665 ? 4.25 * Math.sin(((t - 2.665) / 0.335) * Math.PI * 2) * (1 - (t - 2.665) / 0.335) : 0);
// Solve when a falling bead meets the upper edge of the moving tube.
const drops = times(108, period);
const landings = new Map<number, number[]>();
for (const start of drops) {
  let life = 1;
  for (let f = 1; f <= 45; f++) {
    const dt = f / 60;
    const a = (tilt((start + dt) % period) * Math.PI) / 180;
    const mouth = 1.236 + 0.132 / Math.cos(a) + (0.349 + 0.23 * dt) * Math.tan(a);
    if (2.064 - 4.905 * dt * (dt + 1 / 60) <= mouth) {
      life = f;
      break;
    }
  }
  const instants = landings.get(life) ?? [];
  instants.push(start);
  landings.set(life, instants);
}
const fill = [...landings].flatMap(([steps, frames]) =>
  spray('fill_' + steps, [0.288, 2.064, -0.175], {
    frames,
    life: steps / 60 + 0.007,
    v: [0.23, 0, 0.426],
    size: 0.08,
    kind: 'thread',
    stretch: 0.075,
    spread: 0.004,
    hue: [
      { t: 0, color: '#cffbff', a: 1 },
      { t: 1, color: '#68dfff', a: 0.86 },
    ],
  }),
);
const tip = times(14, 0.463, 1.841).flatMap((t, i) => {
  const a = (tilt(t) * Math.PI) / 180;
  return spray('pour_' + i, [-0.061 + 1.072 * Math.cos(a), 1.236 + 1.072 * Math.sin(a), 0], {
    frames: [t],
    life: [0.158, 0.283],
    count: 4,
    size: [0.044, 0.158],
    v: [0.284, -0.91, 0],
    speed: [0, 0.25],
    stretch: 0.06,
    kind: 'thread',
    hue: fade('#e0ffff', '#38b7e6'),
    order: 4,
  });
});
export default waters('bamboo_clapper', 1345, period, [
  ...fixture('garden', period, 3.318),
  ...pool('basin', 'loop', [0.708, 0.514, 0.08], 1.417, period),
  ...animate('clapper', 'loop', 0, period, 90, (u) => ({
    p: [-0.061, 1.236, 0],
    spin: [0, 0, tilt(period * u)],
  })),
  ...fill,
  ...tip,
  ...spray('strike', [0.884, 0.544, 0.029], {
    frames: times(7, 0.433, 2.061),
    count: 8,
    shape: { type: 'cone', angle: 62, radius: 0.08 },
    life: [0.227, 0.42],
    v: [0.236, 0.785, 0],
    speed: [0.646, 1.479],
    size: [0.022, 0.074],
  }),
  ...eddy('rings', 'loop', [0.846, 0.53, 0.047], 1.161, 0.728, [2.029, 2.242, 2.455]),
]);
