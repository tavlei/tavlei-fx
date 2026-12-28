// Ten buckets. Each sheds a tongue of water near the top right of the wheel.
// Follow the moving rim during the pour instead of fixing the stream in space.
import { animate, waters, fixture, pool, spray, landing } from '../../../spec/src/waterworks';
import { fade, tau } from '../../../spec/src/layers';
const period = 4;
const spills = Array.from({ length: 6 }, (_, i) => {
  const t = i / 30,
    angle = 0.967 - (t * tau) / period;
  const x = -0.21 + 1.014 * Math.cos(angle),
    y = 1.283 + 1.014 * Math.sin(angle);
  const vy = -0.64 - 0.531 * Math.cos(angle);
  const fall = (vy + Math.sqrt(vy * vy + 2 * 9.81 * (y - 1.347))) / 9.81;
  return spray('bucket_' + i, [x, y, 0.205], {
    frames: Array.from({ length: 10 }, (_, k) => k * 0.4 + t),
    v: [(0.937 - x) / fall, vy, 0],
    count: 3,
    kind: 'thread',
    stretch: 0.074,
    size: [0.036, 0.103],
    spread: 0.042,
    speed: [0.027, 0.239],
    life: fall + 0.013,
    hue: fade('#bcfaff', '#25d2ff'),
    order: 4,
  });
}).flat();
export default waters('canal_noria', 1350, period, [
  ...fixture('mill', period, 3.761),
  ...pool('channel', 'loop', [-0.77, 0.274, 0], 1.448, period),
  ...pool('sluice', 'loop', [0.618, 0.274, 0], 1.406, period),
  ...animate('wheel', 'loop', 0, period, 80, (u) => ({
    p: [-0.21, 1.283, 0.16],
    spin: [0, 0, (0.967 * 180) / Math.PI - (0.082 * 180) / Math.PI - u * 360],
  })),
  ...spills,
  ...landing('tray', [0.967, 1.366, 0.147], period, 0.708),
  ...landing('churn', [-0.453, 0.315, 0.276], period, 1.149),
]);
