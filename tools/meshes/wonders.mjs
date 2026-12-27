// Small monuments with a separate axis for each moving mechanism.
// node tools/meshes/wonders.mjs [--check]
import { both, circle, xy, yaw, yz, front, workshop } from './workshop.mjs';
import { add, tau, all } from './solids.mjs';
import { generator, clamp, noise, bell } from '../textures/procedural/mask.mjs';
const make = workshop(import.meta.url),
  mask = generator(import.meta.url);
const { PI, sin: S, cos: C } = Math,
  O = [0, 0, 0];
const pt = (a, r, y = 0) => [r * C(a), y, r * S(a)];
const pos = (a, r, z = 0) => [r * C(a), r * S(a), z];
for (const [key, desc, colors] of [
  [
    'indigo',
    'Lilac marble, lapis tiles, ebony archways and saffron light',
    [
      [1.09, 0.97, 1.17],
      [0.316, 0.256, 0.877],
      [0.11, 0.099, 0.252],
      [1.67, 1.115, 0.284],
    ],
  ],
  [
    'dune',
    'Cut limestone, clay walls, cedar beams and turquoise glaze',
    [
      [1.228, 0.967, 0.636],
      [0.818, 0.327, 0.149],
      [0.345, 0.158, 0.179],
      [0.124, 1.368, 1.458],
    ],
  ],
  [
    'jade',
    'Cloud granite, verdigris, lacquered oak and red silk',
    [
      [0.989, 1.113, 1.129],
      [0.154, 0.692, 0.494],
      [0.141, 0.211, 0.29],
      [1.716, 0.331, 0.116],
    ],
  ],
  [
    'twilight',
    'Moonstone, copper, basalt masonry and luminous aqua glass',
    [
      [0.851, 1.036, 1.233],
      [1.194, 0.536, 0.266],
      [0.094, 0.149, 0.248],
      [0.172, 1.237, 1.616],
    ],
  ],
  [
    'ruby',
    'Pale chalk, mulberry roof tiles, iron brackets and yellow glass',
    [
      [1.162, 1.018, 0.864],
      [0.774, 0.128, 0.265],
      [0.26, 0.128, 0.219],
      [1.621, 0.923, 0.329],
    ],
  ],
])
  mask(
    'wonder_' + key,
    desc,
    (x, y) => [
      1,
      clamp(
        0.137 + 0.476 * (x + 1) + 0.118 * (noise(19 * x, 99 * y) - 0.5) + 0.056 * (noise(93 * x, 37 * y) - 0.5),
      ),
    ],
    {
      side: 128,
      palette: (l, u, v) => colors[Math.floor(v * 4)].map((k) => 0.026 + k * l + 0.177 * bell((u - 0.846) * 12)),
    },
  );

function monument(key, desc, build) {
  make('wonder_' + key, desc, (p) => {
    const { box: b, plate, tower, rod: r, rails, roof, windowAt } = p;
    function deck(w = 2.4, d = 1.89, c = 0) {
      plate(2, [0, 0.076, 0], w, 0.146, d, 0.164, 1.246);
      plate(c, [0, 0.166, 0], w + 0.034, 0.088, d + 0.024, 0.148, 1.186);
      for (const s of both) b(3, [0, 0.083, s * d * 0.5], [w - 0.469, 0.043, 0.019], 1.403);
    }
    const floor = (x, y, z, w, h, d, c = 0) =>
      plate(c, [x, y + 0.5 * h, z], w, h, d, Math.min(w, d) * 0.097, 1.228);
    const drum = (c, x, y, z, r, h, n = 12) =>
      tower(
        c,
        [x, y, z],
        [
          [0, r],
          [h, r],
        ],
        n,
        1.26,
      );
    const coin = (c, x, y, z, r, d, n = 14) =>
      tower(
        c,
        [x, y, z],
        [
          [-d / 2, r],
          [d / 2, r],
        ],
        n,
        1.316,
        front,
      );
    const light = (x, y, z, w = 0.14, h = 0.285, c = 3) => windowAt(0, [x, y, z], w, h, c, 2, 1.571);
    const dome = (x, y, z, r, h, c = 1) =>
      tower(
        c,
        [x, y, z],
        [
          [0, r],
          [h * 0.27, r * 0.95],
          [h * 0.61, r * 0.792],
          [h * 0.9, r * 0.412],
          [h, r * 0.13],
        ],
        16,
        1.281,
      );
    const fin = (x, y, z, w, h, c = 1, n = 8) =>
      tower(
        c,
        [x, y, z],
        [
          [0, w],
          [0.098 * h, w * 1.041],
          [h, w * 0.073],
        ],
        n,
        1.245,
      );
    const hall = (x, y, z, w, h, d, c = 0) => {
      floor(x, y, z, w, h, d, c);
      floor(x, y + h - 0.058, z, w + 0.072, 0.097, d + 0.072, 2);
      for (const s of both) b(2, [x + s * w * 0.39, y + h * 0.5, z + d * 0.49], [0.081, h, 0.102], 1.272);
    };
    const pole = (x, y, z, h, rad = 0.094, c = 0) => {
      drum(c, x, y, z, rad, h, 9);
      for (const q of [y, y + h - 0.091]) drum(2, x, q, z, rad * 1.39, 0.091, 9);
      drum(3, x, y + h - 0.149, z, rad * 1.123, 0.056, 9);
    };
    const gate = (x, y, z, w, h) => {
      b(2, [x, y + h * 0.39, z], [w, h * 0.78, 0.118], 1.004);
      coin(2, x, y + h * 0.766, z, w * 0.5, 0.116, 12);
      b(1, [x, y + h * 0.38, z + 0.066], [w * 0.731, h * 0.76, 0.044], 1.21);
      coin(1, x, y + h * 0.762, z + 0.066, w * 0.366, 0.044);
      for (const s of both) b(3, [x + s * 0.083 * w, y + h * 0.431, z + 0.096], [0.028, 0.128, 0.038], 1.544);
    };
    const loop = (c, x, y, z, R, n, w, h = w) =>
      circle(n, (a) => r(c, add([x, y, z], pos(a, R)), add([x, y, z], pos(a + tau / n, R)), w, h, 1.261));
    const stairs = (x, z, w, n, h, d) =>
      all(n, (i) =>
        b(i % 2 === 0 ? 0 : 1, [x, 0.201 + h * (i + 0.5), z - d * i], [w, h + 0.014, d + 0.013], 1.282),
      );
    const flag = (l = 0.5, h = 0.38) => {
      r(2, O, [0, 0.522, 0], 0.041);
      b(3, [l * 0.26, 0.39, 0], [l * 0.52, h, 0.041], 1.402);
      for (const s of both)
        b(3, [l * 0.751, 0.39 + s * h * 0.275, 0], [l * 0.51, h * 0.391, 0.052], 1.381, (q) => xy(s * 0.15, q));
      drum(3, 0, 0.517, 0, 0.062, 0.092, 8);
    };
    build({
      b,
      plate,
      tower,
      r,
      rails,
      roof,
      deck,
      floor,
      coin,
      light,
      hall,
      gate,
      stairs,
      loop,
      dome,
      fin,
      drum,
      pole,
      flag,
    });
  });
}
monument(
  'tiered_pagoda',
  'A four-storey pagoda with upturned eaves and a swinging red prayer bell.',
  ({ tower, r, deck, light, hall, fin }) => {
    deck(2.24, 2.03);
    all(4, (i) => {
      const y = 0.206 + i * 0.505,
        w = 1.009 - i * 0.13;
      hall(0, y, 0, w * 1.19, 0.335, w * 1.132);
      for (const s of both) {
        light(s * w * 0.23, y + 0.163, w * 0.568, 0.094, 0.169);
        for (const t of both)
          r(1, [s * w * 0.46, y + 0.376, t * w * 0.521], [s * w * 0.738, y + 0.561, t * w * 0.717], 0.065);
      }
      tower(
        1,
        [0, y + 0.339, 0],
        [
          [0, w],
          [0.056, w * 1.08],
          [0.135, w * 0.69],
          [0.211, w * 0.476],
        ],
        4,
        1.312,
        undefined,
        PI / 4,
      );
    });
    fin(0, 2.27, 0, 0.127, 0.453, 3);
    r(2, [0, 0.66, 0.606], [0, 0.66, 0.86], 0.055);
  },
);
monument('tiered_pagoda_joint', 'Moving detail for the tiered pagoda', ({ tower, drum }) => {
  tower(
    3,
    O,
    [
      [-0.43, 0.16],
      [-0.381, 0.174],
      [-0.311, 0.111],
      [-0.112, 0.092],
      [-0.04, 0.036],
    ],
    12,
    1.361,
  );
  drum(2, 0, -0.499, 0, 0.049, 0.077);
});
monument(
  'sun_ziggurat',
  'A broad stepped sun temple. A turquoise sun disk turns above a central stair.',
  ({ r, deck, floor, stairs, pole }) => {
    deck(2.63, 2.029);
    all(4, (i) => {
      floor(0, 0.209 + i * 0.282, -0.121, 2.369 - i * 0.393, 0.271, 1.615 - i * 0.236, i % 2);
      floor(0, 0.45 + i * 0.282, -0.121, 2.424 - i * 0.389, 0.061, 1.634 - i * 0.236, 2);
    });
    stairs(0, 0.96, 0.44, 8, 0.148, 0.109);
    for (const s of both) {
      pole(s * 0.204, 1.323, -0.09, 0.386, 0.063);
      r(0, [s * 0.276, 0.19, 1.041], [s * 0.276, 1.401, 0.131], 0.077);
    }
    floor(0, 1.674, -0.09, 0.788, 0.101, 0.628, 1);
  },
);
monument('sun_ziggurat_joint', 'Moving detail for the sun ziggurat', ({ r, coin }) => {
  coin(1, 0, 0, 0, 0.341, 0.153);
  coin(3, 0, 0, 0.093, 0.279, 0.059);
  circle(12, (a) => r(3, pos(a, 0.316), pos(a, 0.548), 0.085, 0.102, 1.542));
  coin(2, 0, 0, 0.149, 0.163, 0.077);
  coin(0, 0, 0, 0.201, 0.081, 0.049);
});
monument(
  'rose_chapel',
  'Twin spires frame a turning rose window, with light between its stone tracery.',
  ({ roof, deck, coin, light, hall, gate, stairs, fin, pole }) => {
    deck(2.14, 1.68);
    hall(0, 0.208, 0, 1.511, 1.395, 1.138);
    roof(1, [0, 1.614, 0], 0.824, 0.563, 0.687, 0.043, 1.32);
    gate(0, 0.208, 0.593, 0.451, 0.601);
    for (const s of both) {
      pole(s * 0.724, 0.203, 0.494, 1.484, 0.225);
      fin(s * 0.724, 1.684, 0.494, 0.301, 1.045);
      light(s * 0.724, 1.103, 0.709, 0.131, 0.425);
    }
    coin(2, 0, 1.314, 0.596, 0.447, 0.184);
    coin(3, 0, 1.314, 0.702, 0.391, 0.034);
    stairs(0, 0.799, 0.719, 2, 0.076, 0.091);
  },
);
monument('rose_chapel_joint', 'Moving detail for the rose chapel', ({ r, coin, loop }) => {
  loop(0, 0, 0, 0, 0.366, 16, 0.034);
  circle(8, (a) => {
    r(1, O, pos(a, 0.369), 0.049, 0.048, 1.31);
    loop(1, ...pos(a + 0.3927, 0.236), 0.082, 8, 0.019);
  });
  coin(0, 0, 0, 0.033, 0.096, 0.034);
});
monument(
  'suspended_viaduct',
  'A copper tram with glass windows travels between two high trestles over a ravine.',
  ({ b, tower, r, deck, floor, light, pole }) => {
    deck(2.993, 1.233, 2);
    for (const s of both) {
      tower(
        0,
        [s * 1.139, 0.216, 0],
        [
          [0, 0.48],
          [0.827, 0.32],
          [1.057, 0.245],
        ],
        7,
        1.299,
      );
      for (const z of both) pole(s * 1.117, 1.104, z * 0.239, 1.067, 0.119);
      floor(s * 1.117, 2.118, 0, 0.392, 0.129, 0.943, 1);
      light(s * 1.11, 1.676, 0.347, 0.111, 0.331);
    }
    b(2, [0, 2.047, 0.319], [2.89, 0.09, 0.09], 1.52);
    b(1, [0, 1.283, 0], [2.876, 0.119, 0.668], 1.324);
    all(8, (i) => r(0, [-1.26 + i * 0.359, 1.333, 0], [-0.91 + i * 0.359, 2.039, 0], 0.048));
  },
);
monument('suspended_viaduct_joint', 'Moving detail for the suspended viaduct', ({ r, floor, light }) => {
  floor(0, -0.575, 0, 0.548, 0.419, 0.449, 1);
  for (const s of both) {
    light(s * 0.125, -0.304, 0.227, 0.159, 0.158);
    r(2, [s * 0.198, -0.144, 0], [0, 0.069, 0], 0.043);
  }
  floor(0, -0.174, 0, 0.628, 0.058, 0.511, 2);
});
monument(
  'garden_minaret',
  'Balconies step up a striped minaret. A bright crescent turns at its tip.',
  ({ rails, deck, light, hall, gate, dome, drum }) => {
    deck(2.184, 1.864);
    hall(-0.31, 0.2, 0, 1.361, 0.687, 1.191, 0);
    gate(-0.338, 0.21, 0.63, 0.402, 0.553);
    dome(-0.325, 0.907, 0, 0.652, 0.69, 3);
    for (const s of both) light(-0.31 + s * 0.449, 0.613, 0.61, 0.17, 0.294);
    drum(0, 0.629, 0.202, 0.23, 0.321, 1.843, 10);
    for (const h of [0.614, 1.215, 1.866]) {
      drum(1, 0.629, h, 0.23, 0.389, 0.125);
      rails(2, [0.629, h + 0.11, 0.23], 0.368, 0.115, 10, 0.023);
    }
    dome(0.629, 2.031, 0.23, 0.322, 0.387, 1);
  },
);
monument('garden_minaret_joint', 'Moving detail for the garden minaret', ({ r, coin }) => {
  all(11, (i) => {
    const a = 0.791 + i * 0.429;
    r(3, pos(a, 0.205), pos(a + 0.429, 0.205), 0.072, 0.078, 1.69);
  });
  r(3, [0, -0.321, 0], [0, -0.194, 0], 0.052);
  coin(3, 0.118, 0, 0.01, 0.056, 0.052, 6);
});
monument(
  'cloud_keep',
  'A pennant catches the wind above an island castle with pointed turrets and hanging crags.',
  ({ b, tower, roof, light, hall, gate, fin, drum, pole }) => {
    tower(
      2,
      [0, 0.13, 0],
      [
        [0, 0.104],
        [0.195, 0.469],
        [0.49, 0.94],
        [0.656, 1.11],
      ],
      9,
      1.335,
    );
    drum(0, 0, 0.758, 0, 1.147, 0.122, 9);
    hall(0, 0.867, -0.082, 1.574, 0.698, 1.023);
    gate(0, 0.871, 0.455, 0.49, 0.581);
    for (const s of both) {
      pole(s * 0.754, 0.817, 0.378, 1.067, 0.253);
      fin(s * 0.754, 1.865, 0.378, 0.321, 0.662);
      light(s * 0.754, 1.488, 0.632, 0.103, 0.28);
    }
    hall(0, 1.511, -0.21, 0.82, 0.438, 0.713);
    roof(1, [0, 1.985, -0.21], 0.576, 0.388, 0.479, 0.051, 1.393);
    light(0, 1.769, 0.172, 0.241, 0.216);
    all(7, (i) => b(0, [i * 0.205 - 0.615, 1.602, 0.402], [0.105, 0.183, 0.168], 1.31));
  },
);
monument('cloud_keep_joint', 'Moving detail for the cloud keep', ({ flag }) => {
  flag(0.634, 0.303);
});
monument(
  'pearl_rotunda',
  'A pearl rises inside an open, columned rotunda under a banded dome.',
  ({ dome, fin, drum, pole }) => {
    drum(2, 0, 0.061, 0, 1.212, 0.135, 16);
    drum(0, 0, 0.191, 0, 1.14, 0.144, 16);
    drum(1, 0, 0.29, 0, 0.907, 0.084, 16);
    circle(8, (a) => pole(0.855 * C(a), 0.31, 0.855 * S(a), 1.279, 0.09), PI / 8);
    drum(0, 0, 1.588, 0, 1.047, 0.138, 16);
    drum(3, 0, 1.729, 0, 0.955, 0.054, 16);
    dome(0, 1.777, 0, 0.928, 0.723);
    fin(0, 2.427, 0, 0.143, 0.289, 3);
    drum(0, 0, 0.366, 0, 0.49, 0.183);
  },
);
monument('pearl_rotunda_joint', 'Moving detail for the pearl rotunda', ({ tower, r }) => {
  tower(
    0,
    O,
    [
      [-0.327, 0.05],
      [-0.2, 0.253],
      [0, 0.332],
      [0.2, 0.253],
      [0.327, 0.05],
    ],
    16,
    1.707,
  );
  circle(14, (a) => r(3, pos(a, 0.42), pos(a + tau / 14, 0.42), 0.028, 0.028, 1.48));
});
monument(
  'fire_watch',
  'A fire watch hut above open timber braces, topped by an oscillating warning horn.',
  ({ r, roof, deck, floor, light, hall }) => {
    deck(1.741, 1.587);
    for (const s of both)
      for (const t of both) {
        r(2, [s * 0.599, 0.197, t * 0.512], [s * 0.392, 1.468, t * 0.321], 0.14, 0.131, 1.338);
        r(1, [s * 0.541, 0.241, t * 0.471], [-s * 0.415, 1.401, t * 0.339], 0.079, 0.063, 1.224);
      }
    floor(0, 1.319, 0, 1.6, 0.128, 1.45, 1);
    hall(0, 1.436, 0, 1.217, 0.543, 0.941);
    for (const x of [-0.362, 0, 0.362]) light(x, 1.716, 0.47, 0.239, 0.243);
    roof(1, [0, 1.993, 0], 0.813, 0.341, 0.642, 0.036, 1.354);
    r(2, [0, 2.28, 0], [0, 2.456, 0], 0.075);
  },
);
monument('fire_watch_joint', 'Moving detail for the fire watch', ({ tower, coin }) => {
  coin(2, 0, 0, 0, 0.164, 0.316);
  tower(
    1,
    [0, 0, 0.091],
    [
      [0, 0.108],
      [0.219, 0.162],
      [0.488, 0.361],
    ],
    12,
    1.462,
    front,
  );
  coin(2, 0, 0, 0.586, 0.292, 0.045);
  coin(3, 0, 0, 0.619, 0.148, 0.061);
});
monument(
  'basalt_oracle',
  'A luminous standing eye blinks slowly over a volcanic rift between tilted stone fangs.',
  ({ tower, r, deck, coin, loop }) => {
    deck(2.503, 1.485, 2);
    for (const s of both) {
      all(3, (i) =>
        tower(
          2,
          [s * (0.513 + 0.268 * i), 0.182, -0.12],
          [
            [0, 0.314],
            [0.418, 0.232],
            [1.159 + i * 0.273, 0.159],
            [1.639 + i * 0.341, 0.031],
          ],
          6,
          1.381,
          (q) => xy(s * 0.198, q),
        ),
      );
      r(3, [0, 0.527, 0.237], [s * 0.593, 1.181, 0.221], 0.079, 0.091, 1.613);
    }
    tower(
      1,
      [0, 0.18, 0.12],
      [
        [0, 0.624],
        [0.271, 0.477],
        [0.453, 0.312],
        [0.936, 0.115],
      ],
      9,
      1.391,
    );
    loop(1, 0, 1.466, 0.113, 0.642, 16, 0.092);
    coin(2, 0, 1.47, 0.053, 0.568, 0.121);
  },
);
monument('basalt_oracle_joint', 'Moving detail for the basalt oracle', ({ r, coin }) => {
  coin(3, 0, 0, 0, 0.463, 0.107, 18);
  coin(0, 0, 0, 0.059, 0.361, 0.058);
  coin(2, 0, 0, 0.113, 0.191, 0.097);
  coin(3, 0.067, 0.088, 0.156, 0.043, 0.032);
  for (const s of both) r(3, [s * 0.409, 0, 0], [s * 0.612, 0, 0], 0.106);
});
monument(
  'stone_aqueduct',
  'Water rolls out from a triple-span aqueduct onto a narrow paddle wheel.',
  ({ b, r, deck, floor }) => {
    deck(2.969, 1.564, 3);
    all(4, (i) => {
      const x = (i - 1.5) * 0.812;
      floor(x, 0.209, -0.13, 0.375, 0.216, 0.833, 1);
      floor(x, 0.424, -0.13, 0.228, 0.756, 0.652, 0);
      floor(x, 1.148, -0.13, 0.294, 0.111, 0.731, 1);
    });
    all(3, (i) => {
      const x = (i - 1) * 0.812;
      all(8, (j) => {
        const a = (j * PI) / 8;
        r(
          0,
          [x + 0.404 * C(a), 1.229 + 0.393 * S(a), -0.131],
          [x + 0.404 * C(a + PI / 8), 1.229 + 0.393 * S(a + PI / 8), -0.131],
          0.174,
          0.633,
          1.33,
        );
      });
    });
    floor(0, 1.601, -0.13, 2.817, 0.226, 0.814, 1);
    floor(0, 1.829, -0.13, 2.819, 0.062, 0.512, 3);
    b(3, [0, 1.498, 0.419], [0.265, 0.774, 0.19], 1.46);
    for (const s of both) b(0, [s * 0.228, 1.767, 0.371], [0.128, 0.261, 0.526], 1.302);
  },
);
monument('stone_aqueduct_joint', 'Moving detail for the stone aqueduct', ({ b, r, coin, loop }) => {
  loop(2, 0, 0, 0, 0.412, 12, 0.061);
  circle(10, (a) => {
    r(2, O, pos(a, 0.441), 0.05, 0.052, 1.223);
    b(1, pos(a, 0.411), [0.245, 0.089, 0.263], 1.42, (q) => xy(a, q));
  });
  coin(3, 0, 0, 0.103, 0.112, 0.128);
});
monument(
  'star_museum',
  'A black glass hall supports a gently spinning star sculpture with an inclined orbit.',
  ({ deck, floor, light, hall, gate, stairs, drum, pole }) => {
    deck(2.69, 1.937);
    hall(0, 0.204, -0.17, 2.254, 0.638, 1.161, 2);
    for (const s of both) {
      for (const x of [0.474, 0.734, 0.956]) light(s * x, 0.498, 0.423, 0.123, 0.428);
      pole(s * 1.009, 0.219, 0.671, 0.788, 0.085);
    }
    floor(0, 0.839, -0.058, 2.514, 0.119, 1.564, 1);
    drum(0, 0, 0.937, -0.149, 0.673, 0.174);
    drum(2, 0, 1.111, -0.149, 0.424, 0.166);
    gate(0, 0.209, 0.418, 0.417, 0.492);
    stairs(0, 0.892, 0.59, 3, 0.065, 0.115);
  },
);
monument('star_museum_joint', 'Moving detail for the star museum', ({ r, coin }) => {
  circle(
    5,
    (a) => {
      r(3, pos(a, 0.157), pos(a, 0.55), 0.131, 0.175, 1.512);
      r(0, pos(a, 0.509), pos(a + 0.627, 0.241), 0.076);
      r(0, pos(a, 0.509), pos(a - 0.627, 0.241), 0.076);
    },
    PI / 2,
  );
  coin(3, 0, 0, 0, 0.246, 0.209);
  circle(20, (a) => r(1, yz(0.373, pt(a, 0.812)), yz(0.373, pt(a + tau / 20, 0.812)), 0.044));
  coin(0, 0.781, 0, 0, 0.083, 0.097);
});
monument(
  'meadow_shrine',
  'A vermilion entrance and curved roof shelter a ceremonial drum and its swinging striker.',
  ({ b, r, roof, deck, coin, pole }) => {
    deck(2.42, 1.538);
    for (const s of both) {
      pole(s * 0.77, 0.221, 0, 1.576, 0.117, 3);
      b(2, [s * 0.76, 0.324, 0], [0.742, 0.225, 0.498], 1.27);
      b(0, [s * 0.761, 1.471, 0.103], [0.285, 0.156, 0.724], 1.16);
    }
    b(3, [0, 1.43, 0], [2.145, 0.104, 0.258], 1.612);
    b(2, [0, 1.817, 0], [2.294, 0.173, 0.841], 1.184);
    roof(1, [0, 1.894, 0], 1.162, 0.338, 0.544, 0.051, 1.453);
    for (const s of both) r(1, [0.993 * s, 1.936, 0], [1.301 * s, 2.247, 0], 0.132, 1.032, 1.331);
    coin(3, 0, 0.754, 0, 0.476, 0.434);
    coin(0, 0, 0.754, 0.233, 0.417, 0.048);
    circle(10, (a) => coin(2, 0.345 * C(a), 0.754 + 0.345 * S(a), 0.265, 0.031, 0.021));
    b(2, [0, 1.799, 0.364], [0.17, 0.131, 0.652]);
  },
);
monument('meadow_shrine_joint', 'Moving detail for the meadow shrine', ({ r, coin }) => {
  r(2, O, [0, -0.939, 0], 0.041);
  coin(0, 0, -0.957, 0, 0.099, 0.501);
  coin(3, 0, -0.957, 0.254, 0.102, 0.052);
});
monument(
  'hill_fort',
  'A redoubt on a ridge with crenellations and a heavy counterweighted throwing arm.',
  ({ b, tower, r, deck, floor, light, gate, stairs, drum }) => {
    deck(2.623, 1.841);
    tower(
      0,
      [0, 0.193, -0.037],
      [
        [0, 1.142, 0.912],
        [0.409, 0.992, 0.738],
        [0.583, 0.878, 0.696],
      ],
      8,
      1.213,
    );
    floor(0, 0.717, -0.018, 1.908, 0.493, 1.437, 2);
    for (const s of both) {
      drum(0, s * 0.907, 0.287, 0.498, 0.326, 1.151, 9);
      drum(1, s * 0.907, 1.426, 0.498, 0.372, 0.123, 9);
      circle(6, (a) => b(0, [s * 0.907 + 0.269 * C(a), 1.635, 0.498 + 0.269 * S(a)], [0.158, 0.212, 0.15], 1.285));
      light(s * 0.907, 1.217, 0.819, 0.125, 0.331);
      r(2, [s * 0.376, 1.176, 0.048], [0, 1.75, 0.048], 0.133);
    }
    gate(0, 0.399, 0.684, 0.424, 0.65);
    stairs(0, 1.038, 0.612, 4, 0.091, 0.099);
  },
);
monument('hill_fort_joint', 'Moving detail for the hill fort', ({ b, coin, dome, drum }) => {
  b(1, [-0.21, 0, 0], [1.593, 0.119, 0.124], 1.336);
  b(2, [0.531, 0, 0], [0.286, 0.386, 0.348], 1.361);
  coin(3, 0, 0, 0.046, 0.157, 0.223);
  drum(2, -0.923, 0.01, 0, 0.154, 0.094);
  dome(-0.923, 0.089, 0, 0.123, 0.127, 0);
});
monument(
  'saffron_arch',
  'Two square pylons carry a carved lintel and a suspended winged scarab with turquoise inlays.',
  ({ b, tower, r, deck, floor, fin }) => {
    deck(2.633, 1.77);
    for (const s of both) {
      tower(
        0,
        [s * 0.816, 0.207, 0],
        [
          [0, 0.581],
          [1.676, 0.414],
        ],
        4,
        1.341,
        undefined,
        PI / 4,
      );
      for (const h of [0.287, 1.363, 1.749]) floor(s * 0.811, h, 0, 0.789, 0.135, 0.812, 1);
      fin(s * 0.815, 1.883, 0, 0.52, 0.592, 1, 4);
      for (const y of [0.735, 1.079])
        b(3, [s * 0.816, y, 0.388], [0.193, 0.192, 0.062], 1.471, (q) => xy(0.78, q));
    }
    floor(0, 1.732, 0, 2.58, 0.237, 0.84, 2);
    floor(0, 1.953, 0, 2.685, 0.126, 0.956, 0);
    r(2, [0, 1.807, 0], [0, 1.231, 0], 0.036);
  },
);
monument('saffron_arch_joint', 'Moving detail for the saffron arch', ({ r, coin }) => {
  coin(1, 0, 0, -0.067, 0.259, 0.124);
  coin(3, 0, 0, 0.011, 0.194, 0.04);
  for (const s of both)
    all(4, (i) =>
      r(
        i % 2 === 0 ? 3 : 0,
        [s * 0.155, 0.09 - i * 0.046, 0],
        [s * (0.434 - i * 0.026), 0.25 - i * 0.127, 0],
        0.084,
        0.057,
        1.416,
      ),
    );
  coin(2, 0, 0.271, 0, 0.112, 0.142);
});
monument(
  'midnight_stage',
  'A star-spangled night theatre reveals a tiny sailboat on a rocking wave.',
  ({ b, deck, floor, coin, hall, dome, fin, pole }) => {
    deck(2.596, 1.676);
    hall(0, 0.209, -0.477, 2.239, 1.719, 0.487, 2);
    floor(0, 0.25, 0, 2.388, 0.204, 1.331, 1);
    for (const s of both) {
      pole(s * 0.944, 0.414, 0.41, 1.342, 0.178);
      dome(s * 0.939, 1.794, 0.412, 0.281, 0.336);
      fin(s * 0.94, 2.084, 0.407, 0.063, 0.31, 3);
    }
    floor(0, 1.668, 0, 2.082, 0.177, 1.076, 1);
    all(9, (i) => coin(3, -0.784 + 0.193 * i, 1.744, 0.556, 0.04, 0.053, 8));
    for (const [x, y] of [
      [0.32, 1.23],
      [-0.56, 1.45],
      [0.66, 0.91],
      [0.06, 1.461],
    ])
      b(3, [x, y, -0.208], [0.067, 0.067, 0.042], 1.72, (q) => xy(0.785, q));
    coin(3, -0.28, 1.21, -0.19, 0.146, 0.06);
  },
);
monument('midnight_stage_joint', 'Moving detail for the midnight stage', ({ tower, r, roof }) => {
  tower(
    3,
    O,
    [
      [0, 0.273, 0.135],
      [0.159, 0.472, 0.177],
    ],
    7,
    1.287,
  );
  r(2, [0, 0, 0], [0, 0.84, 0], 0.038);
  roof(0, [-0.107, 0.219, 0], 0.253, 0.529, 0.026, 0.047, 1.461);
  roof(1, [0.175, 0.218, 0], 0.183, 0.308, 0.037, 0.028, 1.302);
});
monument(
  'wind_harp',
  'Nine strings span the two pillars of a sea harp. A broad plectrum sweeps across them.',
  ({ r, deck, floor, coin, dome, drum }) => {
    deck(2.457, 1.871, 1);
    for (const s of both) {
      r(2, [s * 0.702, 0.211, 0], [s * 0.99, 1.929, 0], 0.179, 0.213, 1.319);
      drum(0, s * 0.691, 0.193, 0, 0.308, 0.317);
      dome(s * 0.986, 1.902, 0, 0.219, 0.313, 3);
    }
    r(1, [-1.052, 2.031, 0], [0, 1.436, 0], 0.179, 0.243, 1.295);
    r(1, [1.052, 2.031, 0], [0, 1.436, 0], 0.179, 0.243, 1.295);
    all(9, (i) => {
      const x = (i - 4) * 0.166;
      r(i % 2 === 0 ? 0 : 3, [x, 0.267, 0], [x, 1.444 + 0.556 * Math.abs(x), 0], 0.027, 0.025, 1.633);
      coin(3, x, 0.354, 0.14, 0.049, 0.051);
    });
    floor(0, 0.227, 0, 1.729, 0.147, 0.34, 2);
    floor(0, 0.192, 0.61, 1.892, 0.083, 0.231, 0);
  },
);
monument('wind_harp_joint', 'Moving detail for the wind harp', ({ b, r, coin }) => {
  r(2, O, [0, 0.751, 0], 0.047);
  b(3, [0, 0.789, -0.039], [0.182, 0.181, 0.155], 1.61, (q) => xy(0.785, q));
  coin(1, 0, 0, 0, 0.121, 0.28);
});
monument(
  'crystal_reservoir',
  'A giant cut crystal revolves between the shoulders of a copper pumping station.',
  ({ r, deck, light, hall, dome, fin, drum }) => {
    deck(2.608, 1.843);
    for (const s of both) {
      hall(s * 0.91, 0.217, 0, 0.542, 1.307, 0.786, 2);
      dome(s * 0.91, 1.556, 0, 0.387, 0.467);
      fin(s * 0.91, 1.988, 0, 0.116, 0.351, 3);
      light(s * 0.909, 0.931, 0.391, 0.146, 0.68);
      for (const h of [0.508, 1.322]) r(1, [s * 1.217, h, 0], [s * 0.581, h, 0], 0.118, 0.934, 1.217);
      r(3, [s * 0.749, 0.289, 0], [s * 0.231, 0.542, 0], 0.068);
    }
    drum(2, 0, 0.217, 0, 0.66, 0.181);
    drum(1, 0, 0.393, 0, 0.491, 0.122);
    drum(3, 0, 0.508, 0, 0.386, 0.057);
  },
);
monument('crystal_reservoir_joint', 'Moving detail for the crystal reservoir', ({ tower, rails }) => {
  tower(
    3,
    O,
    [
      [-0.562, 0.025],
      [-0.066, 0.341],
      [0.283, 0.293],
      [0.511, 0.031],
    ],
    5,
    1.433,
  );
  circle(6, (a) => {
    const p = pt(a, 0.382, 0.13 * S(a));
    tower(
      0,
      p,
      [
        [-0.178, 0.013],
        [0, 0.085],
        [0.267, 0.009],
      ],
      5,
      1.452,
    );
  });
  rails(1, [0, -0.162, 0], 0.389, 0.014, 6, 0.036);
});
monument(
  'ice_citadel',
  'Aurora spires on a frozen plinth surround an ice compass that turns with the wind.',
  ({ deck, light, hall, gate, stairs, fin, drum }) => {
    deck(2.523, 1.987);
    drum(0, 0, 0.198, 0, 1.011, 0.341, 8);
    hall(0, 0.492, -0.174, 1.298, 1.178, 0.934, 1);
    gate(0, 0.549, 0.312, 0.479, 0.913);
    for (const s of both) {
      for (const [x, h, z] of [
        [0.529, 1.472, 0.188],
        [0.899, 0.902, 0.362],
        [0.738, 0.941, -0.56],
      ]) {
        drum(0, s * x, 0.291, z, 0.211, h, 6);
        drum(2, s * x, 0.231 + h, z, 0.236, 0.093, 6);
        fin(s * x, 0.31 + h, z, 0.271, 0.454 + h * 0.263, 1, 6);
        light(s * x, h - 0.174, z + 0.192, 0.087, 0.356);
      }
    }
    fin(0, 1.689, -0.18, 0.388, 0.432, 0, 6);
    stairs(0, 0.823, 0.72, 4, 0.092, 0.119);
  },
);
monument('ice_citadel_joint', 'Moving detail for the ice citadel', ({ r, coin, loop }) => {
  loop(0, 0, 0, 0, 0.295, 12, 0.042);
  for (const s of both) {
    r(3, O, [0.454 * s, 0, 0], 0.057);
    r(1, O, [0, 0.419 * s, 0], 0.078);
  }
  coin(3, 0, 0, 0.036, 0.109, 0.064, 6);
});
monument(
  'lotus_court',
  'An eight-sided water court with six stone lights around a revolving lotus blossom.',
  ({ deck, dome, fin, drum, pole }) => {
    deck(2.667, 2.082);
    drum(1, 0, 0.194, 0, 0.981, 0.139, 12);
    drum(2, 0, 0.31, 0, 0.917, 0.065, 12);
    drum(1, 0, 0.376, 0, 0.861, 0.028, 12);
    circle(6, (a) => {
      pole(0.973 * C(a), 0.176, 0.973 * S(a), 0.489, 0.097);
      drum(3, 0.973 * C(a), 0.667, 0.973 * S(a), 0.136, 0.203, 6);
      fin(0.973 * C(a), 0.862, 0.973 * S(a), 0.232, 0.231, 2, 6);
    });
    dome(0, 0.384, 0, 0.461, 0.49, 0);
    drum(0, 0, 0.829, 0, 0.302, 0.122);
    drum(1, 0, 0.947, 0, 0.416, 0.118);
  },
);
monument('lotus_court_joint', 'Moving detail for the lotus court', ({ tower, dome }) => {
  circle(8, (a) =>
    tower(
      3,
      O,
      [
        [0, 0.077, 0.114],
        [0.291, 0.137, 0.184],
        [0.7, 0.062, 0.117],
        [0.868, 0.016, 0.02],
      ],
      7,
      1.113,
      (q) => yaw(a, xy(-0.832, q)),
    ),
  );
  circle(6, (a) =>
    tower(
      0,
      O,
      [
        [0, 0.109],
        [0.413, 0.196],
        [0.831, 0.027],
      ],
      6,
      1.381,
      (q) => yaw(a, xy(-0.421, q)),
    ),
  );
  dome(0, 0.218, 0, 0.293, 0.665, 3);
});
monument(
  'amber_colossus',
  'A seated sandstone guardian with a striped crown, two bracers and a turning sun key.',
  ({ b, r, deck, floor, light, hall, fin, pole }) => {
    deck(2.433, 1.971);
    floor(0, 0.201, -0.146, 1.899, 0.592, 1.349, 1);
    floor(0, 0.758, -0.146, 2.025, 0.112, 1.424, 2);
    hall(0, 0.82, -0.227, 1.204, 1.036, 0.771);
    for (const s of both) {
      pole(0.744 * s, 0.841, 0.146, 0.894, 0.166);
      b(0, [s * 0.639, 1.004, 0.392], [0.39, 0.467, 0.894], 1.33);
      r(1, [s * 0.668, 1.127, 0.549], [s * 0.169, 1.371, 0.421], 0.181, 0.184, 1.49);
      floor(0.316 * s, 0.368, 0.529, 0.446, 0.593, 0.528, 0);
      floor(0.316 * s, 0.246, 0.627, 0.49, 0.216, 0.636, 2);
    }
    floor(0, 1.7, -0.114, 0.89, 0.679, 0.724, 0);
    for (const s of both) {
      b(2, [s * 0.194, 2.018, 0.271], [0.214, 0.063, 0.057], 1.32);
      light(s * 0.212, 2.012, 0.284, 0.056, 0.046);
    }
    b(1, [0, 1.883, 0.349], [0.098, 0.157, 0.187], 1.462);
    for (const y of [2.266, 2.473]) floor(0, y, -0.114, 1.128 - (y - 2) * 0.21, 0.112, 0.86, 1);
    floor(0, 2.362, -0.114, 0.952, 0.138, 0.757, 3);
    fin(0, 2.558, -0.11, 0.426, 0.261, 1, 4);
  },
);
monument('amber_colossus_joint', 'Moving detail for the amber colossus', ({ b, r, coin }) => {
  coin(3, 0, 0, 0, 0.246, 0.085);
  coin(2, 0, 0, 0.054, 0.146, 0.041);
  circle(8, (a) => r(3, pos(a, 0.179), pos(a, 0.337), 0.068, 0.076, 1.561));
  b(0, [0, 0, 0.097], [0.119, 0.119, 0.073], 1.368, (q) => xy(0.785, q));
});
monument(
  'ribbon_lift',
  'A glass elevator rises inside a cutaway tower along a cliff face lined with red roofs.',
  ({ r, roof, deck, floor, coin, light, hall, pole }) => {
    deck(2.261, 1.89);
    for (const s of both) {
      hall(s * 0.742, 0.209, -0.174, 0.715, 1.128, 0.907);
      roof(1, [s * 0.742, 1.368, -0.174], 0.464, 0.524, 0.629, 0.037, 1.314);
      for (const h of [0.592, 1.058]) light(s * 0.742, h, 0.284, 0.236, 0.244);
      pole(s * 0.391, 0.226, 0.511, 2.087, 0.066);
    }
    hall(0, 0.184, -0.392, 0.827, 2.09, 0.789, 2);
    floor(0, 2.201, 0.147, 1.156, 0.131, 1.346, 0);
    roof(1, [0, 2.313, 0.151], 0.648, 0.399, 0.724, 0.063, 1.309);
    coin(2, 0, 2.285, 0.821, 0.136, 0.099);
    r(3, [0, 0.351, 0.153], [0, 2.264, 0.153], 0.038);
  },
);
monument('ribbon_lift_joint', 'Moving detail for the ribbon lift', ({ r, floor, light, hall }) => {
  hall(0, 0, 0, 0.564, 0.443, 0.537, 1);
  light(0, 0.213, 0.268, 0.332, 0.257);
  floor(0, 0, 0, 0.658, 0.068, 0.682, 2);
  floor(0, 0.453, 0, 0.647, 0.059, 0.679, 2);
  r(2, [-0.21, 0.522, 0], [0, 0.668, 0], 0.037);
  r(2, [0.21, 0.522, 0], [0, 0.668, 0], 0.037);
});
monument(
  'lunar_bridge',
  'A pale moon bridge spans a canal while a lantern barge passes underneath.',
  ({ b, r, deck, floor, fin, drum, pole }) => {
    deck(2.885, 2.139, 1);
    for (const s of both) {
      floor(s * 1.167, 0.211, 0, 0.473, 0.527, 1.945);
      for (const z of both) {
        pole(s * 1.169, 0.751, z * 0.473, 0.606, 0.083);
        drum(3, s * 1.169, 1.342, z * 0.473, 0.121, 0.158);
        fin(s * 1.169, 1.493, z * 0.473, 0.201, 0.156, 2);
      }
    }
    all(15, (i) => {
      const x = -1.06 + i * 0.1515,
        y = 1.197 - 0.388 * x * x;
      b(0, [x, y, 0], [0.19, 0.153, 0.793], 1.302, (q) => xy(-0.715 * x, q));
      for (const s of both) {
        b(1, [x, y + 0.268, s * 0.374], [0.203, 0.058, 0.063], 1.352, (q) => xy(-0.716 * x, q));
        if (i % 2 === 0) r(2, [x, y, s * 0.374], [x, y + 0.287, s * 0.374], 0.036);
      }
    });
  },
);
monument('lunar_bridge_joint', 'Moving detail for the lunar bridge', ({ b, tower, roof, floor, drum }) => {
  tower(
    2,
    O,
    [
      [0, 0.213, 0.447],
      [0.135, 0.318, 0.598],
      [0.177, 0.331, 0.621],
    ],
    9,
    1.467,
  );
  floor(0, 0.174, 0, 0.41, 0.222, 0.627, 0);
  b(3, [0, 0.312, 0.344], [0.286, 0.144, 0.079], 1.593);
  roof(1, [0, 0.398, 0], 0.302, 0.145, 0.451, 0.028, 1.301);
  for (const s of both) drum(3, s * 0.158, 0.174, 0.427, 0.041, 0.14);
});
monument(
  'hourglass_hall',
  'A huge gilded hourglass flips between two carved sandstone supports.',
  ({ r, deck, floor, coin, stairs, fin, pole }) => {
    deck(2.397, 1.557);
    for (const s of both) {
      floor(s * 0.812, 0.196, 0, 0.507, 0.278, 1.026, 1);
      pole(s * 0.814, 0.441, 0, 1.627, 0.183);
      floor(s * 0.814, 1.941, 0, 0.564, 0.172, 0.758, 1);
      fin(s * 0.814, 2.119, 0, 0.352, 0.416, 3, 4);
      coin(2, s * 0.826, 1.29, 0.194, 0.144, 0.086);
    }
    r(2, [-0.812, 1.29, 0], [0.812, 1.29, 0], 0.112);
    floor(0, 2.051, 0, 1.677, 0.146, 0.621, 0);
    stairs(0, 0.72, 0.993, 3, 0.096, 0.135);
  },
);
monument('hourglass_hall_joint', 'Moving detail for the hourglass hall', ({ tower, r, drum }) => {
  for (const s of both) {
    tower(
      3,
      O,
      [
        [0, 0.044],
        [0.366, 0.291],
        [0.539, 0.273],
        [0.583, 0.234],
      ],
      10,
      1.19,
      (q) => xy(s === 1 ? 0 : PI, q),
    );
    drum(2, 0, s * 0.611 - 0.044, 0, 0.423, 0.096, 10);
    drum(1, 0, s * 0.636 - 0.028, 0, 0.436, 0.055, 10);
  }
  circle(4, (a) => r(1, pt(a, 0.363, -0.571), pt(a, 0.363, 0.57), 0.049, 0.057, 1.329), PI / 4);
  drum(1, 0, -0.072, 0, 0.085, 0.144);
});
monument(
  'dragon_gate',
  'An open mountain gateway carries a dancing dragon banner between two watch roofs.',
  ({ b, r, roof, deck, floor, light, hall }) => {
    deck(2.891, 1.71);
    for (const s of both) {
      hall(0.951 * s, 0.206, 0, 0.704, 1.459, 1.12);
      light(0.949 * s, 1.301, 0.573, 0.208, 0.311);
      roof(1, [s * 0.954, 1.671, 0], 0.539, 0.489, 0.686, 0.059, 1.352);
      r(1, [s * 1.302, 1.747, 0], [s * 1.52, 1.98, 0], 0.079, 1.337, 1.24);
      b(3, [s * 0.613, 0.956, 0.582], [0.147, 1.465, 0.129], 1.392);
    }
    floor(0, 1.401, 0, 1.965, 0.282, 0.961, 2);
    floor(0, 1.681, 0, 1.717, 0.096, 1.079, 3);
    roof(1, [0, 1.761, 0], 0.839, 0.512, 0.636, 0.062, 1.26);
    r(2, [-0.753, 1.484, 0.536], [0.751, 1.484, 0.536], 0.068);
  },
);
monument('dragon_gate_joint', 'Moving detail for the dragon gate', ({ b, coin }) => {
  b(3, [0, -0.392, 0], [0.621, 0.779, 0.063], 1.321);
  for (const s of both) b(1, [s * 0.26, -0.754, 0], [0.116, 0.261, 0.076], 1.434);
  for (const [i, x] of [-0.09, 0.097, -0.078, 0.122].entries())
    b(0, [x, -0.192 - 0.123 * i, 0.049], [0.171, 0.147, 0.057], 1.526, (q) => xy(0.789, q));
  coin(2, -0.091, -0.161, 0.089, 0.019, 0.049, 7);
});
