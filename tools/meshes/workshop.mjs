// Architectural solids share a scale in metres. Pivot points live in the
// original meshes, so both engines can rotate detached machinery about them.
import { modelWriter, add, tau, all } from './solids.mjs';
const { sin, cos } = Math;
export const both = [-1, 1];
export const circle = (n, fn, offset = 0) => all(n, (i) => fn((tau * i) / n + offset, i));
export const xy = (a, [x, y, z]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
export const yaw = (a, [x, y, z]) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)];
export const yz = (a, [x, y, z]) => [x, y * cos(a) - z * sin(a), z * cos(a) + y * sin(a)];
export const front = ([x, y, z]) => [x, -z, y];
export const place =
  (pos, turn = (x) => x) =>
  (p) =>
    add(pos, turn(p));

export function workshop(moduleUrl) {
  const make = modelWriter(moduleUrl);
  return (name, desc, run) =>
    make(name, desc, ({ stack, lathe, material, bevel }) => {
      function box(band, pos, dimensions, light = 1, turn) {
        const [w, h, d] = dimensions.map((t) => t * 0.5);
        material(band);
        stack(
          [-h, h].map((y) => [
            [-w, y, -d],
            [w, y, -d],
            [w, y, d],
            [-w, y, d],
          ]),
          light,
          place(pos, turn),
        );
      }
      function tower(band, pos, sections, n = 12, light = 1, turn, angle = 0) {
        material(band);
        lathe(sections, n, light, place(pos, turn), angle);
      }
      function plate(band, pos, w, h, d, c, light = 1, turn) {
        material(band);
        bevel(
          [
            [-h * 0.5, w * 0.5, d * 0.5, c],
            [h * 0.5, w * 0.5, d * 0.5, c],
          ],
          light,
          place(pos, turn),
        );
      }
      function roof(band, pos, w, h, d, lip = 0.026, light = 1, turn) {
        material(band);
        stack(
          [
            [0, w],
            [lip, w + 0.018],
            [h, 0.022],
          ].map(([y, width]) => [
            [-width, y, -d],
            [width, y, -d],
            [width, y, d],
            [-width, y, d],
          ]),
          light,
          place(pos, turn),
        );
      }
      function rod(band, a, b, width, depth = width, light = 1) {
        const [x, y, z] = b.map((t, i) => t - a[i]);
        const tilt = -Math.atan2(Math.hypot(x, z), y),
          angle = Math.atan2(z, x);
        box(
          band,
          a.map((v, i) => (b[i] + v) * 0.5),
          [width, Math.hypot(x, y, z), depth],
          light,
          (p) => yaw(angle, xy(tilt, p)),
        );
      }
      function rails(band, p, r, h, n = 12, w = 0.029, light = 1, offset = 0) {
        circle(
          n,
          (a) => {
            const at = (q, t) => add(p, [r * cos(q), t, r * sin(q)]);
            rod(band, at(a, 0), at(a, h), w, w, light);
            rod(band, at(a, h), at(a + tau / n, h), w * 1.22, w * 1.22, light);
          },
          offset,
        );
      }
      function windowAt(side, position, w, h, lit = 3, frame = 2, light = 1.73) {
        const rotate = (p) => yaw(side, p);
        box(frame, position, [w + 0.063, h + 0.061, 0.058], 0.92, rotate);
        box(lit, add(position, rotate([0, 0, 0.036])), [w, h, 0.024], light, rotate);
        box(frame, add(position, rotate([0, 0, 0.051])), [0.019, h, 0.011], 0.91, rotate);
        box(frame, add(position, rotate([0, h * 0.086, 0.051])), [w, 0.016, 0.011], 1.16, rotate);
      }
      run({ box, tower, plate, roof, rod, rails, windowAt });
    });
}
