// Original miniature architecture, measured in scene units. Each file is one
// moving part, with the pivot at its centre, axle, suspension point or hinge.
// node tools/meshes/landmarks.mjs [--check]
import { modelWriter, tau, unit, cross, all, mul, add } from './solids.mjs';
const write = modelWriter(import.meta.url, '2026-12-28');
const { sin, cos, PI } = Math;
const around = (n, fn, start = 0) => all(n, (i) => fn(start + (i * tau) / n, i));
const flip = (fn) => [-1, 1].forEach(fn);
const centre = [0, 0, 0];
const turn = (p, angle, axis = 'y') => {
  const [x, y, z] = p;
  const c = cos(angle),
    s = sin(angle);
  return axis === 'y'
    ? [x * c + z * s, y, z * c - x * s]
    : axis === 'z'
      ? [c * x - s * y, c * y + s * x, z]
      : [x, c * y - s * z, s * y + c * z];
};
const face =
  (angle, axis = 'y') =>
  (p) =>
    turn(p, angle, axis);
const spin =
  (at, angle, axis = 'y') =>
  (p) =>
    add(at, turn(p, angle, axis));
const identity = (p) => p;
const square = ([rx, rz]) => [
  [rx, rz],
  [-rx, rz],
  [-rx, -rz],
  [rx, -rz],
];
function component(name, kind, build) {
  write('yard_' + name, kind, ({ material, stack, lathe, bevel, triangle }) => {
    // Cross sections run bottom to top. tint chooses the column of the swatch.
    function box(tint, at, dims, gain = 1, rotate = identity) {
      material(tint);
      const [a, b, c] = mul(dims, 0.5);
      stack(
        [-b, b].map((y) => square([a, c]).map(([x, z]) => [x, y, z])),
        gain,
        (p) => rotate(add(p, at)),
      );
    }
    function slab(tint, at, dims, chamfer, gain = 1, rotate = identity) {
      const [a, b, c] = mul(dims, 0.5);
      material(tint);
      bevel(
        [
          [-b, a, c, chamfer],
          [b * 0.61, a, c, chamfer],
          [b, a - 0.14 * chamfer, c - 0.14 * chamfer, chamfer],
        ],
        gain,
        (p) => rotate(add(p, at)),
      );
    }
    function lat(tint, at, sections, n = 12, gain = 1, rotate = identity, angle = PI / n) {
      material(tint);
      lathe(sections, n, gain, (p) => rotate(add(p, at)), angle);
    }
    function pole(tint, a, b, width, n = 5, tip = width, gain = 1) {
      const dir = unit(add(b, mul(a, -1)));
      const right = unit(cross(dir, Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]));
      const depth = cross(right, dir);
      function end(at, r) {
        return around(n, (t) => add(at, add(mul(right, r * cos(t)), mul(depth, r * sin(t)))));
      }
      material(tint);
      stack([end(a, width), end(b, tip)], gain);
    }
    function jewel(tint, at, h, w, gain = 1) {
      lat(
        tint,
        at,
        [
          [-h, 0.001],
          [0, w],
          [h, 0.001],
        ],
        6,
        gain,
      );
    }
    function ribbon(tint, sections, rotate = identity, gain = 1) {
      material(tint);
      stack(
        sections.map(([y, x, z, w, d]) => square([w, d]).map(([dx, dz]) => [x + dx, y, z + dz])),
        gain,
        rotate,
      );
    }
    build({ box, slab, lat, pole, jewel, ribbon, stack, material, triangle });
  });
}

// A low plinth and jointed rubble. The two plinths share the same ground palette.
component(
  'round_court',
  'Sixteen-sided cobbled courtyard, edge stones and tufts of grass',
  ({ lat, box, jewel }) => {
    lat(
      2,
      centre,
      [
        [-0.105, 1.018],
        [-0.065, 1.176],
        [0.01, 1.196],
        [0.075, 1.123],
      ],
      16,
      0.89,
    );
    lat(
      0,
      [0, 0.06, 0],
      [
        [-0.018, 1.176],
        [0.026, 1.178],
        [0.057, 1.08],
      ],
      16,
      1,
    );
    lat(
      1,
      centre,
      [
        [0.111, 0.788],
        [0.129, 0.749],
      ],
      14,
      1.03,
    );
    around(18, (a, i) => {
      if (i % 6 === 4) return;
      box(1, [0, 0.097, 1.019], [0.287, 0.057, 0.139], 0.91 + 0.06 * (i % 3), face(a));
      if (i % 4 === 1) {
        const [x, , z] = turn([0, 0, 0.891], a);
        jewel(0, [x, 0.161, z], 0.093, 0.074, 1.35);
        jewel(3, [x + 0.063, 0.205, z], 0.037, 0.043, 1.14);
      }
    });
  },
);
component('long_court', 'Raised flagstone path with two shoulders of grass', ({ slab, box, jewel }) => {
  slab(2, centre, [3.041, 0.148, 1.421], 0.261, 0.81);
  slab(0, [0, 0.062, 0], [3.008, 0.073, 1.393], 0.251);
  for (let n = -2; n <= 2; n++)
    box(1, [0, 0.093, n * 0.264], [0.951, 0.083, 0.243], 0.98 + 0.11 * cos(n * 5));
  flip((side) => {
    for (let i = 0; i < 5; i++)
      box(1, [side * (0.581 + 0.184 * i), 0.096, 0.556], [0.162, 0.051, 0.222], 0.92 + 0.078 * (i % 3));
    for (let i = 0; i < 4; i++)
      jewel(0, [side * 1.374, 0.124, (i - 2) * 0.142], 0.119 + 0.047 * sin(i), 0.096, 1.18);
  });
});
component('shingle', 'Loose split roofing tile with a raised ridge', ({ box }) => {
  box(1, centre, [0.138, 0.048, 0.19]);
  box(3, [0, 0.025, -0.069], [0.136, 0.012, 0.019]);
});
component('brick', 'Chipped corner block for loose masonry', ({ slab }) => {
  slab(0, centre, [0.225, 0.146, 0.164], 0.047);
});

// Windmill. Origin heights in the layout align the stone sill, balcony,
// cap and axle. The sails sit ahead of the rail at full extension.
component('mill_base', 'Lime plaster mill on a battered stone foundation', ({ lat, box, pole }) => {
  lat(
    0,
    centre,
    [
      [-0.358, 0.633],
      [0.336, 0.508],
    ],
    12,
  );
  for (let i = 0; i < 3; i++) {
    lat(
      2,
      centre,
      [
        [-0.357 + 0.311 * i, 0.666 - 0.053 * i],
        [-0.308 + 0.311 * i, 0.662 - 0.053 * i],
      ],
      12,
      0.96,
    );
  }
  around(
    12,
    (a) => {
      const transform = face(a);
      box(2, [0, -0.029, 0.569], [0.056, 0.59, 0.073], 1, transform);
    },
    PI / 12,
  );
  flip((s) => {
    box(2, [0.135 * s, -0.103, 0.626], [0.046, 0.415, 0.061]);
    box(3, [0.147 * s, -0.07, 0.664], [0.023, 0.079, 0.039], 1.32);
  });
  box(1, [0, -0.125, 0.634], [0.233, 0.365, 0.051]);
  for (let j = 0; j < 3; j++) box(2, [0, -0.254 + j * 0.115, 0.663], [0.223, 0.017, 0.028]);
  box(2, [0, 0.094, 0.626], [0.339, 0.058, 0.103]);
  box(3, [0, 0.037, 0.659], [0.184, 0.037, 0.036], 1.24);
  around(6, (a, i) => {
    if (i === 0) return;
    const p = face(a);
    box(2, [0, -0.024, 0.58], [0.196, 0.238, 0.061], 1, p);
    box(3, [0, -0.021, 0.618], [0.131, 0.168, 0.024], 1.2, p);
    box(2, [0, -0.025, 0.644], [0.014, 0.184, 0.023], 1, p);
    box(2, [0, -0.046, 0.644], [0.148, 0.018, 0.019], 1, p);
  });
});
component('mill_deck', 'Timber gallery with triangular braces and a waist rail', ({ lat, pole }) => {
  lat(
    2,
    centre,
    [
      [-0.061, 0.669],
      [-0.026, 0.819],
      [0.02, 0.81],
    ],
    12,
  );
  lat(
    1,
    centre,
    [
      [-0.038, 0.819],
      [-0.018, 0.83],
    ],
    12,
    1.33,
  );
  around(12, (a, i) => {
    const end = turn([0, 0.212, 0.766], a),
      other = turn([0, 0.212, 0.766], a + tau / 12);
    pole(2, turn([0, -0.029, 0.766], a), end, 0.029, 4);
    pole(2, end, other, 0.027, 4);
    pole(2, turn([0, -0.267, 0.49], a), turn([0, -0.038, 0.731], a), 0.04, 4);
    if (i % 3 === 1) pole(3, end, add(end, [0, 0.052, 0]), 0.034, 5);
  });
});
component('mill_top', 'Upper conical tower with timber uprights and louvers', ({ lat, box }) => {
  lat(
    0,
    centre,
    [
      [-0.398, 0.515],
      [0.391, 0.404],
    ],
    12,
    1.017,
  );
  around(8, (a) => {
    const p = face(a);
    box(2, [0, 0.037, 0.458], [0.062, 0.71, 0.068], 1, p);
    const window = face(a + PI / 8);
    box(2, [0, 0.092, 0.446], [0.158, 0.292, 0.056], 1, window);
    box(3, [0, 0.103, 0.485], [0.104, 0.21, 0.037], 1.12, window);
    for (let i = 0; i < 3; i++) box(2, [0, 0.025 + 0.075 * i, 0.514], [0.129, 0.015, 0.021], 1, window);
  });
  lat(
    2,
    centre,
    [
      [0.28, 0.46],
      [0.377, 0.462],
    ],
    12,
  );
});
component(
  'mill_cap',
  'Three courses of red shingles with a brass weather vane',
  ({ lat, pole, box, jewel }) => {
    lat(
      2,
      centre,
      [
        [-0.202, 0.439],
        [-0.154, 0.646],
        [-0.117, 0.646],
      ],
      12,
    );
    for (let i = 0; i < 3; i++) {
      const t = i * 0.131,
        r = 0.642 - i * 0.179;
      lat(
        1,
        centre,
        [
          [t - 0.126, r],
          [t - 0.099, r + 0.008],
          [t + 0.03, r - 0.219],
        ],
        12,
        1 + 0.053 * i,
      );
    }
    lat(
      3,
      [0, 0.322, 0],
      [
        [-0.106, 0.118],
        [0, 0.045],
      ],
      8,
      1.2,
    );
    pole(2, [0, 0.292, 0], [0, 0.525, 0], 0.022, 6);
    pole(3, [-0.164, 0.468, 0], [0.176, 0.468, 0], 0.021, 5);
    jewel(3, [-0.164, 0.467, 0], 0.052, 0.061, 1.35);
    box(1, [0.12, 0.47, 0], [0.105, 0.095, 0.018]);
  },
);
component('mill_axle', 'Octagonal headstock and copper spindle', ({ pole }) => {
  pole(2, [0, 0, -0.273], [0, 0, 0.271], 0.103, 8);
  pole(3, [0, 0, 0.194], [0, 0, 0.274], 0.138, 8);
  pole(1, [0, 0, 0.265], [0, 0, 0.301], 0.087, 8);
});
component(
  'mill_sail',
  'Stretched flax canvas, tapered spar and three painted seams',
  ({ box, pole, ribbon }) => {
    pole(2, [0, 0, 0], [0, 1.013, 0], 0.043, 5, 0.019);
    ribbon(0, [
      [0.298, 0.082, 0, 0.093, 0.014],
      [0.863, 0.111, -0.019, 0.122, 0.015],
      [1.005, 0.093, 0.004, 0.102, 0.016],
    ]);
    for (let i = 0; i < 5; i++) {
      const y = 0.301 + i * 0.174,
        z = i === 4 ? 0.018 : 0.007;
      box(i === 4 ? 1 : 2, [0.11, y, z], [i === 4 ? 0.246 : 0.25, i === 4 ? 0.074 : 0.018, 0.025]);
    }
    box(3, [0, 0.201, 0], [0.084, 0.092, 0.078]);
  },
);

// Gatehouse: two freestanding piers, a grille and individual voussoirs.
// The top of the portcullis is on the far side of the stone arch.
component('gate_pier', 'Stone guard tower with bonded quoins, arrow slits and a light', ({ box, slab }) => {
  slab(0, [0, 0, 0], [0.679, 1.154, 0.733], 0.092);
  slab(2, [0, -0.523, 0], [0.783, 0.19, 0.807], 0.1);
  for (let i = 0; i < 6; i++)
    flip((s) => {
      box(
        0,
        [s * 0.263, -0.348 + 0.161 * i, 0.303],
        [0.113 + 0.021 * (i % 2), 0.135, 0.16],
        0.846 + 0.207 * ((i + 1) % 2),
      );
      box(0, [s * 0.303, -0.348 + 0.161 * i, -0.288], [0.092, 0.133, 0.13], 0.85 + 0.11 * (i % 2));
    });
  around(4, (a) => {
    const rot = face(a);
    box(2, [0, 0.191, 0.361], [0.142, 0.316, 0.062], 0.9, rot);
    box(3, [0, 0.161, 0.4], [0.057, 0.192, 0.018], 1.13, rot);
    box(0, [0, 0.353, 0.387], [0.229, 0.061, 0.091], 1.23, rot);
    box(0, [0, 0.024, 0.387], [0.219, 0.051, 0.089], 0.937, rot);
  });
  slab(2, [0, 0.493, 0], [0.742, 0.082, 0.792], 0.087);
  slab(0, [0, 0.566, 0], [0.806, 0.129, 0.814], 0.078);
});
component('gate_crown', 'Crenellated parapet on cantilevered corbels', ({ box, slab }) => {
  slab(0, centre, [0.858, 0.144, 0.862], 0.085);
  slab(2, [0, 0.061, 0], [0.818, 0.054, 0.824], 0.081);
  around(4, (a) => {
    const spin = face(a);
    box(0, [0, -0.103, 0.326], [0.193, 0.124, 0.132], 0.86, spin);
    box(0, [0, 0.16, 0.356], [0.119, 0.191, 0.141], 0.94, spin);
    box(0, [0.313, 0.174, 0.314], [0.209, 0.238, 0.209], 1.04, spin);
    box(1, [0.313, 0.288, 0.314], [0.223, 0.041, 0.228], 1.04, spin);
  });
});
component(
  'gate_standard',
  'Split banner with a gilt lozenge and spearhead',
  ({ box, pole, jewel, ribbon }) => {
    pole(2, [0, -0.061, 0], [0, 0.604, 0], 0.022, 6);
    jewel(3, [0, 0.634, 0], 0.094, 0.042);
    ribbon(1, [
      [0.239, 0.187, 0, 0.176, 0.009],
      [0.322, 0.211, 0.003, 0.213, 0.012],
      [0.451, 0.168, 0.039, 0.165, 0.009],
      [0.541, 0.207, 0.014, 0.204, 0.009],
    ]);
    flip((side) =>
      box(3, centre, [0.099, 0.099, 0.018], 1.13, spin([0.147, 0.388, 0.021 + side * 0.031], PI / 4, 'z')),
    );
  },
);
component('gate_stile', 'Iron strapped entrance with matching posts and bolts', ({ box, pole }) => {
  flip((s) => {
    box(2, [s * 0.55, 0, 0], [0.144, 0.726, 0.46]);
    for (const y of [-0.282, 0.263]) {
      box(0, [s * 0.55, y, 0], [0.164, 0.106, 0.5]);
      pole(3, [s * 0.55, y, 0.225], [s * 0.55, y, 0.28], 0.036, 6);
    }
  });
});
component('gate_wedge', 'Four interlocking arch stones as one half span', ({ stack, material }) => {
  material(0);
  for (let k = 1; k <= 4; k++) {
    const blocks = [
      [-0.117, 0.084, 0.239],
      [0.093, 0.118, 0.257],
      [0.121, 0.111, 0.248],
    ].map(([y, w, d]) => square([w, d]).map(([x, z]) => [x, y + 0.617, z]));
    stack(blocks, k % 2 ? 1 : 0.87, (p) => add(turn(p, (-k * PI) / 9, 'z'), [-0.43, -0.385, 0]));
  }
});
component('gate_key', 'Wedge keystone with an embossed brass shield', ({ ribbon, box }) => {
  ribbon(0, [
    [-0.15, 0, 0, 0.081, 0.278],
    [0.154, 0, 0, 0.152, 0.291],
  ]);
  ribbon(2, [
    [-0.093, 0, 0.295, 0.002, 0.012],
    [-0.023, 0, 0.295, 0.081, 0.012],
    [0.083, 0, 0.295, 0.081, 0.012],
  ]);
  box(3, [0, 0.008, 0.314], [0.025, 0.116, 0.016]);
  box(3, [0, 0.022, 0.315], [0.092, 0.028, 0.017]);
});
component('gate_grille', 'Iron portcullis with seven points and crossed straps', ({ box, pole }) => {
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.129;
    box(2, [x, 0.048, 0], [0.049, 1.046, 0.06], 1.1);
    pole(2, [x, -0.451, 0], [x, -0.608, 0], 0.062, 4, 0.001);
    for (const y of [-0.229, 0.077, 0.38]) {
      if (!i) box(2, [0, y, 0.021], [0.982, 0.051, 0.057]);
      pole(3, [x, y, 0.037], [x, y, 0.064], 0.026, 5);
    }
  }
});

// The observatory dome has an actual slit through its centre.
// Both half shells rotate about a shared vertical axis through the pier.
component('dome_pier', 'Round brick observatory with deep blue windows', ({ lat, box }) => {
  lat(
    0,
    centre,
    [
      [-0.445, 0.855],
      [-0.331, 0.831],
      [-0.296, 0.786],
      [0.421, 0.716],
    ],
    16,
  );
  for (let i = 0; i < 2; i++) {
    lat(
      2,
      [0, i ? 0.414 : -0.419, 0],
      [
        [-0.047, 0.815],
        [0.041, 0.815],
      ],
      16,
      0.873,
    );
    lat(
      3,
      [0, i ? 0.416 : -0.377, 0],
      [
        [-0.018, 0.829],
        [0.021, 0.829],
      ],
      16,
      1.122,
    );
  }
  around(12, (a) => {
    const rot = face(a);
    box(2, [0, 0.021, 0.741], [0.226, 0.436, 0.079], 1, rot);
    box(1, [0, 0.019, 0.791], [0.179, 0.392, 0.044], 1.4, rot);
    box(3, [0, 0.1, 0.824], [0.019, 0.203, 0.024], 1.11, rot);
    box(3, [0, 0.102, 0.824], [0.128, 0.023, 0.023], 1.1, rot);
    for (const y of [-0.226, 0.255]) box(0, [0, y, 0.767], [0.266, 0.062, 0.126], 1.15, rot);
  });
});
component('dome_ring', 'Brass bearing ring and brass dial divisions', ({ lat, box }) => {
  lat(
    2,
    centre,
    [
      [-0.123, 0.804],
      [-0.081, 0.92],
      [0.089, 0.92],
      [0.123, 0.806],
    ],
    20,
  );
  flip((s) =>
    lat(
      3,
      [0, 0.077 * s, 0],
      [
        [-0.016, 0.934],
        [0.016, 0.934],
      ],
      20,
      1.1,
    ),
  );
  around(36, (a, i) => box(3, [0, 0, 0.921], [0.024, i % 3 ? 0.047 : 0.092, 0.018], 1.26, face(a)));
  lat(
    1,
    [0, 0.119, 0],
    [
      [0, 0.841],
      [0.049, 0.846],
    ],
    16,
    1.17,
  );
});
for (const side of [-1, 1])
  component(
    side === 1 ? 'dome_east' : 'dome_west',
    'Ribbed half dome with one brass meridian and a cut edge',
    ({ material, stack, pole }) => {
      const toc = (a, t) => [
        side * 0.1 + 0.718 * cos(t) * cos(a),
        0.092 + 0.836 * sin(t),
        0.812 * cos(t) * sin(a),
      ];
      const start = side === 1 ? -PI * 0.5 : PI * 0.5;
      const rings = all(8, (i) => i * 0.219);
      material(1);
      stack(rings.map((t) => all(11, (i) => toc(start + (i * PI) / 10, t))));
      for (let k = 0; k <= 10; k += 2) {
        const a = start + (k * PI) / 10;
        for (let i = 1; i < rings.length; i++)
          pole(k === 0 || k === 10 ? 3 : 2, toc(a, rings[i - 1]), toc(a, rings[i]), 0.019, 4, 0.019, 1.22);
      }
    },
  );
component('dome_scope', 'Telescoping brass refractor with a stepped sapphire lens', ({ pole }) => {
  const ring = (a, b, r, t, gain = 1) => pole(t, [0, 0, a], [0, 0, b], r, 12, r, gain);
  ring(-0.36, 0.381, 0.082, 2);
  ring(0.355, 1.067, 0.092, 3, 1.18);
  ring(0.509, 0.934, 0.097, 2, 1.37);
  ring(0.954, 1.216, 0.138, 3, 1.12);
  ring(1.213, 1.523, 0.184, 2, 1.24);
  ring(1.287, 1.389, 0.191, 3, 1.1);
  ring(1.468, 1.557, 0.233, 3, 1.24);
  ring(1.554, 1.578, 0.179, 1, 1.45);
  ring(1.574, 1.59, 0.089, 0, 1.28);
  ring(1.601, 1.604, 0.036, 3, 1.4);
});
component('dome_finial', 'Four gold rays and an aquamarine star over the dome', ({ pole, jewel }) => {
  pole(3, [0, -0.089, 0], [0, 0.105, 0], 0.023, 5);
  jewel(1, [0, 0.177, 0], 0.165, 0.089, 1.34);
  jewel(3, [0, 0.188, 0.072], 0.079, 0.036, 1.24);
  around(4, (a) => pole(3, [0, 0.178, 0], [0.162 * cos(a), 0.178 + 0.162 * sin(a), 0], 0.052, 4, 0.001));
});

// Tea house. Each roof slopes inward between four high corner tips.
// The tile runs follow the curved eave rather than crossing it as straight lines.
component('tea_veranda', 'Octagonal stone terrace with stair and red lacquer railing', ({ slab, box }) => {
  slab(2, centre, [1.741, 0.196, 1.374], 0.153);
  slab(0, [0, 0.121, 0], [1.944, 0.087, 1.488], 0.153);
  for (let i = 0; i < 3; i++)
    box(0, [0, -0.05 + 0.074 * i, 0.867 - 0.11 * i], [0.736, 0.152, 0.248], 1 - 0.072 * i);
  flip((s) => {
    for (let i = 0; i < 3; i++) {
      box(1, [s * 0.842, 0.277, i * 0.54 - 0.54], [0.047, 0.277, 0.046]);
      box(3, [s * 0.842, 0.424, i * 0.54 - 0.54], [0.071, 0.064, 0.068]);
    }
    box(1, [s * 0.842, 0.372, 0], [0.073, 0.051, 1.185], 1.1);
    box(1, [s * 0.64, 0.376, 0.54], [0.513, 0.052, 0.053], 1.04);
    box(1, [s * 0.411, 0.28, 0.54], [0.057, 0.279, 0.052]);
  });
});
component('tea_hall', 'Paper screens with narrow transoms, red gateposts and copper shoes', ({ box }) => {
  box(0, centre, [1.211, 0.692, 0.798], 1.17);
  for (let i = -5; i <= 5; i++) flip((s) => box(2, [0.108 * i, 0, s * 0.41], [0.014, 0.683, 0.024]));
  for (let j = -1; j <= 1; j++) flip((s) => box(2, [0, 0.196 * j, s * 0.411], [1.225, 0.022, 0.03]));
  for (let i = -1; i <= 1; i++)
    flip((s) => {
      box(1, [i * 0.63, 0, s * 0.453], [0.094, 0.812, 0.091], 1.16);
      box(3, [i * 0.63, -0.308, s * 0.453], [0.115, 0.116, 0.109], 1.12);
      box(3, [i * 0.63, 0.33, s * 0.453], [0.161, 0.083, 0.137], 1.08);
    });
  flip((s) => box(1, [0, s * 0.351, 0], [1.456, 0.085, 1.048], 1.08));
  box(2, [0, 0.213, 0.524], [0.396, 0.142, 0.067]);
  box(3, [0, 0.211, 0.561], [0.226, 0.039, 0.029], 1.26);
});
component(
  'tea_eaves',
  'Four swept tile faces with upturned green corners, copper ridge caps and dark rafters',
  ({ material, triangle, pole, jewel, box }) => {
    const corner = (v, u, delta = 0) => [
      u * (1.068 - 0.761 * v),
      -0.138 + 0.552 * v - 0.139 * sin(PI * v) + 0.162 * u * u * (1 - v) + delta,
      1.067 - 0.762 * v,
    ];
    around(4, (a) => {
      const point = (v, u, delta) => turn(corner(v, u, delta), a);
      for (let k = 0; k < 10; k++) {
        const u = -1 + 0.2 * k;
        for (let j = 0; j < 4; j++) {
          const v = j / 4;
          const A = point(v, u, 0),
            B = point(v, u + 0.2, 0),
            C = point(v + 0.25, u + 0.2, 0),
            D = point(v + 0.25, u, 0);
          material(0);
          triangle(A, B, C, 1 - (k % 2) * 0.08);
          triangle(A, C, D, 1 - (k % 2) * 0.08);
          material(2);
          triangle(D, C, A, 0.77);
          triangle(C, B, A, 0.77);
          if (k % 2 === 0)
            pole(
              k === 0 ? 3 : 0,
              A,
              D,
              k === 0 ? 0.033 : 0.019,
              4,
              k === 0 ? 0.033 : 0.019,
              k === 0 ? 1.1 : 0.72,
            );
        }
        pole(2, point(0, u, 0), point(0, u + 0.2, 0), 0.043, 4, 0.043, 1.16);
      }
      jewel(3, point(0, -1, 0.039), 0.083, 0.048, 1.24);
    });
    box(1, [0, -0.131, 0], [1.59, 0.094, 1.52], 1.03);
    box(2, [0, 0.401, 0], [0.624, 0.061, 0.624]);
  },
);
component('tea_pinnacle', 'Gilt temple spire with three collars', ({ lat, jewel }) => {
  lat(
    3,
    centre,
    [
      [-0.12, 0.175],
      [-0.05, 0.207],
      [0, 0.106],
      [0.148, 0.059],
      [0.28, 0.012],
    ],
    8,
    1.17,
  );
  for (let i = 0; i < 3; i++)
    lat(
      2,
      [0, i * 0.059, 0],
      [
        [-0.01, 0.14 - 0.025 * i],
        [0.018, 0.121 - 0.025 * i],
      ],
      8,
    );
  jewel(3, [0, 0.23, 0], 0.119, 0.061, 1.19);
});
component('tea_light', 'Ribbed red silk lantern suspended on a short thread', ({ lat, pole }) => {
  pole(2, centre, [0, -0.128, 0], 0.012, 4);
  lat(
    1,
    [0, -0.21, 0],
    [
      [-0.142, 0.049],
      [-0.093, 0.111],
      [0, 0.132],
      [0.093, 0.111],
      [0.138, 0.043],
    ],
    10,
    1.32,
  );
  flip((s) =>
    lat(
      3,
      [0, -0.21 + 0.134 * s, 0],
      [
        [-0.017, 0.068],
        [0.019, 0.068],
      ],
      8,
      1.16,
    ),
  );
  pole(3, [0, -0.362, 0], [0, -0.451, 0], 0.016, 6, 0.032);
});
