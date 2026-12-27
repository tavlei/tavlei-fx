// A table of original collectible miniatures. Silhouettes are centred on
// the floating pivot. Front decorations face +Z.
// node tools/meshes/keepsakes.mjs [--check]
import { workshop, both, circle, front, xy, yz, yaw } from './workshop.mjs';
import { tau, all } from './solids.mjs';
const model = workshop(import.meta.url);
const { sin, cos, PI } = Math;
const O = [0, 0, 0],
  axis = (p) => xy(-PI / 2, p);
const point = (a, r, z = 0, x = 0, y = 0) => [x + r * cos(a), y + r * sin(a), z];
function token(key, desc, assemble) {
  model('loot_' + key, desc, (p) => {
    const { box, tower, plate, rod } = p;
    const ring = (c, x, y, z, r, w, n = 14, light = 1.173) =>
      circle(n, (a) => rod(c, point(a, r, z, x, y), point(a + tau / n, r, z, x, y), w, w, light));
    const gem = (c, x, y, z, r, n = 6, light = 1.541) =>
      tower(
        c,
        [x, y, z],
        [
          [-0.111 * r, 0.787 * r],
          [0.271 * r, r],
          [0.719 * r, 0.616 * r],
          [0.917 * r, 0.081 * r],
        ],
        n,
        light,
        front,
      );
    const disc = (c, x, y, z, r, d, n = 14, light = 1.231) =>
      tower(
        c,
        [x, y, z],
        [
          [-d * 0.5, r],
          [d * 0.5, r],
        ],
        n,
        light,
        front,
      );
    const pear = (c, center, rx, ry, rz, light = 1.274, rotate = (q) => q) =>
      tower(
        c,
        center,
        [
          [-0.984, 0.142],
          [-0.61, 0.747],
          [0, 1],
          [0.676, 0.726],
          [0.968, 0.174],
        ],
        9,
        light,
        ([x, y, z]) => rotate([rx * x, ry * y, rz * z]),
      );
    const twinkle = (x, y, z, r = 1) => {
      for (const a of [0, PI / 2]) box(3, [x, y, z], [0.037 * r, 0.253 * r, 0.033], 1.857, (p) => xy(a, p));
    };
    const rivets = (r, x, y, z, n = 8, c = 3) =>
      circle(n, (a) => gem(c, x + r * cos(a), y + r * sin(a), z, 0.031, 5));
    const page = (x, y, z, w, h, d, cover = 1) => {
      box(0, [x, y, z], [w, 0.746 * h, d], 1.391);
      for (const s of both) box(cover, [x, y + 0.447 * h * s, z], [w + 0.032, h * 0.142, d + 0.057], 1.412);
      box(cover, [x - w * 0.486, y, z], [0.071, h, d + 0.024]);
    };
    assemble({ ...p, ring, gem, disc, pear, twinkle, rivets, page });
  });
}
token(
  'watch',
  'An open pocket watch with gold crown, lapis dial and crossed hands',
  ({ tower, ring, disc, box, rod, gem }) => {
    disc(1, 0, -0.065, 0, 0.563, 0.199, 20);
    disc(2, 0, -0.065, 0.112, 0.493, 0.061, 20);
    ring(1, 0, -0.065, 0.149, 0.509, 0.052, 20, 1.457);
    circle(12, (a, i) =>
      box(
        i % 3 ? 0 : 3,
        point(a, 0.398, 0.164, 0, -0.065),
        [i % 3 ? 0.061 : 0.117, i % 3 ? 0.031 : 0.059, 0.039],
        1.559,
        (q) => xy(a, q),
      ),
    );
    for (const a of [2.276, 0.616])
      rod(0, [0, -0.065, 0.18], point(a, a > 1 ? 0.251 : 0.381, 0.18, 0, -0.065), 0.041, 0.033, 1.617);
    gem(3, 0, -0.065, 0.195, 0.062);
    tower(
      1,
      O,
      [
        [0.47, 0.094],
        [0.592, 0.108],
      ],
      8,
      1.37,
    );
    ring(1, 0, 0.671, 0, 0.121, 0.051, 10, 1.467);
  },
);
token('crown', 'Gilded circlet with five rising points and a ruby heart', ({ tower, gem, box }) => {
  tower(
    3,
    O,
    [
      [-0.286, 0.541],
      [-0.216, 0.581],
      [-0.027, 0.54],
      [0.023, 0.562],
    ],
    12,
    1.311,
  );
  circle(10, (a, i) => {
    tower(
      3,
      [0.515 * sin(a), -0.046, 0.515 * cos(a)],
      [
        [0, 0.176],
        [i % 2 ? 0.235 : 0.413, 0.036],
      ],
      4,
      1.456,
      (q) => yaw(-a, q),
    );
    if (i % 2 === 0)
      box(0, [0.514 * sin(a), 0.384, 0.514 * cos(a)], [0.139, 0.143, 0.127], 1.572, (q) => xy(0.754, q));
  });
  gem(2, 0, -0.103, 0.562, 0.187);
  gem(0, 0, -0.103, 0.633, 0.129);
  for (const d of both) gem(1, 0.36 * d, -0.107, 0.446, 0.071);
});
token('lantern', 'A miner’s hurricane lantern with a folded handle and four uprights', ({ tower, rod, ring }) => {
  tower(
    2,
    O,
    [
      [-0.581, 0.386],
      [-0.493, 0.408],
      [-0.349, 0.284],
    ],
    10,
    1.429,
  );
  tower(
    3,
    O,
    [
      [-0.373, 0.183],
      [-0.26, 0.294],
      [0.176, 0.256],
      [0.321, 0.161],
    ],
    8,
    1.717,
  );
  tower(
    1,
    O,
    [
      [0.209, 0.379],
      [0.283, 0.399],
      [0.429, 0.179],
      [0.506, 0.164],
    ],
    8,
    1.378,
  );
  circle(
    4,
    (a) => rod(2, [0.361 * cos(a), -0.486, 0.36 * sin(a)], [0.29 * cos(a), 0.282, 0.294 * sin(a)], 0.052),
    PI * 0.25,
  );
  ring(1, 0, 0.577, 0, 0.191, 0.041, 11, 1.416);
});
token(
  'compass',
  'A brass field compass with a red pointer and eight cardinal marks',
  ({ disc, ring, box, tower, gem }) => {
    disc(3, 0, 0, 0, 0.574, 0.191, 12);
    disc(1, 0, 0, 0.101, 0.489, 0.061, 16);
    ring(2, 0, 0, 0.139, 0.5, 0.047);
    circle(8, (a, i) =>
      box(2, point(a, 0.417, 0.156), [i % 2 ? 0.053 : 0.095, 0.027, 0.019], 1.177, (p) => xy(a, p)),
    );
    for (const d of both)
      tower(
        d < 0 ? 2 : 0,
        [0, 0, 0.231],
        [
          [0, 0.117],
          [0.362, 0.002],
        ],
        4,
        1.511,
        (p) => xy(-0.486 + (d < 0 ? PI : 0), p),
      );
    gem(3, 0, 0, 0.327, 0.081);
    ring(3, -0.447, 0.435, 0, 0.116, 0.049, 10, 1.42);
  },
);
token('die', 'A beveled red die with recessed ivory pips on all six faces', ({ plate, disc, tower }) => {
  plate(0, O, 0.921, 0.897, 0.902, 0.104, 1.394, (p) => xy(0.111, p));
  const sides = [
    [[0, 0]],
    [
      [1, 1],
      [-1, -1],
    ],
    [
      [1, -1],
      [-1, 1],
      [0, 0],
    ],
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    [
      [0, 0],
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    [-1, 0, 1].flatMap((u) => [
      [-1, u],
      [1, u],
    ]),
  ];
  for (let i = 0; i < 6; i++)
    for (const [x, y] of sides[i]) {
      const rot = (p) => xy(0.111, i < 4 ? yaw((i * PI) / 2, p) : yz(i === 4 ? PI / 2 : -PI / 2, p));
      tower(
        1,
        rot([x * 0.237, y * 0.231, 0.461]),
        [
          [-0.021, 0.064],
          [0.022, 0.061],
        ],
        7,
        1.704,
        (p) => rot(front(p)),
      );
    }
});
token(
  'satchel',
  'A buckled field bag with two pockets and an arched carrying handle',
  ({ plate, box, ring, gem }) => {
    plate(0, [0, -0.086, 0], 1.047, 0.839, 0.598, 0.112, 1.23);
    plate(2, [0, 0.197, 0.028], 1.106, 0.231, 0.671, 0.113, 1.143);
    ring(0, 0, 0.389, 0, 0.229, 0.091, 12);
    for (const s of both) {
      box(1, [0.261 * s, -0.092, 0.303], [0.112, 0.767, 0.132], 1.232);
      plate(0, [0.261 * s, -0.247, 0.319], 0.368, 0.296, 0.196, 0.047, 1.291);
      gem(3, 0.261 * s, -0.192, 0.415, 0.062);
    }
    box(3, [0, 0.087, 0.406], [0.187, 0.191, 0.084], 1.579, (p) => xy(PI / 4, p));
  },
);
token(
  'purse',
  'A gathered velvet coin purse with a braided cord and scattered gold pieces',
  ({ tower, rod, disc, ring }) => {
    tower(
      0,
      O,
      [
        [-0.487, 0.244],
        [-0.369, 0.438],
        [-0.039, 0.489],
        [0.267, 0.216],
        [0.487, 0.354],
      ],
      10,
      1.298,
    );
    tower(
      1,
      O,
      [
        [0.193, 0.266],
        [0.293, 0.253],
      ],
      11,
      1.528,
    );
    for (let i = -1; i <= 1; i++)
      disc(1, i * 0.199, 0.462 + sin(i * 4) * 0.051, 0.056 * i, 0.134, 0.054, 9, 1.654);
    for (const d of both) rod(1, [0.075 * d, 0.242, 0.235], [0.299 * d, 0.013, 0.397], 0.051);
    ring(1, 0, -0.109, 0.459, 0.126, 0.057, 10, 1.571);
  },
);
token('sail', 'A tiny ship painted on a blue ceramic flask with a tapered cork', ({ tower, box, rod }) => {
  tower(
    0,
    O,
    [
      [-0.724, 0.124],
      [-0.211, 0.187],
      [0.142, 0.32],
      [0.549, 0.321],
      [0.681, 0.206],
    ],
    10,
    1.384,
    axis,
  );
  tower(
    2,
    O,
    [
      [-0.893, 0.117],
      [-0.667, 0.094],
    ],
    8,
    1.364,
    axis,
  );
  tower(
    3,
    O,
    [
      [-0.728, 0.184],
      [-0.613, 0.191],
    ],
    8,
    1.517,
    axis,
  );
  box(2, [0.121, -0.148, 0.25], [0.577, 0.089, 0.156], 1.243);
  for (let i = -1; i < 2; i++) {
    rod(3, [0.119 + i * 0.164, -0.169, 0.367], [0.119 + i * 0.164, 0.193, 0.367], 0.027);
    tower(
      1,
      [0.113 + i * 0.164, -0.038, 0.35],
      [
        [0, 0.114],
        [0.204 - 0.062 * Math.abs(i), 0.007],
      ],
      3,
      1.672,
    );
  }
});
token('honey', 'Glass jar of golden honey with cloth cap, label and pinched dipper', ({ tower, box, gem }) => {
  tower(
    3,
    O,
    [
      [-0.456, 0.312],
      [-0.363, 0.399],
      [0.199, 0.408],
      [0.276, 0.316],
      [0.414, 0.333],
    ],
    10,
    1.347,
  );
  tower(
    1,
    O,
    [
      [0.242, 0.411],
      [0.411, 0.368],
      [0.476, 0.319],
    ],
    9,
    1.348,
  );
  tower(
    2,
    O,
    [
      [0.331, 0.409],
      [0.391, 0.397],
    ],
    10,
    1.241,
  );
  gem(2, 0, -0.086, 0.388, 0.189);
  gem(0, 0, -0.063, 0.481, 0.128);
  for (const x of [-0.429, -0.365, -0.308])
    tower(
      2,
      [x, 0, 0.342],
      [
        [0.19, 0.079],
        [0.329, 0.084],
      ],
      7,
      1.282,
    );
});
token(
  'lens',
  'Hand lens with a gold rim, polished grip and star reflection',
  ({ ring, rod, gem, disc, twinkle }) => {
    disc(0, 0.129, 0.169, 0.01, 0.417, 0.088, 20, 1.416);
    ring(1, 0.129, 0.169, 0.038, 0.426, 0.074, 17, 1.461);
    rod(2, [-0.14, -0.158, 0], [-0.609, -0.716, 0.02], 0.184, 0.154, 1.497);
    for (let i = 0; i < 3; i++)
      rod(
        3,
        [-0.358 - i * 0.082, -0.258 - i * 0.107, 0.094],
        [-0.211 - i * 0.091, -0.391 - i * 0.108, 0.094],
        0.038,
        0.041,
      );
    twinkle(0.038, 0.29, 0.076, 1.392);
    twinkle(0.279, 0.114, 0.081, 0.638);
    gem(3, -0.507, -0.615, 0.128, 0.084);
  },
);
token('books', 'A stack of three enchanted volumes crossed by a bronze clasp', ({ page, box, gem }) => {
  for (let i = 0; i < 3; i++)
    page(i === 1 ? 0.09 : -0.049, 0.272 * i - 0.289, 0, 1.022 - i * 0.082, 0.253, 0.651, i % 2 ? 2 : 1);
  box(3, [-0.178, -0.014, 0], [0.101, 0.837, 0.769], 1.169);
  gem(2, -0.171, 0.031, 0.374, 0.136);
  gem(3, -0.179, 0.03, 0.434, 0.084);
  box(1, [0.269, 0.212, 0.321], [0.098, 0.41, 0.044], 1.537, (p) => xy(0.079, p));
});
token('tome', 'A bound field guide with corner caps, lock and gold bookmark', ({ plate, box, gem, twinkle }) => {
  plate(1, O, 0.861, 1.079, 0.233, 0.042, 1.323);
  for (const z of both) box(0, [0, 0, z * 0.141], [0.974, 1.174, 0.067], 1.156);
  box(2, [-0.423, 0, 0], [0.172, 1.159, 0.441], 1.18);
  for (const y of both) for (const s of both) box(3, [s * 0.417, y * 0.499, 0.153], [0.181, 0.184, 0.137], 1.397);
  gem(2, 0.051, 0, 0.176, 0.308, 4);
  gem(3, 0.051, 0, 0.296, 0.196, 4);
  twinkle(0.076, 0.047, 0.432, 0.783);
  box(3, [-0.066, -0.611, 0], [0.136, 0.259, 0.066]);
});
token(
  'fiddle',
  'A lacquered travel fiddle, four pale strings and a narrow fretted neck',
  ({ pear, box, rod, disc }) => {
    pear(0, [0, -0.337, 0], 0.338, 0.326, 0.132, 1.457);
    pear(0, [0, -0.011, 0], 0.238, 0.249, 0.102, 1.454);
    box(2, [0, 0.29, 0.077], [0.099, 0.799, 0.122]);
    box(3, [0, 0.607, 0.084], [0.137, 0.174, 0.116], 1.349);
    disc(2, 0, -0.226, 0.146, 0.082, 0.029, 8);
    for (const d of both)
      for (const i of [0, 1]) {
        disc(3, d * 0.106, 0.534 + 0.129 * i, 0.083, 0.046, 0.105, 6);
        rod(
          1,
          [d * (0.012 + 0.019 * i), -0.494, 0.182],
          [d * (0.012 + 0.019 * i), 0.623, 0.169],
          0.009,
          0.011,
          1.676,
        );
      }
    box(2, [0, -0.44, 0.148], [0.246, 0.044, 0.091], 1.299);
  },
);
token(
  'mandolin',
  'A small round string instrument with a hollow rim and five tuning knots',
  ({ disc, box, rod, ring, gem }) => {
    disc(0, 0, -0.25, 0, 0.453, 0.234, 14, 1.281);
    disc(1, 0, -0.25, 0.135, 0.415, 0.026, 14);
    ring(3, 0, -0.25, 0.167, 0.397, 0.049, 14, 1.535);
    disc(2, 0, -0.211, 0.187, 0.146, 0.062, 12);
    box(2, [0, 0.409, 0], [0.136, 0.887, 0.205]);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.032;
      rod(1, [x, -0.451, 0.254], [x, 0.831, 0.133], 0.009, 0.009, 1.54);
      gem(3, 0.124 * (i % 2 ? 1 : -1), 0.47 + 0.081 * i, 0.014, 0.059);
    }
    box(0, [0, -0.423, 0.213], [0.276, 0.033, 0.069], 1.354);
  },
);
token('seaplate', 'A large fluted scallop carrying one white pearl inside', ({ tower, pear, rod }) => {
  for (let i = -5; i <= 5; i++) {
    const r = i * 0.257;
    tower(
      i % 2 ? 0 : 1,
      [0, -0.331, 0],
      [
        [0, 0.038],
        [0.576, 0.104],
        [0.724, 0.141],
        [0.817, 0.044],
      ],
      6,
      1.276,
      (p) => xy(r, p),
    );
  }
  pear(1, [0, -0.116, 0.276], 0.263, 0.259, 0.238, 1.451);
  for (const d of both) rod(3, [d * 0.14, -0.429, 0.134], [d * 0.547, -0.171, 0.333], 0.104, 0.121, 1.313);
});
token('acorn', 'An acorn with crossed cap grooves and two curved leaves', ({ tower, pear, rod }) => {
  tower(
    3,
    O,
    [
      [-0.661, 0.016],
      [-0.494, 0.268],
      [-0.227, 0.403],
      [0.163, 0.39],
      [0.209, 0.32],
    ],
    11,
    1.205,
  );
  tower(
    2,
    O,
    [
      [0.07, 0.465],
      [0.201, 0.477],
      [0.403, 0.214],
      [0.474, 0.014],
    ],
    11,
    1.357,
  );
  circle(12, (a) =>
    rod(
      3,
      [0.443 * cos(a), 0.151, 0.443 * sin(a)],
      [0.141 * cos(a + 0.57), 0.405, 0.139 * sin(a + 0.57)],
      0.032,
      0.032,
      1.348,
    ),
  );
  rod(2, [0, 0.302, 0], [-0.089, 0.681, 0.01], 0.076, 0.097);
  for (const d of both) pear(0, [0.282 * d, 0.54, 0.037], 0.227, 0.089, 0.146, 1.41, (p) => xy(0.423 * d, p));
});
token('leaf_cup', 'A blue dew drop floating above a folded flower of six long petals', ({ pear, tower }) => {
  circle(6, (a) =>
    tower(
      1,
      [0, -0.548, 0],
      [
        [0, 0.042],
        [0.341, 0.194],
        [0.528, 0.129],
        [0.694, 0.013],
      ],
      5,
      1.336,
      (p) => yaw(a, xy(0.907, p)),
    ),
  );
  tower(
    0,
    O,
    [
      [-0.161, 0.126],
      [-0.093, 0.248],
      [0.129, 0.318],
      [0.383, 0.214],
      [0.773, 0.007],
    ],
    11,
    1.51,
  );
  pear(1, [-0.144, 0.174, 0.228], 0.052, 0.109, 0.039, 1.576);
});
token(
  'dice_box',
  'A lacquered ruby gift with a raised gold band and curled bow',
  ({ ring, box, plate, gem, rod }) => {
    plate(0, [0, -0.114, 0], 1.015, 0.757, 0.806, 0.074, 1.393);
    plate(2, [0, 0.063, 0], 1.074, 0.072, 0.874, 0.093, 1.35);
    box(3, [0, -0.11, 0], [0.155, 0.804, 0.897], 1.324);
    box(3, [0, -0.088, 0], [1.081, 0.864, 0.173], 1.415);
    for (const s of both) {
      ring(1, 0.196 * s, 0.446, 0, 0.153, 0.07, 9, 1.576);
      rod(3, [0, 0.395, 0], [s * 0.411, 0.135, 0.243], 0.108, 0.063, 1.51);
    }
    gem(3, 0, 0.338, 0.053, 0.113);
  },
);
token('ticket', 'A concert ticket with stepped corners and an embossed foil star', ({ plate, box, gem, rod }) => {
  plate(1, O, 1.373, 0.751, 0.116, 0.056, 1.323);
  for (const d of both) {
    box(0, [0, d * 0.286, 0], [1.302, 0.097, 0.124], 1.376);
    for (const i of [-1, 0, 1]) box(2, [0.509 * d, 0.157 * i, 0.077], [0.103, 0.042, 0.032]);
  }
  circle(5, (a) =>
    rod(0, [0.084 * cos(a), 0.083 * sin(a), 0.086], [0.21 * cos(a), 0.214 * sin(a), 0.087], 0.095, 0.062, 1.427),
  );
  gem(3, 0, 0, 0.103, 0.151, 5);
});
token('feather', 'A long turquoise quill with cut barbs and a gold writing tip', ({ rod, box, tower }) => {
  rod(3, [0, -0.793, 0.026], [0, 0.768, 0.052], 0.035, 0.033, 1.539);
  for (const s of both)
    for (let i = 0; i < 8; i++) {
      const y = -0.393 + i * 0.123,
        w = 0.117 + 0.174 * sin(i * 0.461 + 0.146);
      if (s < 0 && i === 4) continue;
      rod(i % 3 ? 0 : 1, [0, y, 0.012], [s * w, y + 0.264, 0.014], 0.106, 0.043, 1.478);
    }
  tower(
    1,
    O,
    [
      [-0.854, 0.013],
      [-0.732, 0.064],
      [-0.552, 0.031],
    ],
    5,
    1.44,
  );
});
token('horseshoe', 'A blue-steel horseshoe with raised brass studs and two flared heels', ({ rod, gem, box }) => {
  const arc = (a) => point(0.714 * PI + a * 1.611 * PI, 0.515, 0, 0, 0.039);
  all(18, (i) => rod(0, arc(i / 18), arc((i + 1) / 18), 0.206, 0.121, 1.377));
  all(8, (i) => {
    const [x, y] = arc(0.04 + 0.129 * i);
    gem(1, x, y, 0.063, 0.065);
  });
  for (const u of [0, 1]) box(1, arc(u), [0.247, 0.138, 0.173], 1.164);
});
token('boot', 'An adventurer’s boot with a brass buckle and three ivory laces', ({ box, plate, pear, rod }) => {
  plate(2, [0, -0.411, 0], 1.165, 0.179, 0.546, 0.074, 1.126);
  plate(0, [-0.213, 0.012, 0], 0.656, 0.924, 0.594, 0.071, 1.301);
  pear(0, [0.201, -0.214, 0], 0.428, 0.231, 0.266, 1.519);
  box(1, [-0.212, 0.398, 0], [0.713, 0.217, 0.643], 1.413);
  for (const h of [-0.13, 0.001, 0.132]) rod(1, [-0.21, h, 0.331], [0.11, h + 0.052, 0.337], 0.043, 0.03, 1.271);
  box(3, [-0.432, 0.011, 0.317], [0.131, 0.13, 0.101], 1.427, (p) => xy(0.717, p));
});
token(
  'helmet',
  'A silver guard helmet with cheek plates, center ridge and a turquoise crest',
  ({ tower, box, rod }) => {
    tower(
      0,
      O,
      [
        [-0.133, 0.502],
        [0.163, 0.537],
        [0.376, 0.327],
        [0.447, 0.041],
      ],
      12,
      1.524,
    );
    box(2, [0, -0.179, 0.219], [0.892, 0.417, 0.431], 1.113);
    box(1, [0, -0.183, 0.488], [0.122, 0.639, 0.082], 1.347);
    for (const s of both)
      box(0, [s * 0.331, -0.241, 0.401], [0.262, 0.417, 0.104], 1.371, (p) => xy(-s * 0.244, p));
    all(9, (i) => {
      const a = 0.251 * i - 0.831;
      rod(3, [0, 0.363 * cos(a), 0.36 * sin(a)], [0, 0.766 * cos(a), 0.634 * sin(a)], 0.146, 0.152, 1.243);
    });
  },
);
token('hour', 'A blue hourglass with gold sand on a carved stand', ({ tower, box, rod }) => {
  for (const s of both) {
    tower(
      1,
      [0, s * 0.534, 0],
      [
        [-0.076, 0.414],
        [0.076, 0.418],
      ],
      8,
      1.419,
    );
    tower(
      0,
      O,
      [
        [0, 0.043],
        [0.291, 0.271],
        [0.459, 0.293],
      ],
      8,
      1.373,
      (p) => xy(s === 1 ? 0 : PI, p),
    );
    for (const x of both) rod(2, [s * 0.28, -0.548, 0.211 * x], [s * 0.28, 0.548, 0.211 * x], 0.034, 0.049, 1.239);
  }
  tower(
    3,
    O,
    [
      [-0.473, 0.31],
      [-0.222, 0.229],
      [-0.191, 0.018],
    ],
    8,
    1.683,
  );
  tower(
    3,
    O,
    [
      [0.123, 0.146],
      [0.231, 0.238],
    ],
    8,
    1.543,
  );
});
