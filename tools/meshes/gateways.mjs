// Portal geometry in the XY plane, facing +Z. Coordinates are in the same
// normalized space as tools/textures/procedural/windows.mjs. Models use
// bevels and inset lamps so that the rim reads from the back and sides too.
// node tools/meshes/gateways.mjs [--check]
import { workshop, xy, front, circle, both } from './workshop.mjs';
import { all, tau } from './solids.mjs';
const model = workshop(import.meta.url);
const { sin, cos, PI } = Math;
const pol = (a, r, z = 0, y = 0) => [r * cos(a), y + r * sin(a), z];
const outlines = {
  moon: circle(24, (a) => pol(a, 0.795)),
  arcade: [[-0.626, -0.804, 0], [0.626, -0.804, 0], ...all(15, (i) => pol((PI * i) / 14, 0.636, 0, 0.178))],
  lintel: [
    [-0.623, -0.808, 0],
    [0.623, -0.808, 0],
    [0.623, 0.81, 0],
    [-0.623, 0.81, 0],
  ],
  prism: [
    [0, 0.918, 0],
    [-0.791, 0, 0],
    [0, -0.918, 0],
    [0.791, 0, 0],
  ],
  hive: circle(6, (a) => pol(a, 0.847)),
  crest: [
    [0.668, 0.498, 0],
    [0.383, 0.783, 0],
    [-0.383, 0.783, 0],
    [-0.668, 0.498, 0],
    [-0.668, -0.498, 0],
    [-0.383, -0.783, 0],
    [0.383, -0.783, 0],
    [0.668, -0.498, 0],
  ],
};
function door(key, desc, shape, trim, build) {
  model('frame_' + key, desc, (parts) => {
    const { box, tower, plate, rod } = parts;
    const line = (s, c, z, w, d, l = 1) => {
      const knots = outlines[shape].map(([x, y]) => [x * s, y * s, z]);
      knots.forEach((a, i) => rod(c, a, knots[(i + 1) % knots.length], w, d, l));
    };
    const gem = (x, y, r, c = 3, z = 0.141, amount = 1.79) => {
      tower(
        2,
        [x, y, z - 0.061],
        [
          [0, r * 1.31],
          [0.057, r * 1.27],
        ],
        6,
        1.13,
        front,
      );
      tower(
        c,
        [x, y, z],
        [
          [0, r],
          [r * 0.423, 0.72 * r],
          [r * 0.8, 0.1 * r],
        ],
        6,
        amount,
        front,
      );
    };
    const pillar = (x, y, r, h, c = 0) =>
      tower(
        c,
        [x, y, 0],
        [
          [0, r * 1.47],
          [0.067, r * 1.47],
          [0.122, r],
          [h - 0.121, r * 0.823],
          [h - 0.061, r * 1.356],
          [h, r * 1.367],
        ],
        8,
        1.25,
      );
    const plinth = (w, c = 0) => {
      plate(2, [0, -0.883, 0], w, 0.123, 0.588, 0.126, 1.14);
      plate(c, [0, -0.809, 0], w - 0.082, 0.072, 0.519, 0.119, 1.247);
      plate(3, [0, -0.857, 0.285], w - 0.296, 0.021, 0.039, 0.013, 1.459);
    };
    line(1.032, 2, 0, 0.165, 0.173, 1.113);
    line(1.057, trim, 0.078, 0.102, 0.073, 1.391);
    line(0.976, 3, 0.097, 0.025, 0.031, 1.829);
    build({ ...parts, line, plinth, gem, pillar });
  });
}
door(
  'torii',
  'Crimson seaside gate with a swept lintel and hanging shrine lamps',
  'lintel',
  1,
  ({ box, plinth, pillar, rod, gem }) => {
    plinth(1.849);
    for (const d of both) {
      pillar(0.697 * d, -0.828, 0.097, 1.802, 1);
      box(2, [d * 0.701, -0.705, 0], [0.244, 0.231, 0.261]);
      rod(2, [0, 0.907, 0], [d * 0.714, 0.931, 0], 0.131, 0.322);
      rod(2, [d * 0.713, 0.934, 0], [d * 1.132, 1.022, 0], 0.118, 0.322);
      box(1, [d * 0.914, 0.614, 0], [0.529, 0.061, 0.114], 1.55);
      rod(2, [d * 0.979, 0.641, 0], [d * 0.979, 0.342, 0], 0.026);
      gem(d * 0.979, 0.298, 0.09, 3, 0.015);
      box(1, [d * 0.981, 0.138, 0.01], [0.019, 0.104, 0.016], 1.54);
    }
    box(3, [0, 0.806, 0.123], [0.233, 0.216, 0.112], 1.151);
    box(2, [0, 0.805, 0.187], [0.186, 0.174, 0.027]);
    gem(0, 0.81, 0.057, 1, 0.271);
  },
);
door('fir', 'Snow arch with a broken crown of clear ice spears', 'arcade', 0, ({ plinth, pillar, tower, gem }) => {
  plinth(1.861, 1);
  for (const d of both) {
    pillar(0.709 * d, -0.82, 0.092, 1.11);
    for (let i = 0; i < 4; i++) {
      const a = 0.328 * d * (i + 0.63),
        b = i === 2 ? 0.233 : 0.154;
      tower(
        i % 2 ? 1 : 0,
        [-sin(a) * 0.706, 0.182 + cos(a) * 0.702, 0],
        [
          [0, 0.085],
          [b, 0.052],
          [b + 0.108, 0.004],
        ],
        5,
        1.4,
        (p) => xy(a, p),
      );
    }
    for (let i = 0; i < 3; i++) gem(0.714 * d, 0.116 - 0.334 * i, 0.049);
  }
  gem(0, 0.844, 0.114);
});
door(
  'forge',
  'A blast furnace with scalloped exhaust stacks and inset chevrons',
  'crest',
  0,
  ({ plinth, box, rod, tower, gem }) => {
    plinth(1.867, 0);
    for (const d of both) {
      tower(
        0,
        [0.776 * d, -0.786, 0],
        [
          [0, 0.166],
          [0.198, 0.166],
          [0.233, 0.105],
          [1.566, 0.105],
          [1.612, 0.144],
          [1.67, 0.144],
        ],
        8,
        1.286,
      );
      for (let i = 0; i < 4; i++) box(2, [0.792 * d, i * 0.301 - 0.452, 0.07], [0.294, 0.085, 0.198], 1.123);
      for (let i = 0; i < 3; i++)
        rod(
          3,
          [0.696 * d, -0.312 + i * 0.264, 0.182],
          [0.879 * d, -0.219 + 0.264 * i, 0.182],
          0.044,
          0.029,
          1.631,
        );
      rod(2, [0, 1.044, 0], [0.689 * d, 0.674, 0], 0.139, 0.19);
      gem(0.518 * d, 0.694, 0.075);
    }
    box(0, [0, 0.931, 0], [0.351, 0.33, 0.291]);
    gem(0, 0.918, 0.139, 3, 0.197);
  },
);
door(
  'dune',
  'A floating diamond of patinated bronze above two sandstone hands',
  'prism',
  3,
  ({ plinth, tower, rod, gem, line }) => {
    plinth(1.37);
    line(1.22, 1, -0.102, 0.029, 0.062, 1.316);
    for (const d of both) {
      tower(
        0,
        [0.619 * d, -0.861, 0],
        [
          [0, 0.15],
          [0.23, 0.123],
          [0.473, 0.08],
          [0.611, 0.006],
        ],
        4,
        1.309,
      );
      rod(1, [0.642 * d, -0.812, 0.041], [0.04 * d, -0.877, 0.059], 0.095, 0.094);
      for (const s of both) gem(0.405 * d, 0.496 * s, 0.075);
      gem(0.839 * d, 0, 0.126);
    }
    gem(0, 0.959, 0.131);
  },
);
door(
  'lighthouse',
  'Roped marine compass with long brass cardinal points',
  'moon',
  3,
  ({ box, tower, gem, rod, plinth }) => {
    plinth(1.461);
    circle(16, (a, i) => {
      const q = i % 4 === 0 ? 0.289 : i % 2 === 0 ? 0.143 : 0.076,
        r = i % 4 === 0 ? 0.116 : 0.055;
      tower(
        i % 4 ? 0 : 3,
        pol(a, 0.837, 0),
        [
          [0, r],
          [q, 0.008],
        ],
        4,
        1.501,
        (p) => xy(a - PI / 2, p),
      );
      gem(0.841 * cos(a), 0.841 * sin(a), i % 4 ? 0.031 : 0.097, i % 4 ? 1 : 3, 0.145);
    });
    for (const d of both) {
      rod(1, [0.172 * d, -0.842, -0.028], [0.573 * d, -0.626, -0.028], 0.134, 0.173);
      box(2, [0.585 * d, -0.765, 0], [0.153, 0.248, 0.144]);
    }
  },
);
door(
  'abyss',
  'A scallop shell edged with coral forks and lustrous pearls',
  'moon',
  1,
  ({ plinth, rod, tower, gem }) => {
    plinth(1.704);
    for (const d of both) {
      rod(0, [0.373 * d, -0.818, 0], [0.986 * d, -0.185, 0], 0.121, 0.143, 1.326);
      rod(3, [0.975 * d, -0.226, 0.053], [0.987 * d, 0.39, 0.064], 0.061, 0.062, 1.27);
      for (let i = 0; i < 3; i++) {
        rod(3, [0.982 * d, 0.137 * i - 0.122, 0.046], [1.143 * d, 0.205 * i + 0.047, 0.037], 0.039, 0.048, 1.376);
        gem((0.183 + i * 0.158) * d, 0.824 - i * 0.112, 0.071, 1);
      }
    }
    for (let j = -3; j <= 3; j++) {
      const a = 0.54 * j;
      tower(
        0,
        [0, -0.882, 0.166],
        [
          [0, 0.026],
          [0.317, 0.091],
          [0.391, 0.054],
        ],
        5,
        1.508,
        (p) => xy(a, p),
      );
    }
    gem(0, -0.736, 0.146, 1, 0.297);
  },
);
door(
  'orchard',
  'Folio arch with two curling boughs of pink and ivory blossom',
  'arcade',
  1,
  ({ plinth, rod, gem, box, tower }) => {
    plinth(1.753);
    for (const s of both) {
      const stem = (i) => [s * (0.716 + 0.063 * sin(i * 2.171)), 0.184 * i - 0.823, 0.077];
      for (let i = 0; i < 8; i++) {
        rod(2, stem(i), stem(i + 1), 0.12, 0.127, 1.268);
        const [x, y] = stem(i + 1);
        rod(2, stem(i), [1.34 * x, y, 0], 0.043, 0.047);
        tower(
          i % 3 === 0 ? 1 : 0,
          [1.323 * x, y, 0.032],
          [
            [-0.051, 0.009],
            [0, 0.129],
            [0.049, 0.006],
          ],
          5,
          1.524,
          (p) => xy(s * 0.47, p),
        );
      }
      for (let i = 0; i < 5; i++) {
        const a = s * (0.17 + 0.299 * i);
        box(0, [-0.774 * sin(a), 0.176 + 0.749 * cos(a), 0.012], [0.177, 0.093, 0.192], 1.233, (p) => xy(a, p));
        gem(-0.711 * sin(a), 0.178 + 0.693 * cos(a), i % 2 ? 0.075 : 0.051, i % 2 ? 3 : 1);
      }
    }
    gem(0, 0.905, 0.132, 3);
  },
);
door(
  'citadel',
  'A battlement portal flanked by steep blue watchtowers',
  'lintel',
  1,
  ({ plinth, box, tower, windowAt, gem }) => {
    plinth(2.022, 0);
    for (const d of both) {
      const x = d * 0.817;
      tower(
        0,
        [x, -0.829, 0],
        [
          [0, 0.222],
          [0.167, 0.223],
          [0.224, 0.174],
          [1.452, 0.169],
          [1.517, 0.213],
          [1.622, 0.212],
        ],
        8,
        1.314,
      );
      tower(
        1,
        [x, 0.736, 0],
        [
          [0, 0.29],
          [0.072, 0.261],
          [0.501, 0.008],
        ],
        8,
        1.41,
      );
      for (const y of [-0.444, 0.023, 0.508]) windowAt(0.016 * d, [x, y, 0.183], 0.072, 0.145);
      box(1, [x, 0.232, 0], [0.396, 0.076, 0.379]);
    }
    box(0, [0, 0.831, 0], [1.48, 0.176, 0.26], 1.15);
    for (let i = -3; i <= 3; i++) box(0, [0.204 * i, 0.963, 0.035], [0.127, 0.154, 0.167], 1.317);
    gem(0, 0.796, 0.122, 3, 0.179);
  },
);
door(
  'swarm',
  'A mechanical nest bolted to linked hexagonal power cells',
  'hive',
  3,
  ({ tower, line, rod, gem }) => {
    line(1.221, 0, -0.027, 0.061, 0.16, 1.24);
    circle(6, (a, i) => {
      const x = 0.991 * cos(a),
        y = 0.991 * sin(a);
      tower(
        2,
        [x, y, 0],
        [
          [-0.189, 0.179],
          [0.093, 0.181],
          [0.147, 0.117],
        ],
        6,
        1.121,
        front,
      );
      gem(x, y, 0.083, 3, 0.174);
      for (const d of both)
        rod(0, pol(a + d * 0.244, 0.935, 0.089), pol(a + d * 0.106, 0.871, 0.166), 0.104, 0.062, 1.269);
    });
  },
);
door(
  'orbits',
  'Astronomical gate with thin elliptical rails, index marks and satellite beads',
  'moon',
  0,
  ({ tower, rod, gem }) => {
    const nav = (a, k) => xy(k, [1.185 * cos(a), 0.435 * sin(a), -0.238 + 0.19 * sin(a)]);
    for (const k of [-0.661, 0.661]) {
      circle(32, (a) => rod(0, nav(a, k), nav(a + tau / 32, k), 0.032, 0.037, 1.661));
      for (const a of [0, PI]) {
        const [x, y, z] = nav(a, k);
        gem(x, y, 0.109, 3, z + 0.073);
      }
    }
    circle(24, (a, i) =>
      tower(
        i % 4 === 0 ? 3 : 0,
        pol(a, 0.816, 0.128),
        [
          [0, 0.036],
          [i % 4 === 0 ? 0.229 : 0.073, 0.009],
        ],
        5,
        1.619,
        (p) => xy(a - PI / 2, p),
      ),
    );
    gem(0, 1.057, 0.076);
    gem(0, -1.057, 0.076);
  },
);
door(
  'storm',
  'An iron weather station with twin glass conductors and ceramic insulators',
  'crest',
  0,
  ({ plinth, tower, box, gem, rod }) => {
    plinth(2.072);
    for (const d of both) {
      const x = d * 0.817;
      tower(
        2,
        [x, -0.837, 0],
        [
          [0, 0.187],
          [0.151, 0.163],
          [0.214, 0.074],
          [1.861, 0.067],
        ],
        8,
        1.09,
      );
      for (let i = 0; i < 7; i++)
        tower(
          i % 3 ? 0 : 3,
          [x, -0.508 + i * 0.211, 0],
          [
            [0, 0.143],
            [0.061, 0.127],
            [0.093, 0.082],
          ],
          8,
          1.428,
        );
      gem(x, 1.006, 0.143, 3, 0.063);
      rod(0, [0.419 * d, 0.796, -0.023], [x, 0.601, -0.017], 0.101, 0.142, 1.266);
      box(1, [x, -0.089, 0], [0.24, 0.469, 0.263], 1.19);
      for (let i = 0; i < 3; i++) box(3, [x, -0.225 + i * 0.134, 0.137], [0.159, 0.05, 0.027], 1.718);
    }
    gem(0, 0.832, 0.136);
  },
);
door(
  'fold',
  'An optical arch with inset sliding shutters and rhombus cut stones',
  'prism',
  1,
  ({ box, line, rod, tower, gem }) => {
    line(1.232, 0, -0.05, 0.052, 0.11, 1.211);
    for (const d of both) {
      for (const k of both) {
        const x = d * 0.583,
          y = k * 0.463;
        box(2, [x, y, 0.027], [0.501, 0.248, 0.177], 1.304, (p) => xy(-0.856 * d * k, p));
        for (const n of [-1, 0, 1])
          rod(
            n === 0 ? 3 : 1,
            [x - 0.113 * d + n * 0.096 * d, y + 0.196 * k, 0.122],
            [x + 0.216 * d + n * 0.096 * d, y - 0.195 * k, 0.122],
            0.038,
            0.062,
            1.68,
          );
      }
      tower(
        0,
        [0.793 * d, 0, 0],
        [
          [0, 0.138],
          [0.249, 0.067],
          [0.396, 0.003],
        ],
        4,
        1.4,
        (p) => xy((-d * PI) / 2, p),
      );
      gem(d * 0.918, 0, 0.084);
      gem(0, d * 1.016, 0.09);
    }
  },
);
