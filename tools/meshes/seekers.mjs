// Original solids for homing projectiles. Dimensions are in metres. +X
// points downrange. Parts that flap, spin or fold share a local pivot.
// node tools/meshes/seekers.mjs [--check]
import { modelWriter, tau, all, add, mul, unit, cross } from './solids.mjs';

const write = modelWriter(import.meta.url, '2026-12-28');
const { sin, cos } = Math;
const O = [0, 0, 0];
const radial = (r, a, z = 0) => [r * cos(a), r * sin(a), z];
const around = (n, run, turn = 0) => all(n, (i) => run((tau * i) / n + turn, i));

function make(name, description, body) {
  write('seek_' + name, description, ({ stack, material }) => {
    // Each section gives the axial position, centre in the cross section and two radii.
    function sweep(band, axis, sections, n = 8, gain = 1, tilt = 0) {
      material(band);
      stack(
        sections.map(([t, u, v, r, h = r]) =>
          around(
            n,
            (a) => {
              const x = u + r * cos(a),
                z = v + h * sin(a);
              if (axis === 'x') return [t, x, 2 * v - z];
              if (axis === 'y') return [x, t, z];
              return [x, 2 * v - z, t];
            },
            tilt,
          ),
        ),
        gain,
      );
    }
    function shaft(band, a, b, width, tip = width, n = 6, gain = 1) {
      material(band);
      const dir = unit(add(b, mul(a, -1)));
      const left = unit(cross(dir, Math.abs(dir[1]) < 0.91 ? [0, 1, 0] : [0, 0, 1]));
      const up = cross(left, dir);
      const end = (at, r) => around(n, (t) => add(at, add(mul(left, r * cos(t)), mul(up, r * sin(t)))));
      stack([end(a, width), end(b, tip)], gain);
    }
    function stone(band, at, radii, n = 6, gain = 1) {
      material(band);
      const [x, y, z] = radii;
      const section = (t, r) => around(n, (a) => add(at, [x * r * cos(a), y * t, z * r * sin(a)]));
      stack([section(-1, 0.05), section(0, 1), section(1, 0.05)], gain);
    }
    function hoop(band, at, r, w, n = 16, gain = 1, transform = (v) => v) {
      const pt = (t) => add(at, transform(radial(r, t)));
      around(n, (t) => shaft(band, pt(t), pt(t + tau / n), w, w, 4, gain));
    }
    function eye(at, r) {
      shaft(2, add(at, [0, 0, -r * 0.5]), at, r, r, 10);
      shaft(3, at, add(at, [0, 0, r * 0.15]), r * 0.6, r * 0.58, 9, 1.48);
    }
    body({ sweep, shaft, stone, hoop, eye });
  });
}

make(
  'swift',
  'Brass and enamel mechanical swift with a forked tail and two pivot bearings',
  ({ sweep, shaft, stone, eye }) => {
    sweep(
      1,
      'x',
      [
        [-0.53, 0.035, 0, 0.04],
        [-0.24, 0, 0, 0.105, 0.117],
        [-0.032, 0, 0, 0.174, 0.14],
        [0.12, 0.03, 0, 0.17, 0.136],
        [0.245, 0.063, 0, 0.126],
        [0.32, 0.05, 0, 0.044],
      ],
      9,
      1.15,
    );
    sweep(
      0,
      'x',
      [
        [0.265, 0.05, 0, 0.085, 0.093],
        [0.37, 0.032, 0, 0.048, 0.041],
        [0.544, -0.005, 0, 0.009],
      ],
      5,
      1.37,
    );
    sweep(
      0,
      'x',
      [
        [-0.31, 0.005, 0, 0.091, 0.103],
        [-0.25, 0.004, 0, 0.116, 0.129],
      ],
      9,
      1.25,
    );
    sweep(
      3,
      'x',
      [
        [-0.69, 0.059, 0, 0.016],
        [-0.44, 0.01, 0, 0.045],
      ],
      6,
      1.4,
    );
    for (const s of [-1, 1]) {
      shaft(0, [-0.01, 0.037, s * 0.09], [-0.01, 0.037, s * 0.184], 0.097, 0.082, 10, 1.22);
      shaft(2, [-0.01, 0.037, s * 0.182], [-0.01, 0.037, s * 0.196], 0.046, 0.041);
      stone(3, [-0.008, 0.039, s * 0.21], [0.031, 0.031, 0.013], 5, 1.45);
      shaft(1, [-0.37, 0.019, s * 0.032], [-0.704, 0.073 + s * 0.101, s * 0.214], 0.069, 0.009, 5, 1.4);
      shaft(0, [-0.39, 0.039, s * 0.059], [-0.643, 0.086 + s * 0.097, s * 0.199], 0.023, 0.008);
    }
    shaft(3, [0.177, 0.166, 0], [0.012, 0.239, 0], 0.04, 0.009, 5, 1.31);
    eye([0.211, 0.102, 0.125], 0.052);
  },
);

for (const s of [-1, 1]) {
  make(
    s > 0 ? 'swift_near' : 'swift_far',
    'Hinged swift wing with five individually tapered vanes',
    ({ sweep, shaft }) => {
      // Sections are sorted in Z on both wings for consistent winding.
      const profile = [
        [s * 0.058, -0.01, 0.046, 0.077, 0.027],
        [s * 0.28, -0.028, 0.104, 0.14, 0.054],
        [s * 0.58, -0.164, 0.157, 0.149, 0.037],
        [s * 0.828, -0.385, 0.172, 0.043, 0.017],
      ];
      sweep(1, 'z', s < 0 ? profile.reverse() : profile, 6, 1.22);
      shaft(0, [0.025, 0.058, s * 0.086], [0.095, 0.135, s * 0.319], 0.043, 0.034, 5, 1.24);
      shaft(0, [0.095, 0.135, s * 0.319], [-0.311, 0.189, s * 0.826], 0.035, 0.014, 5, 1.16);
      for (let i = 0; i < 5; i++) {
        const z = 0.164 + i * 0.102;
        const tip = [-0.456 - i * 0.031, 0.113 + i * 0.013, (z + 0.147 + 0.062 * i) * s];
        const root = [-0.008 - i * 0.022, 0.091 + i * 0.016, z * s];
        shaft(i % 2 ? 1 : 0, root, tip, 0.069, 0.012, 5, i % 2 ? 1.46 : 1.33);
        shaft(3, add(mul(root, 0.25), mul(tip, 0.75)), tip, 0.024, 0.009, 5, 1.37);
      }
    },
  );
}

make('kernel', 'Split golden samara with a light green seam', ({ sweep, shaft, stone }) => {
  sweep(
    0,
    'x',
    [
      [-0.38, 0.04, 0, 0.039],
      [-0.17, 0.03, 0, 0.203, 0.191],
      [0.07, 0.026, 0, 0.292, 0.216],
      [0.226, 0, 0, 0.212, 0.156],
      [0.345, -0.064, 0, 0.051],
    ],
    8,
    1.23,
  );
  for (const s of [-1, 1]) {
    shaft(2, [-0.326, 0.043, 0], [-0.58, 0.21 * s, 0.093 * s], 0.056, 0.021, 5);
    stone(1, [-0.568, 0.213 * s, 0.091 * s], [0.161, 0.069, 0.112], 6, 1.36);
  }
  for (const z of [-0.211, 0.211]) {
    shaft(3, [-0.21, 0.054, z * 0.56], [0.041, 0, z * 1.08], 0.019, 0.044, 5, 1.46);
    shaft(3, [0.041, 0, z * 1.08], [0.285, -0.077, z * 0.67], 0.044, 0.009, 5, 1.46);
  }
});
make('leaf', 'Curled seed wing and detached new leaf, with petiole and pale midrib', ({ sweep, shaft }) => {
  sweep(
    1,
    'y',
    [
      [0.062, 0, 0, 0.032, 0.022],
      [0.256, -0.057, 0.016, 0.146, 0.044],
      [0.449, -0.163, 0.035, 0.157, 0.064],
      [0.642, -0.24, 0.048, 0.093, 0.042],
      [0.776, -0.334, 0.068, 0.008, 0.011],
    ],
    6,
    1.32,
  );
  const stem = [
    [0, 0, 0.01],
    [-0.041, 0.274, 0.07],
    [-0.149, 0.46, 0.102],
    [-0.294, 0.73, 0.088],
  ];
  for (let i = 0; i < stem.length - 1; i++) shaft(3, stem[i], stem[i + 1], 0.015, 0.011, 4, 1.36);
  for (const s of [-1, 1]) shaft(2, stem[1], [-0.123 + s * 0.103, 0.46, 0.092], 0.012, 0.007, 4);
});

make(
  'ray',
  'Blue manta with swept horns, tapered whip tail and dotted crest',
  ({ sweep, shaft, stone, eye }) => {
    sweep(
      0,
      'x',
      [
        [-0.422, 0.05, 0, 0.03],
        [-0.1, 0.048, 0, 0.108, 0.233],
        [0.14, 0.001, 0, 0.162, 0.267],
        [0.344, -0.01, 0, 0.127, 0.225],
        [0.406, 0.018, 0, 0.037, 0.12],
      ],
      9,
      1.15,
    );
    sweep(
      3,
      'x',
      [
        [-0.137, -0.023, 0, 0.027, 0.128],
        [0.144, -0.077, 0, 0.098, 0.237],
        [0.36, -0.048, 0, 0.096, 0.175],
      ],
      8,
      1.19,
    );
    for (const s of [-1, 1]) {
      shaft(1, [0.28, 0.041, s * 0.136], [0.5, -0.05, s * 0.227], 0.071, 0.031, 7, 1.44);
      shaft(3, [0.5, -0.05, s * 0.227], [0.54, -0.109, s * 0.221], 0.033, 0.01, 5, 1.25);
    }
    shaft(2, [-0.23, 0.031, 0], [-0.579, 0.063, 0], 0.04, 0.019, 6);
    shaft(1, [-0.579, 0.063, 0], [-0.79, -0.033, 0], 0.02, 0.006, 6, 1.33);
    for (let i = 0; i < 5; i++)
      stone(1, [0.123 - i * 0.084, 0.162 - 0.012 * i, 0.009], [0.038, 0.024, 0.039], 6, 1.5);
    eye([0.295, 0.032, 0.221], 0.057);
  },
);
for (const s of [-1, 1]) {
  make(
    s > 0 ? 'ray_near' : 'ray_far',
    'Swept pectoral fin with a pointed recurved tip',
    ({ sweep, shaft, stone }) => {
      const flap = [
        [0.094 * s, 0.098, 0.004, 0.238, 0.091],
        [0.242 * s, 0.048, 0, 0.265, 0.1],
        [0.422 * s, -0.079, 0.018, 0.263, 0.064],
        [0.728 * s, -0.222, 0.086, 0.146, 0.039],
        [0.963 * s, -0.421, 0.193, 0.015, 0.014],
      ];
      sweep(0, 'z', s < 0 ? flap.reverse() : flap, 7, 1.24);
      const edge = [
        [0.314, 0.033, 0.18 * s],
        [0.17, 0.065, 0.437 * s],
        [-0.095, 0.109, 0.717 * s],
        [-0.402, 0.18, 0.942 * s],
      ];
      for (let i = 0; i < 3; i++)
        shaft(1, edge[i], edge[i + 1], 0.035 - i * 0.006, 0.03 - i * 0.008, 6, 1.52);
      for (let i = 0; i < 4; i++)
        stone(
          3,
          [0.035 - i * 0.083, 0.102 + i * 0.012, (0.34 + i * 0.102) * s],
          [0.036, 0.016, 0.044],
          5,
          1.55,
        );
    },
  );
}

make(
  'lantern',
  'Vermilion silk signal lamp stretched over gold ribs and capped by a loop',
  ({ sweep, shaft, hoop, stone }) => {
    const profile = [
      [-0.337, 0.201],
      [-0.253, 0.306],
      [-0.09, 0.368],
      [0.108, 0.368],
      [0.24, 0.31],
      [0.331, 0.211],
    ];
    sweep(
      0,
      'y',
      profile.map(([y, r]) => [y, 0, 0, r]),
      10,
      1.48,
    );
    for (const s of [-1, 1]) {
      shaft(2, [0, 0.323 * s, 0], [0, 0.409 * s, 0], 0.245, 0.184, 10, 1.21);
      shaft(1, [0, 0.321 * s, 0], [0, 0.354 * s, 0], 0.258, 0.249, 10, 1.21);
      shaft(3, [0, 0.398 * s, 0], [0, 0.422 * s, 0], 0.178, 0.179, 10, 1.42);
    }
    around(10, (a) => {
      const at = ([y, r]) => [(r + 0.003) * cos(a), y, (r + 0.003) * sin(a)];
      for (let i = 1; i < profile.length; i++)
        shaft(1, at(profile[i - 1]), at(profile[i]), 0.011, 0.011, 4, 1.32);
    });
    hoop(1, [0, 0.454, 0], 0.106, 0.014, 10);
    shaft(3, [0, 0, 0.344], [0, 0, 0.384], 0.163, 0.16, 12, 1.47);
    stone(0, [0, 0, 0.407], [0.084, 0.119, 0.025], 5, 1.24);
    stone(3, [0, -0.486, 0], [0.081, 0.12, 0.081], 6, 1.39);
  },
);
make('ribbon', 'Gold-tied scarlet silk fringe with three long loose ends', ({ shaft, stone }) => {
  shaft(1, [0, -0.402, 0], [0, -0.53, 0], 0.023, 0.029, 6, 1.18);
  stone(3, [0, -0.528, 0], [0.067, 0.082, 0.067], 6, 1.26);
  for (let i = -1; i <= 1; i++) {
    shaft(i ? 0 : 3, [0, -0.56, 0.019 * i], [i * 0.043, -0.679, 0.038 * i], 0.027, 0.02, 5, 1.36);
    shaft(
      i ? 0 : 1,
      [i * 0.043, -0.679, 0.038 * i],
      [-0.177 + i * 0.103, -0.897 + 0.065 * i, 0.055 * i],
      0.026,
      0.007,
      5,
      1.4,
    );
  }
});

make(
  'flake',
  'Faceted frost rotor with six offset blades and a dark central socket',
  ({ shaft, stone, hoop }) => {
    shaft(2, [0, 0, -0.088], [0, 0, 0.071], 0.22, 0.22, 12, 1.31);
    hoop(3, [0, 0, 0.075], 0.193, 0.02, 12, 1.42);
    stone(1, [0, 0, 0.086], [0.142, 0.159, 0.064], 6, 1.58);
    around(6, (a, i) => {
      const b = radial(0.396, a + 0.11);
      const nose = radial(0.69, a + 0.355, 0.035);
      shaft(i % 2 ? 1 : 0, radial(0.169, a), b, 0.074, 0.097, 5, 1.44);
      shaft(1, b, nose, 0.107, 0.01, 4, 1.45);
      shaft(3, add(b, [0, 0, 0.087]), nose, 0.035, 0.008, 4, 1.44);
      shaft(1, b, radial(0.51, a - 0.146, 0.028), 0.068, 0.008, 4, 1.24);
      shaft(0, radial(0.25, a + 0.026), radial(0.355, a - 0.218), 0.047, 0.006, 4, 1.56);
    });
  },
);
make('shard', 'Detached dagger-shaped flake with a beveled tip', ({ sweep }) => {
  sweep(
    1,
    'y',
    [
      [-0.193, 0.011, 0, 0.012, 0.009],
      [0, 0, 0, 0.091, 0.066],
      [0.09, 0, 0, 0.073, 0.048],
      [0.309, -0.072, 0.02, 0.009, 0.005],
    ],
    4,
    1.55,
  );
  sweep(
    3,
    'y',
    [
      [0.012, -0.016, 0.061, 0.024, 0.009],
      [0.253, -0.066, 0.022, 0.003, 0.004],
    ],
    4,
    1.37,
  );
});

make(
  'singularity',
  'Plum crystal gravity well with eight brass notches in the outer bezel',
  ({ sweep, hoop, shaft, stone }) => {
    sweep(
      2,
      'y',
      [
        [-0.269, 0, 0, 0.045],
        [-0.196, 0, 0, 0.195],
        [-0.054, 0, 0, 0.27],
        [0.052, 0, 0, 0.27],
        [0.204, 0, 0, 0.193],
        [0.269, 0, 0, 0.044],
      ],
      12,
      1.05,
    );
    hoop(1, [0, 0, 0.059], 0.279, 0.047, 18, 1.47);
    hoop(0, [0, 0, 0.013], 0.346, 0.022, 16, 1.48);
    around(8, (a) => shaft(0, radial(0.323, a, 0.012), radial(0.403, a, 0.012), 0.034, 0.013, 4, 1.46));
    stone(3, [0, 0, 0.273], [0.079, 0.172, 0.032], 4, 1.52);
    stone(3, [0, 0, 0.271], [0.145, 0.036, 0.031], 4, 1.49);
  },
);
make('dial', 'Three elliptical brass orbits with luminous violet prisms', ({ hoop, stone }) => {
  for (let i = 0; i < 3; i++) {
    const turn = (i * tau) / 3;
    const orbit = ([x, y]) => [
      cos(turn) * x - sin(turn) * 0.38 * y,
      sin(turn) * x + cos(turn) * 0.38 * y,
      y * 0.904,
    ];
    hoop(i ? 1 : 0, O, 0.613, 0.014, 20, 1.45, orbit);
    stone(3, orbit([0.613, 0, 0]), [0.066, 0.079, 0.05], 5, 1.56);
  }
});
make('facet', 'A hovering violet cut gem drawn back into the well', ({ sweep }) => {
  sweep(
    1,
    'y',
    [
      [-0.147, 0, 0, 0.011],
      [0.009, 0, 0, 0.099],
      [0.083, 0, 0, 0.065],
      [0.128, 0, 0, 0.033],
    ],
    5,
    1.4,
  );
});
