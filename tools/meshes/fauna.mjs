// Symmetric eyes and paws, faceted ellipsoids and jointed tapered limbs.
import { workshop, xy, yaw, both } from './workshop.mjs';
const { atan2, hypot } = Math;
export function fauna(source) {
  const model = workshop(source);
  return function beast(name, desc, shape) {
    model(name, desc, ({ tower, box, rod, plate }) => {
      const orb = (c, p, x, y, z, light = 1, n = 9, turn) =>
        tower(
          c,
          p,
          [
            [-y, x * 0.213, z * 0.213],
            [-y * 0.66, x * 0.756, z * 0.756],
            [-0.034 * y, x, z],
            [y * 0.689, x * 0.764, z * 0.764],
            [y, x * 0.179, z * 0.179],
          ],
          n,
          light,
          turn,
        );
      function limb(c, a, b, width, tip = width * 0.716, light = 1, n = 7, flat = 1) {
        const [x, y, z] = b.map((v, i) => v - a[i]),
          length = hypot(x, y, z),
          t = -atan2(hypot(x, z), y),
          r = atan2(z, x);
        tower(
          c,
          a,
          [
            [0, width, width * flat],
            [length, tip, tip * flat],
          ],
          n,
          light,
          (p) => yaw(r, xy(t, p)),
        );
      }
      function trail(c, points, w, light = 1) {
        for (let j = 1; j < points.length; j++)
          limb(Array.isArray(c) ? c[j - 1] : c, points[j - 1], points[j], w[j - 1], w[j], light);
      }
      function gaze(x, y, z, size = 0.079, ring = 2, glow = 1) {
        for (const s of both) {
          orb(ring, [s * x, y, z], size, size * 1.271, size * 0.792, 1.048, 8);
          orb(
            glow,
            [s * x - size * 0.211, y + 0.386 * size, z + 0.721 * size],
            size * 0.328,
            size * 0.392,
            size * 0.177,
            1.729,
            7,
          );
        }
      }
      const feet = (x, y, z, size = 0.135, col = 2) => {
        for (const s of both) orb(col, [s * x, y, z], size, size * 0.669, size * 1.351, 1.161, 8);
      };
      shape({ orb, limb, trail, gaze, box, rod, tower, feet, plate });
    });
  };
}
