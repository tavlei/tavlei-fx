// Wet masonry, hydraulic mechanisms and water surfaces. Dimensions in metres.
// Front is +Z, fixed architecture starts at Y=0, moving parts have local pivots.
// node tools/meshes/waterworks.mjs [--check]
import { workshop, circle, both, front, xy, yaw, yz } from './workshop.mjs';
import { modelWriter, add, all, tau } from './solids.mjs';
const make = workshop(import.meta.url),
  surface = modelWriter(import.meta.url);
const { PI, sin, cos, abs } = Math;
const X = ([x, y, z]) => [y, -x, z];
const O = [0, 0, 0];
const polar = (a, r, z = 0) => [r * cos(a), r * sin(a), z];
const point = (a, r, y = 0) => [r * cos(a), y, r * sin(a)];
function fixture(key, title, build) {
  make('ww_' + key, title, (p) => {
    const { tower, box, rod } = p;
    const round = (c, at, r, h, n = 14, orient, amount = 1.29) =>
      tower(
        c,
        at,
        [
          [-h / 2, r],
          [h / 2, r],
        ],
        n,
        amount,
        orient,
      );
    const boss = (c, at, r, h, n = 14, gain = 1.28) => round(c, at, r, h, n, front, gain);
    const hoop = (c, at, r, w, h = w, n = 18) =>
      circle(n, (a) => rod(c, add(at, polar(a, r)), add(at, polar(a + tau / n, r)), w, h, 1.29));
    function bowl(x, y, z, r, n = 16) {
      const at = [x, y, z];
      tower(
        2,
        at,
        [
          [0, r * 0.77],
          [0.067, r * 0.87],
          [0.174, r * 0.942],
        ],
        n,
        1.19,
      );
      tower(
        0,
        at,
        [
          [0.132, r * 0.877],
          [0.213, r * 0.995],
          [0.318, r],
        ],
        n,
        1.27,
      );
      tower(
        1,
        at,
        [
          [0.201, r],
          [0.244, r * 1.012],
        ],
        n,
        1.57,
      );
      tower(
        3,
        at,
        [
          [0.294, r * 1.016],
          [0.329, r * 1.015],
        ],
        n,
        1.12,
      );
      round(2, [x, y + 0.329, z], r * 0.947, 0.012, n, undefined, 0.96);
      circle(n, (a) =>
        box(3, add(at, point(a, r * 1.004, 0.221)), [0.042, 0.117, 0.078], 1.34, (q) => yaw(a, q)),
      );
    }
    const rivets = (p, r, n, size = 0.048) =>
      circle(n, (a) => boss(3, add(p, polar(a, r)), size, 0.056, 6, 1.39));
    build({ ...p, boss, round, bowl, hoop, rivets });
  });
}

fixture(
  'lion',
  'Pale voussoirs and inlaid columns around an open-mouthed bronze lion',
  ({ plate, box, tower, boss, rod, bowl, hoop }) => {
    plate(2, [0, 0.091, -0.476], 2.793, 0.176, 0.892, 0.161, 1.11);
    plate(0, [0, 0.919, -0.596], 2.049, 1.572, 0.419, 0.082, 0.91);
    boss(0, [0, 1.669, -0.584], 1.011, 0.424, 24, 1.03);
    const c = [0, 1.679, -0.355];
    for (let i = 0; i < 15; i++) {
      const a = (PI * (i + 0.5)) / 15;
      box(
        i === 7 ? 3 : 0,
        add(c, polar(a, 1.003)),
        [0.229, i === 7 ? 0.318 : 0.263, 0.393],
        i % 2 === 0 ? 1.32 : 1.16,
        (p) => xy(a - PI / 2, p),
      );
    }
    for (const s of both) {
      const x = 1.013 * s;
      tower(
        0,
        [x, 0, -0.352],
        [
          [0.103, 0.284],
          [0.276, 0.258],
          [0.398, 0.159],
          [1.494, 0.141],
          [1.591, 0.246],
          [1.73, 0.247],
        ],
        10,
        1.413,
      );
      for (const h of [0.33, 1.532])
        tower(
          3,
          [x, h, -0.35],
          [
            [0, 0.206],
            [0.07, 0.209],
          ],
          10,
          1.21,
        );
      rod(1, [x, 0.4, -0.193], [x, 1.489, -0.204], 0.059, 0.032, 1.07);
    }
    boss(2, c, 0.819, 0.092, 20);
    hoop(3, add(c, [0, 0, 0.078]), 0.799, 0.033, 0.059, 26);
    const head = [0, 1.821, -0.161];
    circle(15, (a, i) => {
      const size = i % 2 === 0 ? 0.31 : 0.28;
      tower(
        1,
        add(head, polar(a, 0.465)),
        [
          [-0.157, 0.102],
          [0.011, 0.157],
          [size, 0.012],
        ],
        6,
        1.586,
        (p) => xy(a - PI / 2, p),
      );
    });
    for (const s of both) {
      boss(3, [s * 0.397, 2.18, -0.046], 0.151, 0.11, 8);
      boss(2, [s * 0.397, 2.18, 0.027], 0.076, 0.048, 8);
    }
    tower(
      3,
      head,
      [
        [-0.128, 0.451],
        [0.074, 0.479],
        [0.227, 0.36],
        [0.288, 0.232],
      ],
      9,
      1.23,
      front,
    );
    for (const s of both) {
      boss(1, [s * 0.259, 1.694, 0.091], 0.209, 0.211, 7);
      rod(2, [s * 0.078, 1.932, 0.134], [s * 0.327, 2.019, 0.074], 0.078, 0.063);
      boss(2, [s * 0.193, 1.884, 0.143], 0.073, 0.045, 8);
      boss(3, [s * 0.193, 1.884, 0.172], 0.032, 0.016, 7, 1.87);
      boss(0, [s * 0.137, 1.674, 0.188], 0.132, 0.118, 8);
    }
    boss(2, [0, 1.77, 0.253], 0.101, 0.052, 3);
    boss(3, [0, 1.507, 0.161], 0.189, 0.214, 12);
    boss(2, [0, 1.507, 0.283], 0.123, 0.036, 12, 0.49);
    bowl(0, 0, 0.469, 1.098);
  },
);
fixture(
  'garden',
  'Bamboo inlet, lashed fork supports, stone bowl and river rocks',
  ({ tower, box, boss, rod, bowl }) => {
    tower(
      2,
      [0, 0, 0],
      [
        [0, 1.32, 0.813],
        [0.081, 1.542, 1.003],
        [0.158, 1.49, 0.969],
      ],
      13,
      1.139,
    );
    tower(
      1,
      [0, 0.124, 0],
      [
        [0, 1.493, 0.97],
        [0.068, 1.45, 0.931],
      ],
      13,
      0.933,
    );
    const cane = (x, z, h, r) => {
      tower(
        1,
        [x, 0.176, z],
        [
          [0, r],
          [h - 0.184, r * 0.89],
          [h - 0.169, r * 0.523],
        ],
        10,
        1.42,
      );
      for (let y = 0.271; y < h - 0.09; y += 0.421)
        tower(
          3,
          [x, y, z],
          [
            [0, r * 1.086],
            [0.04, r * 1.086],
          ],
          10,
          1.331,
        );
    };
    cane(-1.078, -0.33, 2.47, 0.124);
    cane(-1.292, -0.421, 1.689, 0.069);
    cane(-0.822, -0.537, 1.212, 0.076);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4;
      tower(
        1,
        [-1.083, 1.569 + 0.132 * i, -0.39],
        [
          [0, 0.026, 0.014],
          [0.216, 0.105, 0.031],
          [0.452, 0.007, 0.009],
        ],
        6,
        1.49,
        (q) => yaw(a, xy(0.92, q)),
      );
    }
    tower(
      1,
      [-0.419, 2.157, -0.193],
      [
        [-0.73, 0.103],
        [0.722, 0.11],
      ],
      10,
      1.54,
      (p) => xy(-0.057, X(p)),
    );
    for (const x of [-1.038, -0.512, 0.229])
      tower(
        3,
        [x, 2.135 - x * 0.057, -0.193],
        [
          [-0.039, 0.125],
          [0.038, 0.125],
        ],
        10,
        1.38,
        X,
      );
    tower(
      2,
      [0.276, 2.059, -0.193],
      [
        [0, 0.081],
        [0.073, 0.097],
      ],
      10,
    );
    for (let i = 0; i < 8; i++) {
      const a = i * 2.16,
        r = 0.103 + 0.054 * sin(i);
      tower(
        0,
        [-0.833 + 0.392 * cos(a), 0.181, 0.147 + 0.362 * sin(a)],
        [
          [0, r],
          [0.089, r * 1.167],
          [0.14 + 0.023 * (i % 3), r * 0.487],
        ],
        6,
        1.23,
      );
    }
    bowl(0.708, 0.171, 0.08, 0.703, 12);
    for (const s of both) {
      cane(-0.061, s * 0.248, 1.357, 0.067);
      box(2, [-0.064, 1.152, s * 0.247], [0.172, 0.078, 0.146], 1.3);
    }
    boss(2, [-0.061, 1.236, -0.004], 0.064, 0.752, 12);
    boss(3, [-0.061, 1.236, 0.373], 0.077, 0.065, 8);
  },
);
fixture('clapper', 'Hollow bamboo scoop with pegged end and fibre lashings', ({ tower, box }) => {
  tower(
    1,
    O,
    [
      [-0.747, 0.122],
      [-0.594, 0.149],
      [0.94, 0.146],
      [1.023, 0.151],
    ],
    12,
    1.46,
    X,
  );
  for (const t of [-0.661, -0.076, 0.029, 0.353, 0.788]) {
    tower(
      t === 0.029 || t === -0.076 ? 2 : 3,
      [t, 0, 0],
      [
        [-0.027, 0.163],
        [0.027, 0.16],
      ],
      12,
      1.331,
      X,
    );
  }
  tower(
    3,
    [1.016, 0, 0],
    [
      [0, 0.157],
      [0.035, 0.157],
    ],
    12,
    1.21,
    X,
  );
  tower(
    2,
    [1.047, 0, 0],
    [
      [0, 0.115],
      [0.018, 0.115],
    ],
    12,
    0.646,
    X,
  );
  box(3, [0.495, 0.136, 0], [0.831, 0.021, 0.117], 1.34);
});
fixture(
  'mill',
  'Blue sluice and stone wheel bearings with an oak trough',
  ({ box, plate, tower, rod, boss }) => {
    plate(2, [0, 0.098, 0], 3.063, 0.167, 1.519, 0.201, 1.17);
    plate(0, [0, 0.191, 0], 3.148, 0.092, 1.606, 0.212, 1.151);
    for (const s of both) {
      const z = 0.66 * s;
      box(2, [0, 0.269, z], [2.947, 0.147, 0.116], 1.34);
      for (let j = -3; j <= 3; j++) box(0, [j * 0.419, 0.361, z], [0.401, 0.079, 0.144], 1.35);
    }
    for (const s of both) {
      const x = -0.21 + s * 0.634;
      rod(2, [x, 0.261, -0.291], [-0.21, 1.414, -0.291], 0.177, 0.192, 1.563);
      tower(
        0,
        [x, 0.256, -0.291],
        [
          [0, 0.195],
          [0.294, 0.136],
        ],
        7,
        1.68,
      );
    }
    for (let x of [0.706, 1.342]) {
      tower(
        2,
        [x, 0.254, -0.155],
        [
          [0, 0.103],
          [1.026, 0.103],
        ],
        8,
        1.64,
      );
      for (let y of [0.394, 1.092])
        tower(
          3,
          [x, y, -0.155],
          [
            [0, 0.114],
            [0.068, 0.117],
          ],
          8,
        );
    }
    rod(2, [0.698, 0.443, -0.155], [1.321, 1.213, -0.155], 0.118);
    box(2, [1.033, 1.217, 0.112], [0.844, 0.108, 0.872], 1.48);
    for (const s of both) box(1, [1.031, 1.314, 0.117 + s * 0.386], [0.878, 0.192, 0.097], 1.653);
    for (let x of [0.751, 1.336]) box(3, [x, 1.275, 0.116], [0.054, 0.219, 0.904], 1.316);
    boss(3, [-0.21, 1.283, -0.184], 0.235, 0.366, 16);
  },
);
fixture(
  'wheel',
  'Ten scoops on twin wooden rims with a pinned bronze hub',
  ({ box, rod, hoop, boss, rivets }) => {
    for (let z of [-0.161, 0.161]) {
      hoop(2, [0, 0, z], 0.87, 0.093, 0.081, 30);
      hoop(3, [0, 0, z], 0.917, 0.036, 0.092, 30);
    }
    circle(10, (a, i) => {
      rod(2, polar(a, 0.026), polar(a, 0.909), 0.109, 0.198, 1.422);
      box(1, polar(a, 0.957), [0.282, 0.108, 0.486], 1.779, (p) => xy(a - PI * 0.399, p));
      box(3, polar(a + 0.082, 1.014), [0.072, 0.094, 0.475], 1.37, (p) => xy(a, p));
      if (i % 2 === 0) rod(0, polar(a, 0.346, 0.109), polar(a, 0.834, 0.109), 0.032, 0.024, 1.269);
    });
    boss(2, O, 0.248, 0.491, 14);
    boss(3, [0, 0, 0.257], 0.198, 0.141, 12);
    boss(1, [0, 0, 0.337], 0.111, 0.079, 8, 1.781);
    rivets([0, 0, 0.347], 0.156, 8, 0.023);
  },
);
fixture(
  'stem',
  'A fluted bronze fountain with a pierced copper rose and a wide pool',
  ({ bowl, tower, rod }) => {
    bowl(0, 0, 0, 1.394, 24);
    tower(
      1,
      O,
      [
        [0.345, 0.483],
        [0.426, 0.472],
        [0.561, 0.277],
        [0.777, 0.154],
        [1.414, 0.096],
        [1.622, 0.253],
        [1.733, 0.183],
      ],
      16,
      1.32,
    );
    for (let [y, r] of [
      [0.419, 0.455],
      [0.66, 0.215],
      [1.357, 0.141],
      [1.594, 0.235],
      [1.693, 0.223],
    ])
      tower(
        3,
        [0, y, 0],
        [
          [0, r],
          [0.064, r],
        ],
        16,
      );
    circle(8, (a) => {
      rod(3, point(a, 0.125, 0.733), point(a, 0.093, 1.417), 0.045, 0.039, 1.375);
      tower(
        0,
        point(a, 0.169, 1.501),
        [
          [0, 0.052],
          [0.179, 0.092],
          [0.361, 0.011],
        ],
        6,
        1.255,
        (p) => yaw(a, xy(-0.61, p)),
      );
    });
  },
);
fixture(
  'pipeline',
  'Flanged pipe on a cast base with a cracked brass outlet and pressure dial',
  ({ box, plate, tower, rod, boss, rivets }) => {
    plate(2, [-0.459, 0.112, 0], 2.183, 0.214, 1.077, 0.176, 1.467);
    plate(0, [-0.459, 0.236, 0], 2.107, 0.077, 1.037, 0.19, 1.44);
    for (let i = 0; i < 8; i++) box(2, [-1.273 + 0.23 * i, 0.156, 0.524], [0.154, 0.081, 0.021], 1.14);
    tower(
      0,
      [-0.691, 1.029, 0],
      [
        [-0.748, 0.263],
        [0.817, 0.263],
      ],
      16,
      1.161,
      X,
    );
    for (const x of [-1.391, -1.246, -0.293, 0.081]) {
      tower(
        2,
        [x, 1.029, 0],
        [
          [-0.053, 0.327],
          [0.047, 0.327],
        ],
        16,
        1.44,
        X,
      );
      tower(
        3,
        [x + 0.036, 1.029, 0],
        [
          [-0.021, 0.34],
          [0.016, 0.34],
        ],
        16,
        1.36,
        X,
      );
      circle(8, (a) =>
        tower(
          0,
          [x + 0.068, 1.029 + 0.285 * cos(a), 0.285 * sin(a)],
          [
            [0, 0.038],
            [0.048, 0.038],
          ],
          6,
          1.362,
          X,
        ),
      );
    }
    for (let x of [-1.163, -0.158]) {
      box(2, [x, 0.562, 0], [0.131, 0.574, 0.44], 1.235);
      box(3, [x, 0.35, 0], [0.249, 0.139, 0.576], 1.365);
    }
    tower(
      3,
      [0.098, 1.079, 0.04],
      [
        [0, 0.186],
        [0.214, 0.156],
        [0.247, 0.176],
      ],
      11,
      1.296,
      (q) => xy(-0.375, q),
    );
    tower(
      2,
      [0.187, 1.302, 0.04],
      [
        [0, 0.119],
        [0.12, 0.109],
      ],
      11,
      1.042,
      (q) => xy(-0.375, q),
    );
    tower(
      2,
      [-0.812, 0.938, 0],
      [
        [0, 0.198],
        [0.381, 0.212],
        [0.479, 0.143],
        [0.788, 0.081],
      ],
      11,
      1.28,
    );
    boss(2, [-0.812, 1.865, 0], 0.241, 0.151, 16);
    boss(0, [-0.812, 1.865, 0.09], 0.206, 0.053, 16, 1.644);
    rod(1, [-0.812, 1.865, 0.136], [-0.718, 1.977, 0.136], 0.033, 0.023, 1.43);
    boss(2, [-0.812, 1.865, 0.159], 0.037, 0.038, 8);
    boss(3, [-0.812, 1.029, 0.228], 0.129, 0.451, 12);
  },
);
fixture('valve', 'Red enamel valve with five spokes and a square spindle', ({ rod, hoop, box, boss }) => {
  hoop(1, O, 0.412, 0.102, 0.091, 24);
  circle(5, (a) => rod(1, O, polar(a, 0.41), 0.067, 0.074, 1.39));
  boss(2, O, 0.133, 0.127);
  box(3, [0, 0, 0.086], [0.137, 0.137, 0.081], 1.185);
});

// The mouth points along local +X. The tail pivots at the last body ring.
fixture(
  'carp',
  'Two-tone koi with ink patches, ventral fins, barbels and button eyes',
  ({ tower, rod, boss }) => {
    tower(
      0,
      O,
      [
        [-0.563, 0.072, 0.06],
        [-0.361, 0.187, 0.126],
        [-0.113, 0.257, 0.187],
        [0.235, 0.243, 0.181],
        [0.411, 0.181, 0.157],
        [0.567, 0.106, 0.106],
        [0.651, 0.042, 0.066],
      ],
      14,
      1.29,
      X,
    );
    tower(
      1,
      O,
      [
        [-0.305, 0.219, 0.156],
        [-0.135, 0.267, 0.196],
        [0.053, 0.262, 0.198],
      ],
      14,
      1.361,
      X,
    );
    tower(
      1,
      [0.354, 0.086, 0],
      [
        [-0.12, 0.102, 0.137],
        [-0.031, 0.167, 0.182],
        [0.117, 0.108, 0.132],
        [0.178, 0.066, 0.053],
      ],
      12,
      1.34,
      X,
    );
    tower(
      1,
      [-0.441, 0, 0],
      [
        [-0.066, 0.109, 0.099],
        [0.037, 0.17, 0.133],
      ],
      12,
      1.412,
      X,
    );
    tower(
      3,
      [-0.103, 0.195, 0],
      [
        [0, 0.238, 0.026],
        [0.141, 0.158, 0.022],
        [0.201, 0.064, 0.014],
      ],
      8,
      1.421,
      (p) => xy(-0.139, p),
    );
    for (let s of both) {
      const z = s * 0.166;
      tower(
        3,
        [0.125, -0.139, s * 0.116],
        [
          [0, 0.106, 0.035],
          [0.134, 0.111, 0.023],
          [0.285, 0.011, 0.016],
        ],
        8,
        1.591,
        (p) => yz(1.571 * s, xy(1.063, p)),
      );
      boss(2, [-0.153, 0.081, z], 0.053, 0.073, 8);
      boss(0, [0.41, 0.046, z * 0.92], 0.077, 0.054, 10, 1.45);
      boss(2, [0.43, 0.054, z * 1.043], 0.056, 0.047, 12);
      boss(0, [0.443, 0.074, z * 1.19], 0.019, 0.011, 9, 1.84);
      rod(3, [0.598, -0.041, 0.041 * s], [0.68, -0.146, 0.134 * s], 0.012, 0.009, 1.539);
    }
  },
);
fixture('tail', 'Lobed orange caudal fin and a white tail joint', ({ tower }) => {
  tower(
    0,
    O,
    [
      [-0.128, 0.088, 0.062],
      [0.061, 0.079, 0.058],
    ],
    8,
    1.5,
    X,
  );
  for (const s of both)
    tower(
      1,
      [-0.08, 0, 0],
      [
        [0, 0.051, 0.05],
        [0.161, 0.106, 0.039],
        [0.309, 0.096, 0.025],
        [0.431, 0.014, 0.009],
      ],
      8,
      1.522,
      (q) => xy(PI / 2 - 0.567 * s, q),
    );
});
// Use shorter profiles as the anchor descends through the surface. All
// visible links keep their original pivot, scale and alternating planes.
for (const [key, cut] of [
  ['anchor', -0.667],
  ['shank', 0.052],
  ['chain', 0.575],
  ['links', 0.97],
])
  fixture(
    key,
    'Forged anchor and shackle visible above the waterline at ' + cut + ' m',
    ({ box, boss, rod, hoop, tower }) => {
      if (cut < 0.57) {
        tower(
          2,
          O,
          [
            [cut, 0.097],
            [0.275, 0.059],
            [0.57, 0.076],
          ],
          8,
          1.427,
        );
        box(3, [0, 0.287, 0], [1.088, 0.118, 0.159], 1.237);
        for (const s of both) {
          box(2, [s * 0.475, 0.288, 0], [0.127, 0.158, 0.193], 1.702);
          if (cut > 0) continue;
          rod(2, [0, -0.584, 0], [0.341 * s, -0.481, 0], 0.142, 0.119, 1.679);
          rod(2, [0.328 * s, -0.488, 0], [0.658 * s, -0.182, 0], 0.137, 0.121, 1.743);
          tower(
            3,
            [s * 0.591, -0.247, 0],
            [
              [-0.026, 0.177, 0.115],
              [0.289, 0.011, 0.018],
            ],
            4,
            1.46,
            (q) => xy(-0.481 * s, q),
          );
        }
        if (cut < 0) boss(3, [0, -0.538, 0], 0.118, 0.256, 8);
      }
      if (cut < 0.662) hoop(3, [0, 0.662, 0], 0.151, 0.076, 0.079, 14);
      for (let i = 0; i < 4; i++) {
        if (0.883 + 0.163 * i < cut) continue;
        const a = [0, 0.883 + 0.163 * i, 0];
        for (let k = 0; k < 10; k++) {
          const link = (t) => add(a, yaw(i % 2 ? 0.303 : 1.317, [0.062 * cos(t), 0.125 * sin(t), 0]));
          rod(2, link((tau * k) / 10), link((tau * (k + 1)) / 10), 0.031, 0.035, 1.939);
        }
      }
    },
  );
fixture('paddle', 'Cedar paddle with a dark edge, ivory central rib and a grip', ({ tower, rod }) => {
  tower(
    2,
    O,
    [
      [0.017, 0.106, 0.053],
      [0.157, 0.199, 0.041],
      [0.636, 0.178, 0.041],
      [0.876, 0.069, 0.044],
      [1.814, 0.038, 0.033],
    ],
    10,
    1.545,
  );
  tower(
    3,
    O,
    [
      [0.062, 0.111, 0.055],
      [0.172, 0.173, 0.057],
      [0.569, 0.151, 0.05],
      [0.78, 0.067, 0.039],
    ],
    10,
    1.387,
  );
  for (let s of both) {
    rod(0, [0, 0.059, 0.061 * s], [0, 0.843, 0.051 * s], 0.039, 0.018, 1.457);
    rod(2, [0, 0.371, 0.056 * s], [0.156 * s, 0.211, 0.049 * s], 0.045, 0.023, 1.295);
  }
  tower(
    1,
    O,
    [
      [0.818, 0.092],
      [0.903, 0.073],
    ],
    12,
    1.536,
  );
  rod(3, [-0.131, 1.897, 0], [0.131, 1.897, 0], 0.127, 0.139, 1.538);
  tower(
    2,
    O,
    [
      [1.785, 0.048],
      [1.884, 0.066],
    ],
    10,
    1.431,
  );
});
fixture('pads', 'A cluster of lily pads with a heart split and radial veins', ({ tower, rod }) => {
  for (let [x, y, z, r] of [
    [0, 0, 0, 0.621],
    [-0.682, 0.031, 0.268, 0.394],
    [0.689, 0.024, -0.175, 0.426],
    [0.376, 0.047, 0.494, 0.318],
  ]) {
    const at = [x, y, z];
    tower(
      2,
      at,
      [
        [0, r, 0.714 * r],
        [0.048, r, 0.714 * r],
      ],
      13,
      1.42,
    );
    circle(9, (a, i) => {
      const edge = add(at, [r * cos(a), 0.052, r * 0.714 * sin(a)]);
      rod(2, add(at, [0, 0.049, 0]), edge, i === 2 ? 0.034 : 0.017, 0.012, i === 2 ? 0.31 : 1.91);
    });
  }
});
fixture('pollen', 'Gold stamens and seed pod at the centre of a lotus', ({ tower }) => {
  tower(
    3,
    O,
    [
      [0, 0.063],
      [0.249, 0.179],
      [0.27, 0.139],
    ],
    12,
    1.417,
  );
  circle(15, (a, i) =>
    tower(
      3,
      point(a, 0.14, 0.084),
      [
        [0, 0.018],
        [0.192, 0.013],
        [0.214 + 0.031 * (i % 3), 0.037],
      ],
      6,
      1.59,
      (p) => yaw(a, xy(-0.324, p)),
    ),
  );
});
surface('ww_petal', 'One cupped petal with a magenta keel fading to a pearl tip', ({ material, stack }) => {
  material(1);
  const rings = all(9, (i) => {
    const u = i / 8,
      w = 0.019 + 0.247 * sin(PI * u) ** 0.732;
    return all(12, (j) => {
      const a = (j * tau) / 12,
        x = cos(a) * w;
      return [
        x,
        0.916 * u,
        0.092 * u + 0.148 * u * u + 0.092 * (x / 0.259) ** 2 + sin(a) * (0.011 + 0.036 * sin(PI * u)),
      ];
    });
  });
  stack(rings.slice(0, 5), 1.317);
  material(0);
  stack(rings.slice(4), 1.193);
});

// A hollow surface changes material rows along the fall so highlights
// brighten at the crest. Within each sleeve the seam shares vertex positions.
function film(id, description, stages, n, position) {
  surface('ww_' + id, description, ({ stack, material }) => {
    const rows = all(stages + 1, (i) => all(n, (j) => position(i / stages, (j * tau) / n)));
    for (let i = 0; i < stages; i++) {
      material(Math.min(3, Math.floor((i / stages) * 4)));
      stack([rows[i], rows[i + 1]], 1.071, (p) => p, false);
    }
  });
}
film('canopy', 'A ballistic umbrella jet with a ragged hem', 16, 84, (u, a) => {
  const d = 0.034 * sin(7 * a + 3.8 * u) + 0.021 * sin(17 * a - 2.01 * u) + 0.013 * sin(27 * a + 2.373 * u);
  const r = 0.116 + 1.041 * u + d * u;
  const h = 1.786 + 2.545 * u - 3.452 * u * u + (d * 2 - 0.134 * (0.5 + 0.5 * cos(17 * a)) ** 4) * u ** 3;
  return point(a, r, h);
});
film('crown', 'Flared sheet from one displaced droplet with twelve raised fingers', 9, 96, (u, a) => {
  const scallop = (0.5 + 0.5 * cos(12 * a)) ** 3;
  const crest = 0.689 + 0.114 * sin(a * 5) + 0.062 * sin(a * 9) + scallop * (0.409 + 0.181 * cos(a * 7));
  const r = 0.552 - 0.139 * sin(u * PI) + 0.351 * u * u + 0.061 * scallop * u ** 3;
  return point(a, r, u * crest);
});
film('spire', 'Thin mound and returning jet with a narrow neck under a bulb', 12, 26, (u, a) => {
  const radius = 0.495 * (1 - u) ** 5 + 0.054 + 0.073 * Math.exp(-((u - 0.933) ** 2) / 0.003);
  return point(a, radius * (1 + 0.09 * cos(7 * a + 3 * u)), u * 1.623);
});
film('surge', 'Breaking crests at either side of the anchor entry', 7, 96, (u, a) => {
  const lobes = abs(cos(a)) ** 4;
  const h = 0.164 + lobes * (0.883 + 0.327 * sin(16 * a) + 0.272 * cos(9 * a));
  return point(a, 0.458 + 0.638 * u + 0.19 * sin(u * PI) + u * 0.053 * sin(8 * a), u * h);
});
