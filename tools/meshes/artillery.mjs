// Miniature fantasy projectiles. Handles, vanes and feather barbs sit
// behind the pivot. A zero roll points the projectile along local +X.
// node tools/meshes/artillery.mjs [--check]
import { workshop, xy, yz, both, circle, front } from './workshop.mjs';
import { tau, all } from './solids.mjs';
const build = workshop(import.meta.url);
const { PI, cos, sin } = Math;
const O = [0, 0, 0],
  forward = (p) => xy(-PI / 2, p);
function make(key, title, model) {
  build('shot_' + key, title, (p) => {
    const { box, tower, rod } = p;
    const bolt = (band, a, b, r, light = 1.3) =>
      tower(
        band,
        O,
        [
          [a, r],
          [b, r],
        ],
        8,
        light,
        forward,
      );
    const wrap = (a, b, n, r, mat = 1) =>
      all(n, (i) => {
        const x = a + ((b - a) * i) / n;
        bolt(mat, x, x + (0.32 * (b - a)) / n, r, 1.39);
      });
    const fletch = (a, b, r, c, n = 4, slant = 0.07) =>
      circle(
        n,
        (t, i) => {
          const A = (x, h) => yz(t, [x, h, 0]);
          rod(c, A(a, r), A(b, 0.027), 0.084, 0.021, 1.582);
          rod(2, A(a - slant, r * 0.93), A(b - 0.092, 0.031), 0.029, 0.025, 1.132);
          box(i % 2 ? 1 : c, A(a + 0.082, 0.47 * r), [0.219, r * 0.819, 0.041], 1.323, (q) =>
            yz(t, xy(-0.333, q)),
          );
        },
        0.21,
      );
    const head = (c, a, len, r, n = 4) =>
      tower(
        c,
        O,
        [
          [a, r * 0.62],
          [a + 0.059, r],
          [a + len, 0.003],
        ],
        n,
        1.66,
        forward,
      );
    const jewel = (c, at, r) =>
      tower(
        c,
        at,
        [
          [-0.053, r * 0.942],
          [0.032, r],
          [r * 0.774, r * 0.61],
          [r, 0.007],
        ],
        7,
        1.488,
        front,
      );
    model({ ...p, bolt, wrap, fletch, head, jewel });
  });
}
make(
  'seraph',
  'Three-pronged gilded sun arrow with mitered tail and winglets',
  ({ bolt, wrap, fletch, head, rod, jewel }) => {
    bolt(2, -0.895, 0.413, 0.047);
    wrap(-0.353, 0.253, 6, 0.062);
    fletch(-0.885, -0.497, 0.158, 1);
    head(0, 0.294, 0.646, 0.193);
    jewel(3, [0.373, 0, 0.131], 0.081);
    for (const d of both) {
      rod(1, [0.347, 0, 0], [0.044, d * 0.298, 0], 0.101, 0.058, 1.55);
      rod(0, [0.186, d * 0.16, 0], [0.623, d * 0.236, 0], 0.087, 0.046, 1.49);
      rod(3, [0.037, d * 0.301, 0], [-0.227, d * 0.391, 0], 0.042, 0.027, 1.53);
    }
  },
);
make(
  'harpoon',
  'Whale-tail harpoon with recurved barbs and four turquoise wraps',
  ({ bolt, head, wrap, rod, fletch, jewel }) => {
    bolt(2, -0.916, 0.433, 0.059);
    bolt(1, -0.914, -0.747, 0.088);
    wrap(-0.584, -0.14, 4, 0.072, 0);
    head(1, 0.083, 0.778, 0.179, 6);
    fletch(-0.924, -0.693, 0.194, 0, 2, -0.04);
    for (const d of both) {
      rod(3, [0.407, 0.065 * d, 0], [-0.025, 0.267 * d, 0], 0.08, 0.047, 1.581);
      rod(1, [-0.025, 0.267 * d, 0], [-0.111, 0.118 * d, 0], 0.053, 0.051, 1.58);
    }
    jewel(0, [0.291, 0, 0.146], 0.101);
  },
);
make('hive', 'Ceramic capsule with a copper tip and six paired stingers', ({ bolt, tower, fletch, head }) => {
  tower(
    0,
    O,
    [
      [-0.571, 0.066],
      [-0.388, 0.284],
      [-0.177, 0.343],
      [0.291, 0.286],
      [0.51, 0.128],
    ],
    6,
    1.435,
    forward,
  );
  for (const x of [-0.181, 0.068]) bolt(2, x, x + 0.119, 0.339);
  head(1, 0.374, 0.467, 0.16, 6);
  fletch(-0.713, -0.291, 0.441, 3, 6);
});
make('needle', 'Jagged translucent frost spindle and chipped satellite fins', ({ tower, rod }) => {
  tower(
    0,
    O,
    [
      [-0.71, 0.015],
      [-0.336, 0.229],
      [-0.067, 0.206],
      [0.864, 0.005],
    ],
    6,
    1.497,
    forward,
  );
  circle(
    5,
    (a) => {
      const P = (p) => yz(a, p);
      tower(
        1,
        P([-0.534, 0.21, 0]),
        [
          [0, 0.015],
          [0.194, 0.106],
          [0.68, 0.004],
        ],
        4,
        1.298,
        (p) => P(xy(-1.809, p)),
      );
      rod(3, P([-0.561, 0.126, 0]), P([0.453, 0.013, 0]), 0.038, 0.023, 1.684);
    },
    0.14,
  );
});
make(
  'hatchet',
  'Double-bearded axe with a bound grip and swept steel head',
  ({ bolt, wrap, rod, tower, box, jewel }) => {
    bolt(1, -0.892, 0.51, 0.068);
    bolt(2, -0.758, -0.149, 0.086);
    wrap(-0.754, -0.213, 6, 0.097);
    box(2, [0.281, 0, 0], [0.536, 0.292, 0.209], 1.362);
    for (const s of both) {
      tower(
        0,
        [0.278, 0, 0],
        [
          [0.091, 0.229],
          [0.284, 0.296],
          [0.445, 0.472],
        ],
        4,
        1.501,
        (p) => xy(s < 0 ? PI : 0, p),
      );
      rod(3, [-0.217, 0.519 * s, 0], [0.75, 0.519 * s, 0], 0.114, 0.074, 1.404);
      rod(0, [-0.229, 0.486 * s, 0], [0.157, 0.266 * s, 0], 0.089, 0.064, 1.374);
    }
    jewel(1, [0.271, 0, 0.159], 0.147);
  },
);
make('gavel', 'A broad rectangular maul capped with brass orbit studs', ({ plate, bolt, wrap, box, jewel }) => {
  bolt(2, -0.946, 0.356, 0.085);
  wrap(-0.911, -0.377, 6, 0.098, 3);
  plate(0, [0.281, 0, 0], 0.661, 0.946, 0.418, 0.075, 1.416);
  for (const d of both) {
    plate(1, [0.281, d * 0.461, 0], 0.74, 0.152, 0.485, 0.096, 1.216);
    box(2, [0.278, 0.264 * d, 0], [0.705, 0.063, 0.465]);
    for (const s of both) jewel(3, [0.275 + 0.218 * s, 0.343 * d, 0.211], 0.047);
  }
  jewel(2, [0.281, 0, 0.229], 0.188);
  jewel(3, [0.281, 0, 0.339], 0.126);
});
make('wheel', 'Eight hooked crescent blades surrounding a hollow rim', ({ tower, rod }) => {
  const P = (a, r) => [r * cos(a), r * sin(a), 0];
  circle(8, (a) => {
    rod(2, P(a, 0.394), P(a + tau / 8, 0.394), 0.181, 0.112, 1.243);
    rod(3, P(a, 0.319), P(a + tau / 8, 0.319), 0.035, 0.158, 1.671);
    tower(
      0,
      P(a, 0.412),
      [
        [0, 0.109],
        [0.128, 0.151],
        [0.436, 0.004],
      ],
      4,
      1.688,
      (p) => xy(a - 2.259, p),
    );
    rod(1, P(a, 0.417), P(a - 0.334, 0.65), 0.079, 0.109, 1.55);
  });
});
make('bolas', 'A three-ended spinning chain with heavy blue counterweights', ({ tower, rod, jewel }) => {
  circle(3, (a) => {
    const P = (r, d = 0) => [r * cos(a + d), r * sin(a + d), 0];
    rod(2, P(0), P(0.563), 0.057, 0.065);
    for (const r of [0.184, 0.306, 0.444]) rod(1, P(r, -0.14), P(r, 0.14), 0.064, 0.063, 1.499);
    tower(
      0,
      P(0.666),
      [
        [-0.189, 0.088],
        [-0.097, 0.185],
        [0.086, 0.21],
        [0.169, 0.098],
      ],
      7,
      1.367,
    );
    const [x, y] = P(0.662);
    jewel(3, [x, y, 0.193], 0.084);
  });
  jewel(1, O, 0.147);
});
make('drill', 'A brass compression auger with a double helical thread', ({ tower, bolt, wrap, rod, fletch }) => {
  bolt(2, -0.597, -0.147, 0.327);
  wrap(-0.522, -0.198, 3, 0.367, 3);
  tower(
    0,
    O,
    [
      [-0.109, 0.317],
      [0.836, 0.005],
    ],
    10,
    1.387,
    forward,
  );
  const coil = (a, s) => yz(s + a * 4.5 * PI, [-0.131 + 0.854 * a, 0.363 * (1 - a) + 0.033, 0]);
  for (const s of [0, PI]) all(30, (i) => rod(1, coil(i / 30, s), coil((i + 1) / 30, s), 0.067, 0.053, 1.569));
  fletch(-0.781, -0.426, 0.444, 0, 4);
});
make('pigeon', 'A folded paper glider with twin swept wings and a painted tail', ({ rod, box, tower }) => {
  tower(
    1,
    O,
    [
      [-0.576, 0.602],
      [0.688, 0.013],
    ],
    4,
    1.16,
    (p) => xy(-PI / 2, [0.37 * p[0], p[1], p[2]]),
  );
  for (const d of both) {
    rod(0, [0.847, 0, 0], [-0.62, 0.079, d * 0.749], 0.153, 0.091, 1.377);
    rod(2, [0.648, 0, 0], [-0.611, 0.386 * d, 0.044], 0.074, 0.041);

    box(3, [-0.446, 0.224 * d, 0], [0.461, 0.117, 0.211], 1.581, (p) => xy(-0.59 * d, p));
  }
});
make('conch', 'A banded spiral shell with spikes on the outer rim', ({ rod, tower, jewel }) => {
  const loc = (a) => [(0.079 + 0.052 * a) * cos(a), (0.079 + 0.052 * a) * sin(a), 0.203 - 0.026 * a];
  all(42, (i) => {
    const a = (i * tau) / 21;
    rod(i >= 24 ? 0 : 1, loc(a), loc(a + tau / 21), 0.16 + 0.009 * i, 0.321, 1.493);
    if (i % 3 === 0 && i >= 24)
      tower(
        3,
        loc(a),
        [
          [0.147, 0.094],
          [0.384, 0.004],
        ],
        4,
        1.554,
        (p) => xy(a - PI / 2, p),
      );
  });
  jewel(3, [0, 0, 0.24], 0.123);
});
make('seed', 'A winged burr built from two fans of thorns and one ripe seed', ({ tower, rod, fletch }) => {
  tower(
    0,
    O,
    [
      [-0.511, 0.039],
      [-0.228, 0.243],
      [0.118, 0.324],
      [0.446, 0.216],
      [0.654, 0.01],
    ],
    7,
    1.353,
    forward,
  );
  fletch(-0.697, -0.2, 0.415, 1, 5);
  circle(6, (a) =>
    tower(
      3,
      yz(a, [0.149, 0.253, 0]),
      [
        [0, 0.095],
        [0.45, 0.005],
      ],
      5,
      1.41,
      (p) => yz(a, xy(0.746, p)),
    ),
  );
});
make('coin', 'A single minted chip with a square center and notches around the edge', ({ tower, box }) => {
  tower(
    1,
    O,
    [
      [-0.128, 0.538],
      [-0.078, 0.665],
      [0.079, 0.665],
      [0.12, 0.584],
    ],
    16,
    1.643,
    front,
  );
  for (const d of both) {
    tower(
      0,
      [0, 0, d * 0.117],
      [
        [-0.016, 0.451],
        [0.016, 0.461],
      ],
      12,
      1.361,
      front,
    );
    box(2, [0, 0, d * 0.14], [0.364, 0.364, 0.061], 1.14, (p) => xy(PI * 0.25, p));
    circle(12, (a) =>
      box(3, [0.529 * cos(a), 0.529 * sin(a), d * 0.118], [0.122, 0.047, 0.071], 1.69, (p) => xy(a, p)),
    );
  }
});
make('baton', 'A rune baton with opposing violet crystal tips', ({ bolt, box, wrap, tower }) => {
  bolt(2, -0.618, 0.618, 0.059);
  wrap(-0.399, 0.409, 8, 0.083, 1);
  for (const d of both) {
    box(1, [d * 0.476, 0, 0], [0.209, 0.324, 0.296], 1.343);
    tower(
      0,
      [d * 0.438, 0, 0],
      [
        [0.044, 0.108],
        [0.231, 0.232],
        [0.546, 0.006],
      ],
      6,
      1.704,
      (p) => xy((-d * PI) / 2, p),
    );
    circle(4, (a) =>
      tower(
        3,
        yz(a, [d * 0.511, 0.157, 0]),
        [
          [0, 0.071],
          [0.343, 0.005],
        ],
        5,
        1.5,
        (p) => yz(a, xy(-d * 1.694, p)),
      ),
    );
  }
});
make('bottle', 'A red sealed bottle with glass stopper, label and iron band', ({ tower, box, jewel }) => {
  tower(
    0,
    O,
    [
      [-0.718, 0.267],
      [-0.631, 0.429],
      [-0.117, 0.487],
      [0.199, 0.329],
      [0.346, 0.164],
      [0.543, 0.168],
      [0.596, 0.212],
      [0.706, 0.196],
    ],
    9,
    1.452,
  );
  for (const y of [-0.581, -0.037])
    tower(
      2,
      [0, y, 0],
      [
        [0, 0.473],
        [0.053, 0.486],
      ],
      9,
      1.117,
    );
  tower(
    3,
    O,
    [
      [0.631, 0.163],
      [0.838, 0.173],
    ],
    8,
    1.283,
  );
  box(1, [0, -0.299, 0.455], [0.307, 0.321, 0.046], 1.234, (p) => xy(PI / 4, p));
  jewel(0, [0, -0.296, 0.507], 0.124);
});
make('bell', 'A ringing brass bell with a blue glass clapper and a hanging loop', ({ tower, box, rod }) => {
  tower(
    3,
    O,
    [
      [-0.416, 0.542],
      [-0.359, 0.547],
      [-0.264, 0.429],
      [0.287, 0.321],
      [0.386, 0.236],
      [0.409, 0.081],
    ],
    11,
    1.461,
  );
  tower(
    2,
    O,
    [
      [-0.342, 0.548],
      [-0.276, 0.456],
    ],
    11,
    1.212,
  );
  tower(
    1,
    O,
    [
      [-0.676, 0.046],
      [-0.591, 0.153],
      [-0.533, 0.142],
      [-0.421, 0.062],
    ],
    8,
    1.52,
  );
  const loc = (a) => [0.16 * cos(a), 0.561 + 0.159 * sin(a), 0];
  circle(8, (a) => rod(1, loc(a), loc(a + tau / 8), 0.078, 0.076, 1.412));
  for (const d of both) box(2, [0, 0.097, d * 0.356], [0.137, 0.231, 0.056], 1.271, (p) => xy(PI * 0.23, p));
});
