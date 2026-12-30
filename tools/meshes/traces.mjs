// Pose library for energy afterimages. The hip is the origin and +X is
// forward. Angles are global degrees from downward, positive towards +X.
// Fixed segment lengths keep the limb proportions across every snapshot.
// node tools/meshes/traces.mjs [--check]
import { workshop, xy, both } from './workshop.mjs';
import { add } from './solids.mjs';
const make = workshop(import.meta.url);
const deg = Math.PI / 180;
const point = (from, a, L) => add(from, xy(a * deg, [0, -L, 0]));
const poses = [
  ['ready', 17, 24, 2, -18, -27, -12, 49, 26, 88],
  ['low', 47, 83, 8, -11, -75, -48, 14, 65, 108],
  ['stride', 31, 72, 13, -42, -81, -61, -12, 44, 132],
  ['pass', 23, 24, -14, 19, -91, -6, 46, 16, 67],
  ['toe', 18, -36, -63, 77, 14, 48, 131, -52, -5],
  ['bound', 29, -51, -107, 94, 28, 74, 131, -72, -21],
  ['fold', 34, 121, -6, 99, -28, 45, 146, 72, 143],
  ['tight', 51, 132, 24, 129, 16, 38, 133, 52, 132],
  ['reach', 13, 48, 22, -9, -24, 151, 162, 114, 144],
  ['plant', 37, 96, -34, 22, -59, 46, 68, 1, 42],
  ['kick', -26, 105, 92, 2, -21, -42, 64, 41, 143],
  ['split', -19, 97, 79, -65, -101, -46, -68, 108, 118],
  ['slide', -48, 92, 82, 54, 15, 121, 163, -58, -69],
  ['crouch', 9, 79, -53, 48, -68, 119, 98, -35, 37],
  ['swipe', 32, 85, -8, -53, -79, 106, 93, -61, -59],
  ['dive', 69, -48, -88, -62, -96, 103, 100, 121, 107],
  ['glide', 70, -45, -79, -53, -67, -72, -53, 109, 96],
  ['land', 39, 95, -21, 51, -84, 42, 11, 84, 41],
  ['cart', 0, 51, 44, -46, -67, 141, 144, -144, -152],
  ['hand', -5, 26, 17, -27, -41, 157, 164, -143, -171],
  ['scissor', -23, 117, 83, 52, -16, 22, 115, 132, 168],
  ['rush', 46, 58, -22, -57, -97, -82, -68, -57, -81],
  ['guard', 4, 49, -23, -21, -38, 21, 108, 54, 143],
  ['skid', -21, 57, 28, 19, -34, 12, 49, -65, -21],
  ['pike', -2, 81, 76, 96, 84, 136, 117, 72, 99],
  ['kneel', 27, 83, -11, 3, -92, -28, 57, 61, 115],
  ['hurdle', 39, 97, 78, -19, -131, 97, 122, -49, -74],
  ['scout', 3, 13, 3, -7, -16, 42, 88, -18, 46],
  ['sail', -7, 71, 23, -29, -51, 174, 165, -138, -167],
  ['lunge', 42, 75, 15, -44, -68, -68, -73, 88, 91],
  ['flare', -16, 72, 37, -17, -67, 137, 145, -145, -123],
  ['drive', 39, -27, -65, 36, -1, 51, 106, -62, -51],
];
for (const [name, lean, t0, s0, t1, s1, u0, l0, u1, l1] of poses)
  make('stride_' + name, 'Afterimage runner in the ' + name + ' position', ({ tower, rod, box }) => {
    const origin = [0, 0, 0],
      bend = (p) => xy(-lean * deg, p);
    const ball = (m, p, R, h = R) =>
      tower(
        m,
        p,
        [
          [-h, 0.017],
          [-h * 0.55, R * 0.831],
          [0, R],
          [h * 0.52, R * 0.839],
          [h, 0.018],
        ],
        8,
        1.36,
      );
    const limb = (a, b, m, w) => rod(m, a, b, w, w * 0.927, 1.541);
    tower(
      2,
      origin,
      [
        [-0.059, 0.121, 0.174],
        [0.088, 0.11, 0.134],
        [0.338, 0.133, 0.204],
        [0.458, 0.127, 0.204],
        [0.503, 0.083, 0.128],
      ],
      8,
      1.34,
      bend,
    );
    tower(
      1,
      origin,
      [
        [0.014, 0.126, 0.168],
        [0.073, 0.118, 0.159],
      ],
      8,
      1.37,
      bend,
    );
    tower(
      0,
      origin,
      [
        [0.225, 0.132, 0.155],
        [0.426, 0.151, 0.239],
        [0.469, 0.121, 0.204],
      ],
      8,
      1.419,
      bend,
    );
    const head = bend([0.049, 0.678, 0]);
    limb(bend([0, 0.446, 0]), head, 2, 0.123);
    ball(0, head, 0.147, 0.179);
    box(2, add(head, [0.087, 0.004, 0]), [0.14, 0.097, 0.253], 1.237, (q) => xy(-0.085, q));
    box(3, add(head, [0.122, 0.018, 0]), [0.094, 0.039, 0.266], 1.758, (q) => xy(-0.103, q));
    // The illuminated spine and scarf make facing readable on light floors.
    limb(bend([-0.133, 0.452, 0.055]), bend([-0.127, 0.126, 0.055]), 3, 0.055);
    const knot = bend([-0.106, 0.511, 0]);
    limb(knot, add(knot, [-0.312, 0.063, 0]), 1, 0.069);
    limb(add(knot, [-0.312, 0.063, 0]), add(knot, [-0.492, -0.021, 0]), 3, 0.044);
    for (const s of both) {
      const near = s > 0,
        [thigh, shin, upper, lower] = near ? [t0, s0, u0, l0] : [t1, s1, u1, l1];
      const hip = [0, 0.011, 0.091 * s],
        knee = point(hip, thigh, 0.348),
        ankle = point(knee, shin, 0.351);
      limb(hip, knee, near ? 0 : 1, 0.13);
      ball(2, knee, 0.081);
      limb(knee, ankle, near ? 1 : 2, 0.109);
      // Boots keep their toes in line with the ankle as the knee folds.
      const toe = point(ankle, 90 + shin * 0.679, 0.14);
      limb(add(ankle, [-0.036, 0.003, 0]), toe, 2, 0.091);
      ball(3, toe, 0.041);
      const shoulder = bend([0, 0.433, s * 0.211]),
        elbow = point(shoulder, upper, 0.276),
        wrist = point(elbow, lower, 0.253);
      ball(near ? 3 : 1, shoulder, 0.098);
      limb(shoulder, elbow, near ? 1 : 2, 0.092);
      ball(2, elbow, 0.059);
      limb(elbow, wrist, near ? 0 : 1, 0.094);
      ball(3, wrist, 0.067);
    }
  });
