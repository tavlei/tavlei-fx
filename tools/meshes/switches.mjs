// Four temple mechanisms. +Z is forward and +Y is up. Moving parts
// use their mechanical pivot as the origin in the exported model.
// node tools/meshes/switches.mjs [--check]
import { modelWriter, all, unit, cross, mul, add, tau } from './solids.mjs';
import { generator, clamp, noise, sdBox } from '../textures/procedural/mask.mjs';
const shape = modelWriter(import.meta.url, '2026-12-29', 8);
const paint = generator(import.meta.url, '2026-12-29');
const { sin, cos, PI, abs, hypot, min, max } = Math;
const orbit = (n, fn, phase = 0) => all(n, (i) => fn((tau * i) / n + phase, i));
const yRotate = (a, [x, y, z]) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];

const ink = '0a101f 1a1e38 343758 575381',
  bronze = '401720 76342e a75c33 db8d43',
  gold = '783829 c07024 ffbd43 fff093',
  ivory = '805670 c78b7c ffd798 fff5cb',
  jade = '063030 076257 12ad8a 66e5ac',
  turquoise = '043552 147fbd 3fdcee b4ffff';
const palettes = {
  lever: [
    ink,
    bronze,
    gold,
    ivory,
    '520e33 b72130 ff4430 ffac4e',
    jade,
    '343047 5a4859 927277 d2ac8a',
    '992439 fa762e ffc049 fffecc',
  ],
  lily: [
    '09232e 044053 06696a 24a491',
    bronze,
    gold,
    ivory,
    '901740 d13161 ff79a3 ffdbbc',
    jade,
    '103636 167547 7ac43d d2fd6a',
    'b13327 ff7a12 ffd74c ffffcb',
  ],
  mirror: [
    '0b1637 1f3964 366897 85a3cd',
    '4c2744 993638 d4622d ffa239',
    gold,
    ivory,
    '862332 e25511 ff963b ffde6d',
    turquoise,
    '1a4b77 0e97bd 52dde3 93ffeb',
    '3d79b6 70d1f1 a1f7ff ffffee',
  ],
  door: [
    '0e0e22 171329 2b2049 473b6e',
    '271636 4e2452 944378 db7596',
    '66334a b26a44 fdae4e ffe4a2',
    '916086 c690ad ffceb1 fff6d9',
    '281239 562566 a344a2 ef70bd',
    turquoise,
    '17133d 412b7c 7854c1 d599f4',
    '074278 2ab6e7 89fcff e6ffff',
  ],
};
for (const [name, colors] of Object.entries(palettes)) {
  const bands = colors.map((row) =>
    row.split(' ').map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)),
  );
  paint(
    'switches_' + name,
    'Eight painted ramps for the ' + name + ' mechanism. The face normal selects the light level.',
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
  'switches_haze',
  'Feathered ground contact and additive light pool',
  (x, y) => clamp(1 - x * x - y * y) ** 2.72,
  { side: 96 },
);
paint(
  'switches_glint',
  'Four long points with a small diamond at the center',
  (x, y) => {
    const r = hypot(x, y),
      main = Math.sqrt(abs(x)) + Math.sqrt(abs(y) * 0.82);
    return clamp((1 - main) * 18) * clamp(1 - r ** 3);
  },
  { side: 64 },
);
paint(
  'switches_spark',
  'A chip of radiant dust with one chamfered tip',
  (x, y) => clamp(0.5 - 48 * sdBox(x * 0.94 + y * 0.13, y, 0.31, 0.84, 0.225)),
  { side: 48 },
);
paint(
  'switches_ripple',
  'Faint inner rim and a narrow outer band',
  (x, y) => {
    const r = hypot(x, y);
    return clamp((0.045 - abs(r - 0.89)) * 38) + 0.32 * clamp((0.018 - abs(r - 0.807)) * 104);
  },
  { side: 128 },
);

function model(name, description, build) {
  shape('switches_' + name, description, ({ material, lathe, stack, bevel, triangle }) => {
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

// A cut stone with a taper and a brass rim. The horizontal footprint
// and pivot heights match the collision dimensions in the examples.
function steppedBase({ turned }, radius, phase = PI / 8) {
  turned(
    0,
    [0, 0, 0],
    [
      [0, radius, 0.823 * radius],
      [0.055, radius * 1.02, 0.852 * radius],
      [0.16, radius, 0.82 * radius],
      [0.21, radius * 0.915, 0.766 * radius],
    ],
    8,
    1,
    phase,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.16, radius * 1.008, 0.846 * radius],
      [0.191, radius * 1.008, 0.846 * radius],
      [0.217, radius * 0.965, 0.823 * radius],
    ],
    8,
    0.91,
    phase,
  );
  turned(
    0,
    [0, 0, 0],
    [
      [0.2, radius * 0.94, 0.81 * radius],
      [0.289, radius * 0.94, 0.81 * radius],
      [0.326, radius * 0.863, 0.746 * radius],
    ],
    8,
    1.05,
    phase,
  );
}
function brassPin({ disc }, x, y, z, r) {
  disc(1, x, y, z, r, 0.076, 10, 0.87);
  disc(2, x, y, z + 0.052, r * 0.86, 0.06, 10, 1.094);
  disc(3, x, y, z + 0.094, r * 0.381, 0.036, 6, 1.17);
}

// Crossbar is parallel to Z. Its two ends are held by the cheeks. The
// semicircular scale behind the handle shows which stop it occupies.
model('lever_base', 'Fluted lever stand with a bronze quadrant, five detents and enamelled finch', (p) => {
  const { block, plate, plank, beam, turned, disc, ball } = p;
  steppedBase(p, 1.24);
  block(1, [0, 0.391, 0], 1.634, 0.193, 1.059, 0.077);
  block(2, [0, 0.452, 0], 1.657, 0.063, 1.077, 0.031);
  block(0, [0, 0.548, 0], 1.598, 0.172, 1.024, 0.045, 1.18);
  for (const s of sides) {
    for (const z of [-0.39, 0.404]) {
      turned(
        2,
        [s * 0.653, 0.534, z],
        [
          [0, 0.079],
          [0.095, 0.084],
          [0.137, 0.046],
        ],
        7,
        1.16,
      );
      ball(1, [s * 0.651, 0.327, z], 0.129, 1);
    }
    for (let i = 0; i < 3; i++) plank(2, [s * (0.452 + i * 0.097), 0.556, 0.517], 0.052, 0.102, 0.022, 0.956);
  }
  for (const z of [-0.289, 0.289]) {
    plate(
      1,
      [
        [-0.618, 0.608],
        [0.618, 0.608],
        [0.446, 0.962],
        [0.248, 1.122],
        [-0.248, 1.122],
        [-0.446, 0.962],
      ],
      z,
      0.156,
    );
    disc(2, 0, 0.887, z, 0.439, 0.169, 12);
    disc(0, 0, 0.887, z, 0.345, 0.199, 12, 1.17);
  }
  const at = (a, r, z) => [r * sin(a), 0.887 + r * cos(a), z];
  for (let i = -4; i < 4; i++)
    beam(2, at(i * 0.207, 0.769, -0.393), at((i + 1) * 0.207, 0.769, -0.393), 0.065, 0.065, 7);
  for (let i = -2; i <= 2; i++) {
    beam(
      i === 0 ? 4 : i > 0 ? 5 : 3,
      at(i * 0.414, 0.658, -0.393),
      at(i * 0.414, 0.887, -0.393),
      0.045,
      0.073,
      6,
      1.22,
    );
  }
  for (const s of sides) {
    beam(1, [s * 0.511, 0.57, -0.382], at(s * 0.828, 0.862, -0.393), 0.093, 0.07, 7);
    disc(2, ...at(s * 0.828, 0.765, -0.393), 0.124, 0.129, 8);
  }
  // A red finch, cheeks and tiny feather tufts.
  ball(4, [0, 0.925, 0.416], [0.338, 0.32, 0.225], 1.178, 10);
  for (const s of sides) {
    ball(3, [s * 0.106, 0.91, 0.582], [0.127, 0.153, 0.07], 1.121);
    disc(0, s * 0.112, 0.934, 0.649, 0.045, 0.027, 8);
    disc(3, s * 0.119, 0.957, 0.665, 0.015, 0.008, 6, 1.56);
    beam(4, [s * 0.06, 1.137, 0.415], [s * 0.175, 1.292, 0.457], 0.088, 0.013, 6, 1.12);
  }
  beam(2, [0, 0.902, 0.619], [0, 0.845, 0.794], 0.086, 0.006, 4, 1.115, PI * 0.25);
  brassPin(p, 0, 0.49, 0.562, 0.104);
  // Guide sleeve for the rising signal.
  turned(
    1,
    [0, 0, -0.581],
    [
      [0.27, 0.167],
      [0.636, 0.141],
      [0.734, 0.139],
    ],
    8,
  );
  for (const y of [0.41, 0.703])
    turned(
      2,
      [0, y, -0.581],
      [
        [0, 0.164],
        [0.055, 0.164],
      ],
      8,
      1.04,
    );
});
model('lever_arm', 'Brass lever arm with a banded red porcelain knob', ({ turned, disc, ball, beam }) => {
  disc(2, 0, 0, 0, 0.197, 0.472, 12);
  turned(
    0,
    [0, 0, 0],
    [
      [0.082, 0.14],
      [0.32, 0.123],
      [0.41, 0.096],
      [1.069, 0.071],
    ],
    8,
    1.18,
  );
  for (const y of [0.288, 0.407, 0.882, 0.984])
    turned(
      2,
      [0, y, 0],
      [
        [0, 0.116],
        [0.062, 0.112],
      ],
      8,
      1.08,
    );
  turned(
    1,
    [0, 0.493, 0],
    [
      [0, 0.098],
      [0.323, 0.092],
    ],
    9,
    1.16,
  );
  for (let j = 0; j < 3; j++)
    beam(2, [-0.054, 0.525 + j * 0.105, 0.088], [0.053, 0.583 + j * 0.105, 0.088], 0.012, 0.012, 5);
  ball(4, [0, 1.226, 0], [0.304, 0.315, 0.304], 1.19, 10);
  turned(
    2,
    [0, 1.166, 0],
    [
      [0, 0.303],
      [0.064, 0.302],
    ],
    10,
    1.17,
  );
  ball(3, [-0.112, 1.377, 0.199], [0.068, 0.041, 0.039], 1.26);
  turned(
    2,
    [0, 1.471, 0],
    [
      [0, 0.168],
      [0.069, 0.139],
      [0.104, 0.065],
    ],
    8,
    1.2,
  );
});
model('lever_wing', 'Three stepped flight feathers pivot from one brass pin', ({ plate, disc }) => {
  for (let j = 0; j < 3; j++) {
    const len = 0.448 + j * 0.126,
      y = -0.077 + j * 0.12;
    plate(
      2,
      [
        [0, y],
        [len * 0.68, y + 0.006],
        [len, y + 0.181],
        [len - 0.081, y + 0.202],
        [0, y + 0.093],
      ],
      -0.051 * j,
      0.069,
      1.15,
    );
    for (const side of sides)
      plate(
        j === 2 ? 4 : 3,
        [
          [0.09, y + 0.017],
          [len * 0.64, y + 0.025],
          [len - 0.091, y + 0.145],
          [0.09, y + 0.07],
        ],
        side * 0.041 - 0.051 * j,
        0.023,
        1.14,
      );
  }
  for (const s of sides) disc(2, 0, 0, s * 0.054, 0.098, 0.135, 10);
});
for (const [name, radius] of [
  ['lower', 0.104],
  ['upper', 0.068],
])
  model('lever_' + name, 'Overlapping draw tube with a crimped stop collar', ({ turned }) => {
    turned(
      1,
      [0, 0, 0],
      [
        [-0.678, radius],
        [0, radius],
      ],
      9,
      1.244,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [-0.066, 1.16 * radius],
        [-0.005, 1.16 * radius],
        [0.011, 1.029 * radius],
      ],
      9,
      1.19,
    );
  });
model(
  'lever_flag',
  'Mint and ivory chequered pennant on a telescoping staff',
  ({ ball, beam, triangle, material }) => {
    beam(2, [0, -0.683, 0], [0, 0.061, 0], 0.037, 0.039, 7);
    ball(2, [0, 0.073, 0], 0.079, 1.187);
    // Adjacent checks share vertices on the same fold even when viewed
    // from the back. A stack of flat patches left gaps along the waves.
    const corner = (u, v) => [-u * 0.146, -0.026 - 0.113 * v - 0.033 * sin(u * 1.47), 0.044 * sin(u * 1.97)];
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        material((i + j) % 2 ? 5 : 3);
        for (const half of [0, 0.5]) {
          const u = i + half;
          const a = corner(u + 0.5, j + 1),
            b = corner(u, j + 1),
            c = corner(u, j),
            d = corner(u + 0.5, j);
          triangle(a, b, c, 1.23);
          triangle(a, c, d, 1.23);
          triangle(c, b, a, 1.178);
          triangle(d, c, a, 1.178);
        }
      }
  },
);

// The tips of the closed flower fold back toward the centre. The seed
// fits inside the bowl at rest and clears the petals as the pad descends.
model('lily_base', 'Eight sided jade basin with brass feet, water inlay and reeds', (p) => {
  const { turned, beam, ball, disc } = p;
  turned(
    0,
    [0, 0, 0],
    [
      [0, 0.944],
      [0.092, 1.087],
      [0.282, 1.193],
      [0.378, 1.137],
    ],
    12,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.09, 1.089],
      [0.128, 1.151],
      [0.164, 1.14],
    ],
    12,
    1.048,
  );
  turned(
    5,
    [0, 0, 0],
    [
      [0.168, 1.14],
      [0.273, 1.204],
      [0.347, 1.158],
    ],
    12,
    1.111,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.331, 1.183],
      [0.402, 1.184],
      [0.43, 1.123],
    ],
    12,
  );
  turned(
    0,
    [0, 0, 0],
    [
      [0.422, 1.079],
      [0.454, 1.051],
    ],
    16,
  );
  orbit(
    6,
    (a, i) => {
      const at = (r, h) => [r * cos(a), h, r * sin(a)];
      ball(2, at(1.127, 0.265), [0.081, 0.108, 0.088], 1.14);
      ball(6, at(1.179, 0.27), 0.052, 1.115);
      const leaf = (b, t) => {
        const point = (x, y) => [cos(b) * x, y, sin(b) * x];
        beam(5, point(0.924, 0.371), point(1.165, t * 0.714), 0.126, 0.139, 6, 1.125);
        beam(6, point(1.165, t * 0.714), point(1.325, t), 0.147, 0.009, 6, 1.197);
      };
      leaf(a - 0.067, 0.853 + (i % 2) * 0.09);
      leaf(a + 0.087, 0.756);
    },
    PI / 6,
  );
});
model('lily_pad', 'Descending floor plate with eight radial gold marks', ({ turned, plank }) => {
  turned(
    5,
    [0, 0, 0],
    [
      [-0.382, 0.761],
      [-0.095, 0.804],
      [-0.053, 0.887],
      [0, 0.861],
    ],
    12,
    1.07,
  );
  for (const y of [-0.328, -0.202, -0.087])
    turned(
      2,
      [0, y, 0],
      [
        [0, 0.816],
        [0.05, 0.839],
      ],
      12,
      1.207,
    );
  turned(
    6,
    [0, 0, 0],
    [
      [-0.046, 0.878],
      [0.023, 0.873],
      [0.085, 0.748],
    ],
    12,
    1.15,
  );
  turned(
    2,
    [0, 0, 0],
    [
      [0.08, 0.531],
      [0.11, 0.491],
    ],
    12,
    1.087,
  );
  turned(
    0,
    [0, 0, 0],
    [
      [0.104, 0.408],
      [0.169, 0.348],
    ],
    12,
  );
  orbit(8, (a) =>
    plank(3, [0.643 * cos(a), 0.091, -0.643 * sin(a)], 0.133, 0.028, 0.056, 1.22, (p) => yRotate(a, p)),
  );
});
model(
  'lily_petal',
  'Two tone folded lotus petals with a raised vein and white tips',
  ({ material, stack, beam, ball }) => {
    const arc = (h, x, w, d) => orbit(8, (a) => [x + d * cos(a), h, w * sin(a)]);
    material(4);
    stack(
      [
        arc(0, 0, 0.119, 0.063),
        arc(0.32, 0.116, 0.287, 0.113),
        arc(0.666, 0.146, 0.317, 0.13),
        arc(1.11, 0.038, 0.182, 0.089),
        arc(1.357, -0.116, 0.02, 0.025),
      ],
      1.127,
    );
    material(3);
    stack(
      [
        arc(0.047, -0.019, 0.066, 0.06),
        arc(0.426, 0.059, 0.178, 0.084),
        arc(0.838, 0.073, 0.186, 0.082),
        arc(1.266, -0.104, 0.015, 0.021),
      ],
      1.135,
    );
    beam(4, [0.074, 0.066, 0], [0.247, 0.694, 0], 0.029, 0.026, 5, 1.25);
    beam(3, [0.247, 0.694, 0], [0.007, 1.209, 0], 0.024, 0.009, 5, 1.25);
    ball(3, [-0.106, 1.359, 0], 0.047, 1.337);
  },
);
model(
  'lily_seed',
  'A suspended amber seed held in a tiny gilt flower cup',
  ({ turned, beam, ball, disc }) => {
    turned(
      7,
      [0, 0, 0],
      [
        [-0.29, 0.081],
        [-0.184, 0.257],
        [0.018, 0.332],
        [0.177, 0.265],
        [0.426, 0.063],
        [0.614, 0.018],
      ],
      9,
      1.095,
    );
    turned(
      1,
      [0, 0, 0],
      [
        [-0.452, 0.034],
        [-0.31, 0.158],
        [-0.24, 0.171],
        [-0.206, 0.156],
      ],
      8,
      1.12,
    );
    turned(
      2,
      [0, 0, 0],
      [
        [-0.301, 0.139],
        [-0.228, 0.239],
        [-0.168, 0.241],
      ],
      8,
      1.206,
    );
    orbit(
      5,
      (a) => {
        const p = (r, h) => [r * cos(a), h, r * sin(a)];
        beam(2, p(0.117, -0.327), p(0.298, -0.147), 0.094, 0.064, 6, 1.191);
        beam(2, p(0.298, -0.147), p(0.349, 0.014), 0.07, 0.014, 6, 1.17);
        ball(3, p(0.349, 0.014), 0.043, 1.204);
      },
      PI / 4,
    );
    disc(3, -0.124, 0.115, 0.267, 0.061, 0.027, 4, 1.171);
  },
);
model('lily_pollen', 'Tiny golden stamens on slender ivory stems', ({ beam, ball }) => {
  orbit(8, (a, i) => {
    const at = (r, h) => [r * cos(a), h, r * sin(a)];
    beam(3, at(0.154, 0.021), at(0.43, 0.413 + 0.12 * (i % 2)), 0.019, 0.011, 5, 1.303);
    ball(7, at(0.43, 0.413 + 0.12 * (i % 2)), [0.067, 0.105, 0.067], 1.134);
  });
});

// Raised obelisks leave a circular clearance around the spindle. The
// reflector and its ratchet share a centre, with the glass ahead of it.
model('mirror_base', 'Sandstone observatory base, sun sight and blue tipped obelisks', (p) => {
  const { block, turned, beam, disc, plank, emblem } = p;
  steppedBase(p, 1.533);
  turned(
    1,
    [0, 0, 0],
    [
      [0.26, 0.551],
      [0.328, 0.51],
      [0.48, 0.396],
      [0.562, 0.283],
    ],
    10,
  );
  turned(
    2,
    [0, 0.523, 0],
    [
      [0, 0.314],
      [0.076, 0.314],
      [0.124, 0.197],
    ],
    12,
    1.13,
  );
  turned(
    0,
    [0, 0, 0],
    [
      [0.587, 0.118],
      [1.817, 0.107],
    ],
    8,
  );
  for (const s of sides) {
    const x = s * 1.224;
    block(0, [x, 0.303, 0], 0.44, 0.498, 0.58, 0.06, 1.12);
    for (const y of [0.243, 0.476]) block(2, [x, y, 0], 0.444, 0.074, 0.584, 0.026, 1.172);
    block(3, [x, 0.793, 0], 0.29, 0.584, 0.38, 0.051);
    block(2, [x, 1.089, 0], 0.348, 0.077, 0.443, 0.042);
    block(0, [x, 1.189, 0], 0.228, 0.176, 0.309, 0.023);
    turned(
      5,
      [x, 1.247, 0],
      [
        [0, 0.061],
        [0.117, 0.167],
        [0.386, 0.01],
      ],
      6,
      1.24,
    );
    plank(1, [x, 0.793, 0.198], 0.07, 0.407, 0.032);
    brassPin(p, x, 0.471, 0.312, 0.099);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.338;
    const r = 0.835;
    plank(i === 2 ? 4 : 2, [r * sin(a), 0.344, r * cos(a)], 0.056, 0.041, 0.203, 1.241, (p) => yRotate(a, p));
  }
  disc(1, 0, 0.238, 1.061, 0.16, 0.144, 10);
  emblem(2, 0, 0.244, 1.156, 0.141, 0.39, 4);
});
model(
  'mirror_disk',
  'A double faced sky mirror with sliced highlights and a brass bezel',
  ({ disc, plate, beam, emblem }) => {
    disc(0, 0, 0, 0, 0.813, 0.213, 32, 0.944);
    disc(2, 0, 0, 0, 0.788, 0.259, 32, 1.164);
    disc(1, 0, 0, 0, 0.733, 0.28, 32, 0.889);
    disc(2, 0, 0, 0, 0.681, 0.303, 32, 1.091);
    disc(0, 0, 0, 0, 0.627, 0.326, 32, 1.024);
    disc(5, 0, 0, 0.158, 0.595, 0.048, 32, 1.19);
    disc(6, 0, 0.075, 0.183, 0.493, 0.026, 24, 0.942);
    plate(
      7,
      [
        [-0.486, -0.237],
        [-0.362, -0.418],
        [0.338, 0.401],
        [0.155, 0.499],
      ],
      0.22,
      0.024,
      1.192,
    );
    plate(
      7,
      [
        [-0.265, -0.457],
        [-0.168, -0.503],
        [0.452, 0.265],
        [0.406, 0.324],
      ],
      0.219,
      0.022,
      1.209,
    );
    plate(
      7,
      [
        [-0.491, 0.04],
        [-0.461, -0.052],
        [-0.04, 0.46],
        [-0.183, 0.434],
      ],
      0.22,
      0.021,
      1.165,
    );
    emblem(3, 0.225, -0.208, 0.24, 0.154, 0.247, 4, 1.31);
    disc(1, 0, 0, -0.183, 0.577, 0.05, 20);
    disc(4, 0, 0, -0.214, 0.426, 0.038, 20);
    emblem(2, 0, 0, -0.243, 0.399, 0.614, 10);
    orbit(12, (a) => {
      const x = 0.71 * cos(a),
        y = 0.71 * sin(a);
      disc(3, x, y, 0.163, 0.034, 0.034, 7, 1.227);
      disc(2, x, y, -0.155, 0.034, 0.034, 7, 1.18);
    });
  },
);
model('mirror_wheel', 'Twelve ray ratchet with a two tone solar crown', ({ plate, beam, disc }) => {
  disc(1, 0, 0, 0, 0.827, 0.091, 32);
  orbit(12, (a, i) => {
    const at = (r, x = 0) => [r * cos(a) - x * sin(a), r * sin(a) + x * cos(a)];
    const points = (inner, width, r) => [at(inner, -width), at(r), at(inner, width)];
    const len = 1.039 + (i % 2 === 0 ? 0.11 : 0);
    plate(2, points(0.769, 0.167, len), 0, 0.069, 1.21);
    plate(i % 2 ? 4 : 3, points(0.819, 0.092, len - 0.074), 0.044, 0.027, 1.152);
    beam(2, [...at(0.805, -0.182), -0.093], [...at(0.814, -0.195), 0.065], 0.038, 0.032, 6, 1.12);
  });
});
model('mirror_needle', 'Flame enamel compass needle on a bronze central axle', ({ disc, plate }) => {
  disc(1, 0, 0, 0.005, 0.144, 0.096, 10);
  disc(2, 0, 0, 0.076, 0.128, 0.059, 10, 1.21);
  disc(0, 0, 0, 0.121, 0.072, 0.059, 8, 1.116);
  plate(
    2,
    [
      [-0.087, 0.032],
      [0, -0.32],
      [0.087, 0.032],
      [0, 0.554],
    ],
    0.028,
    0.04,
    1.227,
  );
  plate(
    4,
    [
      [-0.057, 0.086],
      [0.058, 0.086],
      [0, 0.495],
    ],
    0.063,
    0.021,
    1.279,
  );
});

// The two hinge axes are 1.652 apart. A raised latch must clear both leaves
// before either hinge turns. Arched ornaments sit on the fixed lintel.
model('door_base', 'A moon gate with a stepped arch, violet flutes and inset lanterns', (p) => {
  const { block, plate, turned, plank, disc, beam, ball, emblem } = p;
  block(0, [0, 0.066, 0], 3.033, 0.132, 0.861, 0.047);
  block(6, [0, 0.135, 0], 2.89, 0.065, 0.781, 0.023, 1.013);
  block(2, [0, 0.123, 0.414], 1.708, 0.029, 0.038, 0.013);
  for (const s of sides) {
    const x = 1.258 * s;
    block(0, [0.975 * s, 1.059, -0.089], 0.322, 1.816, 0.249, 0.035, 1.233);
    block(1, [0.929 * s, 1.041, 0.051], 0.134, 1.751, 0.059, 0.021, 1.136);
    block(2, [0.927 * s, 1.056, 0.084], 0.041, 1.671, 0.019, 0.011, 1.153);
    block(0, [x, 0.318, 0], 0.511, 0.497, 0.644, 0.045, 1.032);
    block(6, [x, 0.363, 0], 0.413, 0.308, 0.665, 0.041, 1.139);
    block(2, [x, 0.508, 0], 0.53, 0.089, 0.69, 0.023, 1.116);
    block(0, [x, 1.31, 0], 0.382, 1.544, 0.429, 0.059, 1.236);
    for (const dx of [-0.113, 0.113]) block(6, [x + dx, 1.295, 0.211], 0.081, 1.551, 0.094, 0.029, 1.097);
    for (const y of [0.635, 1.896]) block(2, [x, y, 0], 0.437, 0.092, 0.561, 0.019);
    block(1, [x, 1.998, 0], 0.462, 0.145, 0.537, 0.043);
    block(6, [x, 2.093, 0], 0.527, 0.143, 0.678, 0.033, 1.195);
    block(2, [x, 2.177, 0], 0.49, 0.064, 0.657, 0.022, 1.033);
    turned(
      6,
      [x, 2.189, 0],
      [
        [0, 0.201],
        [0.147, 0.178],
        [0.458, 0.029],
      ],
      6,
    );
    ball(2, [x, 2.658, 0], 0.064, 1.164);
    beam(2, [x, 1.635, 0.186], [x, 1.635, 0.395], 0.041, 0.034, 7);
    for (const y of [0.973, 1.536])
      turned(
        2,
        [x, y, 0.404],
        [
          [0, 0.061],
          [0.097, 0.159],
          [0.127, 0.104],
        ],
        8,
        1.157,
      );
    turned(
      7,
      [x, 1.055, 0.404],
      [
        [0, 0.091],
        [0.168, 0.12],
        [0.463, 0.103],
        [0.518, 0.039],
      ],
      8,
      1.112,
    );
    for (const dx of [-0.097, 0.097])
      beam(2, [x + dx, 1.094, 0.477], [x + dx, 1.557, 0.477], 0.013, 0.013, 5);
    for (const y of [0.481, 1.731]) {
      beam(1, [x, y, 0.138], [0.826 * s, y, 0.172], 0.061, 0.054, 7);
      turned(
        1,
        [0.826 * s, y, 0.172],
        [
          [-0.139, 0.082],
          [0.132, 0.082],
        ],
        8,
        1.118,
      );
    }
    brassPin(p, x, 0.348, 0.328, 0.123);
  }
  block(0, [0, 2.084, 0], 2.449, 0.373, 0.525, 0.044, 1.244);
  block(2, [0, 1.934, 0.054], 2.385, 0.07, 0.503, 0.023, 1.072);
  plate(
    6,
    [
      [-1.382, 2.139],
      [1.382, 2.139],
      [0.437, 2.646],
      [0, 2.764],
      [-0.437, 2.646],
    ],
    0,
    0.489,
    1.086,
  );
  for (const s of sides) {
    beam(2, [0, 2.719, 0.201], [1.382 * s, 2.156, 0.201], 0.062, 0.063, 6, 1.108);
    emblem(3, 0.729 * s, 2.17, 0.305, 0.114, 0.305, 4, 1.21);
    for (let k = 0; k < 3; k++)
      disc(5, (0.385 + 0.11 * k) * s, 2.241 - 0.037 * k, 0.262, 0.04, 0.032, 6, 1.38);
  }
  block(1, [0, 2.27, 0.383], 0.162, 0.68, 0.152, 0.027);
  for (const y of [2.023, 2.531]) block(2, [0, y, 0.379], 0.221, 0.063, 0.18, 0.022, 1.217);
  disc(2, 0, 2.286, 0.449, 0.173, 0.043, 8, 1.16);
  disc(0, 0, 2.286, 0.48, 0.131, 0.035, 8, 1.13);
  emblem(7, 0, 2.286, 0.501, 0.106, 0.457, 4, 1.26);
});
for (const side of sides)
  model(
    side === 1 ? 'door_west' : 'door_east',
    'Carved double door with straps, chevrons and pivot collars',
    (p) => {
      const { block, plank, beam, disc, plate } = p;
      block(1, [0.413 * side, 0, 0], 0.814, 1.694, 0.167, 0.039, 1.05);
      block(6, [0.413 * side, 0, 0.082], 0.675, 1.546, 0.053, 0.023, 1.159);
      block(0, [0.413 * side, 0, 0.116], 0.572, 1.398, 0.03, 0.014, 1.059);
      block(4, [0.413 * side, 0, 0.13], 0.488, 1.333, 0.022, 0.021, 1.108);
      const x = 0.411 * side;
      block(0, [x, 0, -0.086], 0.652, 1.527, 0.037, 0.011, 1.122);
      block(6, [x, 0, -0.107], 0.537, 1.399, 0.028, 0.018, 1.09);
      for (const s of sides) {
        block(2, [x, 0.598 * s, -0.121], 0.561, 0.044, 0.041, 0.009, 1.173);
        beam(1, [x - 0.205, 0.516 * s, -0.138], [x + 0.205, -0.516 * s, -0.138], 0.041, 0.036, 5);
      }
      disc(1, x, 0, -0.171, 0.157, 0.029, 10, 1.22);
      disc(2, x, 0, -0.19, 0.11, 0.031, 8, 1.175);
      disc(5, x, 0, -0.211, 0.067, 0.022, 6, 1.123);
      plate(
        6,
        [
          [x - 0.218, 0.126],
          [x, -0.609],
          [x + 0.218, 0.126],
          [x, 0.599],
        ],
        0.155,
        0.02,
        1.14,
      );
      plate(
        2,
        [
          [x - 0.119, 0.142],
          [x, -0.277],
          [x + 0.119, 0.142],
          [x, 0.418],
        ],
        0.178,
        0.022,
        1.23,
      );
      disc(0, x, 0.085, 0.204, 0.094, 0.052, 10, 1.22);
      disc(5, x, 0.084, 0.244, 0.065, 0.041, 8, 1.213);
      block(2, [0.786 * side, 0, 0.13], 0.052, 1.662, 0.039, 0.012, 1.061);
      for (const a of [-1, 1]) {
        block(1, [0.264 * side, 0.589 * a, 0.166], 0.52, 0.094, 0.051, 0.023, 1.141);
        for (let j = 0; j < 2; j++)
          beam(
            2,
            [0.217 * side, (0.321 + j * 0.125) * a, 0.179],
            [0.554 * side, (0.487 + j * 0.125) * a, 0.179],
            0.027,
            0.011,
            5,
            1.067,
          );
        brassPin(p, 0.108 * side, 0.589 * a, 0.166, 0.069);
      }
    },
  );
model(
  'door_seal',
  'Owl mask with amber beak, luminous eyes and a sliding moon catch',
  ({ block, plate, disc, ball, emblem }) => {
    // The mask rests across the seam, then slides up to reveal the passage.
    block(1, [0, 0.147, -0.128], 0.124, 0.459, 0.104, 0.023);
    disc(2, 0, 0, 0, 0.481, 0.144, 12, 1.151);
    disc(0, 0, 0, 0.088, 0.442, 0.072, 12, 1.176);
    plate(
      6,
      [
        [-0.427, 0.251],
        [-0.372, -0.199],
        [0, -0.399],
        [0.372, -0.199],
        [0.427, 0.251],
      ],
      0.134,
      0.07,
      1.257,
    );
    for (const s of sides) {
      const x = s * 0.177;
      disc(3, x, 0.021, 0.17, 0.21, 0.058, 10, 1.128);
      disc(0, x, 0.024, 0.216, 0.154, 0.082, 10, 1.073);
      disc(7, x, 0.022, 0.271, 0.089, 0.067, 10, 1.106);
      disc(0, x, 0.022, 0.314, 0.041, 0.044, 8);
      if (s > 0)
        plate(
          2,
          [
            [0, 0.105],
            [0.421, 0.181],
            [0.508, 0.441],
            [0.073, 0.245],
          ],
          0.255,
          0.068,
          1.207,
        );
      else
        plate(
          2,
          [
            [0, 0.105],
            [-0.073, 0.245],
            [-0.508, 0.441],
            [-0.421, 0.181],
          ],
          0.255,
          0.068,
          1.207,
        );
    }
    plate(
      2,
      [
        [-0.096, -0.04],
        [0, -0.232],
        [0.096, -0.04],
        [0, 0.036],
      ],
      0.286,
      0.116,
      1.267,
    );
    emblem(7, 0, 0.286, 0.261, 0.116, 0.533, 4, 1.316);
  },
);
