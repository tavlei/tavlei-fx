// Shared construction vocabulary for miniature architecture. Each landmark
// keeps its own material strip, pivot and asset provenance.
import { both, circle, xy, yaw, yz, front, workshop } from './workshop.mjs';
import { add, tau, all } from './solids.mjs';
const { PI, sin: S, cos: C } = Math,
  O = [0, 0, 0];
const pt = (a, r, y = 0) => [r * C(a), y, r * S(a)];
const pos = (a, r, z = 0) => [r * C(a), r * S(a), z];

export function building(moduleUrl, prefix) {
  const make = workshop(moduleUrl);
  return function monument(key, desc, build) {
    make(prefix + key, desc, (p) => {
      const { box: b, plate, tower, rod: r, rails, roof, windowAt } = p;
      function deck(w = 2.4, d = 1.89, c = 0) {
        plate(2, [0, 0.076, 0], w, 0.146, d, 0.164, 1.246);
        plate(c, [0, 0.166, 0], w + 0.034, 0.088, d + 0.024, 0.148, 1.186);
        for (const s of both) b(3, [0, 0.083, s * d * 0.5], [w - 0.469, 0.043, 0.019], 1.403);
      }
      const floor = (x, y, z, w, h, d, c = 0) =>
        plate(c, [x, y + 0.5 * h, z], w, h, d, Math.min(w, d) * 0.097, 1.228);
      const drum = (c, x, y, z, r, h, n = 12) =>
        tower(
          c,
          [x, y, z],
          [
            [0, r],
            [h, r],
          ],
          n,
          1.26,
        );
      const coin = (c, x, y, z, r, d, n = 14) =>
        tower(
          c,
          [x, y, z],
          [
            [-d / 2, r],
            [d / 2, r],
          ],
          n,
          1.316,
          front,
        );
      const light = (x, y, z, w = 0.14, h = 0.285, c = 3) => windowAt(0, [x, y, z], w, h, c, 2, 1.571);
      const dome = (x, y, z, r, h, c = 1) =>
        tower(
          c,
          [x, y, z],
          [
            [0, r],
            [h * 0.27, r * 0.95],
            [h * 0.61, r * 0.792],
            [h * 0.9, r * 0.412],
            [h, r * 0.13],
          ],
          16,
          1.281,
        );
      const fin = (x, y, z, w, h, c = 1, n = 8) =>
        tower(
          c,
          [x, y, z],
          [
            [0, w],
            [0.098 * h, w * 1.041],
            [h, w * 0.073],
          ],
          n,
          1.245,
        );
      const hall = (x, y, z, w, h, d, c = 0) => {
        floor(x, y, z, w, h, d, c);
        floor(x, y + h - 0.058, z, w + 0.072, 0.097, d + 0.072, 2);
        for (const s of both) b(2, [x + s * w * 0.39, y + h * 0.5, z + d * 0.49], [0.081, h, 0.102], 1.272);
      };
      const pole = (x, y, z, h, rad = 0.094, c = 0) => {
        drum(c, x, y, z, rad, h, 9);
        for (const q of [y, y + h - 0.091]) drum(2, x, q, z, rad * 1.39, 0.091, 9);
        drum(3, x, y + h - 0.149, z, rad * 1.123, 0.056, 9);
      };
      const gate = (x, y, z, w, h) => {
        b(2, [x, y + h * 0.39, z], [w, h * 0.78, 0.118], 1.004);
        coin(2, x, y + h * 0.766, z, w * 0.5, 0.116, 12);
        b(1, [x, y + h * 0.38, z + 0.066], [w * 0.731, h * 0.76, 0.044], 1.21);
        coin(1, x, y + h * 0.762, z + 0.066, w * 0.366, 0.044);
        for (const s of both) b(3, [x + s * 0.083 * w, y + h * 0.431, z + 0.096], [0.028, 0.128, 0.038], 1.544);
      };
      const loop = (c, x, y, z, R, n, w, h = w) =>
        circle(n, (a) => r(c, add([x, y, z], pos(a, R)), add([x, y, z], pos(a + tau / n, R)), w, h, 1.261));
      const stairs = (x, z, w, n, h, d) =>
        all(n, (i) =>
          b(i % 2 === 0 ? 0 : 1, [x, 0.201 + h * (i + 0.5), z - d * i], [w, h + 0.014, d + 0.013], 1.282),
        );
      const flag = (l = 0.5, h = 0.38) => {
        r(2, O, [0, 0.522, 0], 0.041);
        b(3, [l * 0.26, 0.39, 0], [l * 0.52, h, 0.041], 1.402);
        for (const s of both)
          b(3, [l * 0.751, 0.39 + s * h * 0.275, 0], [l * 0.51, h * 0.391, 0.052], 1.381, (q) => xy(s * 0.15, q));
        drum(3, 0, 0.517, 0, 0.062, 0.092, 8);
      };
      build({
        b,
        plate,
        tower,
        r,
        rails,
        roof,
        deck,
        floor,
        coin,
        light,
        hall,
        gate,
        stairs,
        loop,
        dome,
        fin,
        drum,
        pole,
        flag,
      });
    });
  };
}
