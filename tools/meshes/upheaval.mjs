// Sculptural impact cores. The local origin is the ground contact.
// Each solid grows along its own axis or the radius of a circular formation.
// node tools/meshes/upheaval.mjs [--check]
import { workshop, xy, yaw, yz, front, circle, both } from './workshop.mjs';
import { tau, all, add } from './solids.mjs';
const model = workshop(import.meta.url);
const { cos, sin, PI, abs } = Math;
const O = [0, 0, 0],
  rad = (a, r, y = 0) => [cos(a) * r, y, sin(a) * r];
function eruption(key, title, make) {
  model('rise_' + key, title, (p) => {
    const { tower, rod } = p;
    const spike = (c, pos, h, r, a = 0, tilt = 0, n = 6, light = 1.299) =>
      tower(
        c,
        pos,
        [
          [0, 0.732 * r],
          [h * 0.174, r],
          [h * 0.661, r * 0.723],
          [h, 0.009],
        ],
        n,
        light,
        (q) => yaw(a, xy(-tilt, q)),
      );
    const plume = (c, pos, h, w, a = 0, tilt = 0, light = 1.316) =>
      tower(
        c,
        pos,
        [
          [0, 0.121 * w],
          [h * 0.513, w],
          [h * 0.764, w * 0.731],
          [h, 0.007],
        ],
        6,
        light,
        ([x, y, z]) => yaw(a, xy(-tilt, [x * 0.42, y, z])),
      );
    const hoop = (c, r, y, d, n = 14, turn = 0) =>
      circle(n, (a) => rod(c, rad(a, r, y), rad(a + tau / n, r, y), d, d, 1.433), turn);
    const lump = (c, pos, r, h = r, n = 8, light = 1.273, turn = (q) => q) =>
      tower(
        c,
        pos,
        [
          [-h, 0.173 * r],
          [-h * 0.613, 0.773 * r],
          [0, r],
          [0.634 * h, 0.771 * r],
          [h, 0.164 * r],
        ],
        n,
        light,
        turn,
      );
    const tooth = (c, x, h, w, z = 0, ang = 0) =>
      tower(
        c,
        [x, 0, z],
        [
          [0, w],
          [h * 0.456, 0.932 * w],
          [h * 0.671, 0.613 * w],
          [h, 0.008],
        ],
        5,
        1.467,
        (q) => xy(ang, q),
      );
    make({ ...p, spike, plume, hoop, lump, tooth });
  });
}
eruption('iceberg', 'A jagged blue shelf with two split ridges and a tilted keystone', ({ spike, tower }) => {
  spike(0, [0.016, -0.073, 0.141], 1.967, 0.429, 0.392, 0.107, 6);
  circle(9, (a, i) => {
    const h = 0.623 + 0.831 * abs(sin(3.148 * a + 0.395));
    spike(
      i % 3 === 0 ? 1 : 0,
      rad(a, 0.387, -0.057),
      h,
      0.154 + 0.187 * abs(cos(a * 7.17)),
      a,
      0.319 + 0.227 * (i % 2),
      5,
      1.463,
    );
  });
  circle(14, (a, i) =>
    spike(i % 3 ? 1 : 3, rad(a, 0.751), 0.216 + 0.427 * abs(sin(a * 2.75)), 0.157, a, 0.614, 4, 1.22),
  );
});
eruption(
  'gauntlet',
  'A closed granite fist with four stone knuckles breaking through its iron cuff',
  ({ plate, box, tower }) => {
    tower(
      2,
      O,
      [
        [0, 0.612],
        [0.147, 0.698],
        [0.376, 0.593],
        [0.757, 0.519],
      ],
      9,
      1.316,
    );
    for (const y of [0.291, 0.594])
      tower(
        1,
        O,
        [
          [y, 0.621],
          [y + 0.073, 0.621],
        ],
        10,
        1.383,
      );
    plate(0, [0, 1.026, 0.021], 1.224, 0.917, 0.841, 0.137, 1.428);
    for (let i = 0; i < 4; i++) {
      const x = i * 0.327 - 0.492,
        h = 0.097 * sin(i * 1.241);
      plate(0, [x, 1.431 + h, 0.177], 0.311, 0.629, 0.624, 0.064, 1.373);
      box(3, [x, 1.266 + h, 0.498], [0.199, 0.041, 0.029], 1.661);
    }
    plate(1, [-0.461, 1.077, 0.535], 0.691, 0.369, 0.268, 0.076, 1.318, (p) => xy(0.387, p));
  },
);
eruption(
  'toad_lips',
  'A pair of folded carnivorous leaves around a copper seed',
  ({ tower, plume, lump, rod, spike }) => {
    for (const d of both) {
      tower(
        0,
        [d * 0.089, 0, 0],
        [
          [0, 0.262],
          [0.723, 0.678],
          [1.147, 0.534],
          [1.568, 0.126],
        ],
        8,
        1.264,
        ([x, y, z]) => xy(-0.488 * d, [x * 0.318, y, z]),
      );
      for (let j = -3; j <= 3; j++) {
        const a = (PI * j) / 8,
          y = 0.824 + 0.411 * cos(a);
        rod(2, [d * 0.54, y - 0.341, 0.617 * sin(a)], [d * 0.481, y, 0.546 * sin(a)], 0.129, 0.092);
        spike(1, [d * 0.481, y - 0.062, 0.546 * sin(a)], 0.351, 0.088, d > 0 ? PI : 0, 0.701, 5, 1.387);
      }
    }
    lump(3, [0, 0.629, 0], 0.31);
    circle(7, (a) => plume(0, rad(a, 0.037), 0.979, 0.314, a, 1.251));
  },
);
eruption('fault', 'A displaced ring of tall basalt blocks with narrow live seams', ({ tower, box, rod, hoop }) => {
  circle(10, (a, i) => {
    const h = 0.551 + 0.979 * abs(cos(2.229 * a + 0.49));
    const x = rad(a, 0.717, -0.124);
    tower(
      2,
      x,
      [
        [0, 0.319],
        [h * 0.712, 0.322],
        [h, 0.234],
      ],
      5,
      1.421,
      (p) => yaw(a, xy(-0.174, p)),
    );
    rod(3, rad(a, 0.989), rad(a, 0.969 + 0.159 * h, h * 0.804), 0.049, 0.038, 1.494);
  });
  tower(
    0,
    O,
    [
      [0, 0.453],
      [0.202, 0.564],
      [1.184, 0.345],
      [1.46, 0.31],
    ],
    6,
    1.08,
  );
  hoop(3, 0.39, 1.263, 0.048, 6);
});
eruption('spire', 'A stepped pyramid with floating square windows and a marble cap', ({ box, tower, plate }) => {
  for (let i = 0; i < 5; i++) {
    const w = 1.764 - i * 0.239;
    plate(i % 2 ? 1 : 0, [0, 0.107 + 0.213 * i, 0], w, 0.217, w, 0.059, 1.244);
    plate(2, [0, 0.21 + 0.213 * i, 0], w + 0.079, 0.032, w + 0.079, 0.048, 1.34);
  }
  tower(
    3,
    O,
    [
      [1.12, 0.493],
      [1.62, 0.057],
    ],
    4,
    1.316,
    (p) => yaw(PI / 4, p),
  );
  for (const s of both) for (const z of both) box(1, [0.796 * s, 0.444, 0.796 * z], [0.117, 0.884, 0.117], 1.486);
});
eruption(
  'lotus_seed',
  'A blue seed rising from two concentric sets of bent ivory petals',
  ({ plume, spike, tower, hoop }) => {
    for (const i of [0, 1])
      circle(
        i ? 11 : 7,
        (a, j) => plume(i ? 1 : 0, [0, i * 0.04, 0], i ? 1.214 : 1.478, i ? 0.327 : 0.413, a, i ? 0.935 : 0.482),
        i * 0.331,
      );
    spike(3, [0, 0.424, 0], 1.131, 0.249, 0, 0, 8, 1.524);
    hoop(1, 0.357, 1.273, 0.026, 12);
  },
);
eruption('bell_mouth', 'Copper bell erupting from three separate sound rings', ({ tower, hoop, rod }) => {
  tower(
    3,
    O,
    [
      [0.087, 0.724],
      [0.167, 0.757],
      [0.266, 0.612],
      [0.818, 0.497],
      [1.116, 0.339],
      [1.172, 0.203],
    ],
    12,
    1.414,
  );
  for (const y of [0.216, 0.813]) hoop(2, 0.734 - y * 0.22, y, 0.061, 12);
  for (let i = 0; i < 3; i++) hoop(i % 2, 1.235 - i * 0.107, 0.218 + i * 0.353, 0.039, 20);
  tower(
    1,
    O,
    [
      [1.118, 0.19],
      [1.316, 0.142],
      [1.409, 0.031],
    ],
    7,
    1.582,
  );
});
eruption('honey', 'A spiral staircase of amber hexagonal columns, each with a polished cap', ({ tower }) => {
  const post = (p, h, c) => {
    tower(
      c,
      p,
      [
        [0, 0.321],
        [h, 0.31],
      ],
      6,
      1.166,
    );
    tower(
      2,
      p,
      [
        [h, 0.321],
        [h + 0.04, 0.329],
      ],
      6,
      1.37,
    );
    tower(
      3,
      p,
      [
        [h + 0.039, 0.262],
        [h + 0.069, 0.222],
      ],
      6,
      1.584,
    );
  };
  post(O, 1.461, 0);
  circle(6, (a, i) => post(rad(a, 0.561), 0.419 + i * 0.155, i % 2 ? 0 : 1), PI / 6);
  circle(
    12,
    (a, i) => post(rad(a, i % 2 ? 0.969 : 1.119), 0.131 + 0.242 * abs(sin(a * 3)), i % 3 ? 0 : 1),
    PI / 6,
  );
});
eruption(
  'shell',
  'Rough ridges of a blue shell, smashed apart along a serrated centreline',
  ({ spike, lump, plume }) => {
    circle(8, (a, i) => {
      const p = rad(a, 0.54, 0.464);
      lump(i % 3 === 0 ? 1 : 0, p, 0.39, 0.813, 6, 1.253, (q) => yaw(a, xy(-0.837, q)));
      spike(1, rad(a, 0.734, 0.577), 0.733, 0.17, a, 1.137, 5, 1.462);
    });
    circle(6, (a) => plume(3, rad(a, 0.231, 0.09), 1.54, 0.19, a, 0.331));
  },
);
eruption(
  'cenotaph',
  'A broken tomb slab, three leaning headstones and a glowing inset glyph',
  ({ plate, box, rod, spike }) => {
    plate(2, [0, 0.137, 0], 1.824, 0.271, 1.362, 0.164, 1.261);
    for (let i = -1; i <= 1; i++) {
      const w = i === 0 ? 0.716 : 0.404,
        h = i === 0 ? 1.497 : 0.823,
        x = i * 0.763;
      plate(0, [x, 0.214 + h * 0.437, 0], w, h, 0.428, 0.089, 1.159, (p) => xy(-i * 0.217, p));
      rod(3, [x, 0.323, 0.237], [x + 0.102 * i, 0.783 + 0.524 * (1 - i * i), 0.237], 0.042, 0.043, 1.624);
      if (!i) box(3, [0, 0.913, 0.245], [0.238, 0.241, 0.053], 1.441, (p) => xy(PI / 4, p));
    }
    circle(11, (a, i) => spike(i % 2 ? 1 : 2, rad(a, 0.831), 0.25 + 0.183 * abs(sin(a)), 0.105, a, 0.337));
  },
);
eruption(
  'relic_blades',
  'Blades crossed above a plinth with gilded quillons and a red cabochon',
  ({ box, rod, plate, lump, tower }) => {
    tower(
      2,
      O,
      [
        [0, 0.81],
        [0.283, 0.72],
        [0.424, 0.573],
      ],
      8,
      1.218,
    );
    for (const s of both) {
      const rot = (p) => xy(-s * 0.637, p),
        pos = (p) => add([0, 0.89, s * 0.101], rot(p));
      plate(0, pos([0, -0.294, 0]), 0.24, 1.42, 0.118, 0.046, 1.5, rot);
      box(2, pos([0, -0.243, 0.062]), [0.041, 1.247, 0.017], 1.34, rot);
      rod(3, pos([-0.379, 0.403, 0]), pos([0.379, 0.403, 0]), 0.118, 0.17, 1.586);
      box(2, pos([0, 0.673, 0]), [0.144, 0.53, 0.141], 1.171, rot);
      for (let i = 0; i < 3; i++) box(1, pos([0, 0.563 + i * 0.128, 0]), [0.171, 0.054, 0.163], 1.394, rot);
      lump(3, pos([0, 0.952, 0]), 0.13, 0.123, 6, 1.471);
    }
    lump(1, [0, 0.867, 0.247], 0.216, 0.251, 7, 1.325);
  },
);
eruption(
  'standing',
  'A ring of dolmens climbing from low rubble to a tall trilithon',
  ({ plate, box, spike, hoop }) => {
    circle(
      6,
      (a, i) => {
        const h = 1.086 - 0.546 * sin(a),
          rot = (p) => yaw(a, p);
        for (const s of both) {
          plate(0, rot([0.952, h * 0.47, 0.235 * s]), 0.327, h, 0.269, 0.042, 1.247, rot);
          box(3, rot([0.781, h * 0.592, 0.235 * s]), [0.032, h * 0.391, 0.065], 1.514, rot);
        }
        plate(1, rad(a, 0.959, h), 0.474, 0.191, 0.818, 0.082, 1.15, rot);
      },
      PI * 0.5,
    );
    hoop(3, 0.485, 0.206, 0.051, 10);
    spike(2, O, 1.039, 0.283, 0, 0, 6);
  },
);
eruption('squid', 'Four detached suckered tentacles curled over a tidal hole', ({ rod, lump, hoop, spike }) => {
  hoop(2, 0.742, 0.04, 0.244);
  circle(
    4,
    (a, i) => {
      const h = i % 2 ? 0.886 : 1.284;
      let prev = rad(a, 0.528, -0.044);
      all(8, (j) => {
        const q = (j + 1) / 8,
          k = 3.99 * q - 1.77,
          b = a + 0.723 * q;
        const p = rad(b, 0.751 + 0.421 * cos(k), h * (0.467 + 0.553 * sin(k)));
        const w = 0.237 - 0.181 * q;
        rod(0, prev, p, 1.89 * w, 1.82 * w, 1.214);
        lump(0, p, w, w, 6, 1.358);
        lump(1, add(p, rad(b, -w * 0.759, 0.017)), w * 0.484, w * 0.502, 6, 1.462);
        prev = p;
      });
    },
    0.334,
  );
  circle(7, (a) => spike(3, rad(a, 0.199), 0.467, 0.089, a, 0.145));
});
eruption('hood', 'A rearing cobra unfolding a ribbed hood above two heavy coils', ({ lump, rod, spike, hoop }) => {
  hoop(2, 0.643, 0.169, 0.311, 12);
  hoop(0, 0.512, 0.417, 0.297, 13);
  lump(0, [0, 0.921, -0.12], 0.307, 0.763);
  for (const s of both) {
    lump(0, [s * 0.361, 1.193, -0.215], 0.36, 0.716, 8, 1.253, (p) => xy(-s * 0.372, p));
    for (let i = 0; i < 4; i++) {
      const y = 0.824 + i * 0.224;
      rod(3, [s * 0.159, y, 0.054], [s * (0.507 + 0.057 * i), y + 0.127, 0.082], 0.046, 0.048, 1.442);
    }
    lump(1, [s * 0.17, 1.636, 0.369], 0.106, 0.073, 5, 1.73);
    spike(1, [s * 0.182, 1.449, 0.519], 0.214, 0.055, 0, PI, 5);
  }
  lump(2, [0, 1.512, 0.215], 0.391, 0.234);
  lump(0, [0, 1.557, 0.391], 0.319, 0.142);
  rod(3, [0, 1.407, 0.5], [0, 1.308, 0.809], 0.039);
});
eruption(
  'pincers',
  'Large red claws with ivory cutting edges close to the centre',
  ({ lump, plate, spike, rod }) => {
    for (const s of both) {
      const x = 0.706 * s;
      rod(2, [s * 0.316, 0.02, 0], [x, 0.493, -0.319], 0.315, 0.401, 1.32);
      lump(0, [x, 0.712, -0.217], 0.502, 0.454, 7, 1.343);
      spike(0, [1.039 * s, 0.677, -0.215], 1.042, 0.232, 0, -s * 0.296, 6, 1.41);
      spike(1, [0.503 * s, 0.724, -0.037], 0.752, 0.132, 0, -s * 0.318, 5, 1.33);
      for (let i = 0; i < 3; i++)
        spike(3, [s * (0.926 - 0.048 * i), 1.047 + i * 0.201, -0.15], 0.161, 0.084, 0, -s * 1.233, 4);
      plate(2, [x, 0.319, -0.188], 0.621, 0.131, 0.817, 0.101, 1.328);
    }
  },
);
eruption('reef', 'A branching fan coral with anemones and yellow-polyped tips', ({ rod, lump, tower }) => {
  tower(
    2,
    O,
    [
      [0, 0.913],
      [0.248, 0.601],
      [0.302, 0.262],
    ],
    7,
    1.316,
  );
  const twig = (p, ang, len, n) => {
    const q = add(p, [len * sin(ang), len * cos(ang), 0.053 * cos(ang * 5 + n)]),
      r = 0.032 + n * 0.035;
    rod(n % 2 ? 0 : 1, p, q, 2 * r, 1.72 * r, 1.283);
    lump(n ? 0 : 3, q, r * 1.19, r * 1.24, 6, n ? 1.36 : 1.569);
    if (n > 0) both.forEach((s) => twig(q, ang * 0.712 + s * (0.619 - 0.056 * n), len * 0.73, n - 1));
  };
  for (const i of [-1, 0, 1]) twig([0.287 * i, 0.165, -i * 0.157], 0.824 * i, i === 0 ? 0.613 : 0.512, 3);
  circle(10, (a, i) =>
    tower(
      i % 2 ? 3 : 1,
      rad(a, 0.719),
      [
        [0, 0.139],
        [0.267, 0.079],
        [0.317 + 0.154 * abs(cos(a * 3)), 0.132],
      ],
      6,
      1.451,
    ),
  );
});
eruption(
  'gnomon',
  'A dial with hour pins, a tall gnomon and two offset hands',
  ({ tower, rod, plate, spike, hoop }) => {
    tower(
      2,
      O,
      [
        [0, 1.251],
        [0.151, 1.276],
        [0.232, 1.152],
      ],
      24,
      1.162,
    );
    hoop(3, 1.165, 0.278, 0.071, 24);
    hoop(1, 0.836, 0.257, 0.039, 24);
    circle(12, (a, i) => {
      const h = i % 3 === 0 ? 0.489 : 0.222;
      plate(i % 3 ? 0 : 1, rad(a, 1.005, 0.246 + h * 0.5), 0.163, h, 0.117, 0.018, 1.462, (q) => yaw(a, q));
    });
    rod(3, [0, 0.277, 0], [0.777, 0.341, 0.308], 0.127, 0.143, 1.47);
    rod(1, [0, 0.292, 0], [-0.447, 0.322, -0.956], 0.084, 0.095, 1.293);
    spike(3, [0.013, 0.266, 0], 1.578, 0.226, -1.273, 0.281, 5, 1.546);
    hoop(0, 0.463, 0.795, 0.052, 15);
  },
);
eruption('antlers', 'A white antler tree with a gemstone caught in its fork', ({ rod, lump, spike }) => {
  for (const s of both) {
    let last = [0, 0.285, 0];
    all(5, (i) => {
      const p = [s * (0.245 + 0.176 * i), 0.386 + 0.086 * i + 0.048 * i * i, 0.082 * sin(1.27 * i)];
      rod(1, last, p, 0.261 - 0.041 * i, 0.284 - 0.033 * i, 1.372);
      spike(
        i === 1 ? 3 : 1,
        p,
        0.367 + 0.137 * sin(2.094 * i + 0.991),
        0.13 - 0.011 * i,
        0,
        -s * (0.266 + sin(3.149 * i + 0.571) * 0.307),
        5,
        1.434,
      );
      last = p;
    });
  }
  circle(8, (a) => spike(0, rad(a, 0.116, 0.34), 0.879, 0.151, a, 1.881, 5, 1.132));
  lump(3, [0, 1.129, 0], 0.298, 0.462, 5, 1.623);
  spike(0, O, 0.821, 0.277, 0, 0, 6, 1.246);
});
eruption(
  'cauldron',
  'A round three-footed kettle with handles, a ladle and a swell of bubbles',
  ({ tower, rod, hoop, lump }) => {
    circle(3, (a) => rod(2, rad(a, 0.674), rad(a, 0.487, 0.473), 0.15, 0.163, 1.228));
    tower(
      2,
      O,
      [
        [0.158, 0.416],
        [0.447, 0.793],
        [0.817, 0.827],
        [1.021, 0.676],
      ],
      12,
      1.326,
    );
    hoop(3, 0.739, 1.004, 0.146);
    hoop(0, 0.823, 0.687, 0.058);
    for (const s of both) {
      for (let i = 0; i < 8; i++) {
        const q = (j) => [s * (0.84 + 0.247 * cos((j * PI) / 4)), 0.89 + 0.243 * sin((j * PI) / 4), 0];
        rod(3, q(i), q(i + 1), 0.068, 0.079, 1.34);
      }
    }
    rod(0, [0.138, 0.971, -0.061], [0.924, 1.792, -0.264], 0.089, 0.081, 1.36);
    lump(1, [0, 1.043, 0], 0.651, 0.116);
    circle(8, (a, i) =>
      lump(1, rad(a, 0.427, 1.142 + 0.638 * abs(sin(a * 2.528))), 0.093 + 0.074 * (i % 2), 0.131, 7, 1.445),
    );
  },
);
eruption(
  'mushroom',
  'A spotted mushroom with four siblings bent away from the central stem',
  ({ tower, lump, rod }) => {
    function shroom(pos, h, a, t) {
      const tr = (p) =>
        yaw(
          a,
          xy(
            -t,
            p.map((v) => v * h),
          ),
        );
      tower(
        1,
        pos,
        [
          [0, 0.192],
          [0.241, 0.208],
          [0.52, 0.107],
          [0.699, 0.151],
        ],
        9,
        1.254,
        tr,
      );
      tower(
        0,
        pos,
        [
          [0.587, 0.481],
          [0.641, 0.512],
          [0.806, 0.411],
          [0.961, 0.217],
          [1, 0.064],
        ],
        12,
        1.386,
        tr,
      );
      circle(8, (b, i) => lump(i % 3 ? 1 : 3, add(pos, tr(rad(b, 0.374, 0.829))), 0.062 * h, 0.054 * h, 6, 1.33));
      if (!t)
        circle(15, (b) =>
          rod(1, add(pos, tr(rad(b, 0.104, 0.583))), add(pos, tr(rad(b, 0.479, 0.598))), 0.036, 0.03, 1.162),
        );
    }
    shroom(O, 1.749, 0, 0);
    circle(4, (a, i) => shroom(rad(a, 0.626), 0.627 + i * 0.079, a, 0.329), 0.51);
  },
);
eruption('ribs', 'Whalebone ribs closing inwards in parallel arcs over a spinal ridge', ({ lump, rod, tooth }) => {
  for (let j = -2; j <= 2; j++) {
    const z = j * 0.431,
      v = 1 - 0.078 * j * j;
    lump(2, [0, 0.153, z], 0.267, 0.225, 6, 1.232);
    for (const s of both) {
      const p = (i) => [
        v * s * (0.142 + 0.867 * sin(i * 0.649)),
        v * (0.848 - 0.786 * cos(i * 0.649)),
        z + i * j * 0.022,
      ];
      all(5, (i) => rod(i === 4 ? 3 : 1, p(i), p(i + 1), 0.194 - 0.025 * i, 0.182 - 0.019 * i, 1.51));
    }
  }
});
eruption(
  'fort',
  'A small fortress with a portcullis, broken parapet and four towers',
  ({ plate, tower, box, rod }) => {
    plate(0, [0, 0.395, 0], 1.547, 0.778, 1.276, 0.12, 1.12);
    for (const s of both)
      for (const t of both) {
        const x = s * 0.693,
          z = t * 0.537,
          h = 0.871 + (t === 1 ? 0.043 : 0.43) + s * 0.142;
        tower(
          0,
          [x, 0, z],
          [
            [0, 0.329],
            [h - 0.118, 0.248],
            [h, 0.31],
          ],
          8,
          1.461,
        );
        tower(
          2,
          [x, 0, z],
          [
            [h, 0.313],
            [h + 0.064, 0.31],
          ],
          8,
          1.193,
        );
        circle(6, (a) =>
          box(0, add([x, h + 0.158, z], rad(a, 0.241)), [0.137, 0.193, 0.159], 1.279, (p) => yaw(a, p)),
        );
        box(3, [x, h - 0.301, z + 0.24], [0.06, 0.239, 0.035], 1.621);
      }
    tower(
      1,
      [0, 0.681, -0.117],
      [
        [0, 0.447],
        [0.302, 0.467],
        [0.779, 0.018],
      ],
      6,
      1.399,
    );
    box(2, [0, 0.344, 0.659], [0.641, 0.703, 0.082], 1.382);
    all(5, (i) => box(3, [(i - 2) * 0.123, 0.359, 0.719], [0.049, 0.695, 0.036], 1.302));
    box(2, [0, 0.541, 0.767], [0.687, 0.053, 0.046], 1.42);
  },
);
eruption(
  'fountainhead',
  'An iron lion fountain face on a stepped fountain base',
  ({ tower, lump, spike, rod }) => {
    tower(
      2,
      O,
      [
        [0, 0.993],
        [0.147, 0.995],
        [0.233, 0.721],
        [0.406, 0.711],
      ],
      12,
      1.249,
    );
    circle(13, (a, i) =>
      spike(
        i % 2 ? 3 : 0,
        [0.363 * cos(a), 1.028 + 0.372 * sin(a), -0.086],
        0.59 + 0.074 * cos(5 * a),
        0.214,
        0,
        PI / 2 - a,
        5,
        1.233,
      ),
    );
    lump(3, [0, 1.113, -0.067], 0.613, 0.611, 9, 1.412);
    for (const s of both) {
      lump(2, [s * 0.203, 1.194, 0.438], 0.127, 0.084, 5, 1.32);
      lump(1, [s * 0.199, 1.187, 0.511], 0.067, 0.04, 6, 1.64);
      lump(0, [s * 0.128, 0.957, 0.506], 0.193, 0.157, 6, 1.43);
    }
    lump(2, [0, 1.069, 0.645], 0.122, 0.088, 5, 1.23);
    tower(
      2,
      [0, 0.743, 0.477],
      [
        [0, 0.157],
        [0.287, 0.171],
      ],
      8,
      1.37,
      front,
    );
    tower(
      1,
      [0, 0.743, 0.762],
      [
        [0, 0.113],
        [0.048, 0.107],
      ],
      8,
      1.602,
      front,
    );
  },
);
eruption(
  'bore',
  'A spinning stepped drill with a swept helical cutting edge and three exhaust ports',
  ({ tower, rod, hoop }) => {
    tower(
      2,
      O,
      [
        [0, 0.797],
        [0.478, 0.657],
        [0.528, 0.743],
        [0.673, 0.683],
      ],
      12,
      1.232,
    );
    hoop(3, 0.744, 0.413, 0.097, 12);
    tower(
      0,
      O,
      [
        [0.672, 0.576],
        [1.923, 0.032],
      ],
      12,
      1.406,
    );
    for (const s of both) {
      const q = (i) => rad(i * 0.483 + (s * PI) / 2, 0.642 - 0.022 * i, 0.648 + 0.049 * i);
      all(25, (i) => rod(1, q(i), q(i + 1), 0.12 - 0.0029 * i, 0.139 - 0.0033 * i, 1.534));
    }
    circle(3, (a) =>
      tower(
        3,
        rad(a, 0.817),
        [
          [0, 0.186],
          [0.321, 0.137],
          [0.452, 0.171],
        ],
        6,
        1.42,
      ),
    );
  },
);
