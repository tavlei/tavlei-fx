// Hand-shaped apothecary miniatures. Run node tools/meshes/apothecary.mjs [--check].
import { modelWriter, add, all, tau } from './solids.mjs';
import { generator, bell, clamp, noise } from '../textures/procedural/mask.mjs';
const model = modelWriter(import.meta.url);
const mask = generator(import.meta.url);
const { cos, sin, PI, hypot } = Math;
const shift = (x, y, z) => (p) => add(p, [x, y, z]);
const rotate = (t, [x, y, z]) => [x * cos(t) - z * sin(t), y, z * cos(t) + x * sin(t)];
const forward = ([x, y, z]) => [x, -z, y];

for (const [name, note, bands] of [
  [
    'mint_glass',
    'Green glass, silver, aged cork and brass foil',
    [
      [0.174, 1.254, 0.681],
      [0.816, 1.159, 1.212],
      [0.51, 0.217, 0.12],
      [1.265, 0.809, 0.346],
    ],
  ],
  [
    'rain_glass',
    'Water glass, white pearl, dark blue and pale gold',
    [
      [0.137, 0.762, 1.28],
      [0.899, 1.142, 1.274],
      [0.146, 0.204, 0.53],
      [1.225, 0.923, 0.54],
    ],
  ],
  [
    'ruby_glass',
    'Red crystal, ivory, silver thorn and gold vein',
    [
      [1.493, 0.217, 0.274],
      [1.253, 1.063, 0.929],
      [0.275, 0.172, 0.265],
      [1.256, 0.712, 0.213],
    ],
  ],
  [
    'petal_coat',
    'Pale pink, ivory, dark emerald and saffron',
    [
      [1.23, 0.568, 0.718],
      [1.278, 1.055, 0.868],
      [0.121, 0.689, 0.416],
      [1.382, 0.711, 0.148],
    ],
  ],
]) {
  mask(
    name,
    note,
    (x, y) => {
      const field = 0.11 + 0.42 * (x + 1) + 0.082 * (noise(x * 19, y * 91) - 0.412);
      return [1, clamp(field)];
    },
    {
      side: 128,
      palette: (v, u, w) => {
        const band = Math.floor(w * 4),
          spec = bell((u - 0.891) * 15) + 0.63 * bell((u - 0.696) * 32);
        return bands[band].map(
          (s, i) => 0.025 + s * v + spec * (band === 0 ? 0.351 : 0.199) + (i === 2 ? 0.059 : 0),
        );
      },
    },
  );
}

model(
  'elixir',
  'A round blown-glass phial with a brass stopper ring and an enamel leaf',
  ({ material, lathe, bevel }) => {
    material(0);
    lathe(
      [
        [-0.367, 0.119],
        [-0.335, 0.215],
        [-0.217, 0.315],
        [-0.078, 0.351],
        [0.046, 0.337],
        [0.167, 0.249],
        [0.22, 0.122],
        [0.33, 0.119],
      ],
      14,
    );
    material(3);
    for (const y of [-0.317, 0.285]) {
      const r = y < 0 ? 0.238 : 0.146;
      lathe(
        [
          [y - 0.033, r - 0.03],
          [y - 0.019, r],
          [y + 0.019, r + 0.003],
          [y + 0.024, r - 0.018],
        ],
        14,
      );
    }
    material(1);
    lathe(
      [
        [0.333, 0.132],
        [0.35, 0.157],
        [0.389, 0.154],
        [0.4, 0.142],
      ],
      14,
    );
    // Two reflected windows follow the glass.
    for (const [x, y, z, w] of [
      [-0.162, 0.058, 0.282, 0.926],
      [-0.219, -0.086, 0.269, 0.426],
    ]) {
      lathe(
        [
          [-0.053, 0.019, 0.012],
          [0.029, 0.052, 0.021],
          [0.069, 0.024, 0.013],
        ],
        8,
        1.36,
        ([u, v, k]) => [x + u * w + v * 0.45, y + v * w, z + k],
      );
    }
    material(3);
    lathe(
      [
        [0.339, 0.088],
        [0.355, 0.098],
        [0.379, 0.086],
      ],
      10,
      1,
      ([x, y, z]) => [x, -z - 0.037, y],
    );
    material(2);
    bevel(
      [
        [0.231, 0.039, 0.013, 0.009],
        [0.26, 0.042, 0.015, 0.009],
        [0.307, 0.041, 0.014, 0.009],
      ],
      1,
      (p) => shift(0.024, 0, 0.132)(p),
    );
    material(0);
    lathe(
      [
        [0.376, 0.077],
        [0.399, 0.035],
      ],
      10,
      1.14,
      (p) => shift(0, -0.037, 0)(forward(p)),
    );
  },
);
model('cork', 'Tapered screw cork with brass foil and a bevel', ({ material, lathe }) => {
  material(2);
  lathe(
    [
      [-0.126, 0.078],
      [-0.097, 0.093],
      [0.051, 0.118],
      [0.079, 0.111],
    ],
    11,
  );
  material(3);
  lathe(
    [
      [-0.004, 0.123],
      [0.025, 0.12],
    ],
    11,
  );
});
model('heartstone', 'A faceted garnet cut in a heart shape with a golden seam', ({ material, stack, lathe }) => {
  // A radial fan with a raised pavilion on each side.
  const loop = all(30, (i) => {
    const a = (tau * i) / 30;
    const x = sin(a) ** 3 * 0.49;
    const y = 0.029 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a));
    return [x, y + 0.042];
  });
  material(0);
  stack(
    [
      [-0.167, 0.265],
      [-0.096, 0.843],
      [-0.022, 1],
      [0.022, 1],
      [0.147, 0.677],
      [0.198, 0.354],
    ].map(([z, s]) => loop.map(([x, y]) => [s * x, z, -s * y])),
    1,
    forward,
  );
  material(3);
  stack(
    [
      [-0.027, 1.012],
      [0.03, 1.012],
    ].map(([z, s]) => loop.map(([x, y]) => [s * x, z, -s * y])),
    1.12,
    forward,
    false,
  );
  material(1);
  lathe(
    [
      [-0.068, 0.011, 0.014],
      [0, 0.054, 0.018],
      [0.087, 0.009, 0.01],
    ],
    4,
    1.364,
    ([x, y, z]) => [-0.192 + x + 0.25 * y, 0.207 + y, 0.158 + z - 0.44 * y],
  );
});
model('water_lily', 'Two whorls of curved petals with a saffron centre', ({ material, lathe, bevel }) => {
  material(2);
  lathe(
    [
      [-0.044, 0.051],
      [0.021, 0.22],
      [0.058, 0.111],
    ],
    9,
  );
  for (const inner of [false, true]) {
    const n = inner ? 6 : 9;
    material(inner ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + (inner ? 0.218 : 0);
      bevel(
        [
          [0.016, 0.021, 0.013, 0.004, 0.064],
          [0.084, 0.096, 0.032, 0.017, 0.229],
          [0.134, 0.111, 0.034, 0.013, 0.313],
          [0.213, 0.061, 0.018, 0.008, 0.398],
          [0.261, 0.009, 0.008, 0.002, 0.451],
        ],
        1.08,
        ([x, y, z]) => rotate(a, [x * (inner ? 0.671 : 1), y * (inner ? 1.364 : 1), z * (inner ? 0.95 : 1)]),
      );
    }
  }
  material(3);
  lathe(
    [
      [0.087, 0.119],
      [0.241, 0.157],
      [0.287, 0.084],
    ],
    9,
    1.26,
  );
  for (let i = 0; i < 6; i++)
    lathe(
      [
        [0.18, 0.018],
        [0.316, 0.029],
        [0.332, 0.018],
      ],
      5,
      1.19,
      (p) => rotate((i * tau) / 6, shift(0.073, 0, 0)(p)),
    );
});
model('wind_chime', 'A chased bronze bell with a pivot ring and a clapper', ({ material, lathe, bevel }) => {
  material(3);
  lathe(
    [
      [-0.273, 0.382],
      [-0.228, 0.364],
      [-0.105, 0.261],
      [0.174, 0.221],
      [0.259, 0.147],
      [0.277, 0.092],
    ],
    14,
  );
  material(2);
  lathe(
    [
      [-0.281, 0.349],
      [-0.26, 0.36],
    ],
    14,
  );
  material(0);
  lathe(
    [
      [-0.062, 0.259],
      [-0.03, 0.246],
    ],
    14,
    1.06,
  );
  material(1);
  lathe(
    [
      [-0.237, 0.388],
      [-0.205, 0.378],
    ],
    14,
  );
  material(3);
  lathe(
    [
      [-0.386, 0.043],
      [-0.342, 0.077],
      [-0.314, 0.076],
      [-0.268, 0.045],
    ],
    9,
  );
  for (const s of [-1, 1])
    bevel(
      [
        [0.257, 0.028, 0.032, 0.009],
        [0.351, 0.031, 0.036, 0.01],
        [0.416, 0.017, 0.018, 0.006, -s * 0.059],
      ],
      1.07,
      shift(s * 0.078, 0, 0),
    );
  lathe(
    [
      [0.199, 0.068],
      [0.253, 0.062],
      [0.29, 0.051],
    ],
    8,
    1,
    forward,
  );
  material(0);
  lathe(
    [
      [0.283, 0.041],
      [0.309, 0.023],
    ],
    8,
    1.27,
    forward,
  );
});
model('ward_stone', 'One carved flying ice talisman with a suspended gold cusp', ({ material, lathe, bevel }) => {
  material(0);
  bevel([
    [-0.42, 0.014, 0.014, 0.006],
    [-0.113, 0.167, 0.096, 0.048],
    [0.116, 0.199, 0.119, 0.054],
    [0.252, 0.131, 0.074, 0.035],
    [0.398, 0.027, 0.024, 0.013],
  ]);
  material(3);
  bevel([
    [-0.153, 0.166, 0.1, 0.054],
    [-0.1, 0.182, 0.106, 0.062],
    [-0.072, 0.166, 0.104, 0.043],
  ]);
  material(1);
  lathe(
    [
      [-0.075, 0.016],
      [0.024, 0.062],
      [0.137, 0.008],
    ],
    4,
    1.212,
    shift(0, 0.064, 0.116),
  );
  material(3);
  lathe(
    [
      [-0.51, 0.008],
      [-0.452, 0.051],
      [-0.411, 0.019],
    ],
    5,
    1.08,
  );
});

mask('spring_sheen', 'Small shield globe with internal reflections and a thin refracted outer edge', (x, y) => {
  const r = hypot(x, y),
    a = Math.atan2(y, x);
  const f = bell((r - 0.923) * 42) + 0.452 * bell((r - 0.816) * 73);
  const g =
    bell(hypot((x + 0.437) * 7, (y + 0.553 + x * 0.455) * 15)) +
    0.71 * bell(hypot((x - 0.385) * 14, (y - 0.648 + x * 0.114) * 31));
  const d = 0.12 + 0.84 * r ** 5 * (0.375 + 0.52 * cos(a * 3 - 0.629) ** 2);
  return [clamp(g + f + d) * clamp((0.986 - r) * 32), clamp(0.375 + 0.524 * r + g + f * 0.07)];
});
mask('spring_bud', 'Five pale petals enclosing a small seed', (x, y) => {
  const a = Math.atan2(y, x),
    r = hypot(x, y);
  const l = 0.762 + 0.182 * cos(5 * a);
  return [clamp((l - r) * 18), clamp(0.448 + (0.427 * r) / l + 0.322 * bell(r * 6))];
});
mask('spring_glint', 'Narrow heart of light with four unequal caustic rays', (x, y) => {
  const d = hypot(x, y);
  const a =
    bell(d * 9) +
    0.988 * bell(x * 32) * bell(y * 1.96) +
    0.774 * bell(y * 27) * bell(x * 2.98) +
    0.144 * bell(d * 3.3);
  return [clamp(a) * clamp((1 - d) * 6), 1];
});
