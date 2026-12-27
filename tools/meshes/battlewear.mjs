// Small attachments for status effects. +Z faces the viewer, units are metres.
// Run node tools/meshes/battlewear.mjs [--check] to rebuild the models and masks.
import { modelWriter, all, add, tau } from './solids.mjs';
import { generator, segment, turbulence, bell, smooth, clamp, noise } from '../textures/procedural/mask.mjs';
const { cos, sin, PI, abs, hypot, atan2 } = Math;
const model = modelWriter(import.meta.url),
  mask = generator(import.meta.url);
const rotate = (a, [x, y, z]) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)];
const offset = (x, y, z) => (p) => add(p, [x, y, z]);
const facing = ([x, y, z]) => [x, -z, y];
const sides = [-1, 1];
for (const [name, desc, bands] of [
  [
    'kiln_coat',
    'Smoked iron, glowing coal, oxidised bronze and ivory horn',
    [
      [0.252, 0.213, 0.268],
      [1.63, 0.361, 0.092],
      [1.131, 0.669, 0.349],
      [1.297, 1.148, 0.894],
    ],
  ],
  [
    'thorn_bark',
    'Forest bark with golden thorns, beetle chitin, red eyes and leaf tips',
    [
      [0.24, 0.552, 0.22],
      [1.396, 0.945, 0.459],
      [0.951, 0.176, 0.268],
      [0.472, 1.237, 0.323],
    ],
  ],
]) {
  mask(name, desc, (x, y) => [1, clamp(0.216 + 0.413 * (x + 1) + 0.092 * (noise(x * 13, y * 91) - 0.5))], {
    side: 128,
    palette: (l, u, v) => bands[Math.floor(v * 4)].map((t) => l * t + 0.019 + 0.19 * bell((u - 0.871) * 15)),
  });
}
model(
  'briar',
  'A climbing woody vine with alternating thorns, leaves and berry clusters',
  ({ material, stack, lathe }) => {
    const stem = (u) => [tau * u * 1.031, 0.637 + 0.073 * sin(u * tau * 3 + 0.31), 1.272 * (u - 0.5)];
    material(0);
    stack(
      all(38, (i) => {
        const [a, r, h] = stem(i / 37);
        const width = 0.042 + 0.057 * sin((PI * i) / 37);
        return all(7, (j) => rotate(a, [r + width * cos((j * tau) / 7), h - width * sin((j * tau) / 7), 0]));
      }),
    );
    for (let i = 0; i < 15; i++) {
      const [a, r, h] = stem((i + 0.48) / 15);
      material(1);
      lathe(
        [
          [0, 0.079],
          [0.11, 0.061],
          [0.243, 0.009],
        ],
        5,
        1.082,
        ([x, y, z]) => rotate(a, [r + y, h - x + 0.443 * y, z - 0.127 * y]),
      );
      if (i % 2 === 0) {
        material(3);
        lathe(
          [
            [0, 0.023, 0.03],
            [0.138, 0.107, 0.044],
            [0.243, 0.064, 0.021],
            [0.317, 0.006, 0.007],
          ],
          6,
          0.941,
          ([x, y, z]) => rotate(a - 0.146, [r + x + y * 0.314, h + y, z - y * 0.416]),
        );
      }
      if (i % 4 === 2) {
        material(2);
        for (const d of [-0.068, 0.06])
          lathe(
            [
              [-0.036, 0.024],
              [0.023, 0.075],
              [0.082, 0.039],
            ],
            7,
            1.114,
            (p) => rotate(a + 0.11, offset(r + 0.055, h - 0.118, d)(p)),
          );
      }
    }
  },
);
model('slag', 'Offset granite plates around the ribs, with deep notches between them', ({ material, bevel }) => {
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 8; i++) {
      const a = (tau * (i + 0.24 * (j % 2))) / 8;
      const h = 0.381 * (j - 1) + 0.034 * sin(7.6 * a);
      const w = 0.201 + (j === 2 ? 0.045 : 0) + 0.017 * cos(i * 5 + j);
      const r = 0.529 + 0.061 * j;
      material(0);
      bevel(
        [
          [-0.206, w * 0.56, 0.075, 0.024, 0.038],
          [-0.063, w, 0.121, 0.052],
          [0.085, w, 0.139, 0.077],
          [0.161, 0.827 * w, 0.105, 0.038, -0.029],
        ],
        0.831 + 0.116 * cos(i * 2 + j),
        ([x, y, z]) => rotate(a, [x, h + y, z + r + 0.151 * y]),
      );
      if ((2 * i + j) % 5 === 1) {
        material(1);
        bevel(
          [
            [-0.087, 0.048, 0.022, 0.011, -0.025],
            [0.033, 0.023, 0.021, 0.011],
            [0.127, 0.009, 0.017, 0.005, -0.026],
          ],
          1.046,
          ([x, y, z]) => rotate(a, [x - 0.039, h + y, r + 0.128 + z + 0.12 * y]),
        );
      }
    }
});
model(
  'riven_plate',
  'A broken iron mask of two pieces with a bright exposed copper seam',
  ({ material, bevel, lathe }) => {
    for (const s of sides) {
      material(0);
      bevel(
        [
          [-0.464, 0.048, 0.061, 0.027, -0.107 * s],
          [-0.203, 0.17, 0.091, 0.042, -0.089 * s],
          [0.033, 0.193, 0.134, 0.041, 0.025 * s],
          [0.274, 0.209, 0.135, 0.069, -0.02 * s],
          [0.366, 0.159, 0.089, 0.039, 0.063 * s],
        ],
        1.04,
        offset(0.258 * s, 0, 0),
      );
      material(2);
      bevel(
        [
          [0.291, 0.205, 0.14, 0.065],
          [0.412, 0.213, 0.109, 0.043],
          [0.441, 0.175, 0.081, 0.047],
        ],
        1.148,
        offset(0.239 * s, 0, 0),
      );
      material(1);
      bevel(
        [
          [-0.24, 0.017, 0.02, 0.006, -0.061 * s],
          [-0.051, 0.023, 0.024, 0.01, 0.046 * s],
          [0.097, 0.014, 0.021, 0.006, -0.018 * s],
          [0.232, 0.026, 0.039, 0.009, 0.042 * s],
        ],
        1.192,
        offset(0.102 * s, 0, 0.112),
      );
      for (const h of [-0.113, 0.256])
        lathe(
          [
            [0.108, 0.041],
            [0.16, 0.021],
          ],
          7,
          1.02,
          (p) => offset(0.308 * s, h, 0)(facing(p)),
        );
    }
  },
);
model('pressure_vent', 'Twin stacks surrounded by glowing ceramic grilles', ({ material, bevel, lathe }) => {
  material(0);
  bevel([
    [-0.442, 0.398, 0.142, 0.074],
    [-0.327, 0.491, 0.208, 0.071],
    [0.256, 0.482, 0.209, 0.068],
    [0.313, 0.387, 0.174, 0.073],
  ]);
  for (const s of sides) {
    material(2);
    lathe(
      [
        [0.218, 0.118],
        [0.48, 0.128],
        [0.502, 0.153],
        [0.603, 0.162],
      ],
      9,
      0.992,
      offset(s * 0.286, 0, 0),
    );
    material(1);
    lathe(
      [
        [0.606, 0.129],
        [0.623, 0.121],
      ],
      9,
      1.23,
      offset(s * 0.286, 0, 0),
    );
    for (let j = -2; j < 3; j++)
      bevel(
        [
          [-0.031, 0.142, 0.021, 0.011],
          [0.031, 0.122, 0.027, 0.011],
        ],
        1.112,
        offset(0.211 * s, j * 0.118 - 0.061, 0.208),
      );
    material(2);
    bevel(
      [
        [-0.413, 0.04, 0.037, 0.021],
        [0.21, 0.051, 0.049, 0.019],
      ],
      1.121,
      offset(0.413 * s, 0, 0.183),
    );
  }
});
model('war_horns', 'A pair of swept bone horns with glowing rings at their roots', ({ material, lathe }) => {
  for (const s of sides) {
    const curve = ([x, y, z]) => [x + s * (0.393 + 0.235 * sin(3.273 * (y + 0.061))), y - 0.383, z - 0.146 * y];
    material(3);
    lathe(
      [
        [0.119, 0.148],
        [0.28, 0.185],
        [0.416, 0.171],
        [0.604, 0.127],
        [0.797, 0.077],
        [0.984, 0.01],
      ],
      9,
      1.071,
      curve,
    );
    for (let j = 0; j < 3; j++) {
      const y = 0.021 + 0.111 * j;
      material(j === 1 ? 1 : 2);
      lathe(
        [
          [y, 0.181],
          [y + 0.007, 0.197],
          [y + 0.092, 0.201],
          [y + 0.101, 0.183],
        ],
        9,
        1.172,
        curve,
      );
    }
  }
});
model(
  'greenbottle',
  'A tiny winged insect with an abdomen, eyes and two pairs of wings',
  ({ material, lathe }) => {
    material(0);
    lathe(
      [
        [-0.316, 0.043],
        [-0.186, 0.169],
        [0.018, 0.161],
        [0.202, 0.098],
      ],
      7,
    );
    material(3);
    lathe(
      [
        [0.127, 0.071],
        [0.248, 0.142],
        [0.343, 0.068],
      ],
      7,
    );
    for (const s of sides) {
      material(2);
      lathe(
        [
          [0.222, 0.053],
          [0.297, 0.084],
          [0.363, 0.025],
        ],
        6,
        1.111,
        offset(0.093 * s, 0, 0.06),
      );
      material(1);
      for (const d of [-0.064, 0.218])
        lathe(
          [
            [0.016, 0.027, 0.02],
            [0.297, 0.128, 0.019],
            [0.47, 0.071, 0.015],
            [0.49, 0.028, 0.009],
          ],
          6,
          1.13,
          ([x, y, z]) => [s * y, d - x * s + y * (d * 2.7 - 0.133), z + y * 0.143],
        );
    }
  },
);

mask('condition_chevron', 'Cut ridge with a second broken highlight', (x, y) => {
  const u = abs(x);
  const z = y - 0.547 * u + 0.212;
  const d = Math.max(u - 0.839, abs(z) - (0.224 - 0.178 * u));
  const edge = smooth(0.024, -0.012, d);
  return [edge, clamp(0.75 - 0.228 * Math.sign(z) + 0.317 * bell((z + 0.11) * 44))];
});
mask('condition_crown', 'Flaring temper glyph with four pinched points', (x, y) => {
  const u = abs(x),
    v = abs(y);
  const r = hypot((u - 0.764) * 1.079, (v - 0.779) * 1.017);
  const cusp = clamp((0.841 - r) * 43) * smooth(0.615, 0.687, r) * smooth(0.766, 0.048, u * v);
  const nick = smooth(0.058, 0.168, Math.min(u, v));
  return [cusp * nick, clamp(1.03 - 0.21 * cos(r * 17.3))];
});
mask('condition_eye', 'Archers mark with interrupted arcs and a hollow centre', (x, y) => {
  const r = hypot(x, y),
    a = atan2(y, x) + 0.785398;
  const b = abs(cos(2 * a)),
    u = Math.max(abs(x), abs(y)),
    v = Math.min(abs(x), abs(y));
  const scope = bell((r - 0.612) * 25) * smooth(0.295, 0.438, b);
  const edges = smooth(0.063, 0.039, v) * smooth(0.272, 0.371, u) * smooth(0.924, 0.851, u);
  const center = clamp((0.157 - r) * 37);
  return [clamp(center + edges + scope), 0.813 + 0.152 * cos(a * 8)];
});
mask(
  'condition_slag',
  'Bands of luminous cracks opening in the cooling surface',
  (x, y, i) => {
    const r = hypot(x, y);
    const phase = (i * tau) / 16,
      k = 0.571 + 0.332 * sin(phase + 2 * x + y) + 0.071 * cos(2 * phase + 7 * x);
    const p = turbulence(x * 4 + 0.03 * cos(phase), y * 2 + 0.047 * sin(phase));
    const cracks = bell((p - 0.487) * 67) + 0.62 * bell((p - 0.37) * 111);
    const edge = smooth(0.963, 0.316, r);
    return [edge * clamp(0.135 * noise(22 * x, 22 * y) + k * cracks), clamp(0.46 + k * 0.756)];
  },
  { cols: 4, rows: 4, side: 144 },
);
mask(
  'condition_atom',
  'Three spinning luminous sectors cut into a broken fog',
  (x, y, i) => {
    const r = hypot(x, y),
      a = atan2(y, x) + (tau * i) / 48;
    const z = 3 * a + 3.637 * r;
    const p = cos(z),
      f = noise(24 * x, 24 * y);
    const shell = bell((r - 0.591) * 3.57) * (0.146 + 0.688 * smooth(0.01, 0.82, p));
    const filaments = 0.717 * bell((p - 0.326) * 7) * smooth(0.917, 0.633, r) * smooth(0.26, 0.419, r);
    return [
      clamp((shell + filaments) * (0.598 + 0.69 * f)) * smooth(0.989, 0.748, r),
      0.611 + 0.466 * bell((p - 0.521) * 1.4),
    ];
  },
  { cols: 4, rows: 4, side: 136 },
);
mask('condition_crack', 'A serrated cut through a metal plate with a fork near the top', (x, y) => {
  const path = [
    [-0.104, -0.94],
    [0.056, -0.61],
    [-0.069, -0.419],
    [0.179, -0.158],
    [-0.123, 0.086],
    [0.046, 0.264],
    [-0.193, 0.567],
    [0.071, 0.917],
  ];
  let d = Infinity;
  for (let k = 1; k < path.length; k++) d = Math.min(d, segment(x, y, ...path[k - 1], ...path[k]));
  d = Math.min(d, segment(x, y, 0.138, -0.112, 0.405, -0.382) + 0.017);
  return [clamp(0.947 * bell(d * 19) + 0.337 * bell(d * 7)), clamp(0.584 + 0.45 * bell(d * 41))];
});
