// Small emitters for environmental loops. +Y is up, the foot of a model
// is at zero except the hanging dripstone and the floating hourglass.
// node tools/meshes/springs.mjs [--check]
import { modelWriter, all, tau, add } from './solids.mjs';
import { generator, bell, clamp, noise } from '../textures/procedural/mask.mjs';
const make = modelWriter(import.meta.url),
  mask = generator(import.meta.url);
const { cos, sin, PI } = Math;
const shift = (x, y, z) => (p) => add(p, [x, y, z]);
const yaw = (a, [x, y, z]) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)];
const around = (n, run) => {
  for (let i = 0; i < n; i++) run((i * tau) / n, i);
};
const sides = [-1, 1];
for (const [name, desc, bands] of [
  [
    'kettle_coat',
    'Blue iron, copper rivets, aged brass feet and emerald draught',
    [
      [0.287, 0.362, 0.491],
      [1.231, 0.599, 0.296],
      [1.246, 0.946, 0.598],
      [0.473, 1.313, 0.169],
    ],
  ],
  [
    'bracket_coat',
    'Coral caps, ivory gills, shaded umber and rose speckles',
    [
      [1.276, 0.343, 0.195],
      [1.196, 1.077, 0.923],
      [0.268, 0.167, 0.141],
      [1.327, 0.798, 0.597],
    ],
  ],
]) {
  mask(name, desc, (x, y) => [1, clamp(0.148 + 0.457 * (x + 1) + 0.092 * (noise(x * 31, y * 41) - 0.418))], {
    side: 128,
    palette: (l, u, v) =>
      bands[Math.floor(v * 4)].map(
        (t) => l * t + 0.034 + (name === 'kettle_coat' ? 0.26 : 0.114) * bell((u - 0.882) * 11),
      ),
  });
}
make(
  'copper_pot',
  'Riveted cauldron with loop handles on a tripod and a pool of green liquid',
  ({ material, lathe, bevel, stack }) => {
    material(0);
    lathe(
      [
        [0.117, 0.146],
        [0.179, 0.323],
        [0.316, 0.457],
        [0.504, 0.536],
        [0.701, 0.451],
        [0.748, 0.43],
      ],
      16,
    );
    material(1);
    lathe(
      [
        [0.651, 0.492],
        [0.711, 0.469],
      ],
      16,
    );
    lathe(
      [
        [0.741, 0.467],
        [0.778, 0.517],
        [0.831, 0.509],
        [0.843, 0.473],
      ],
      16,
    );
    around(14, (a) =>
      lathe(
        [
          [0.649, 0.023],
          [0.689, 0.028],
          [0.715, 0.019],
        ],
        6,
        1.19,
        shift(0.483 * cos(a), 0, 0.483 * sin(a)),
      ),
    );
    material(2);
    around(3, (a, i) =>
      bevel(
        [
          [0.017, 0.084, 0.055, 0.031],
          [0.076, 0.056, 0.046, 0.026],
          [0.299, 0.062, 0.067, 0.026],
        ],
        1.07,
        ([x, y, z]) => yaw(a + PI / 6, [x + 0.417 - y * 0.53, y, z]),
      ),
    );
    lathe(
      [
        [0.826, 0.481],
        [0.864, 0.468],
      ],
      16,
      1.124,
    );
    for (const s of sides) {
      stack(
        all(17, (i) =>
          all(6, (k) => {
            const a = (tau * i) / 16,
              b = (tau * k) / 6,
              r = 0.125 + 0.034 * cos(b);
            return [s * 0.491 + cos(a) * r, 0.661 + sin(a) * r, 0.034 * sin(b)];
          }),
        ),
        1.018,
        (p) => p,
        false,
      );
    }
    material(3);
    lathe(
      [
        [0.862, 0.439],
        [0.873, 0.424],
        [0.887, 0.189],
      ],
      16,
      1.123,
    );
  },
);
make(
  'marble_spring',
  'Two scalloped bowls of carved limestone on a fluted column',
  ({ material, lathe, stack, bevel }) => {
    material(2);
    lathe(
      [
        [0, 0.722],
        [0.091, 0.906],
        [0.152, 0.941],
      ],
      16,
    );
    material(1);
    lathe(
      [
        [0.08, 0.926],
        [0.146, 1.018],
        [0.211, 1.013],
        [0.258, 0.977],
      ],
      20,
    );
    material(0);
    lathe(
      [
        [0.257, 0.913],
        [0.267, 0.881],
      ],
      22,
      1.12,
    );
    material(1);
    lathe(
      [
        [0.257, 0.254],
        [0.321, 0.28],
        [0.357, 0.196],
        [0.483, 0.135],
        [0.612, 0.175],
        [0.708, 0.253],
      ],
      10,
    );
    around(8, (a) =>
      bevel(
        [
          [0.336, 0.037, 0.033, 0.008],
          [0.63, 0.034, 0.032, 0.008],
        ],
        1.138,
        (p) => yaw(a, shift(0, 0, 0.147)(p)),
      ),
    );
    stack(
      [
        [0.547, 0.12],
        [0.721, 0.459],
        [0.783, 0.494],
        [0.839, 0.494],
      ].map(([y, r], k) =>
        all(28, (i) => {
          const step = i % 2 ? 0.073 : 0;
          const R = k > 0 ? r - step : r;
          return [R * cos((i * tau) / 28), y + (k === 3 ? step : 0), R * sin((i * tau) / 28)];
        }),
      ),
    );
    material(0);
    lathe(
      [
        [0.846, 0.437],
        [0.866, 0.411],
      ],
      16,
      1.131,
    );
    material(3);
    lathe(
      [
        [0.849, 0.106],
        [0.971, 0.053],
        [1, 0.109],
        [1.027, 0.089],
      ],
      12,
      1.117,
    );
  },
);
make('tufa', 'Uneven crown of mineral deposits around a steaming vent', ({ material, lathe, stack }) => {
  material(2);
  lathe(
    [
      [0, 0.481],
      [0.043, 0.641],
      [0.092, 0.48],
    ],
    15,
  );
  material(0);
  stack(
    [
      [0.026, 0.63],
      [0.191, 0.372],
      [0.413, 0.289],
      [0.456, 0.17],
      [0.231, 0.124],
    ].map(([y, r], k) =>
      all(17, (i) => {
        const a = (tau * i) / 17,
          t = 0.044 * cos(i * 16.397) + 0.027 * sin(6 * a);
        return [(r + t) * cos(a), y + (k === 0 ? 0 : 0.052 * cos(4 * a + k) + t), (r + t) * sin(a)];
      }),
    ),
  );
  around(13, (a, i) => {
    const n = 0.114 + 0.071 * sin(i * 17.37);
    material(i % 3 === 2 ? 2 : 0);
    lathe(
      [
        [0.019, n],
        [0.069, n * 1.21],
        [0.117 + n * 0.5, n * 0.64],
      ],
      6,
      1.126,
      shift(0.517 * cos(a), 0, 0.53 * sin(a)),
    );
  });
  material(3);
  lathe(
    [
      [0.229, 0.136],
      [0.247, 0.138],
    ],
    12,
  );
});
make(
  'chimney',
  'Copper chimney pot over a short stack of split bricks with an open flue',
  ({ material, bevel, lathe }) => {
    material(0);
    bevel([
      [0, 0.311, 0.307, 0.058],
      [0.819, 0.298, 0.301, 0.039],
    ]);
    for (let k = 0; k < 5; k++) {
      around(4, (a, i) => {
        material((k * 7 + i) % 6 === 2 ? 0 : 2);
        const sx = k % 2 === 0 ? 0.076 : -0.076;
        bevel(
          [
            [0.152 * k + 0.006, 0.229, 0.088, 0.017],
            [0.152 * k + 0.14, 0.232, 0.088, 0.018],
          ],
          0.711 + 0.173 * cos(k * 4.67 + i),
          (p) => yaw(a, shift(sx, 0, 0.231)(p)),
        );
      });
    }
    material(3);
    bevel(
      [
        [0.769, 0.341, 0.343, 0.027],
        [0.812, 0.38, 0.377, 0.031],
        [0.849, 0.362, 0.37, 0.027],
      ],
      0.842,
    );
    material(2);
    lathe(
      [
        [0.846, 0.279],
        [0.916, 0.264],
        [1.123, 0.206],
        [1.174, 0.241],
        [1.247, 0.231],
      ],
      12,
    );
    material(0);
    lathe(
      [
        [1.24, 0.197],
        [1.254, 0.196],
      ],
      12,
      0.417,
    );
  },
);
make(
  'bladderweed',
  'Ribbon kelp with air bladders rooted among three round pebbles',
  ({ material, lathe, bevel }) => {
    around(5, (a, i) => {
      const x = 0.214 * cos(a),
        z = 0.202 * sin(a);
      material(2);
      lathe(
        [
          [0, 0.136],
          [0.062, 0.183],
          [0.146, 0.083],
        ],
        7,
        1.5,
        shift(x, 0, z),
      );
      const t = 0.576 + 0.188 * cos(7 * i);
      material(0);
      const bend = ([u, v, w]) => yaw(a, [u + 0.141 + 0.176 * v + 0.061 * sin(9 * v), v, w]);
      bevel(
        [
          [0.063, 0.044, 0.017, 0.01],
          [t * 0.32, 0.067, 0.021, 0.009],
          [t * 0.66, 0.04, 0.016, 0.008],
          [t, 0.061, 0.019, 0.011],
          [t + 0.157, 0.008, 0.008, 0.005],
        ],
        1.123,
        bend,
      );
      material(3);
      lathe(
        [
          [t - 0.06, 0.031],
          [t, 0.057],
          [t + 0.026, 0.039],
        ],
        6,
        1.16,
        bend,
      );
    });
  },
);
make('dripstone', 'Tapered icicles hanging from a rough mineral roof', ({ material, lathe }) => {
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 6,
      r = i === 6 ? 0 : 0.274 + 0.054 * cos(i * 4.57),
      h = i === 6 ? 0.786 : 0.347 + 0.177 * sin(3.168 * i);
    material(i % 3 === 0 ? 1 : 0);
    lathe(
      [
        [-h, 0.013],
        [-h * 0.511, 0.058],
        [-0.068, 0.124],
        [0, 0.114],
      ],
      7,
      1.096,
      shift(r * cos(a), 0, r * sin(a)),
    );
  }
  material(2);
  lathe(
    [
      [-0.077, 0.357],
      [0.043, 0.441],
      [0.149, 0.264],
    ],
    9,
    1.342,
  );
});
make(
  'fuzz_head',
  'A dandelion with a bent stem and a spherical head of pale wind-borne seeds',
  ({ material, lathe, bevel }) => {
    material(0);
    lathe(
      [
        [0, 0.022],
        [0.251, 0.018],
        [0.717, 0.017],
        [0.924, 0.021],
      ],
      6,
      1.183,
      ([x, y, z]) => [x - 0.127 * sin(3.432 * y), y, z],
    );
    for (const s of sides)
      bevel(
        [
          [0.099, 0.056, 0.013, 0.007],
          [0.213, 0.091, 0.023, 0.017],
          [0.33, 0.067, 0.019, 0.009],
          [0.367, 0.011, 0.013, 0.006],
        ],
        1.036,
        ([x, y, z]) => [x + s * (y - 0.056) * 1.534 - 0.061, y, z + 0.247 * y],
      );
    material(3);
    lathe(
      [
        [0.854, 0.036],
        [0.966, 0.127],
        [1.042, 0.079],
      ],
      8,
      1.121,
    );
    around(41, (a, k) => {
      const u = (2 * (k + 0.5)) / 41 - 1,
        f = Math.sqrt(1 - u * u),
        turn = k * 2.4;
      const dir = ([x, y, z]) => yaw(turn, [x * u + y * f, 0.968 + y * u - x * f, z]);
      material(1);
      lathe(
        [
          [0.07, 0.004],
          [0.256, 0.009],
          [0.295, 0.064],
          [0.304, 0.036],
        ],
        5,
        0.981 + 0.282 * f,
        dir,
      );
    });
  },
);
make(
  'hour_vessel',
  'An hourglass of blue glass and white sand, with three twisting stanchions',
  ({ material, lathe }) => {
    for (const s of sides) {
      material(0);
      const rows = [
        [0.026, 0.021],
        [0.091, 0.109],
        [0.313, 0.219],
        [0.393, 0.206],
        [0.424, 0.178],
      ];
      lathe(s > 0 ? rows : rows.reverse().map(([y, r]) => [-y, r]), 14, 1.137);
      material(3);
      lathe(
        [
          [-0.061, 0.263],
          [-0.022, 0.318],
          [0.031, 0.319],
          [0.062, 0.264],
        ],
        13,
        1.011,
        shift(0, s * 0.47, 0),
      );
    }
    material(1);
    lathe(
      [
        [-0.085, 0.012],
        [0.108, 0.019],
      ],
      7,
      1.322,
    );
    material(3);
    around(3, (a) =>
      lathe(
        [
          [-0.437, 0.044],
          [-0.373, 0.028],
          [0.267, 0.022],
          [0.424, 0.041],
        ],
        8,
        1.12,
        ([x, y, z]) => yaw(a + 0.628 * y, [x + 0.263, y, z]),
      ),
    );
  },
);
make('toadstool', 'A cluster of shelf mushrooms with ivory gills and pale spots', ({ material, lathe }) => {
  for (const [x, z, size] of [
    [-0.087, -0.137, 1],
    [0.321, 0.051, 0.68],
    [-0.337, 0.14, 0.513],
  ]) {
    const scale = ([u, v, w]) => [u * size + x, v * size, w * size + z];
    material(1);
    lathe(
      [
        [0.017, 0.092],
        [0.184, 0.053],
        [0.415, 0.046],
        [0.441, 0.093],
      ],
      7,
      1.023,
      scale,
    );
    lathe(
      [
        [0.388, 0.11],
        [0.429, 0.312],
        [0.466, 0.319],
      ],
      12,
      1.136,
      scale,
    );
    material(0);
    lathe(
      [
        [0.441, 0.343],
        [0.492, 0.327],
        [0.614, 0.231],
        [0.682, 0.099],
      ],
      12,
      1.118,
      scale,
    );
    material(1);
    around(7, (a, i) =>
      lathe(
        [
          [0.555, 0.042],
          [0.58, 0.048],
          [0.597, 0.036],
        ],
        6,
        1.146,
        (p) => scale(shift(0.265 * cos(a), 0, 0.261 * sin(a))(p)),
      ),
    );
    lathe(
      [
        [0.668, 0.068],
        [0.696, 0.046],
      ],
      6,
      1.122,
      scale,
    );
  }
});
make(
  'sanctum',
  'A golden altar between two curling vines with three unfurling buds',
  ({ material, bevel, lathe }) => {
    material(2);
    lathe(
      [
        [0.013, 0.416],
        [0.064, 0.53],
        [0.131, 0.463],
        [0.212, 0.314],
      ],
      12,
    );
    material(3);
    lathe(
      [
        [0.138, 0.394],
        [0.174, 0.384],
        [0.222, 0.317],
      ],
      12,
    );
    for (const s of sides) {
      const bend = ([x, y, z]) => [x + s * (0.247 + 0.137 * sin(y * 6.378)), y, z];
      material(2);
      lathe(
        [
          [0.139, 0.044],
          [0.317, 0.074],
          [0.696, 0.044],
          [0.917, 0.067],
        ],
        8,
        1.231,
        bend,
      );
      material(1);
      lathe(
        [
          [0.894, 0.068],
          [0.992, 0.113],
          [1.141, 0.011],
        ],
        6,
        1.108,
        bend,
      );
      material(0);
      bevel(
        [
          [0.619, 0.027, 0.023, 0.014],
          [0.746, 0.12, 0.035, 0.018],
          [0.849, 0.048, 0.021, 0.009],
          [0.964, 0.011, 0.011, 0.005],
        ],
        1.127,
        ([x, y, z]) => [x + s * (0.293 + 0.356 * (y - 0.619)), y, z],
      );
    }
    material(3);
    lathe(
      [
        [0.196, 0.077],
        [0.541, 0.074],
        [0.619, 0.222],
        [0.677, 0.189],
      ],
      12,
      1.096,
    );
    material(1);
    lathe(
      [
        [0.67, 0.091],
        [0.809, 0.177],
        [1.087, 0.014],
      ],
      6,
      1.151,
    );
  },
);
