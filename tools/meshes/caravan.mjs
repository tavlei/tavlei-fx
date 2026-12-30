// Four travelling buildings. Each rigid part has its own pivot and a
// painted ramp for baked light. Local Y is up. Doors and stages face +Z.
// node tools/meshes/caravan.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise, sdBox } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '100e20 1e1930 353047 574058',
  cedar = '371824 76382b b75d31 f1904a',
  brass = '754028 b96729 f2ac37 ffe585',
  pearl = '826166 c4906e f9d5a0 fff7cd',
  leaf = '11332e 157349 6ab64d d4ed6a';
const palettes = {
  tent: [
    ink,
    cedar,
    brass,
    pearl,
    '87203a d34024 f77118 ffcd5d',
    '07283c 105064 1a9989 78e2b5',
    leaf,
    '801635 b82c36 fc5b37 ffbd61',
  ],
  cart: [
    ink,
    cedar,
    brass,
    '83606b e5aa8c ffe1af fffdda',
    '791936 bb1638 f04441 ff9265',
    '03334b 0b6776 10a698 90f7c2',
    leaf,
    'c73319 f66418 ffac21 ffe77a',
  ],
  tower: [
    '091829 172c46 35486c 577ba0',
    '432236 89412b d57339 f7974a',
    brass,
    pearl,
    '6e1736 ac2541 e43440 ff9362',
    '073645 01646b 039490 5be0bf',
    '31354e 5e6073 929299 c3b49f',
    'a3351c f5781d ffb937 ffea68',
  ],
  stage: [
    '0b0b22 14183f 282458 453678',
    '2e1635 501934 802638 c34c3d',
    brass,
    pearl,
    '4b0d30 981231 dc2741 ff6957',
    '0f1144 272b7f 5852be 9396e8',
    '084151 047881 12bec2 84f7ee',
    'd9712a ffba36 ffee87 fffcda',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'caravan_' + name,
    'Eight painted ramps for the ' + name + ' building. The face normal selects the light level.',
    () => 1,
    {
      side: 192,
      samples: 1,
      palette: (_l, u, v) => {
        const k = Math.min(7, Math.floor(v * 8)),
          row = bands[k];
        const wood = k === 1;
        const grit = (noise(u * (wood ? 9 : 25), v * (wood ? 283 : 74), 39) - 0.5) * (wood ? 0.146 : 0.043);
        const m = 2.998 * clamp((u - 0.098) * 1.16 + grit),
          i = Math.floor(m);
        return row[i].map((x, j) => x + (row[i + 1][j] - x) * (m - i));
      },
    },
  );
}
paint(
  'caravan_haze',
  'Feathered ground contact and additive light pool',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);
paint(
  'caravan_glint',
  'Four long points with a small diamond at the center',
  (x, y) => {
    const r = hypot(x, y),
      main = Math.sqrt(abs(x)) + Math.sqrt(abs(y) * 0.82);
    return clamp((1 - main) * 18) * clamp(1 - r ** 3);
  },
  { side: 64 },
);
paint(
  'caravan_spark',
  'A chip of radiant dust with one chamfered tip',
  (x, y) => clamp(0.5 - 48 * sdBox(x * 0.94 + y * 0.13, y, 0.31, 0.84, 0.225)),
  { side: 48 },
);
paint(
  'caravan_ripple',
  'Faint inner rim and a narrow outer band',
  (x, y) => {
    const r = hypot(x, y);
    return clamp((0.045 - abs(r - 0.89)) * 38) + 0.32 * clamp((0.018 - abs(r - 0.807)) * 104);
  },
  { side: 128 },
);

function model(name, description, build) {
  shape('caravan_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
    const point =
      (at, a = 0) =>
      (p) =>
        add(at, yRotate(a, p));
    // Local beveled blocks. Each size is a full span.
    function block(k, pos, w, h, d, b = 0.02, gain = 1, a = 0) {
      material(k);
      const c = min(w * 0.22, h * 0.26, d * 0.22, b),
        x = w * 0.5,
        z = d * 0.5,
        y = h * 0.5;
      bevel(
        [
          [-y, x - c * 0.52, z - c * 0.52, c * 0.73],
          [-y + c * 0.68, x, z, c],
          [y - c * 0.68, x, z, c],
          [y, x - c * 0.52, z - c * 0.52, c * 0.73],
        ],
        gain,
        point(pos, a),
      );
    }
    function beam(k, start, end, r, s = r, n = 7, gain = 1, phi = 0) {
      material(k);
      const axis = unit(add(end, mul(start, -1))),
        x = unit(cross(axis, abs(axis[1]) < 0.84 ? [0, 1, 0] : [0, 0, 1])),
        z = cross(x, axis);
      const loop = (p, m) => orbit(n, (a) => add(p, add(mul(x, m * cos(a)), mul(z, m * sin(a)))), phi);
      stack([loop(start, r), loop(end, s)], gain);
    }
    function disc(k, x, y, z, r, h, n = 10, gain = 1, phi = 0) {
      beam(k, [x, y, z - h / 2], [x, y, z + h / 2], r, r, n, gain, phi);
    }
    function turned(k, pos, profile, n, gain = 1, a = 0) {
      material(k);
      lathe(profile, n, gain, point(pos), a);
    }
    // A tapered prism with its front face in XY. Vertices are CCW there.
    function plate(k, xy, z, depth, gain = 1) {
      material(k);
      stack(
        [z - depth * 0.5, z + depth * 0.5].map((p) => xy.map(([x, y]) => [x, y, p]).reverse()),
        gain,
      );
    }
    function plank(k, at, w, h, d, gain = 1, tf = (p) => p) {
      material(k);
      const x = w / 2,
        z = d / 2;
      stack(
        [-h / 2, h / 2].map((y) => [
          [x, y, z],
          [-x, y, z],
          [-x, y, -z],
          [x, y, -z],
        ]),
        gain,
        (p) => add(at, tf(p)),
      );
    }
    function ball(k, at, r, gain = 1, segments = 7) {
      const [x, y, z] = typeof r === 'number' ? [r, r, r] : r;
      turned(
        k,
        at,
        [
          [-0.94 * y, 0.34 * x, 0.34 * z],
          [-0.43 * y, 0.9 * x, 0.9 * z],
          [0.31 * y, 0.95 * x, 0.95 * z],
          [0.85 * y, 0.5 * x, 0.5 * z],
          [0.99 * y, 0.18 * x, 0.18 * z],
        ],
        segments,
        gain,
      );
    }
    function emblem(k, x, y, z, r, inner = 0.52, n = 5, gain = 1.15) {
      const tip = (i) => {
        const a = (i * PI) / n,
          l = i % 2 ? r * inner : r;
        return [x - l * sin(a), y + l * cos(a)];
      };
      for (let i = 0; i < n; i++)
        plate(k, [[x, y], tip(i * 2 - 1), tip(i * 2), tip(i * 2 + 1)], z, 0.024, gain);
    }
    build({ material, bevel, triangle, stack, block, beam, disc, turned, plate, plank, ball, emblem });
  });
}

const sides = [-1, 1];
// Both roof panels pivot around the ridge and share a mesh. Their shoes
// travel on the two rails in the base. The lantern swings clear of the fabric.
model(
  'tent_base',
  'Teal woven mat, striped pillows, bedrolls, rails and a pair of rolled blankets',
  ({ plank, block, beam, turned }) => {
    block(0, [0, 0.07, 0], 1.83, 0.118, 1.78, 0.044, 0.97);
    plank(5, [0, 0.135, 0], 1.78, 0.033, 1.744, 0.87);
    for (const side of sides) {
      plank(1, [0, 0.066, 0.883 * side], 3.08, 0.111, 0.112);
      plank(2, [0, 0.123, 0.883 * side], 3.024, 0.014, 0.033, 0.94);
      for (const x of [-1.52, -0.92, 0.92, 1.52]) {
        beam(1, [x, 0, 0.883 * side], [x, 0.15, 0.883 * side], 0.083, 0.068, 6, 0.85);
        beam(2, [x, 0.137, 0.883 * side], [x, 0.184, 0.883 * side], 0.079, 0.072, 6);
      }
      const x = 0.379 * side;
      block(5, [x, 0.215, 0.05], 0.708, 0.128, 1.37, 0.049, 1.092);
      block(3, [x, 0.305, -0.474], 0.592, 0.114, 0.293, 0.049);
      for (let i = 0; i < 4; i++)
        plank(i % 2 === 0 ? 2 : 3, [x, 0.282, 0.327 + i * 0.076], 0.675, 0.014, 0.038, 1.21);
      const roll = (r, l, h, m) => beam(m, [x + l, 0.327, 0.66], [x + h, 0.327, 0.66], r, r, 9);
      roll(0.112, -0.236, 0.236, 7);
      for (const v of [-0.158, 0.158]) roll(0.126, v - 0.035, v + 0.035, 3);
    }
    // Short striped entry rug.
    plank(5, [0, 0.033, 1.141], 0.949, 0.04, 0.387, 1.05);
    for (const z of [1.093, 1.23]) plank(2, [0, 0.055, z], 0.937, 0.011, 0.036, 1.21);
    for (let i = -4; i <= 4; i++) plank(3, [i * 0.102, 0.035, 1.353], 0.047, 0.026, 0.071);
  },
);
model(
  'tent_roof',
  'Saffron canvas wing with ivory hems, appliqué diamonds and ash spars',
  ({ plank, plate, beam, disc }) => {
    const length = 1.565;
    plank(4, [length / 2, -0.005, 0], length, 0.04, 1.775, 1.09);
    for (const z of [-0.802, -0.298, 0.298, 0.802]) {
      plank(abs(z) > 0.7 ? 3 : 2, [length / 2, 0.022, z], length, 0.018, abs(z) > 0.7 ? 0.104 : 0.035, 1.13);
    }
    for (const z of [-0.88, 0.88]) {
      beam(1, [-0.055, -0.01, z], [length + 0.025, -0.01, z], 0.046, 0.037, 8);
      beam(2, [1.43, -0.01, z], [1.53, -0.01, z], 0.046, 0.046, 8, 1.18);
      disc(2, 1.557, 0, z, 0.057, 0.148, 8);
      // A sewn corner facing the opening.
      plate(
        7,
        [
          [0.064, -0.014],
          [0.544, -0.246],
          [1.484, -0.019],
        ],
        z * 0.967,
        0.042,
      );
    }
    for (const [x, z, r] of [
      [0.75, 0, 0.258],
      [0.75, -0.554, 0.146],
      [0.75, 0.554, 0.146],
    ]) {
      const rotate = ([x, y, z]) => [(x - z) * 0.707107, y, (x + z) * 0.707107];
      plank(3, [x, 0.028, z], r, 0.019, r, 1.22, rotate);
      plank(7, [x, 0.04, z], r * 0.586, 0.011, r * 0.586, 1.05, rotate);
    }
    for (const x of [0.114, 1.402]) plank(7, [x, 0.031, 0], 0.078, 0.029, 1.69, 0.92);
    beam(1, [length, 0, -0.919], [length, 0, 0.919], 0.053, 0.053, 7);
  },
);
model('tent_ridge', 'Varnished ridge pole and brass caps with a hanging eye', ({ beam, disc }) => {
  beam(1, [0, 0, -1.024], [0, 0, 1.075], 0.068, 0.071, 8);
  for (const z of [-0.977, 0.968, 1.072]) disc(2, 0, 0, z, 0.079, 0.066, 9, 1.16);
});
model('tent_lamp', 'Swinging metal storm lantern with an amber globe', ({ beam, turned }) => {
  for (const side of sides) {
    beam(0, [0, 0, 0], [side * 0.093, -0.132, 0], 0.013, 0.013, 5);
    beam(1, [side * 0.113, -0.167, 0], [side * 0.108, -0.365, 0], 0.013, 0.013, 5);
  }
  turned(
    2,
    [0, 0, 0],
    [
      [-0.21, 0.158],
      [-0.178, 0.129],
      [-0.164, 0.082],
      [-0.12, 0.046],
    ],
    9,
    1.12,
  );
  turned(
    3,
    [0, 0, 0],
    [
      [-0.37, 0.043],
      [-0.337, 0.084],
      [-0.277, 0.093],
      [-0.187, 0.064],
    ],
    8,
    1.74,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [-0.397, 0.118],
      [-0.364, 0.113],
      [-0.344, 0.058],
    ],
    9,
    1.05,
  );
});
model('tent_flag', 'Turquoise trail pennant with a gold tip and a white diamond', ({ plate, beam, disc }) => {
  beam(1, [0, -0.061, 0], [0, 0.565, 0], 0.032, 0.022, 6);
  disc(2, 0, 0.565, 0, 0.049, 0.065, 7, 1.22);
  plate(
    5,
    [
      [0.004, 0.231],
      [0.634, 0.387],
      [0.004, 0.533],
    ],
    0,
    0.028,
    1.073,
  );
  plate(
    3,
    [
      [0.109, 0.386],
      [0.205, 0.315],
      [0.312, 0.386],
      [0.205, 0.452],
    ],
    0,
    0.04,
    1.24,
  );
});
// A vendor's cart. The four uprights nest in the capped corner posts.
// Counter and fruit medallion have separate horizontal and vertical pivots.
model(
  'cart_base',
  'Orchard wagon on spoke wheels with three bins of lemons, oranges and apples',
  ({ plank, block, beam, ball, disc }) => {
    block(0, [0, 0.461, 0], 1.719, 0.119, 1.044, 0.039, 0.84);
    block(5, [0, 0.624, 0], 1.659, 0.276, 0.97, 0.04, 0.9);
    for (const z of [-0.485, 0.485]) {
      plank(2, [0, 0.746, z], 1.72, 0.066, 0.069, 1.08);
      for (let i = -3; i <= 3; i++) plank(1, [i * 0.225, 0.594, z], 0.203, 0.18, 0.019);
    }
    for (const x of [-0.789, 0.789])
      for (const z of [-0.434, 0.434]) {
        beam(1, [x, 0.377, z], [x, 1.258, z], 0.078, 0.063, 7);
        for (const y of [0.672, 1.21]) beam(2, [x, y, z], [x, y + 0.062, z], 0.082, 0.082, 7, 1.121);
      }
    // A single hardwood axle with four feet to steady the cart.
    beam(0, [-1.055, 0.385, 0], [1.055, 0.385, 0], 0.079, 0.079, 9);
    for (const side of sides) {
      const axle = (x, r, h, k, gain, n = 12) =>
        beam(k, [side * x, 0.385, 0], [side * (x + h), 0.385, 0], r, r, n, gain);
      axle(0.851, 0.381, 0.129, 0, 1.15);
      axle(0.96, 0.335, 0.047, 1, 1.072);
      axle(0.99, 0.276, 0.029, 5, 0.782);
      for (const z of [-0.394, 0.394]) {
        beam(1, [side * 0.608, 0.042, z], [side * 0.619, 0.445, z * 0.825], 0.053, 0.062, 5);
        beam(0, [side * 0.608, 0, z], [side * 0.608, 0.092, z], 0.077, 0.066, 7);
        beam(2, [side * 0.608, 0.064, z], [side * 0.608, 0.097, z], 0.071, 0.071, 7);
      }
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8,
          x = 1.03 * side;
        beam(2, [x, 0.385, 0], [x, 0.385 + 0.301 * cos(a), 0.301 * sin(a)], 0.035, 0.018, 5);
      }
      axle(1.024, 0.1, 0.07, 2, 1.26, 8);
      axle(1.083, 0.059, 0.033, 0, 1.21, 7);
    }
    for (let box = -1; box <= 1; box++) {
      const x = 0.465 * box;
      plank(1, [x, 0.798, 0], 0.433, 0.05, 0.826, 1.14);
      for (const side of sides) plank(3, [x + side * 0.215, 0.856, 0], 0.031, 0.144, 0.8, 0.89);
      for (const z of [-0.39, 0.39]) plank(1, [x, 0.858, z], 0.446, 0.113, 0.038, 1.13);
      for (let i = 0; i < 6; i++) {
        const p = x + (i % 2 ? -0.097 : 0.097),
          z = (Math.floor(i / 2) - 1) * 0.244;
        ball([7, 4, 6][box + 1], [p, 0.937, z], [0.117, 0.125, 0.123], 1.15 + 0.072 * (i % 3), 6);
        if ((i + box) % 2) beam(6, [p, 1.032, z], [p + 0.093, 1.106, z - 0.03], 0.049, 0.011, 5);
      }
      disc(2, x, 0.855, 0.421, 0.028, 0.039, 6);
    }
  },
);
model(
  'cart_canopy',
  'Nine cherry and cream canvas stripes stretched between the corner rails',
  ({ plank, beam, plate }) => {
    for (const side of sides)
      for (const z of [-0.434, 0.434]) {
        const x = 0.789 * side;
        beam(1, [x, -0.817, z], [x, 0.133, z], 0.045, 0.045, 7, 1.39);
        beam(2, [x, -0.033, z], [x, 0.101, z], 0.059, 0.059, 7);
      }
    for (const z of [-0.675, 0.675]) beam(1, [-1.084, 0, z], [1.084, 0, z], 0.042, 0.042, 6);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.238,
        k = i % 2 === 0 ? 4 : 3;
      for (const side of sides) {
        const a = 0.385 * side;
        const turn = ([x, y, z]) => [x, cos(a) * y - sin(a) * z, sin(a) * y + cos(a) * z];
        plank(k, [x, 0.155, 0.347 * side], 0.237, 0.046, 0.755, 1.082, turn);
        plate(
          k,
          [
            [x - 0.118, 0.015],
            [x - 0.116, -0.099],
            [x - 0.073, -0.147],
            [x, -0.179],
            [x + 0.073, -0.147],
            [x + 0.116, -0.099],
            [x + 0.118, 0.016],
          ],
          side * 0.694,
          0.04,
          1.15,
        );
      }
    }
    beam(0, [-0.099, 0.348, 0], [0.099, 0.348, 0], 0.064, 0.064, 8);
    beam(2, [-1.116, 0.296, 0], [1.116, 0.296, 0], 0.036, 0.036, 8, 1.153);
  },
);
model(
  'cart_counter',
  'Hinged serving counter, brass edge and inlaid diamonds',
  ({ plank, beam, disc, emblem }) => {
    plank(5, [0, 0.229, 0], 1.469, 0.432, 0.084, 1.13);
    for (const y of [0.048, 0.426]) plank(2, [0, y, 0], 1.48, 0.035, 0.106, 1.12);
    for (const x of [-0.53, -0.264, 0, 0.264, 0.53]) {
      disc(3, x, 0.228, 0.05, 0.107, 0.024, 4, 1.17);
      disc(4, x, 0.228, 0.069, 0.061, 0.019, 4, 1.26);
    }
    beam(1, [-0.792, 0, 0], [0.792, 0, 0], 0.043, 0.043, 8, 1.08);
  },
);
model(
  'cart_sign',
  'Half orange sign with rind, eight wedges, and two enamel leaves',
  ({ disc, plate, beam }) => {
    beam(1, [0, -0.041, 0], [0, 0.349, 0], 0.036, 0.044, 7, 1.13);
    disc(5, 0, 0.342, 0, 0.289, 0.094, 11, 1.15);
    disc(7, 0, 0.342, 0.051, 0.255, 0.023, 14, 1.31);
    disc(3, 0, 0.342, 0.073, 0.215, 0.025, 14, 1.33);
    for (let i = 0; i < 8; i++) {
      const point = (a, r) => [cos(a) * r, 0.342 + sin(a) * r];
      const a = (i * tau) / 8;
      plate(
        7,
        [point(a, 0.036), point(a - 0.341, 0.177), point(a, 0.195), point(a + 0.341, 0.177)],
        0.093,
        0.018,
        1.21,
      );
    }
    for (const s of sides) beam(6, [0, 0.59, 0], [s * 0.226, 0.746, 0], 0.096, 0.011, 6, 1.224);
  },
);

// A clock case rides on a hollow stone drum. The hour and minute hands
// share one pin. A wooden bird travels through the small black arch above it.
model(
  'tower_base',
  'Octagonal plinth, stone parapet, green enamel gate and brick courses',
  ({ turned, plank, beam, disc, plate }) => {
    const eighth = PI / 8;
    turned(
      6,
      [0, 0, 0],
      [
        [0, 0.854],
        [0.088, 0.854],
        [0.157, 0.782],
        [0.624, 0.782],
        [0.657, 0.841],
        [0.743, 0.841],
      ],
      8,
      0.99,
      eighth,
    );
    for (const y of [0.208, 0.418, 0.612]) {
      turned(
        0,
        [0, 0, 0],
        [
          [y, 0.786],
          [y + 0.022, 0.786],
        ],
        8,
        1,
        eighth,
      );
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + (y === 0.418 ? 0.247 : 0.043);
        const at = (r) => [sin(a) * r, 0, cos(a) * r];
        const r = 0.723 / cos(a - (i * PI) / 4);
        beam(0, add(at(r), [0, y - 0.153, 0]), add(at(r), [0, y, 0]), 0.01, 0.01, 5);
      }
    }
    plank(0, [0, 0.283, 0.739], 0.518, 0.491, 0.107, 0.855);
    plate(
      1,
      [
        [-0.219, 0.036],
        [0.219, 0.036],
        [0.219, 0.421],
        [0, 0.593],
        [-0.219, 0.421],
      ],
      0.808,
      0.072,
    );
    for (const x of [-0.08, 0.08]) plank(5, [x, 0.265, 0.848], 0.145, 0.387, 0.027, 1.183);
    beam(2, [-0.301, 0.427, 0.845], [0, 0.633, 0.845], 0.048, 0.063, 6);
    beam(2, [0.301, 0.427, 0.845], [0, 0.633, 0.845], 0.048, 0.063, 6);
    disc(2, 0.044, 0.277, 0.884, 0.035, 0.04, 8, 1.211);
    for (const x of [-0.422, 0.422]) {
      plank(0, [x, 0.407, 0.738], 0.102, 0.216, 0.062);
      plank(7, [x, 0.407, 0.772], 0.054, 0.163, 0.023, 1.31);
    }
  },
);
model('tower_drum', 'Eight narrow clerestory windows on a telescoping upper drum', ({ turned, plank }) => {
  turned(
    1,
    [0, 0, 0],
    [
      [0, 0.69],
      [0.614, 0.69],
      [0.658, 0.708],
    ],
    8,
    1.15,
    PI / 8,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    for (const [r, w, h, k, gain] of [
      [0.635, 0.384, 0.421, 0, 0.76],
      [0.661, 0.296, 0.327, 7, 1.277],
      [0.681, 0.035, 0.347, 1, 0.97],
    ]) {
      plank(k, yRotate(a, [0, 0.361, r]), w, h, 0.037, gain, (p) => yRotate(a, p));
    }
  }
  turned(
    2,
    [0, 0, 0],
    [
      [0.564, 0.702],
      [0.628, 0.702],
    ],
    8,
    1.172,
    PI / 8,
  );
});
model(
  'tower_head',
  'Cedar clock house with green roof tiles, twelve hour marks and a bird hatch',
  ({ block, plank, plate, disc, beam, ball }) => {
    plate(
      1,
      [
        [-0.603, 0.019],
        [0.603, 0.019],
        [0.603, 0.79],
        [0, 1.301],
        [-0.603, 0.79],
      ],
      0,
      0.829,
      1.196,
    );
    block(0, [0, 0.04, 0], 1.483, 0.08, 1.302, 0.023);
    block(2, [0, 0.095, 0], 1.322, 0.063, 1.127, 0.017, 1.023);
    for (const s of sides) {
      plank(0, [s * 0.546, 0.443, 0.439], 0.089, 0.722, 0.086, 1.13);
      for (const z of [-0.42, 0.417]) plank(2, [s * 0.585, 0.458, z], 0.052, 0.661, 0.057);
      const a = -s * 0.68;
      const turn = ([x, y, z]) => [cos(a) * x - sin(a) * y, sin(a) * x + cos(a) * y, z];
      plank(0, [s * 0.349, 1.067, 0], 1.037, 0.091, 1.268, 1.143, turn);
      for (let i = 0; i < 4; i++) {
        const x = 0.145 + i * 0.194;
        plank(5, [s * x, 1.44 - x * 0.809, 0], 0.312, 0.078, 1.25, 0.88 + 0.066 * (3 - i), turn);
      }
      beam(2, [s * 0.795, 0.719, 0.648], [0, 1.409, 0.648], 0.043, 0.052, 6, 1.28);
      plank(0, [s * 0.617, 0.463, 0], 0.044, 0.591, 0.496);
      for (const z of [-0.122, 0.122]) plank(5, [s * 0.651, 0.46, z], 0.044, 0.465, 0.209, 1.22);
      for (const y of [0.253, 0.467, 0.673]) plank(2, [s * 0.683, y, 0], 0.045, 0.032, 0.478, 1.19);
    }
    beam(2, [0, 1.412, -0.686], [0, 1.412, 0.647], 0.058, 0.058, 8, 1.39);
    ball(7, [0, 1.498, 0], 0.102, 1.3);
    disc(0, 0, 0.5, 0.458, 0.461, 0.119, 20);
    disc(2, 0, 0.5, 0.535, 0.421, 0.091, 20, 1.24);
    disc(3, 0, 0.5, 0.586, 0.364, 0.043, 24, 1.232);
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12;
      const turn = ([x, y, z]) => [cos(a) * x + sin(a) * y, -sin(a) * x + cos(a) * y, z];
      plank(
        0,
        [sin(a) * 0.295, 0.5 + cos(a) * 0.295, 0.621],
        i % 3 ? 0.022 : 0.047,
        i % 3 ? 0.054 : 0.097,
        0.025,
        1.1,
        turn,
      );
    }
    disc(2, 0, 1.096, 0.459, 0.194, 0.102, 12, 1.122);
    disc(0, 0, 1.096, 0.526, 0.166, 0.048, 12, 0.781);
    plank(2, [0, 0.956, 0.675], 0.367, 0.068, 0.338, 1.33);
  },
);
for (const [name, l, w, k] of [
  ['hour', 0.201, 0.04, 4],
  ['minute', 0.257, 0.026, 0],
]) {
  model('tower_' + name, 'Pointed ' + name + ' hand on a brass hub', ({ plate, disc }) => {
    plate(
      k,
      [
        [0, -0.089],
        [w, 0],
        [w * 0.83, l * 0.73],
        [0, l],
        [-w * 0.83, l * 0.73],
        [-w, 0],
      ],
      0,
      0.022,
      1.212,
    );
    disc(2, 0, 0, 0.01, 0.055, 0.034, 10, 1.363);
  });
}
model(
  'tower_bird',
  'Carved yellow cuckoo with ruby cheeks, wings, tiny eyes and a beak',
  ({ ball, beam }) => {
    for (const s of sides) beam(2, [s * 0.041, -0.139, -0.04], [s * 0.041, -0.031, -0.015], 0.012, 0.018, 5);
    ball(7, [0, 0.018, -0.021], [0.097, 0.098, 0.122], 1.079);
    ball(7, [0, 0.084, 0.033], [0.091, 0.084, 0.099], 1.108);
    beam(4, [0, 0.067, 0.102], [0, 0.061, 0.194], 0.046, 0.006, 5, 1.31);
    for (const s of sides) {
      ball(0, [s * 0.051, 0.104, 0.113], 0.013, 1.119, 5);
      ball(4, [s * 0.068, 0.071, 0.104], 0.014, 1.373, 6);
      ball(2, [s * 0.08, 0.008, -0.026], [0.033, 0.044, 0.087], 1.12, 6);
    }
  },
);
// Four overlapping drops per side concertina into two narrow bundles.
// The theatre travels as a jewellery box with a small folding apron.
model(
  'stage_base',
  'Lacquered theatre case with fluted trim, gold feet and a diamond clasp',
  ({ block, plank, disc, beam, emblem }) => {
    block(0, [0, 0.233, 0], 2.34, 0.349, 1.287, 0.067);
    block(2, [0, 0.13, 0], 2.36, 0.077, 1.299, 0.035, 1.18);
    block(1, [0, 0.262, 0], 2.351, 0.164, 1.301, 0.031, 1.24);
    block(2, [0, 0.361, 0], 2.378, 0.035, 1.324, 0.013, 1.182);
    block(5, [0, 0.398, 0.015], 2.272, 0.045, 1.269, 0.019, 1.209);
    for (const x of [-0.989, 0.989])
      for (const z of [-0.489, 0.489]) beam(2, [x, 0.003, z], [x, 0.138, z], 0.116, 0.068, 7);
    for (let i = -4; i <= 4; i++) disc(2, i * 0.251, 0.249, 0.665, 0.043, 0.028, 4, 1.236);
    disc(0, 0, 0.257, 0.674, 0.169, 0.04, 8);
    disc(2, 0, 0.257, 0.703, 0.144, 0.024, 4, 1.285);
    disc(6, 0, 0.257, 0.724, 0.082, 0.014, 4, 1.4);
  },
);
model(
  'stage_frame',
  'Starry stage with lapis backdrop, gilded pillars, a scalloped valance and three footlights',
  ({ block, plank, plate, disc, beam, ball, emblem }) => {
    block(5, [0, 0.605, -0.437], 2.11, 1.225, 0.096, 0.038, 0.902);
    block(0, [0, 0.632, -0.372], 1.872, 1.139, 0.045, 0.02, 1.124);
    for (let i = 0; i < 23; i++) {
      const x = 0.823 * sin(2.753 * i),
        y = 0.613 + 0.485 * cos(1.837 * i);
      disc(i % 4 === 1 ? 6 : 3, x, y, -0.337, 0.012 + 0.007 * (i % 3), 0.019, 4, 1.218);
    }
    for (const side of sides) {
      const x = 1.061 * side;
      plank(4, [side * 0.913, 0.601, 0.011], 0.154, 1.109, 0.044, 0.869);
      plank(1, [x, 0.603, -0.11], 0.155, 1.227, 0.686, 1.114);
      for (const z of [-0.37, 0.214]) {
        beam(2, [x, 0.098, z], [x, 1.192, z], 0.069, 0.053, 8, 1.28);
        for (const y of [0.041, 0.154, 1.121]) beam(2, [x, y, z], [x, y + 0.055, z], 0.098, 0.098, 8, 1.239);
      }
      ball(6, [x, 1.419, 0.096], 0.091, 1.197);
    }
    block(2, [0, 1.234, 0.074], 2.341, 0.147, 1.026, 0.033, 1.206);
    block(5, [0, 1.337, 0.079], 2.186, 0.09, 0.905, 0.023, 1.202);
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.417;
      for (const [k, y, z] of [
        [2, 1.013, 0.542],
        [4, 1.058, 0.571],
      ]) {
        plate(
          k,
          [
            [x - 0.215, 1.227],
            [x - 0.157, y + 0.051],
            [x, y],
            [x + 0.157, y + 0.051],
            [x + 0.215, 1.227],
          ],
          z,
          0.032,
          1.213,
        );
      }
    }
    disc(2, 0, 1.348, 0.515, 0.222, 0.127, 12, 1.282);
    disc(5, 0, 1.348, 0.58, 0.18, 0.029, 12);
    emblem(7, 0, 1.348, 0.621, 0.154, 0.48, 5, 1.377);
    block(1, [0, 0.012, 0.051], 2.23, 0.081, 1.09, 0.028, 1.181);
    for (let i = -1; i <= 1; i++) {
      const x = 0.702 * i;
      disc(2, x, 0.065, 0.597, 0.106, 0.09, 9, 1.22);
      disc(3, x, 0.065, 0.661, 0.067, 0.04, 9, 1.36);
    }
  },
);
model('stage_lift', 'Telescoping gold-banded support beneath the stage', ({ block, plank }) => {
  block(1, [0, -0.214, -0.03], 2.103, 0.413, 0.957, 0.032, 1.149);
  for (let i = -4; i <= 4; i++) plank(5, [i * 0.211, -0.182, 0.463], 0.162, 0.203, 0.031, 1.14);
  for (const y of [-0.354, -0.056]) plank(2, [0, y, 0.456], 2.083, 0.041, 0.051, 1.151);
});
model('stage_drape', 'Pleated velvet curtain with gold edging and a tassel', ({ plank, turned, beam }) => {
  turned(
    4,
    [0, 0.516, 0],
    [
      [-0.491, 0.167, 0.069],
      [-0.323, 0.144, 0.056],
      [0.104, 0.133, 0.064],
      [0.601, 0.157, 0.067],
    ],
    8,
    1.193,
  );
  beam(2, [-0.143, 0.086, 0.021], [0.142, 0.086, 0.021], 0.018, 0.018, 6, 1.27);
  plank(1, [0.117, 0.598, 0.028], 0.018, 1.018, 0.029, 0.908);
  turned(
    2,
    [0, 0.013, 0.017],
    [
      [0, 0.027],
      [0.062, 0.009],
    ],
    6,
    1.171,
  );
});
model(
  'stage_moon',
  'Carved crescent moon suspended with a thread and a tiny turquoise drop',
  ({ beam, plate, disc }) => {
    const r = 0.371,
      a = 0.942;
    const outer = (t) => [r * cos(a + (tau - 2 * a) * t), -0.617 + r * sin(a + (tau - 2 * a) * t)];
    const inner = (t) => [r * cos(a) + 0.009 - 0.278 * sin(t * PI), -0.617 + r * sin(a) * cos(t * PI)];
    for (let i = 0; i < 18; i++) {
      const u = i / 18,
        v = (i + 1) / 18;
      plate(7, [outer(u), outer(v), inner(v), inner(u)], 0, 0.084, 1.422);
    }
    beam(3, [-0.105, 0.002, 0], [-0.105, -0.316, 0], 0.009, 0.009, 4);
    disc(1, -0.216, -0.587, 0.053, 0.021, 0.02, 8, 0.851);
    disc(4, -0.274, -0.636, 0.053, 0.03, 0.022, 7, 1.184);
    beam(2, [-0.143, -0.932, 0], [-0.143, -1.014, 0], 0.01, 0.01, 5);
    disc(6, -0.143, -1.047, 0, 0.056, 0.048, 4, 1.321);
  },
);
model('stage_star', 'Gold star on a fine silver string', ({ beam, emblem, disc }) => {
  beam(3, [0, 0.012, 0], [0, -0.398, 0], 0.008, 0.008, 5, 1.22);
  emblem(7, 0, -0.483, 0, 0.142, 0.465, 5, 1.286);
  disc(6, 0, -0.483, 0.033, 0.033, 0.023, 5, 1.398);
});
