// Procedural reward and loot models. Units are metres.
// node tools/meshes/prizes.mjs [--check]
import { modelWriter, add, tau, all } from './solids.mjs';
import { generator, bell, noise, clamp, turbulence } from '../textures/procedural/mask.mjs';
const model = modelWriter(import.meta.url);
const mask = generator(import.meta.url);
const { sin, cos, PI } = Math;
const front = ([x, y, z]) => [x, -z, y];
const along = ([x, y, z]) => [y, -x, z];
const offset = (x, y, z) => (p) => add(p, [x, y, z]);
const rotate =
  (a) =>
  ([x, y, z]) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];

mask(
  'treasure_brass',
  'Four strips of hammered gold, oxidised silver, red enamel and midnight leather',
  (x, y) => {
    const n = turbulence(14 * x, 51 * y);
    return [
      1,
      clamp(
        0.13 +
          0.72 * (x + 1) * 0.5 +
          0.13 * (n - 0.5) +
          0.056 * (noise(33 * x, 97 * y) - 0.5) +
          0.14 * bell((x - 0.534) * 27),
      ),
    ];
  },
  {
    side: 128,
    palette: (l, u, v) => {
      const shine = 0.237 * bell((u - 0.812) * 17);
      return [
        [l * 1.42 + shine, l * 0.894 + shine, l * 0.24 + shine],
        [l * 0.741 + shine, l * 0.955 + shine, l * 1.19 + shine],
        [l * 1.3 + shine, l * 0.203 + shine, l * 0.307 + shine],
        [l * 0.217 + 0.022, l * 0.252 + 0.022, l * 0.45 + 0.024],
      ][Math.floor(4 * v)];
    },
  },
);
mask(
  'treasure_lacquer',
  'Ivory lacquer, evergreen paint, umber wood and ruby glaze',
  (x, y) => {
    const fleck = turbulence(8 * x, 41 * y);
    return [1, clamp(0.16 + 0.79 * (x + 1) * 0.5 + 0.12 * (fleck - 0.5))];
  },
  {
    side: 128,
    palette: (l, u, v) => {
      const shine = 0.126 * bell((u - 0.753) * 12);
      return [
        [l * 1.2, l * 1.125, l],
        [l * 0.228, l * 1.04 + shine, l * 0.634 + shine],
        [l * 0.69, l * 0.331, l * 0.176],
        [l * 1.49 + shine, l * 0.257 + shine, l * 0.181 + shine],
      ][Math.floor(4 * v)];
    },
  },
);

function star({ stack, material }, scale = 1, move = (p) => p) {
  material(0);
  const ribs = [
    [0, 0.77],
    [0.037, 0.88],
    [0.146, 0.69],
    [0.252, 0.043],
  ];
  stack(
    ribs.map(([z, r]) =>
      all(10, (i) => {
        const a = (tau * i) / 10 - PI / 2,
          k = (i % 2 ? 0.48 : 1) * r;
        return [k * cos(a), z, k * sin(a)];
      }),
    ),
    1.31,
    (p) => move(front(p).map((x) => x * scale)),
  );
}
model('merit_star', 'Five-point relief with a folded face and a raised centre', (kit) => star(kit));
model('crown_coin', 'Milled coin with a central boss, a raised star and a reeded edge', (kit) => {
  const { material, lathe } = kit;
  lathe(
    [
      [-0.102, 0.435],
      [-0.07, 0.499],
      [0.07, 0.499],
      [0.102, 0.435],
    ],
    24,
    0.91,
    front,
  );
  material(0);
  for (const s of [-1, 1]) {
    lathe(
      [
        [-0.006, 0.381],
        [0.009, 0.39],
        [0.022, 0.366],
      ],
      24,
      1.23,
      (p) => add(front(p), [0, 0, s * 0.105]),
    );
    star(kit, 0.36, (p) => add([s * p[0], p[1], s * p[2]], [0, 0, s * 0.136]));
  }
});
model('rank_badge', 'Midnight escutcheon with double gold border, red inset and a star in relief', (kit) => {
  const { material, stack } = kit;
  const shield = [
    [-0.596, -0.645],
    [0.596, -0.645],
    [0.56, 0.153],
    [0.411, 0.429],
    [0, 0.76],
    [-0.411, 0.429],
    [-0.56, 0.153],
  ];
  for (const [m, z, k] of [
    [3, -0.11, 1],
    [0, 0.003, 0.942],
    [2, 0.064, 0.844],
    [3, 0.11, 0.729],
  ]) {
    material(m);
    stack(
      [
        [z, k],
        [z + 0.058, k * 0.981],
      ].map(([h, r]) => shield.map(([x, v]) => [x * r, h, v * r])),
      1.09,
      front,
    );
  }
  star(kit, 0.48, (p) => add(p, [0, 0.076, 0.157]));
});
model('arrowhead', 'Faceted upward chevron of gold with a shadowed lower bevel', ({ bevel, material }) => {
  material(0);
  for (const s of [-1, 1])
    bevel(
      [
        [-0.477, 0.091, 0.061, 0.019],
        [-0.421, 0.139, 0.083, 0.044],
        [0.443, 0.139, 0.083, 0.022],
        [0.467, 0.127, 0.052, 0.026],
      ],
      1.07,
      (p) => add(rotate(s * 1.046)(p), [s * 0.369, 0, 0]),
    );
});
model(
  'festival_balloon',
  'Pear-shaped balloon with a pinched neck, tied knot and hanging cord',
  ({ lathe, material }) => {
    material(1);
    lathe(
      [
        [-0.76, 0.046],
        [-0.65, 0.173],
        [-0.376, 0.452],
        [-0.112, 0.569],
        [0.132, 0.59],
        [0.371, 0.523],
        [0.594, 0.371],
        [0.713, 0.151],
        [0.742, 0.017],
      ],
      18,
      1.63,
    );
    lathe(
      [
        [-0.884, 0.085],
        [-0.736, 0.024],
      ],
      9,
      1.33,
    );
    lathe(
      [
        [-1.871, 0.009],
        [-1.42, 0.008],
        [-0.795, 0.01],
      ],
      5,
      1.14,
      ([x, y, z]) => [x + 0.086 * sin((y + 0.79) * 4.74), y, z],
    );
  },
);
model('festival_curl', 'Helical ribbon of metallic foil with tapered ends', ({ stack, material }) => {
  material(1);
  const rings = all(24, (i) => {
    const u = i / 23,
      a = u * tau * 2.353,
      r = 0.142 - 0.049 * u,
      w = 0.052 - 0.033 * Math.pow(Math.abs(2 * u - 1), 3);
    return [
      [-w, -0.009],
      [w, -0.009],
      [w, 0.009],
      [-w, 0.009],
    ].map(([x, z]) => [(r + x) * cos(a) - z * sin(a), u * 1.51 - 0.765, (r + x) * sin(a) + z * cos(a)]);
  });
  stack(rings, 1.52);
});

model(
  'charter',
  'Rolled parchment sealed with crimson wax and entwined gold cords',
  ({ material, bevel, lathe }) => {
    material(0);
    lathe(
      [
        [-0.633, 0.181],
        [-0.611, 0.197],
        [-0.57, 0.207],
        [0.589, 0.196],
        [0.662, 0.211],
      ],
      18,
      1.12,
      along,
    );
    for (const s of [-1, 1]) {
      material(2);
      lathe(
        [
          [-0.039, 0.122],
          [0.033, 0.136],
          [0.051, 0.107],
        ],
        12,
        0.84,
        (p) => add(along(p), [s * 0.654, 0, 0]),
      );
      material(0);
      lathe(
        [
          [-0.038, 0.161],
          [0.014, 0.159],
        ],
        16,
        1.21,
        (p) => add(along(p), [s * 0.66, 0, 0]),
      );
    }
    material(3);
    lathe(
      [
        [-0.108, 0.211],
        [0.108, 0.211],
      ],
      16,
      1,
      along,
    );
    lathe(
      [
        [-0.05, 0.119],
        [0.037, 0.159],
        [0.082, 0.139],
      ],
      9,
      1.09,
      (p) => add(front(p), [0, -0.04, 0.224]),
    );
    for (const side of [-1, 1])
      bevel(
        [
          [-0.383, 0.045, 0.02, 0.008, side * 0.184],
          [-0.31, 0.056, 0.02, 0.012, side * 0.15],
          [-0.046, 0.067, 0.023, 0.01, side * 0.043],
        ],
        1.08,
        offset(0, 0, 0.21),
      );
  },
);
model(
  'cuirass',
  'Tapered steel breastplate with raised collar, shoulder guards, belt and three faulds',
  ({ material, bevel, lathe }) => {
    material(1);
    bevel(
      [
        [-0.374, 0.247, 0.161, 0.06],
        [-0.128, 0.288, 0.202, 0.084],
        [0.184, 0.404, 0.229, 0.11],
        [0.351, 0.367, 0.187, 0.11],
        [0.428, 0.269, 0.158, 0.07],
      ],
      1.14,
    );
    material(3);
    for (let i = 0; i < 3; i++) {
      const y = -0.477 + i * 0.128,
        w = 0.353 - i * 0.034;
      material(1);
      bevel(
        [
          [y, w, 0.226, 0.094],
          [y + 0.124, w - 0.042, 0.177, 0.069],
        ],
        0.77 + 0.15 * i,
      );
    }
    for (let side of [-1, 1]) {
      material(0);
      bevel(
        [
          [-0.2, 0.021, 0.021, 0.008, 0],
          [0.167, 0.032, 0.022, 0.011, side * 0.12],
          [0.31, 0.035, 0.016, 0.012, side * 0.227],
        ],
        1.19,
        offset(0, 0, 0.199),
      );
      material(1);
      bevel(
        [
          [0.219, 0.157, 0.173, 0.058, side * 0.438],
          [0.327, 0.159, 0.191, 0.077, side * 0.433],
          [0.508, 0.053, 0.096, 0.029, side * 0.36],
        ],
        0.87,
      );
      material(0);
      bevel(
        [
          [0.211, 0.166, 0.191, 0.039, side * 0.443],
          [0.252, 0.168, 0.193, 0.048, side * 0.439],
        ],
        1.087,
      );
    }
    material(0);
    lathe(
      [
        [0.382, 0.218, 0.208],
        [0.487, 0.17, 0.177],
        [0.504, 0.182, 0.161],
      ],
      12,
      1.36,
    );
    material(3);
    lathe(
      [
        [0.502, 0.145],
        [0.507, 0.145],
      ],
      12,
      0.62,
    );
    material(2);
    lathe(
      [
        [-0.056, 0.056],
        [0, 0.115],
        [0.07, 0.057],
      ],
      6,
      1.33,
      (p) => add(front(p), [0, 0.07, 0.236]),
    );
  },
);
model(
  'sun_cage',
  'Suspended silver crystal between two gold caps and four vanes',
  ({ material, lathe, bevel }) => {
    material(1);
    lathe(
      [
        [-0.361, 0.011],
        [-0.158, 0.214],
        [0.121, 0.222],
        [0.35, 0.012],
      ],
      6,
      1.51,
    );
    material(0);
    for (let sign of [-1, 1]) {
      lathe(
        [
          [-0.083, 0.151],
          [0, 0.273],
          [0.061, 0.135],
          [0.216, 0.018],
        ],
        8,
        1.26,
        (p) => add([sign * p[0], sign * p[1], p[2]], [0, sign * 0.412, 0]),
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2;
      bevel(
        [
          [-0.438, 0.057, 0.039, 0.014, 0.136],
          [-0.109, 0.044, 0.057, 0.012, 0.414],
          [0.088, 0.045, 0.056, 0.016, 0.418],
          [0.391, 0.037, 0.047, 0.009, 0.188],
        ],
        1.13,
        ([x, y, z]) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)],
      );
    }
  },
);
model(
  'first_aid',
  'Green first aid case with handle, corner guards and white plus sign',
  ({ material, bevel }) => {
    material(1);
    bevel(
      [
        [-0.368, 0.489, 0.175, 0.054],
        [-0.319, 0.545, 0.226, 0.05],
        [0.289, 0.545, 0.226, 0.05],
        [0.361, 0.506, 0.181, 0.041],
      ],
      1.07,
    );
    material(0);
    const bar = (x, y, z, w, h, d, c = 0.007) =>
      bevel(
        [
          [y - h, w, d, c, x],
          [y + h, w, d, c, x],
        ],
        1.16,
        offset(0, 0, z),
      );
    bar(0, 0.005, 0.243, 0.234, 0.079, 0.029);
    bar(0, 0.005, 0.241, 0.079, 0.231, 0.028);
    for (let s of [-1, 1]) {
      bar(s * 0.178, 0.419, 0, 0.044, 0.084, 0.052);
      bar(s * 0.428, 0.039, 0, 0.039, 0.326, 0.237);
    }
    bar(0, 0.509, 0, 0.221, 0.037, 0.064);
    material(2);
    for (let s of [-1, 1]) bar(s * 0.423, 0.272, 0.229, 0.069, 0.064, 0.032);
  },
);
model('pippin', 'Apple with a grooved skin, bent stem and a single folded leaf', ({ stack, material, bevel }) => {
  material(3);
  const profile = [
    [-0.376, 0.087],
    [-0.36, 0.199],
    [-0.21, 0.331],
    [0.137, 0.442],
    [0.28, 0.385],
    [0.352, 0.236],
    [0.291, 0.091],
  ];
  stack(
    profile.map(([y, r]) =>
      all(17, (i) => {
        const a = (tau * i) / 17,
          k = r * (1 + 0.037 * cos(5 * a));
        return [k * cos(a), y + 0.017 * sin(3 * a), k * sin(a)];
      }),
    ),
    1.02,
  );
  material(2);
  bevel(
    [
      [0.153, 0.032, 0.032, 0.008],
      [0.384, 0.023, 0.021, 0.007, 0.012],
      [0.572, 0.033, 0.034, 0.011, 0.094],
    ],
    0.89,
  );
  material(1);
  bevel(
    [
      [0.371, 0.014, 0.014, 0.007, 0.048],
      [0.461, 0.067, 0.058, 0.024, -0.114],
      [0.522, 0.086, 0.067, 0.031, -0.198],
      [0.563, 0.01, 0.015, 0.007, -0.367],
    ],
    1.11,
  );
});
