// Original low-poly trees. Origin is the forward edge of the cut on each
// moving trunk. The fixed root and small fruit use separate origins.
// node tools/meshes/woodcut.mjs [--check]
import { modelWriter, all, unit, add, mul, cross, tau } from './solids.mjs';
import { generator, clamp, noise } from '../textures/procedural/mask.mjs';
const model = modelWriter(import.meta.url, '2026-12-28');
const paint = generator(import.meta.url, '2026-12-28');
const { sin, cos, abs, hypot, atan2, PI } = Math;
const orbit = (n, fn, turn = 0) => all(n, (i) => fn(turn + (i * tau) / n, i));
const offset = (p, r, a, h = 0) => add(p, [r * cos(a), h, r * sin(a)]);
const cut = 0.254,
  hinge = 0.12;
const dark = '321c34 55293a 925037 cd8751';
const heart = '8c3c27 cb7041 f7bf77 fff0bb';
const swatches = {
  apple: [dark, heart, '103239 1b643f 69ad38 d9ec5f', '791735 b71938 f13226 ffa850'],
  spruce: ['221d35 4b3042 915335 c98a59', heart, '14253f 0e4652 0b716d 6dc5a4', '4166aa 789fd2 bce2ff f8ffff'],
  birch: [
    '454464 7c8094 ece5c6 fffff6',
    '23162a 392334 5f3640 c29772',
    '933827 dc6016 fbb21c fff782',
    '753125 c44f1c e67615 ffac23',
  ],
  cherry: ['21172e 462444 88414a c96a52', heart, '8f2a60 cf4973 f77f9b ffd5c3', 'bd325e f07084 ffc0be ffffee'],
};
for (const [name, rows] of Object.entries(swatches)) {
  const ramps = rows.map((row) =>
    row.split(' ').map((rgb) => [0, 2, 4].map((i) => parseInt(rgb.slice(i, i + 2), 16) / 255)),
  );
  paint('wood_' + name, 'Bark, cut wood or birch scars, canopy and seasonal accents for ' + name, () => 1, {
    side: 128,
    samples: 1,
    palette: (_l, u, v) => {
      const band = Math.floor(v * 4),
        grain = noise(u * 23, v * 64, 94) - 0.5;
      const s = 2.999 * clamp((u - 0.083) * 1.15 + grain * 0.052),
        n = Math.floor(s);
      return ramps[band][n].map((x, k) => x + (ramps[band][n + 1][k] - x) * (s - n));
    },
  });
}

function component(id, description, draw) {
  model('wood_' + id, description, ({ material, stack, lathe, triangle }) => {
    // Express branches by their end points to keep fork joints watertight
    // from every angle. Right, up and depth form a right-handed basis.
    function limb(band, p, q, r, s, gain = 1, count = 6) {
      const axis = unit(add(q, mul(p, -1))),
        right = unit(cross(axis, abs(axis[1]) < 0.88 ? [0, 1, 0] : [0, 0, 1])),
        depth = cross(right, axis);
      const end = (at, w) => orbit(count, (a) => add(at, add(mul(right, w * cos(a)), mul(depth, w * sin(a)))));
      material(band);
      stack([end(p, r), end(q, s)], gain);
    }
    function disk(band, at, r, h, gain = 1, n = 10) {
      material(band);
      lathe(
        [
          [0, r],
          [h, r * 0.99],
        ],
        n,
        gain,
        (p) => add(at, p),
      );
    }
    function petal(band, p, q, w, gain) {
      const m = mul(add(p, q), 0.5),
        a = atan2(q[2] - p[2], q[0] - p[0]) + PI / 2;
      const l = offset(m, w, a, -w * 0.32),
        r = offset(m, -w, a, -w * 0.32);
      material(band);
      triangle(p, l, q, gain);
      triangle(q, r, p, gain * 0.84);
      triangle(q, l, p, gain * 0.71);
      triangle(p, r, q, gain * 0.65);
    }
    function clump(p, rx, h, rz, index, band = 2, gain = 1, n = 7) {
      material(band);
      const rings = [
        [-0.88, 0.5],
        [0, 1],
        [0.68, 0.79],
        [0.99, 0.22],
      ];
      stack(
        rings.map(([y, r], j) =>
          orbit(
            n,
            (a, i) => {
              const k = r * (1 + 0.1 * sin(57 * i + 3 * j + index));
              return add(p, [rx * k * cos(a), h * (y + 0.115 * sin(i * 31 + j + index)), rz * k * sin(a)]);
            },
            index * 1.73 + j * 0.273,
          ),
        ),
        gain,
      );
    }
    draw({ limb, disk, petal, clump, material, stack, lathe, triangle });
  });
}
function root(name) {
  const frost = name === 'spruce',
    pale = name === 'birch';
  component(
    name + '_root',
    'Flared ' + name + ' root with five exposed toes and a ringed stump',
    ({ limb, disk, petal, material, lathe }) => {
      material(0);
      lathe(
        [
          [0.001, 0.212],
          [0.044, 0.191],
          [0.153, 0.128],
          [cut - 0.012, 0.12],
        ],
        10,
        0.85,
      );
      orbit(
        5,
        (a, i) => {
          const p = offset([0, 0.126, 0], 0.08, a);
          const q = offset([0, 0.04, 0], 0.231 + 0.041 * cos(i * 51), a + 0.184);
          const r = offset([0, 0.007, 0], 0.315 + 0.077 * cos(i * 51), a);
          limb(0, p, q, 0.077, 0.038, 0.88, 5);
          limb(0, q, r, 0.038, 0.006, 0.81, 5);
          if (frost) limb(3, add(p, [0, 0.042, 0]), add(q, [0, 0.024, 0]), 0.051, 0.026, 1.2, 5);
          else if (i % 2 === 0)
            orbit(4, (b, j) => petal(2, r, offset(r, 0.081, b, 0.047 + j * 0.021), 0.031, 1.1 - 0.088 * j), a);
        },
        0.22,
      );
      // Raised concentric rings read even when the tree is felled facing away.
      for (const [i, r] of [0.119, 0.104, 0.076, 0.065, 0.035].entries()) {
        disk(
          pale ? (i % 2 ? 0 : 1) : i % 2 ? 1 : 0,
          [0, cut - 0.012 + i * 0.0023, 0],
          r,
          0.00245,
          i % 2 ? 1.31 : 0.91,
        );
      }
    },
  );
}
function bark({ limb, material, lathe, disk }, pale = false) {
  material(0);
  lathe(
    [
      [0.002, 0.12],
      [0.127, 0.115],
      [0.416, 0.084],
      [0.625, 0.065],
    ],
    10,
    0.9,
    ([x, y, z]) => [x - hinge - 0.028 * sin(7 * y), y, z],
  );
  disk(pale ? 0 : 1, [-hinge, 0.001, 0], 0.105, 0.003, 1.24);
  if (pale) {
    for (const [i, height] of [0.071, 0.182, 0.284, 0.417, 0.51, 0.566].entries()) {
      const a = i * 2.52,
        r = 0.117 - height * 0.077,
        p = [-hinge - 0.028 * sin(7 * height), height, 0];
      limb(1, offset(p, r, a - 0.64), offset(p, r, a + 0.57, 0.019), 0.022, 0.013, 0.68, 5);
      limb(1, offset(p, r, a + 2.5), offset(p, r, a + 3.4, -0.012), 0.013, 0.008, 0.61, 5);
    }
  }
}
function fruit({ limb, lathe, petal, material }, at, s = 1) {
  const here = (p) => add(at, mul(p, s));
  material(3);
  lathe(
    [
      [-0.094, 0.046],
      [-0.048, 0.094],
      [0.032, 0.107],
      [0.085, 0.072],
      [0.074, 0.018],
    ],
    7,
    1.04,
    here,
  );
  limb(0, here([0, 0.069, 0]), here([-0.029, 0.143, 0]), 0.012 * s, 0.008 * s, 0.77, 4);
  petal(2, here([-0.014, 0.101, 0]), here([0.106, 0.146, 0.037]), s * 0.042, 1.39);
}
component('pippin', 'An apple, stem and leaf with a pivot at the core', (g) => fruit(g, [0, 0, 0]));
// The first bough to touch down has a separate pivot. Both parts are
// authored upright in the same coordinates to preserve the fork attachment.
function canopy(name, description, draw) {
  component(name + '_crown', description, (g) => draw(g, false));
  component(name + '_bough', 'Articulated lower branch of the ' + name, (g) => draw(g, true));
}
canopy('apple', 'Low orchard forks, overlapping sprays of leaves and ripe fruit', (g, lower) => {
  if (!lower) bark(g);
  const { limb, clump, petal } = g,
    fork = [-0.097, 0.56, 0];
  // Three more apples are separate articulated parts in the effect.
  const groups = [
    [-0.55, 1.095, 0.185, 0.485, 0.417, 0.414],
    [0.344, 1.132, 0.112, 0.461, 0.41, 0.428],
    [-0.132, 1.316, -0.46, 0.518, 0.404, 0.431],
    [-0.093, 1.321, 0.442, 0.404, 0.355, 0.375],
    [-0.437, 1.574, -0.149, 0.485, 0.399, 0.478],
    [0.231, 1.665, 0.004, 0.394, 0.42, 0.454],
    [-0.148, 1.909, 0.091, 0.418, 0.327, 0.373],
  ];
  groups.forEach(([x, y, z, r, h, d], i) => {
    if ((i === 1) !== lower) return;
    const p = [x, y, z],
      joint = [x * 0.87 - 0.018, y * 0.58 + 0.112, z * 0.72];
    limb(0, fork, joint, 0.067, 0.042, 0.862);
    limb(0, joint, p, 0.05, 0.027, 0.84, 5);
    clump(p, r, h, d, i, 2, 0.76 + 0.09 * (i % 4), 8);
    orbit(
      5,
      (a, j) => {
        const q = add(p, [r * 0.76 * cos(a), h * 0.37, d * 0.73 * sin(a)]);
        petal(2, q, offset(q, 0.186, a, 0.106 * sin(j * 17 + i) + 0.059), 0.079, 1.27);
      },
      i,
    );
  });
  for (const p of [
    [-0.692, 1.178, 0.558],
    [0.224, 1.314, 0.654],
    [-0.388, 1.729, 0.401],
    [0.471, 1.735, 0.332],
    [-0.135, 2.021, 0.422],
    [-0.783, 1.013, -0.16],
    [0.685, 1.162, -0.117],
    [-0.148, 1.284, -0.863],
  ])
    if (p[0] > 0.6 === lower) fruit(g, p, 0.9);
});
canopy('spruce', 'Needled skirts under scalloped caps of fresh snow', (g, lower) => {
  if (!lower) bark(g);
  const { material, stack, limb } = g;
  if (!lower) limb(0, [-0.099, 0.42, 0], [-0.147, 2.413, 0], 0.084, 0.021, 0.87);
  for (let i = 0; i < 4; i++) {
    if ((i === 0) !== lower) continue;
    const n = 18 - 2 * i,
      x = -0.12 + 0.026 * sin(12 * i),
      y = 0.55 + i * 0.423,
      w = 0.834 - i * 0.139,
      h = i === 3 ? 0.895 : 0.771;
    const ring = (t, scale, drop = 0, amount = 0.296) =>
      orbit(
        n,
        (a, j) => {
          const tooth = j % 2 === 0,
            r = w * scale * (tooth ? 1.019 : 1 - amount) * (1 + 0.046 * sin(j * 17 + i));
          return [x + r * cos(a), y + t * h - drop * (tooth ? 1 : 0.23) + 0.041 * sin(6 * a + i), r * sin(a)];
        },
        i * 0.541,
      );
    material(2);
    stack(
      [ring(0, 0.92, 0.132), ring(0.084, 1, 0.106), ring(0.381, 0.61), ring(0.894, 0.031)],
      0.81 + i * 0.039,
    );
    material(3);
    stack(
      [
        ring(0.18, 0.861, 0.091, 0.343),
        ring(0.23, 0.898, 0.09, 0.315),
        ring(0.491, 0.568, 0.068, 0.294),
        ring(1, 0.062, 0, 0.091),
      ],
      0.95 + i * 0.044,
    );
  }
});
canopy('birch', 'Silver birch with tapered paper bark, dark scars and hanging autumn tassels', (g, lower) => {
  if (!lower) bark(g, true);
  const { limb, clump, petal } = g;
  const branch = (p, q, r, s) => {
    limb(0, p, q, r, s, 0.964);
    for (const f of [0.24, 0.61]) {
      const start = add(p, mul(add(q, mul(p, -1)), f));
      const d = r * (1 - f) + s * f;
      limb(1, start, add(start, mul(add(q, mul(p, -1)), 0.048)), d * 1.09, d * 1.064, 0.69);
    }
  };
  const fork = [-0.096, 0.571, 0],
    mid = [-0.212, 1.272, -0.011],
    top = [-0.113, 2.114, 0];
  if (!lower) branch(fork, mid, 0.071, 0.049);
  if (!lower) branch(mid, top, 0.052, 0.025);
  for (const [i, [x, y, z, r, h]] of [
    [-0.472, 1.01, -0.274, 0.253, 0.395],
    [0.295, 1.263, 0.202, 0.323, 0.392],
    [-0.598, 1.504, 0.235, 0.329, 0.498],
    [0.194, 1.697, -0.29, 0.336, 0.369],
    [-0.134, 1.815, 0.354, 0.272, 0.42],
    [-0.385, 2.012, -0.028, 0.291, 0.469],
    [0.08, 2.242, 0.19, 0.236, 0.369],
    [-0.185, 2.512, -0.041, 0.245, 0.318],
  ].entries()) {
    if ((i === 1) !== lower) continue;
    const p = [x, y, z],
      joint = [x, y - 0.216, z * 0.85];
    branch(i < 3 ? fork : i < 6 ? mid : top, joint, 0.036, 0.018);
    limb(1, joint, p, 0.021, 0.009, 0.83, 4);
    clump(p, r, h, r * 0.923, i, i % 4 === 0 ? 3 : 2, 0.87 + i * 0.051);
    orbit(
      5,
      (a, j) => {
        const q = offset(p, 0.74 * r, a, -0.132),
          tip = offset(q, 0.164, a, -0.212 - 0.12 * cos(a));
        limb(1, q, tip, 0.009, 0.002, 0.862, 3);
        for (let k = 0; k < 3; k++) {
          const begin = add(q, mul(add(tip, mul(q, -1)), k * 0.444));
          petal(
            (j + k) % 4 ? 2 : 3,
            begin,
            offset(begin, 0.114, a + (k % 2 ? 0.74 : -0.74), -0.136),
            0.066,
            1.153,
          );
        }
      },
      i,
    );
  }
});
canopy('cherry', 'An asymmetrical fan of flowering branches with open clusters of five petals', (g, lower) => {
  if (!lower) bark(g);
  const { limb, clump, petal, disk } = g;
  const fork = [-0.095, 0.568, 0],
    bend = [-0.312, 0.916, -0.091],
    axis = [-0.184, 1.384, -0.108];
  if (!lower) limb(0, fork, bend, 0.079, 0.059, 1.042);
  if (!lower) limb(0, bend, axis, 0.062, 0.043);
  const flower = (p, s) => {
    disk(1, p, 0.026 * s, 0.017 * s, 1.53, 5);
    orbit(5, (a, i) => petal(3, p, offset(p, 0.104 * s, a, 0.034 * s), 0.049 * s, i % 2 ? 1.42 : 1.062));
  };
  for (const [i, [x, y, z, r, h]] of [
    [0.71, 0.875, 0.085, 0.482, 0.214],
    [-0.966, 1.217, 0.218, 0.417, 0.229],
    [0.261, 1.256, -0.548, 0.611, 0.286],
    [-0.347, 1.471, 0.492, 0.617, 0.312],
    [-0.611, 1.803, -0.221, 0.534, 0.289],
    [0.354, 1.689, 0.32, 0.458, 0.228],
    [0.035, 2.035, -0.018, 0.535, 0.292],
  ].entries()) {
    if ((i === 0) !== lower) continue;
    const p = [x, y, z],
      knee = [x * 0.858 - 0.036, y - 0.239, z * 0.774];
    limb(0, i === 0 ? fork : i < 4 ? bend : axis, knee, 0.055, 0.031, 0.85);
    limb(0, knee, p, 0.038, 0.023, 0.82);
    for (const s of [-1, 1]) {
      const tip = add(knee, [s * 0.213, 0.067, 0.141]);
      limb(0, knee, tip, 0.032, 0.013, 0.92, 5);
      limb(0, tip, add(tip, [-s * 0.053, 0.195, 0.026]), 0.018, 0.006, 0.936, 4);
    }
    clump(p, r, h, r * 0.799, i, 2, 0.886 + 0.137 * (i % 3), 9);
    orbit(
      3,
      (a, j) => {
        const b = add(p, [0.668 * r * cos(a), h * 0.429, 0.594 * r * sin(a)]);
        clump(b, r * 0.446, h * 0.651, r * 0.414, j + i * 4, j % 3 ? 2 : 3, 1.084, 5);
        flower(add(b, [0, h * 0.513, 0.192 * r]), 0.964);
        flower(add(b, [0.223 * r, 0.14 * h, 0.427 * r]), 0.817);
      },
      i * 1.2,
    );
  }
});
for (const name of Object.keys(swatches)) root(name);

// Separate masks keep the particles legible at a few pixels across.
const chipOptions = { side: 64, samples: 4 };
paint(
  'wood_shaving',
  'Split wedge off a fresh cut',
  (x, y) => {
    const branch = Math.max(
      abs(x + 0.213 * y) - (0.21 + 0.124 * y),
      abs(y) - 0.846,
      y - 0.552 - 1.37 * abs(x + 0.18),
    );
    return [clamp(-branch * 74), 0.842 + 0.146 * cos(x * 18 - 3 * y)];
  },
  chipOptions,
);
paint(
  'wood_leaf',
  'Pointed leaf with a pale midrib',
  (x, y) => {
    const a = abs(x + 0.071 * y);
    return [
      a < (0.476 + 0.071 * sin(17 * y)) * (1 - y * y) && abs(y) < 0.95 ? 1 : 0,
      a < 0.029 ? 0.99 : 0.831 - 0.206 * x - 0.086 * y,
    ];
  },
  chipOptions,
);
paint(
  'wood_petal',
  'Notched petal from a cherry flower',
  (x, y) => {
    const x1 = x + 0.166 * y * y;
    return [
      hypot(x1 / 0.543, y / 0.886) < 1 && y < 0.601 + 1.214 * abs(x1) ? 1 : 0,
      0.883 + 0.104 * y - 0.112 * x,
    ];
  },
  chipOptions,
);
paint(
  'wood_cloud',
  'Soft puff from a landing bough',
  (x, y) => {
    const a = atan2(y, x),
      r = hypot(x, y) + 0.057 * sin(5 * a) + 0.041 * cos(8 * a);
    return [clamp(1.23 - 1.43 * r) * (0.627 + 0.43 * noise(x * 7, y * 8, 77)), 0.926 - 0.164 * y];
  },
  { side: 96, samples: 3 },
);
