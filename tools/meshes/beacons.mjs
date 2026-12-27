// Small three-dimensional markers. +Y is up, +Z faces the player.
// node tools/meshes/beacons.mjs [--check]
import { modelWriter, all, tau, add } from './solids.mjs';
const make = modelWriter(import.meta.url);
const { sin, cos } = Math;
const shift = (x, y, z) => (p) => add(p, [x, y, z]);
const toZ = ([x, y, z]) => [x, -z, y];
const yaw = (a, [x, y, z]) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)];

make(
  'standard',
  'Six-sided column with a gold finial and a stone shoe for a checkpoint banner',
  ({ material, lathe, bevel }) => {
    material(2);
    lathe(
      [
        [0, 0.276],
        [0.1, 0.261],
        [0.174, 0.216],
        [0.2, 0.127],
      ],
      7,
    );
    material(0);
    lathe(
      [
        [0.124, 0.247],
        [0.177, 0.212],
        [0.277, 0.157],
      ],
      7,
    );
    material(1);
    lathe(
      [
        [0.242, 0.166],
        [0.318, 0.157],
        [0.389, 0.051],
      ],
      7,
    );
    material(2);
    lathe(
      [
        [0.286, 0.062],
        [1.938, 0.043],
      ],
      8,
    );
    material(1);
    for (const y of [0.51, 1.116, 1.732, 1.886])
      lathe(
        [
          [y, 0.076],
          [y + 0.052, 0.074],
        ],
        8,
      );
    bevel(
      [
        [1.924, 0.021, 0.021, 0.008],
        [2.013, 0.103, 0.099, 0.04],
        [2.212, 0.017, 0.015, 0.008],
      ],
      1.15,
    );
  },
);
make(
  'gate_key',
  'A worn brass key with a circular grip, long bit and enamel setting',
  ({ material, lathe, stack, bevel }) => {
    material(3);
    const grip = all(25, (i) =>
      all(7, (j) => {
        const r = 0.26 + 0.061 * cos((j * tau) / 7),
          z = 0.058 * sin((j * tau) / 7),
          a = (i * tau) / 24;
        return [r * cos(a), r * sin(a) + 0.311, z];
      }),
    );
    stack(grip, 1.133, (p) => p, false);
    lathe(
      [
        [-0.712, 0.047],
        [-0.67, 0.066],
        [0.048, 0.066],
        [0.118, 0.067],
      ],
      8,
    );
    for (const y of [-0.594, -0.411])
      bevel(
        [
          [y - 0.068, 0.126, 0.052, 0.019],
          [y + 0.052, 0.142, 0.048, 0.02],
        ],
        1.101,
        shift(0.134, 0, 0),
      );
    for (const y of [-0.174, -0.084])
      lathe(
        [
          [y, 0.089],
          [y + 0.044, 0.085],
        ],
        10,
      );
    material(2);
    lathe(
      [
        [-0.087, 0.078],
        [0, 0.137],
        [0.063, 0.119],
      ],
      9,
      1.134,
      (p) => shift(0, 0.317, 0)(toZ(p)),
    );
    material(0);
    lathe(
      [
        [0.058, 0.083],
        [0.134, 0.051],
      ],
      7,
      1.183,
      (p) => shift(0, 0.317, 0)(toZ(p)),
    );
    material(3);
    for (const s of [-1, 1])
      bevel(
        [
          [0.288, 0.069, 0.03, 0.01],
          [0.351, 0.078, 0.027, 0.014],
        ],
        1.058,
        shift(0.179 * s, 0, 0),
      );
  },
);
make('astrolith', 'Crystal beacon with a star-shaped cage of brass spikes', ({ material, lathe, bevel }) => {
  material(0);
  lathe(
    [
      [-0.586, 0.013],
      [-0.082, 0.312],
      [0.097, 0.298],
      [0.553, 0.028],
    ],
    6,
    1.145,
  );
  material(3);
  lathe(
    [
      [-0.069, 0.332],
      [-0.044, 0.346],
      [0.028, 0.346],
      [0.067, 0.329],
    ],
    6,
  );
  for (let i = 0; i < 6; i++) {
    const a = (tau * (i + 0.5)) / 6;
    bevel(
      [
        [-0.248, 0.01, 0.016, 0.005],
        [-0.03, 0.084, 0.074, 0.032],
        [0.091, 0.059, 0.042, 0.017],
        [0.195, 0.012, 0.012, 0.004],
      ],
      1.176,
      (p) => yaw(a, shift(0, 0, 0.329)(p)),
    );
  }
  material(1);
  lathe(
    [
      [-0.214, 0.016],
      [0.046, 0.118],
      [0.333, 0.017],
    ],
    5,
    1.32,
  );
});
make('signal', 'Tapered brass exclamation point with a faceted triangular stud', ({ material, bevel, lathe }) => {
  material(1);
  bevel(
    [
      [-0.152, 0.054, 0.061, 0.023],
      [0.383, 0.157, 0.123, 0.043],
      [0.484, 0.144, 0.113, 0.038],
      [0.511, 0.099, 0.094, 0.037],
    ],
    1.28,
  );
  material(2);
  bevel([
    [-0.127, 0.066, 0.066, 0.018],
    [-0.069, 0.079, 0.079, 0.021],
  ]);
  material(1);
  lathe(
    [
      [-0.469, 0.043],
      [-0.386, 0.126],
      [-0.307, 0.101],
      [-0.256, 0.053],
    ],
    8,
    1.32,
  );
  material(3);
  bevel(
    [
      [0.267, 0.009, 0.01, 0.004],
      [0.384, 0.021, 0.014, 0.007],
      [0.435, 0.014, 0.014, 0.007],
    ],
    1.18,
    shift(-0.073, 0, 0.115),
  );
});
make('waystone', 'Twelve chamfered mounts around a recessed amethyst pad', ({ material, bevel, lathe }) => {
  material(2);
  lathe(
    [
      [-0.031, 0.977],
      [0.086, 0.949],
      [0.142, 0.868],
    ],
    12,
  );
  material(0);
  lathe(
    [
      [0.125, 0.887],
      [0.188, 0.831],
      [0.209, 0.747],
    ],
    12,
  );
  material(3);
  lathe(
    [
      [0.176, 0.776],
      [0.224, 0.629],
    ],
    12,
    1.168,
  );
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    material(1);
    bevel(
      [
        [0.101, 0.14, 0.116, 0.045],
        [0.213, 0.127, 0.09, 0.046],
        [0.281, 0.055, 0.066, 0.026],
      ],
      1.071,
      (p) => yaw(a, shift(0, 0, 0.816)(p)),
    );
    material(3);
    bevel(
      [
        [0.277, 0.037, 0.039, 0.009],
        [0.332, 0.014, 0.016, 0.007],
      ],
      1.172,
      (p) => yaw(a, shift(0, 0, 0.816)(p)),
    );
  }
});
make(
  'sextant',
  'A downward-pointing gold arrowhead with one curved brass fin on either side',
  ({ material, bevel, lathe }) => {
    material(1);
    bevel(
      [
        [-0.416, 0.011, 0.013, 0.004],
        [0.158, 0.387, 0.16, 0.074],
        [0.231, 0.316, 0.111, 0.056],
      ],
      1.137,
    );
    material(2);
    bevel(
      [
        [-0.222, 0.014, 0.014, 0.005],
        [0.127, 0.199, 0.033, 0.013],
        [0.147, 0.114, 0.021, 0.009],
      ],
      1.154,
      ([x, y, z]) => [x, y, z + 0.122 + 0.193 * y],
    );
    material(3);
    lathe(
      [
        [-0.048, 0.011],
        [0.082, 0.076],
        [0.122, 0.021],
      ],
      4,
      1.164,
      shift(0, 0.012, 0.185),
    );
    for (const s of [-1, 1]) {
      material(1);
      bevel(
        [
          [-0.023, 0.017, 0.048, 0.009, -0.124 * s],
          [0.313, 0.081, 0.094, 0.039, 0.019 * s],
          [0.414, 0.022, 0.029, 0.012, 0.064 * s],
        ],
        1.239,
        shift(s * 0.249, 0, -0.034),
      );
    }
  },
);
