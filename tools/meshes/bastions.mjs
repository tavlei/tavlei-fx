// Closed, bevelled silhouettes cut around a common centre. The rear
// handle and the raised front motif share a pivot at the carrier's wrist.
// node tools/meshes/bastions.mjs [--check]
import { modelWriter, tau, all } from './solids.mjs';
const make = modelWriter(import.meta.url);
const { sin: S, cos: C, PI, abs: A } = Math;
const both = [-1, 1],
  pt = (a, R) => [R * C(a), R * S(a)];
const circle = (n, f) => all(n, (i) => f((tau * i) / n, i));
function shield(key, note, outline, n, decorate) {
  make('wall_' + key, note, ({ material, lathe, stack }) => {
    const front = ([x, y, z]) => [x, -z, y];
    const contour = circle(n, (a, i) => outline(a, i));
    const layer = (c, z, d, k, edge = 0.989) => {
      material(c);
      stack(
        [
          [z, k],
          [z + d * 0.72, k],
          [z + d, k * edge],
        ].map(([h, s]) => contour.map(([x, y]) => [x * s, h, -y * s]).reverse()),
        1.378,
        front,
      );
    };
    layer(2, -0.137, 0.198, 1, 0.953);
    layer(0, 0.059, 0.064, 0.945, 0.952);
    layer(1, 0.12, 0.053, 0.837, 0.951);
    const bar = (x, y, a, b, w = 0.083, c = 0, z = 0.207) => {
      const dx = a - x,
        dy = b - y,
        R = Math.hypot(dx, dy),
        u = (dy * w * 0.5) / R,
        v = (-dx * w * 0.5) / R;
      const pts = [
        [x + u, y + v],
        [a + u, b + v],
        [a - u, b - v],
        [x - u, y - v],
      ];
      material(c);
      stack(
        [z - 0.039, z + 0.039].map((h) => pts.map(([p, q]) => [p, h, -q]).reverse()),
        1.494,
        front,
      );
    };
    const gem = (x, y, R, c = 3, k = 7, z = 0.254) => {
      material(c);
      lathe(
        [
          [-0.063, R * 0.861],
          [0.011, R],
          [0.084, R * 0.592],
          [0.094, R * 0.164],
        ],
        k,
        1.389,
        (p) => {
          let [u, v, t] = front(p);
          return [u + x, v + y, z + t];
        },
        PI * 0.5,
      );
    };
    const ring = (x, y, R, c = 0, k = 12, w = 0.061) =>
      circle(k, (a) => bar(x + R * C(a), y + R * S(a), x + R * C(a + tau / k), y + R * S(a + tau / k), w, c));
    const line = (points, w = 0.086, c = 0) => points.slice(1).forEach((t, i) => bar(...points[i], ...t, w, c));
    const sun = (x, y, R, k = 7, c = 0, skip = 0) =>
      circle(k, (a) =>
        bar(x + R * 0.39 * C(a), y + R * 0.39 * S(a), x + R * C(a + skip), y + R * S(a + skip), 0.092, c),
      );
    const wing = (h = 0.062, k = 3) => {
      for (let s of both)
        all(k, (i) =>
          bar(s * 0.106, h - 0.127 * i, s * (0.669 - 0.095 * i), h + 0.314 - 0.188 * i, 0.123, i % 2 ? 2 : 0),
        );
    };
    for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 8))) {
      const [x, y] = contour[i];
      gem(x * 0.875, y * 0.875, 0.035, 2, 6, 0.141);
    }
    bar(0, -0.301, 0, 0.301, 0.113, 2, -0.26);
    for (let s of both) bar(-0.121, s * 0.272, 0.117, s * 0.272, 0.124, 0, -0.189);
    decorate({ gem, bar, line, ring, sun, wing });
  });
}
shield(
  'sunwall',
  'A fluted sun disk catches the hit in a central enamel lens.',
  (a, i) => pt(a, i % 2 ? 1.021 : 1.172),
  32,
  ({ gem, sun, ring }) => {
    ring(0, 0, 0.34, 2);
    sun(0, 0, 0.739, 12, 0, 0.113);
    gem(0, 0, 0.264, 3, 12);
  },
);
shield(
  'snow_warden',
  'A broad hexagonal shield picks up a branched ice crystal on all six arms.',
  (a, i) => [1.196 * C(a), 1.327 * S(a)],
  6,
  ({ gem, bar }) => {
    circle(6, (a) => {
      bar(0, 0, ...pt(a, 0.757), 0.076, 3);
      for (let s of both) bar(...pt(a, 0.383), ...pt(a + s * 0.337, 0.591), 0.061, 0);
    });
    gem(0, 0, 0.133, 0);
  },
);
shield(
  'mantis_plate',
  'Long green scythes close around the silver crest of a kite shield.',
  (a, i) => [1.016 * C(a) * (0.864 + 0.331 * S(a)), 1.197 * S(a)],
  16,
  ({ gem, line }) => {
    for (let s of both) {
      line(
        [
          [0, -0.682],
          [s * 0.425, 0.093],
          [s * 0.647, 0.373],
          [s * 0.288, 0.218],
          [s * 0.067, -0.047],
        ],
        0.121,
      );
      gem(s * 0.181, 0.344, 0.083);
    }
    gem(0, 0.01, 0.169, 2, 4);
  },
);
shield(
  'clock_dome',
  'A stepped clock face with two rigid hands absorbs a hit like a brass bell.',
  (a, i) => pt(a, i % 4 < 2 ? 1.119 : 0.979),
  48,
  ({ gem, bar, ring, line }) => {
    ring(0, 0, 0.616, 2, 16, 0.064);
    circle(12, (a) => bar(...pt(a, 0.462), ...pt(a, 0.574), 0.042));
    line(
      [
        [0.383, 0.28],
        [0, 0],
        [-0.376, 0.017],
      ],
      0.084,
      3,
    );
    gem(0, 0, 0.087);
  },
);
shield(
  'wing_bulwark',
  'A low pointed buckler carries a spread of four feathers on either side.',
  (a, i) => [1.261 * C(a), 1.133 * S(a) - 0.119 * C(2 * a)],
  8,
  ({ gem, wing }) => {
    wing(0.161, 4);
    gem(0, 0, 0.273, 3, 4);
    gem(0, 0.516, 0.103, 0, 5);
  },
);
shield(
  'snake_guard',
  'A serpentine ridge follows the spine of a flexible pointed shield.',
  (a, i) => [0.916 * C(a) + 0.084 * S(4 * a), 1.303 * S(a)],
  32,
  ({ gem, line }) => {
    line(
      all(14, (i) => [0.281 * S(i * 0.611), 0.71 - i * 0.109]),
      0.14,
      0,
    );
    gem(0, 0.697, 0.158, 2, 6);
    gem(-0.031, 0.752, 0.061, 3);
  },
);
shield(
  'bloom_fort',
  'A rose of five overlapping petals brightens at the first strike.',
  (a, i) => pt(a, 0.977 + 0.204 * C(5 * a - PI * 0.5)),
  30,
  ({ gem, ring }) => {
    circle(5, (a) => ring(0.359 * S(a), 0.359 * C(a), 0.213, 0, 7, 0.061));
    gem(0, 0, 0.194, 3, 5);
  },
);
shield(
  'lighthouse_glass',
  'A striped watchtower projects its beam across a blue shield.',
  (a, i) => [0.978 * C(a), 1.162 * S(a)],
  18,
  ({ gem, bar }) => {
    for (let s of both) {
      bar(s * 0.192, -0.534, s * 0.106, 0.319, 0.106);
      bar(s * 0.159, 0.303, s * 0.593, 0.134, 0.065, 3);
    }
    bar(-0.367, -0.534, 0.375, -0.534, 0.091, 2);
    bar(-0.231, 0.496, 0.231, 0.496);
    gem(0, 0.287, 0.141, 3, 4);
  },
);
shield(
  'stone_ram',
  'A squared iron hide with curled horns stubbornly turns aside a hit.',
  (a, i) => [Math.sign(C(a)) * A(C(a)) ** 0.57, 1.034 * Math.sign(S(a)) * A(S(a)) ** 0.61],
  16,
  ({ gem, ring, line }) => {
    for (let s of both) {
      ring(0.349 * s, 0.212, 0.241, 0, 9, 0.103);
      gem(s * 0.345, 0.214, 0.113, 2);
    }
    line(
      [
        [-0.198, 0.074],
        [0, -0.487],
        [0.189, 0.077],
      ],
      0.146,
      2,
    );
    gem(0, 0.053, 0.167);
  },
);
shield(
  'jewel_iris',
  'An all-seeing eye is set in a faceted floating diamond.',
  (a, i) => [1.329 * C(a), 1.353 * S(a)],
  4,
  ({ gem, ring, line }) => {
    for (let s of both)
      line(
        [
          [-0.629, 0],
          [0, 0.297 * s],
          [0.629, 0],
        ],
        0.097,
        0,
      );
    ring(0, 0, 0.242, 2, 12);
    gem(0, 0, 0.127, 3, 10);
    for (let s of both) gem(0, s * 0.536, 0.087, 0, 4);
  },
);
shield(
  'eagle_kite',
  'A sweeping golden eagle drops from the high shoulders of a kite shield.',
  (a, i) => [1.204 * C(a) * (0.836 + 0.345 * S(a)), 1.258 * S(a)],
  12,
  ({ gem, bar, wing }) => {
    wing(0.149);
    for (let j of [-1, 0, 1]) bar(0, 0.166, j * 0.223, -0.546, 0.082, 2);
    gem(0, 0.221, 0.156, 0);
    gem(0.159, 0.213, 0.087, 3, 3);
  },
);
shield(
  'sea_lily',
  'A six-lobed shell reflects the light under a string of seed pearls.',
  (a, i) => pt(a, 1.058 + 0.142 * C(6 * a)),
  24,
  ({ gem, bar, ring }) => {
    circle(6, (a) => {
      bar(0, 0, ...pt(a, 0.68), 0.092);
      gem(...pt(a, 0.632), 0.094, 0, 8);
      gem(...pt(a + 0.531, 0.441), 0.064, 3);
    });
    ring(0, 0, 0.196, 2);
    gem(0, 0, 0.151);
  },
);
shield(
  'night_crescent',
  'A silver crescent cradles two bright stars on an oval plate.',
  (a, i) => [0.916 * C(a), 1.173 * S(a)],
  24,
  ({ gem, line }) => {
    line(
      all(14, (i) => pt(1.11 + i * 0.305, 0.501)),
      0.151,
      0,
    );
    gem(0.214, 0.231, 0.113, 3, 4);
    gem(0.036, -0.143, 0.168, 3, 4);
  },
);
shield(
  'forge_buckler',
  'A black iron anvil and a raised hammer occupy a chamfered foundry plate.',
  (a, i) => pt(a + PI / 8, 1.161),
  8,
  ({ bar, line }) => {
    line(
      [
        [-0.602, 0.065],
        [0.454, 0.065],
        [0.216, -0.136],
        [-0.237, -0.136],
        [-0.497, 0.064],
      ],
      0.128,
      2,
    );
    bar(-0.27, -0.436, 0.277, -0.436, 0.083);
    bar(0, -0.116, 0, -0.429, 0.183, 2);
    bar(-0.431, 0.264, 0.137, 0.498, 0.061, 0);
    bar(0.043, 0.581, 0.222, 0.281, 0.174, 3);
  },
);
shield(
  'rift_lock',
  'An electric breach cuts a solid dark slab from corner to corner.',
  (a, i) => [1.063 * C(a) * (1 + 0.125 * C(4 * a)), 1.172 * S(a)],
  12,
  ({ line }) => {
    line(
      [
        [0.211, 0.731],
        [-0.276, 0.034],
        [0.196, 0.152],
        [-0.239, -0.746],
      ],
      0.147,
      3,
    );
    for (let s of both)
      line(
        [
          [s * 0.361, s * 0.525],
          [s * 0.671, 0.024],
          [s * 0.382, -s * 0.492],
        ],
        0.089,
        0,
      );
  },
);
shield(
  'mist_fort',
  'Three green scrolls rise from a rounded bronze cauldron.',
  (a, i) => [1.157 * C(a), 1.121 * S(a) * (0.877 + 0.113 * C(2 * a))],
  16,
  ({ bar, line }) => {
    for (let j of [-1, 0, 1])
      line(
        all(7, (i) => [j * 0.252 + 0.047 * S(i * 1.122), 0.079 + i * 0.074]),
        0.058,
        3,
      );
    bar(-0.534, -0.112, 0.534, -0.112, 0.127);
    line(
      [
        [-0.371, -0.158],
        [-0.184, -0.431],
        [0.182, -0.431],
        [0.371, -0.158],
      ],
      0.091,
      2,
    );
  },
);
shield(
  'lotus_guard',
  'Four blades of a lotus flower overhang the corners of a small round shield.',
  (a, i) => pt(a, 1.014 + 0.178 * S(4 * a)),
  32,
  ({ gem, line }) => {
    circle(4, (a) =>
      line([[0, 0], pt(a + 0.091, 0.366), pt(a + 0.395, 0.788), pt(a + 0.693, 0.366), [0, 0]], 0.077),
    );
    gem(0, 0, 0.188, 3, 8);
  },
);
shield(
  'stone_turtle',
  'A mosaic of seven fitted plates locks together in a tortoise shell.',
  (a, i) => [1.123 * C(a), 1.164 * S(a)],
  18,
  ({ gem, ring }) => {
    ring(0, 0, 0.246, 3, 6, 0.089);
    circle(6, (a) => {
      ring(...pt(a + PI / 6, 0.455), 0.228, 2, 6, 0.056);
      gem(...pt(a + PI / 6, 0.454), 0.057, 0);
    });
    gem(0, 0, 0.119, 3, 6);
  },
);
shield(
  'silver_snowbird',
  'A gliding bird floats over a narrow diamond-shaped ice crest.',
  (a, i) => [1.222 * C(a), 1.17 * S(a) * (1 - 0.091 * C(2 * a))],
  8,
  ({ gem, line }) => {
    for (let s of both) {
      line(
        [
          [0, -0.251],
          [s * 0.23, 0.236],
          [s * 0.741, 0.357],
        ],
        0.134,
        3,
      );
      line(
        [
          [0, -0.354],
          [s * 0.341, 0.049],
          [s * 0.572, 0.066],
        ],
        0.091,
        0,
      );
    }
    gem(0, -0.405, 0.126, 0, 4);
  },
);
shield(
  'vigil_flame',
  'A tilted tongue of flame glows within a segmented stone barricade.',
  (a, i) => [1.019 * C(a) * (1 - 0.228 * S(a)), 1.225 * S(a)],
  20,
  ({ gem, bar, line }) => {
    line(
      [
        [0, -0.516],
        [-0.459, -0.208],
        [-0.017, 0.153],
        [-0.112, 0.683],
        [0.334, 0.116],
        [0.453, -0.278],
        [0, -0.516],
      ],
      0.092,
      2,
    );
    gem(0, -0.178, 0.214, 3, 4);
    bar(0, -0.052, 0.126, 0.242, 0.085, 3);
  },
);
shield(
  'star_gate',
  'A seven-sided door with three nested loops seals the central keyhole.',
  (a, i) => pt(a + 0.227, i % 2 ? 0.987 : 1.239),
  14,
  ({ gem, bar, ring }) => {
    for (let i of [0, 1, 2]) ring(0, 0, 0.27 + i * 0.194, i % 2 ? 0 : 2, 7, 0.061);
    gem(0, 0.031, 0.112, 3);
    bar(0, 0.028, 0, -0.139, 0.073, 3);
  },
);
shield(
  'lucky_beetle',
  'A little winged scarab holds up a bright red disc.',
  (a, i) => [1.028 * C(a), 1.159 * S(a)],
  18,
  ({ gem, bar, wing }) => {
    wing(0.002, 3);
    gem(0, -0.131, 0.304, 2, 7);
    bar(0, -0.411, 0, 0.011, 0.047, 0, 0.361);
    gem(0, 0.131, 0.132, 0);
    for (let s of both) bar(0.073 * s, 0.205, 0.229 * s, 0.476, 0.061);
    gem(0, 0.531, 0.173, 3, 9);
  },
);
shield(
  'royal_anchor',
  'Long flukes and a narrow shank frame a pair of studded crossbars.',
  (a, i) => [1.101 * C(a), 1.214 * S(a)],
  10,
  ({ gem, bar, ring, line }) => {
    ring(0, 0.471, 0.155, 2, 10);
    bar(0, 0.326, 0, -0.552, 0.101);
    bar(-0.321, 0.19, 0.321, 0.19, 0.089);
    for (let s of both) {
      line(
        [
          [0, -0.599],
          [s * 0.396, -0.379],
          [s * 0.476, -0.054],
        ],
        0.083,
        0,
      );
      gem(0.461 * s, -0.119, 0.104, 3, 3);
    }
  },
);
shield(
  'ion_fortress',
  'An angular reactor core hangs behind two pairs of charged rails.',
  (a, i) => [1.089 * C(a), 1.106 * S(a) - 0.116 * C(4 * a)],
  16,
  ({ gem, line }) => {
    for (let s of both) {
      line(
        [
          [s * 0.134, 0.611],
          [s * 0.568, 0.279],
          [s * 0.568, -0.252],
          [s * 0.111, -0.58],
        ],
        0.072,
        3,
      );
      line(
        [
          [s * 0.136, 0.378],
          [s * 0.361, 0.187],
          [s * 0.361, -0.196],
          [s * 0.146, -0.39],
        ],
        0.064,
        0,
      );
    }
    gem(0, 0, 0.212, 3, 6);
  },
);
