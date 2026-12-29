// Four mechanical watchtowers. +Z is the local firing direction, Y is up.
// The origin of each moving piece lies at its real pivot.
// node tools/meshes/sentries.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise, sdBox } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '091426 142448 215078 459ab0',
  wood = '35172e 713734 b45c3c e49a56',
  brass = '692637 c26126 ffa632 fff3a7',
  porcelain = '817092 b695aa f6dbbe fff9dc',
  surf = '123b6c 007d9e 13bfd0 88fff2',
  jade = '00314e 025567 138f83 47e0b6',
  lit = 'a44134 fe8725 ffd645 fffdd7';
const palettes = {
  koi: [
    ink,
    wood,
    brass,
    porcelain,
    '650f2b c32220 f74228 ff9941',
    '103957 137687 07939a 65e5bb',
    '3c183a c83553 ff8758 ffeb73',
    '0c6ca3 00c4e6 47e0f8 eeffff',
  ],
  oak: [
    '23152a 422735 6f4341 92574c',
    '3a1730 7f3426 c56e35 f5a94a',
    brass,
    porcelain,
    '103a3e 1d7548 51ad45 c6f770',
    '89a839 c9b632 e6cb67 fef9d8',
    '9b283d d5483b ff7b35 fff29d',
    '33b56b 66df73 d5ff67 ffffeb',
  ],
  prism: [
    '0a1243 181d70 24379c 5374bd',
    '2c1a59 454396 7763c2 b4a5eb',
    '613563 a95257 eb9973 fff4c6',
    '7d99ce 9fc7ec dcfcff ffffff',
    '114fa4 1382dc 25c6fa 8bf3ff',
    '0b357d 4067cd 75a2f8 b7fbff',
    '733890 c256d5 ea8cff fef1ff',
    '118abd 42e6ff bcffff ffffff',
  ],
  bell: [
    '150d30 301447 493272 8762aa',
    '3b1824 733134 b3473a fa8842',
    '7f2823 c95726 ff9c37 fff282',
    porcelain,
    '33185e 5426a4 914add f9a9ff',
    '5b336d 8b48aa b08edd d9cafa',
    '983552 f84565 ff9269 ffeb93',
    '0a4e95 14b9eb 70f0ff ffffff',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'sentries_' + name,
    'Eight painted ramps for the ' + name + ' finishes. The face normal selects the light level.',
    () => 1,
    {
      side: 160,
      samples: 1,
      palette: (_l, u, v) => {
        const k = Math.min(7, Math.floor(v * 8)),
          row = bands[k];
        const wood = k === 1;
        const grit = (noise(u * (wood ? 9 : 25), v * (wood ? 283 : 74), 39) - 0.5) * (wood ? 0.14 : 0.063);
        const m = 2.998 * clamp((u - 0.06) * 1.16 + grit),
          i = Math.floor(m);
        return row[i].map((x, j) => x + (row[i + 1][j] - x) * (m - i));
      },
    },
  );
}
paint(
  'sentries_haze',
  'Feathered ground contact and additive light pool',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);
paint(
  'sentries_glint',
  'Four long points with a small diamond at the center',
  (x, y) => {
    const r = hypot(x, y),
      main = Math.sqrt(abs(x)) + Math.sqrt(abs(y) * 0.82);
    return clamp((1 - main) * 18) * clamp(1 - r ** 3);
  },
  { side: 64 },
);
paint(
  'sentries_spark',
  'A chip of radiant dust with one chamfered tip',
  (x, y) => clamp(0.5 - 48 * sdBox(x * 0.94 + y * 0.13, y, 0.31, 0.84, 0.225)),
  { side: 48 },
);
paint(
  'sentries_ripple',
  'Faint inner rim and a narrow outer band',
  (x, y) => {
    const r = hypot(x, y);
    return clamp((0.045 - abs(r - 0.89)) * 38) + 0.32 * clamp((0.018 - abs(r - 0.807)) * 104);
  },
  { side: 128 },
);

paint(
  'sentries_foam',
  'Soft-edged plume above the nozzle',
  (x, y) => {
    const a = Math.atan2(y, x);
    return clamp(
      8 *
        (0.73 +
          0.049 * Math.cos(a * 8) +
          0.043 * Math.sin(a * 5) +
          0.096 * (noise(7 * x, 7 * y, 72) - 0.5) -
          hypot(x, y)),
    );
  },
  { side: 80 },
);
function model(name, description, build) {
  shape('sentries_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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
    // Choose winding after mirroring. The plate outline is convex.
    function cut(k, xy, z, depth, gain = 1) {
      const sum = xy.reduce((s, [x, y], i) => {
        const [a, b] = xy[(i + 1) % xy.length];
        return s + x * b - y * a;
      }, 0);
      plate(k, sum < 0 ? [...xy].reverse() : xy, z, depth, gain);
    }
    function tube(k, path, radius, segments = 6) {
      material(k);
      const rings = path.map((p, i) => {
        const delta = unit(add(path[min(i + 1, path.length - 1)], mul(path[max(0, i - 1)], -1)));
        const u = unit(cross(delta, [0, 0, 1])),
          v = cross(u, delta);
        const r = typeof radius === 'function' ? radius(i / (path.length - 1)) : radius;
        return orbit(segments, (a) => add(p, add(mul(u, r * cos(a)), mul(v, r * sin(a)))));
      });
      stack(rings);
    }
    build({
      material,
      bevel,
      triangle,
      stack,
      cut,
      tube,
      block,
      beam,
      disc,
      turned,
      plate,
      plank,
      ball,
      emblem,
    });
  });
}

const sides = [-1, 1];

// Low terraces on independent plans. No shared pedestal across silhouettes.
function windows({ block, plank }, k, y, r, w, n) {
  orbit(
    n,
    (a) => {
      const at = (h, d) => [Math.sin(a) * d, h, Math.cos(a) * d];
      block(0, at(y, r), w, 0.258, 0.047, 0.013, 0.75, a);
      for (const dx of [-1, 1])
        plank(
          k,
          add(at(y, r + 0.029), yRotate(a, [dx * w * 0.208, 0, 0])),
          w * 0.268,
          0.17,
          0.017,
          1.09,
          (p) => yRotate(a, p),
        );
    },
    0,
  );
}

model(
  'koi_court',
  'An octagonal carp shrine. Scalloped jade eaves above red timber columns and a low reflecting pool.',
  (o) => {
    const { turned, block, beam, plank, disc } = o;
    turned(
      0,
      [0, 0, 0],
      [
        [0.008, 1.33, 1.12],
        [0.092, 1.39, 1.21],
        [0.218, 1.34, 1.17],
      ],
      8,
      0.97,
      PI / 8,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [0.176, 1.35, 1.18],
        [0.204, 1.37, 1.206],
        [0.253, 1.28, 1.12],
      ],
      8,
      0.96,
      PI / 8,
    );
    turned(
      7,
      [0, 0, 0],
      [
        [0.233, 1.24, 1.09],
        [0.241, 1.255, 1.103],
      ],
      8,
      0.84,
      PI / 8,
    );
    block(0, [0, 0.331, 0], 1.62, 0.233, 1.28, 0.075);
    block(3, [0, 0.621, 0], 1.38, 0.453, 1, 0.039);
    for (const s of sides) {
      for (const d of sides)
        turned(
          4,
          [s * 0.688, 0, d * 0.52],
          [
            [0.393, 0.103, 0.103],
            [0.902, 0.084, 0.084],
          ],
          8,
          1,
        );
      for (const x of [0.311, 0.524]) {
        plank(0, [s * x, 0.642, 0.508], 0.168, 0.312, 0.036);
        for (let i = 0; i < 3; i++) plank(2, [s * x, 0.553 + i * 0.086, 0.547], 0.105, 0.041, 0.027, 1.13);
      }
      block(1, [s * 0.364, 0.293, 0.79], 0.116, 0.323, 0.11, 0.028);
      block(2, [s * 0.364, 0.447, 0.79], 0.135, 0.056, 0.13, 0.016);
    }
    block(4, [0, 0.683, 0.523], 0.312, 0.387, 0.042, 0.019, 0.84);
    disc(2, 0, 0.681, 0.56, 0.071, 0.067, 8);
    for (let i = 0; i < 3; i++)
      block(3, [0, 0.256 + i * 0.049, 0.998 - i * 0.109], 0.556, 0.074, 0.181, 0.014);
    block(4, [0, 0.865, 0], 1.85, 0.154, 1.36, 0.047);
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.149,
        h = 0.918 + 0.145 * (Math.abs(x) / 0.894) ** 4;
      for (const sign of sides) {
        beam(5, [x * 0.563, 1.196, sign * 0.285], [x, h, sign * 0.785], 0.091, 0.105, 7, 1.1);
        beam(2, [x, h, sign * 0.78], [x, h - 0.016, sign * 0.843], 0.093, 0.089, 7, 1.01);
      }
    }
    for (const s of sides) block(5, [s * 0.704, 1.04, 0], 0.413, 0.152, 0.959, 0.064);
    turned(
      0,
      [0, 0, 0],
      [
        [0.941, 0.84, 0.626],
        [1.211, 0.74, 0.533],
        [1.279, 0.69, 0.488],
      ],
      10,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [1.202, 0.757, 0.564],
        [1.251, 0.751, 0.561],
      ],
      10,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [1.263, 0.457, 0.429],
        [1.327, 0.469, 0.419],
        [1.393, 0.412, 0.366],
      ],
      10,
      1.03,
    );
    turned(
      0,
      [0, 0, 0],
      [
        [1.29, 0.417, 0.389],
        [1.381, 0.477, 0.431],
        [1.422, 0.465, 0.424],
      ],
      10,
    );
  },
);

model('koi_head', 'Porcelain fish with a broad vermilion saddle, brass lips and black eyes', (o) => {
  const { ball, disc, beam, cut, tube, turned } = o;
  // The main axis runs through the barrel. The dark center of the mouth
  // meets the launch socket at local (0,0,1.117).
  beam(3, [0, 0, -0.57], [0, 0, 0.43], 0.475, 0.614, 14, 1.041);
  beam(4, [0, 0, -0.618], [0, 0, 0.063], 0.475, 0.567, 14, 1.007);
  beam(3, [0, 0, 0.427], [0, 0, 0.829], 0.615, 0.364, 14);
  ball(4, [0, 0.532, 0.192], [0.353, 0.131, 0.427], 1.1, 10);
  disc(4, 0, 0, 0.879, 0.384, 0.185, 12, 1.07);
  disc(2, 0, 0, 0.993, 0.432, 0.126, 12, 1.096);
  disc(4, 0, 0, 1.057, 0.345, 0.05, 12);
  disc(0, 0, 0, 1.084, 0.294, 0.041, 12, 0.664);
  disc(7, 0, 0, 1.106, 0.201, 0.022, 12, 0.95);
  for (const s of sides) {
    const x = s * 0.378;
    ball(4, [x, 0.23, 0.624], [0.175, 0.191, 0.132], 1.06, 10);
    disc(2, x, 0.239, 0.719, 0.177, 0.103, 12);
    disc(0, x, 0.239, 0.787, 0.125, 0.063, 10, 0.58);
    disc(3, x - 0.034, 0.276, 0.832, 0.043, 0.024, 8, 1.23);
    for (let j = 0; j < 4; j++) {
      const dz = 0.119 - j * 0.176;
      ball(6, [s * (0.542 - 0.01 * j), 0.07 + 0.068 * (j % 2), dz], [0.058, 0.153, 0.156], 1.14, 7);
    }
    const whisker = all(9, (i) => {
      const u = i / 8;
      return [s * (0.296 + 0.537 * sin(u * 1.913)), -0.134 - 0.204 * sin(4.04 * u), 0.913 + 0.153 * u];
    });
    tube(2, whisker, (x) => 0.036 * (1 - 0.6 * x), 6);
  }
  for (let k = 0; k < 4; k++)
    beam(4, [0, 0.438, 0.21 - k * 0.182], [0, 0.747 - 0.028 * k, -0.011 - k * 0.198], 0.109, 0.026, 5, 1.144);
  disc(2, 0, 0, -0.597, 0.504, 0.081, 12, 0.923);
  // A flared fan tail visible beyond the roofline, even from the front.
  beam(3, [0, 0, -0.563], [0, 0.21, -0.911], 0.388, 0.145, 9);
  for (const s of sides) {
    cut(
      4,
      [
        [s * 0.045, 0.169],
        [s * 0.48, 0.441],
        [s * 0.633, 0.846],
        [s * 0.332, 0.743],
        [s * 0.041, 0.495],
      ],
      -0.928,
      0.132,
    );
    beam(2, [s * 0.072, 0.241, -0.84], [s * 0.476, 0.707, -0.85], 0.051, 0.018, 5, 1.084);
  }
});
model('koi_fin', 'Hinged side fin with three gold rays', ({ cut, beam, disc }) => {
  cut(
    4,
    [
      [0, -0.081],
      [0.188, -0.164],
      [0.698, -0.071],
      [0.766, 0.185],
      [0.699, 0.421],
      [0.249, 0.276],
      [0.037, 0.112],
    ],
    0,
    0.113,
    1.069,
  );
  for (const s of sides) {
    for (let j = 0; j < 3; j++)
      beam(2, [0.113, 0.03, s * 0.066], [0.663, 0.021 + 0.135 * j, s * 0.066], 0.023, 0.014, 5, 1.08);
    disc(2, 0, 0, s * 0.075, 0.135, 0.085);
    disc(5, 0, 0, s * 0.127, 0.073, 0.031, 7);
  }
});

model(
  'oak_keep',
  'Hollow oak rampart with a round front door, root toes and a double bearing for the throwing arm',
  (o) => {
    const { turned, block, plank, disc, beam, ball, emblem } = o;
    turned(
      0,
      [0, 0, 0],
      [
        [0.006, 1.073, 1.052],
        [0.183, 1.192, 1.14],
        [0.552, 0.978, 0.932],
        [1.012, 0.903, 0.864],
        [1.143, 0.952, 0.901],
      ],
      11,
    );
    turned(
      1,
      [0, 0, 0],
      [
        [1.129, 0.958, 0.912],
        [1.191, 0.963, 0.914],
        [1.211, 0.895, 0.843],
      ],
      11,
      1.017,
    );
    turned(
      0,
      [0, 0, 0],
      [
        [1.189, 0.767, 0.725],
        [1.222, 0.762, 0.724],
      ],
      11,
      0.712,
    );
    // Sapwood, short roots and a grass skirt. Leave an opening in front.
    orbit(12, (a, i) => {
      const p = (r, y) => [sin(a) * r, y, cos(a) * r * 0.94],
        f = sin(i * 7.29);
      beam(
        i % 4 === 3 ? 0 : 1,
        p(1.041, 0.176),
        p(0.891, 1.127 + 0.106 * f),
        0.208,
        0.187,
        5,
        0.914 + f * 0.113,
      );
      if (!i || i === 11 || i === 1) return;
      beam(0, p(1.221 + 0.057 * f, 0.158), p(0.942, 0.753 + 0.11 * f), 0.161, 0.121, 5, 1.1);
      ball(4, p(1.06, 0.224), [0.29, 0.163, 0.34], 1.015 + 0.173 * f, 6);
      ball(4, p(1.268, 0.115), [0.158, 0.094, 0.154], 1.143, 6);
      if (i % 2 === 0) ball(6, p(1.255, 0.322), 0.104, 1.107, 6);
    });
    for (const [y, r] of [
      [0.83, 1.089],
      [0.927, 1.067],
    ])
      turned(
        2,
        [0, 0, 0],
        [
          [y - 0.035, r, r * 0.954],
          [y + 0.033, r + 0.005, r * 0.952],
        ],
        12,
        0.916,
      );
    disc(0, 0, 0.523, 1.073, 0.48, 0.21, 14);
    disc(2, 0, 0.523, 1.171, 0.427, 0.066, 14);
    disc(4, 0, 0.523, 1.208, 0.337, 0.057, 13);
    for (const i of [-2, -1, 0, 1, 2]) {
      plank(0, [i * 0.105, 0.516, 1.24], 0.013, 0.62 - 0.066 * abs(i), 0.016, 0.59);
    }
    disc(2, 0.188, 0.473, 1.266, 0.056, 0.079, 7, 1.15);
    disc(0, 0, 0.647, 1.254, 0.108, 0.034, 8);
    disc(3, 0, 0.647, 1.274, 0.077, 0.023, 8);
    block(1, [0, 0.079, 1.246], 0.816, 0.15, 0.362, 0.052);
    for (const s of sides) {
      const x = 0.418 * s;
      beam(0, [x, 1.088, -0.39], [x, 1.612, 0], 0.152, 0.113, 5);
      beam(1, [x, 1.096, 0.424], [x, 1.606, 0], 0.164, 0.127, 5, 1.074);
      beam(2, [x - 0.179, 1.542, 0], [x + 0.179, 1.542, 0], 0.201, 0.201, 10);
      beam(0, [x - 0.198, 1.542, 0], [x + 0.197, 1.542, 0], 0.128, 0.128, 8);
      // The railing uprights flank the channel swept by the cup.
      for (const d of sides) {
        block(0, [s * 0.662, 1.181, d * 0.47], 0.211, 0.544, 0.243, 0.024);
        block(2, [s * 0.662, 1.436, d * 0.47], 0.24, 0.104, 0.27, 0.024);
      }
      block(1, [s * 0.664, 1.227, 0], 0.193, 0.157, 0.952, 0.026);
      disc(2, s * 0.724, 1.067, 0.664, 0.212, 0.098);
      disc(0, s * 0.724, 1.067, 0.72, 0.163, 0.062);
      emblem(7, s * 0.724, 1.066, 0.761, 0.127, 0.49, 4);
    }
  },
);
model(
  'oak_arm',
  'Split hickory lever with a brass sling and a dark counterweight',
  ({ block, turned, beam, disc }) => {
    beam(0, [-0.668, 0, 0], [0.668, 0, 0], 0.097, 0.097, 9);
    for (const s of sides) {
      beam(2, [s * 0.602, 0, 0], [s * 0.697, 0, 0], 0.113, 0.102, 9, 1.117);
      beam(1, [s * 0.107, -0.196, 0], [s * 0.16, 0.814, 0], 0.1, 0.079, 6, 1.04);
      beam(2, [s * 0.107, 0.267, 0], [s * 0.146, 0.753, 0], 0.054, 0.032, 6);
    }
    block(0, [0, -0.174, 0], 0.438, 0.19, 0.219, 0.042);
    disc(2, 0, 0, 0, 0.119, 0.264, 10);
    block(1, [0, 0.647, 0], 0.416, 0.139, 0.157, 0.022);
    turned(
      2,
      [0, 0, 0],
      [
        [0.729, 0.12, 0.117],
        [0.773, 0.215, 0.177],
        [0.911, 0.32, 0.316],
        [0.975, 0.319, 0.318],
      ],
      9,
      1.015,
    );
    turned(
      0,
      [0, 0, 0],
      [
        [0.951, 0.282, 0.278],
        [0.988, 0.288, 0.271],
      ],
      9,
    );
  },
);
model(
  'oak_acorn',
  'A seed with a checked red cap, hooked stem and a single green sprout',
  ({ ball, turned, beam, cut, disc }) => {
    turned(
      1,
      [0, 0, 0],
      [
        [-0.309, 0.03, 0.029],
        [-0.173, 0.212, 0.205],
        [-0.029, 0.267, 0.254],
        [0.136, 0.246, 0.251],
      ],
      11,
      1.168,
    );
    turned(
      6,
      [0, 0, 0],
      [
        [0.058, 0.281, 0.269],
        [0.089, 0.299, 0.29],
        [0.186, 0.264, 0.264],
        [0.256, 0.124, 0.117],
      ],
      11,
      1.106,
    );
    orbit(9, (a, i) => ball(2, [0.283 * sin(a), 0.127 + 0.015 * (i % 2), 0.278 * cos(a)], 0.043, 1.11, 5));
    beam(0, [0, 0.197, 0], [-0.051, 0.378, 0], 0.062, 0.038, 5);
    cut(
      4,
      [
        [-0.04, 0.318],
        [0.101, 0.289],
        [0.223, 0.395],
        [0.15, 0.44],
        [0.037, 0.426],
      ],
      0.017,
      0.075,
      1.17,
    );
    disc(3, -0.119, -0.061, 0.219, 0.059, 0.043, 7, 1.2);
  },
);
model('oak_leaf', 'A hinged serrated leaf with raised lime midrib', ({ cut, disc, beam }) => {
  const edge = [
    [0, -0.08],
    [0.289, -0.218],
    [0.468, -0.181],
    [0.809, 0.223],
    [0.496, 0.316],
    [0.278, 0.277],
    [0, 0.073],
  ];
  cut(4, edge, 0, 0.087, 1.08);
  for (const s of sides) {
    beam(5, [0.04, 0, s * 0.049], [0.747, 0.212, s * 0.049], 0.029, 0.009, 5, 1.126);
    for (let i = 0; i < 3; i++)
      beam(
        5,
        [0.176 + 0.168 * i, 0.034 + 0.05 * i, s * 0.047],
        [0.272 + 0.15 * i, -0.14 + 0.104 * i, s * 0.048],
        0.018,
        0.009,
        4,
      );
    disc(2, 0, 0, 0.063 * s, 0.082, 0.045, 7);
  }
});

model(
  'prism_spire',
  'A blue observatory. Three satellite pinnacles step around the snow-covered drum.',
  (o) => {
    const { block, beam, turned, plank } = o;
    turned(
      0,
      [0, 0, 0],
      [
        [0.006, 1.247, 1.115],
        [0.197, 1.227, 1.131],
        [0.26, 1.07, 0.941],
      ],
      6,
      1.089,
      PI / 6,
    );
    turned(
      3,
      [0, 0, 0],
      [
        [0.158, 1.242, 1.141],
        [0.204, 1.229, 1.134],
        [0.276, 1.162, 1.013],
      ],
      6,
      1,
      PI / 6,
    );
    turned(
      1,
      [0, 0, 0],
      [
        [0.205, 0.81, 0.81],
        [0.371, 0.78, 0.78],
        [1.077, 0.637, 0.637],
        [1.182, 0.754, 0.754],
      ],
      8,
      1,
      PI / 8,
    );
    turned(
      0,
      [0, 0, 0],
      [
        [0.347, 0.797, 0.797],
        [0.485, 0.758, 0.758],
      ],
      8,
      0.88,
      PI / 8,
    );
    windows(o, 7, 0.749, 0.682, 0.331, 8);
    orbit(
      8,
      (a) => {
        const p = (r, y) => [r * sin(a), y, r * cos(a)];
        beam(0, p(0.769, 0.416), p(0.638, 1.118), 0.074, 0.067, 5, 1.112);
        beam(2, p(0.769, 0.468), p(0.752, 0.566), 0.087, 0.079, 5, 1.128);
        beam(2, p(0.642, 1.019), p(0.64, 1.097), 0.075, 0.079, 5, 1.115);
      },
      PI / 8,
    );
    turned(
      0,
      [0, 0, 0],
      [
        [1.097, 0.711, 0.711],
        [1.214, 0.884, 0.884],
        [1.334, 0.861, 0.861],
      ],
      8,
      1.05,
      PI / 8,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [1.236, 0.894, 0.894],
        [1.298, 0.894, 0.894],
      ],
      8,
      1.115,
      PI / 8,
    );
    turned(
      3,
      [0, 0, 0],
      [
        [1.303, 0.866, 0.866],
        [1.359, 0.896, 0.896],
        [1.427, 0.798, 0.798],
      ],
      8,
      1.07,
      PI / 8,
    );
    turned(
      0,
      [0, 0, 0],
      [
        [1.404, 0.562, 0.562],
        [1.531, 0.491, 0.491],
      ],
      10,
    );
    turned(
      7,
      [0, 0, 0],
      [
        [1.482, 0.516, 0.516],
        [1.515, 0.546, 0.546],
        [1.564, 0.486, 0.486],
      ],
      10,
      1.04,
    );
    orbit(
      3,
      (a, i) => {
        const p = (r, y) => [sin(a) * r, y, cos(a) * r];
        const y = [0.762, 1.022, 0.65][i],
          c = p(0.936, 0);
        turned(
          5,
          c,
          [
            [0.246, 0.249, 0.249],
            [y, 0.152, 0.152],
            [y + 0.071, 0.248, 0.248],
          ],
          6,
        );
        turned(
          2,
          c,
          [
            [y + 0.047, 0.253, 0.253],
            [y + 0.106, 0.242, 0.242],
          ],
          6,
          1.037,
        );
        turned(
          4,
          c,
          [
            [y + 0.092, 0.238, 0.238],
            [y + 0.324, 0.123, 0.123],
            [y + 0.58, 0.018, 0.018],
          ],
          6,
        );
        turned(
          3,
          c,
          [
            [y + 0.291, 0.146, 0.146],
            [y + 0.61, 0.012, 0.012],
          ],
          6,
          1.058,
        );
        for (const s of sides)
          beam(3, add(c, [0.195 * s, 0.32, 0]), add(c, [s * 0.361, 0.654, 0.03]), 0.103, 0.014, 5, 1.066);
      },
      PI / 3,
    );
    for (let i = 0; i < 3; i++)
      block(3, [0, 0.149 + i * 0.067, 1.095 - i * 0.119], 0.714 - 0.081 * i, 0.18, 0.217, 0.018);
  },
);
model(
  'prism_gem',
  'Double-ended faceted ice crystal with a gold mounting around its equator',
  ({ turned, beam }) => {
    turned(
      4,
      [0, 0, 0],
      [
        [-0.541, 0.031, 0.031],
        [-0.273, 0.307, 0.307],
        [0.152, 0.374, 0.374],
        [0.637, 0.018, 0.018],
      ],
      6,
      1.13,
      PI / 6,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [-0.056, 0.362, 0.362],
        [0.031, 0.373, 0.373],
      ],
      6,
      1.122,
      PI / 6,
    );
    orbit(6, (a, i) => {
      const v = (d, y) => [sin(a) * d, y, cos(a) * d];
      beam(i % 2 === 0 ? 7 : 5, v(0.343, 0.063), v(0.371, 0.141), 0.066, 0.049, 5, 1.16);
      if (i % 2 === 0) beam(7, v(0.341, 0.164), v(0.027, 0.62), 0.026, 0.008, 5, 1.235);
    });
  },
);
model(
  'prism_lens',
  'A round brass optic set between two swept sapphire vanes',
  ({ disc, cut, beam, emblem }) => {
    for (const s of sides) {
      const curve = (x, y) => [s * x, y];
      cut(
        0,
        [
          curve(0.098, -0.215),
          curve(0.216, -0.398),
          curve(0.271, -0.181),
          curve(0.344, 0.285),
          curve(0.246, 0.204),
        ],
        0,
        0.121,
        1.1,
      );
      cut(
        2,
        [curve(0.221, 0.031), curve(0.301, 0.114), curve(0.358, 0.412), curve(0.255, 0.333)],
        0.026,
        0.124,
        1.11,
      );
      beam(3, [s * 0.224, -0.391, 0], [s * 0.237, -0.232, 0], 0.018, 0.062, 5, 1.155);
    }
    disc(0, 0, 0, 0, 0.269, 0.149, 10, 1.079);
    for (const s of sides) {
      disc(2, 0, 0, s * 0.079, 0.234, 0.055, 10, 1.116);
      disc(6, 0, 0, s * 0.117, 0.169, 0.034, 10, 1.094);
      emblem(7, 0, 0, s * 0.149, 0.148, 0.514, 4, 1.182);
    }
  },
);

model(
  'bell_belfry',
  'Scarlet timber arch over a stepped basalt dais with an upswept violet tile roof',
  ({ block, beam, turned, disc, emblem, ball, plank }) => {
    block(0, [0, 0.095, 0], 2.711, 0.178, 1.834, 0.151);
    block(5, [0, 0.238, 0], 2.482, 0.171, 1.636, 0.086);
    block(0, [0, 0.373, 0], 2.253, 0.145, 1.38, 0.062);
    block(2, [0, 0.407, 0], 2.314, 0.04, 1.421, 0.014);
    for (let j = 0; j < 3; j++)
      block(5, [0, 0.056 + j * 0.099, 1.02 - 0.142 * j], 1.4 - j * 0.116, 0.111, 0.322, 0.027, 1.063);
    for (const s of sides) {
      const x = s * 0.932;
      block(0, [x, 0.544, 0], 0.5, 0.411, 0.796, 0.067);
      block(2, [x, 0.749, 0], 0.488, 0.106, 0.676, 0.036);
      block(1, [x, 1.622, 0], 0.298, 1.787, 0.452, 0.051, 1.069);
      for (const d of sides) {
        const z = d * 0.233;
        plank(2, [x + s * 0.065, 1.583, z], 0.043, 1.528, 0.034, 1.158);
        beam(2, [x, 1.842, z], [s * 0.563, 2.421, z], 0.068, 0.113, 5, 1.106);
        plank(0, [x, 1.193, d * 0.267], 0.357, 0.619, 0.113);
        disc(2, x, 1.191, d * 0.336, 0.169, 0.051, 8);
        disc(4, x, 1.191, d * 0.376, 0.133, 0.045, 8);
        emblem(7, x, 1.191, d * 0.408, 0.104, 0.422, 4, 1.21);
      }
      for (const h of [0.929, 1.508, 2.227]) {
        block(2, [x, h, 0], 0.352, 0.073, 0.514, 0.016);
      }
      block(0, [x, 2.388, 0], 0.436, 0.139, 0.747, 0.028);
      for (const i of [0, 1, 2])
        block(2, [x, 2.442 + 0.048 * i, 0], 0.438 + 0.064 * i, 0.06, 0.831 + i * 0.125, 0.019);
      // A pair of pendants below the corners of the eaves.
      for (const d of sides) {
        const p = [s * 1.265, 2.233, d * 0.512];
        beam(2, p, [p[0], 2.591, p[2]], 0.018, 0.016, 5);
        ball(6, p, [0.096, 0.139, 0.095], 1.13, 6);
        beam(2, [p[0], 1.977, p[2]], p, 0.02, 0.058, 5, 1.146);
      }
    }
    block(1, [0, 2.51, 0], 2.818, 0.149, 1.127, 0.029);
    block(0, [0, 2.611, 0], 3.009, 0.112, 1.212, 0.023);
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.177,
        y = 2.619 + 0.144 * (x / 1.416) ** 4;
      for (const s of sides) {
        beam(4, [x * 0.646, 2.987, s * 0.046], [x, y, s * 0.718], 0.126, 0.122, 7, 1.05 + (i % 2) * 0.071);
        beam(2, [x, y, s * 0.718], [x, y, s * 0.768], 0.107, 0.098, 7, 1.079);
      }
    }
    beam(0, [-1.057, 3.012, 0], [1.057, 3.012, 0], 0.108, 0.108, 8);
    for (const s of sides) {
      beam(2, [s * 0.904, 3.006, 0], [s * 1.222, 3.184, 0], 0.122, 0.038, 6, 1.122);
    }
    disc(2, 0, 2.594, 0.763, 0.233, 0.097, 8);
    disc(0, 0, 2.594, 0.82, 0.166, 0.074, 8);
    emblem(7, 0, 2.594, 0.882, 0.142, 0.42, 6);
  },
);
model(
  'bell_chime',
  'Hollow copper bell with rolled lip and stylized lightning insignia. Its shell turns on the top axle.',
  ({ turned, disc, cut, beam }) => {
    beam(0, [-0.951, 0, 0], [0.951, 0, 0], 0.086, 0.086, 9);
    turned(
      0,
      [0, 0, 0],
      [
        [-0.227, 0.256],
        [-0.084, 0.231],
        [-0.04, 0.212],
        [0.057, 0.135],
      ],
      10,
    );
    // Trace the inside down to the mouth, then back up the outside.
    turned(
      2,
      [0, 0, 0],
      [
        [-0.299, 0.243],
        [-0.447, 0.331],
        [-0.862, 0.495],
        [-1.043, 0.636],
        [-1.062, 0.642],
        [-1.062, 0.724],
        [-1.004, 0.716],
        [-0.923, 0.594],
        [-0.57, 0.449],
        [-0.32, 0.39],
        [-0.187, 0.257],
        [-0.163, 0.174],
      ],
      16,
      1.158,
    );
    turned(
      1,
      [0, 0, 0],
      [
        [-0.219, 0.292],
        [-0.176, 0.298],
        [-0.146, 0.276],
      ],
      12,
      1.06,
    );
    for (const [y, r] of [
      [-0.944, 0.645],
      [-0.861, 0.591],
      [-0.362, 0.421],
    ]) {
      turned(
        0,
        [0, 0, 0],
        [
          [y - 0.026, r],
          [y + 0.012, r],
        ],
        16,
        0.818,
      );
    }
    for (const s of sides) {
      disc(1, 0, -0.619, s * 0.461, 0.248, 0.096, 10, 0.964);
      disc(0, 0, -0.619, s * 0.524, 0.183, 0.049, 10, 0.867);
      cut(
        7,
        [
          [-0.061, -0.62],
          [0.048, -0.475],
          [0.023, -0.584],
          [0.002, -0.62],
        ],
        s * 0.561,
        0.037,
        1.217,
      );
      cut(
        7,
        [
          [-0.079, -0.62],
          [-0.008, -0.594],
          [0.074, -0.61],
          [0.043, -0.647],
        ],
        s * 0.561,
        0.039,
        1.203,
      );
      cut(
        7,
        [
          [0.073, -0.628],
          [-0.02, -0.751],
          [-0.004, -0.63],
        ],
        s * 0.561,
        0.039,
        1.249,
      );
    }
  },
);
model(
  'bell_striker',
  'Suspended hammer with its round lightning core just below the bell',
  ({ beam, ball }) => {
    beam(0, [0, 0, 0], [0, -1.018, 0], 0.054, 0.041, 6);
    ball(7, [0, -1.018, 0], 0.14, 1.231, 12);
    beam(2, [0, -1.225, 0], [0, -1.136, 0], 0.063, 0.109, 7);
    beam(6, [0, -1.369, 0], [0, -1.215, 0], 0.051, 0.031, 6, 1.127);
  },
);
model('bell_arc', 'Two crooked branches of a short spark running out of the clapper', ({ beam }) => {
  const branch = (pts, r) =>
    pts
      .slice(1)
      .forEach((to, i) =>
        beam(7, pts[i], to, r * (1 - i / pts.length), r * (1 - (i + 1) / pts.length), 5, 1.229),
      );
  branch(
    [
      [0, 0, 0],
      [0.46, 0.018, 0.179],
      [0.38, 0.291, 0.38],
      [0.979, 0.298, 0.536],
      [0.719, 0.597, 0.669],
      [1.414, 0.835, 0.799],
    ],
    0.072,
  );
  branch(
    [
      [0.742, 0.279, 0.474],
      [1.013, 0.031, 0.54],
      [1.088, 0.14, 0.633],
      [1.57, -0.045, 0.771],
    ],
    0.047,
  );
});
