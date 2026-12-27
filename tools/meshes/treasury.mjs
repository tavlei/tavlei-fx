// Relics are suspended at the origin. Their visible face points along +Z.
// node tools/meshes/treasury.mjs [--check]
import { building } from './building.mjs';
import { both, circle, xy, yz, yaw, front } from './workshop.mjs';
import { all, add, tau } from './solids.mjs';
const { sin: S, cos: C, PI } = Math,
  O = [0, 0, 0],
  pt = (a, R, z = 0) => [C(a) * R, S(a) * R, z];
const make = building(import.meta.url, 'vault_');
function treasure(key, note, build) {
  make(key, note, (p) => {
    const { tower, b, coin, r, loop } = p;
    const gem = (x, y, z, R, c = 3, n = 6) =>
      tower(
        c,
        [x, y, z],
        [
          [-R * 0.3, R * 0.538],
          [0, R],
          [R * 0.431, 0.736 * R],
          [R * 0.541, R * 0.217],
        ],
        n,
        1.461,
        front,
      );
    const jewel = (x, y, z, R) => {
      coin(2, x, y, z, R, 0.086, 9);
      gem(x, y, z + 0.065, R * 0.759);
    };
    const grip = (x, y, z, h, w = 0.092) => {
      b(2, [x, y, z], [w, h, w], 1.328);
      for (let s of both) coin(1, x, y + s * h * 0.476, z, w * 0.842, w * 1.234, 8);
    };
    const star = (x, y, z, w, k = 5, c = 1) =>
      circle(k, (a) => r(c, [x, y, z], add([x, y, z], pt(a + PI * 0.5, w)), 0.084, 0.086, 1.317));
    const horns = (x, y, z, w, h) => {
      for (let s of both) {
        r(1, [x, y, z], [x + w * 0.81 * s, y + h * 0.292, z], 0.087);
        r(0, [x + w * 0.81 * s, y + h * 0.292, z], [x + w * s, y + h, z], 0.061);
      }
    };
    build({ ...p, gem, jewel, grip, star, horns });
  });
}
treasure(
  'dawn_sword',
  'A two-edged sword with a ruby fuller and a rising brass guard.',
  ({ tower, r, gem, jewel, grip, horns }) => {
    grip(0, -0.531, 0, 0.435);
    tower(
      0,
      O,
      [
        [-0.296, 0.183, 0.091],
        [0.513, 0.123, 0.073],
        [0.947, 0.012, 0.008],
      ],
      4,
      1.599,
    );
    r(1, [0, -0.277, 0.105], [0, 0.534, 0.065], 0.041);
    horns(0, -0.332, 0, 0.455, 0.183);
    jewel(0, -0.289, 0.141, 0.163);
    gem(0, -0.743, 0.039, 0.103);
  },
);
treasure(
  'astral_key',
  'A double-walled key carries a little sun around its bow.',
  ({ b, loop, jewel, star, grip }) => {
    loop(1, 0, 0.362, 0, 0.384, 9, 0.1);
    loop(2, 0, 0.362, 0, 0.278, 9, 0.043);
    star(0, 0.366, 0, 0.249, 6, 0);
    jewel(0, 0.361, 0.094, 0.106);
    grip(0, -0.375, 0, 0.706, 0.136);
    for (let j = 0; j < 3; j++)
      b(0, [0.137, -0.401 - 0.127 * j, 0], [j === 1 ? 0.207 : 0.31, 0.089, 0.124], 1.363);
  },
);
treasure(
  'bee_sceptre',
  'A honey sceptre with hexagonal amber cells and short glass wings.',
  ({ b, loop, gem, grip }) => {
    grip(0, -0.316, 0, 0.781, 0.122);
    loop(1, 0, 0.394, 0, 0.279, 6, 0.086);
    for (const s of both) {
      loop(0, s * 0.385, 0.591, 0, 0.173, 6, 0.049);
      loop(0, s * 0.368, 0.262, 0, 0.138, 6, 0.056);
    }
    gem(0, 0.389, 0.063, 0.18, 3, 6);
    b(1, [0, 0.002, 0], [0.483, 0.1, 0.149], 1.39);
  },
);
treasure(
  'rain_flask',
  'A pale silver rain flask holds a blue lens and a dark stopper.',
  ({ tower, drum, fin, loop, gem }) => {
    tower(
      1,
      O,
      [
        [-0.616, 0.211],
        [-0.428, 0.416],
        [-0.033, 0.501],
        [0.212, 0.378],
        [0.386, 0.158],
        [0.524, 0.164],
      ],
      12,
      1.413,
    );
    drum(2, 0, 0.486, 0, 0.216, 0.134);
    drum(0, 0, 0.619, 0, 0.126, 0.146);
    loop(0, 0, -0.11, 0.491, 0.239, 12, 0.053);
    gem(0, -0.143, 0.541, 0.178);
    fin(0, 0.019, 0.546, 0.093, 0.188, 3, 6);
  },
);
treasure(
  'embers_bell',
  'A flared temple bell with a tall ring and a glowing clapper.',
  ({ tower, drum, r, loop, gem, jewel }) => {
    tower(
      1,
      O,
      [
        [-0.386, 0.539],
        [-0.292, 0.478],
        [0.131, 0.326],
        [0.359, 0.279],
        [0.462, 0.112],
      ],
      14,
      1.431,
    );
    drum(0, 0, -0.382, 0, 0.548, 0.067);
    drum(2, 0, -0.191, 0, 0.451, 0.064);
    loop(0, 0, 0.578, 0, 0.183, 10, 0.062);
    r(2, [0, -0.326, 0], [0, -0.581, 0], 0.076);
    gem(0, -0.611, 0.016, 0.116);
    jewel(0, 0.099, 0.341, 0.165);
  },
);
treasure(
  'tidal_trident',
  'A teal trident with an anchor grip forks into three unequal tines.',
  ({ b, fin, r, jewel, grip }) => {
    grip(0, -0.41, 0, 0.742, 0.107);
    b(0, [0, 0.332, 0], [0.112, 0.864, 0.117], 1.384);
    fin(0, 0.626, 0, 0.119, 0.284, 3, 5);
    for (let s of both) {
      r(1, O, [0.361 * s, 0.217, 0], 0.094);
      r(0, [0.36 * s, 0.206, 0], [0.36 * s, 0.575, 0], 0.074);
      fin(0.36 * s, 0.519, 0, 0.106, 0.211, 3, 5);
    }
    jewel(0, 0.086, 0.084, 0.139);
  },
);
treasure(
  'moon_lyre',
  'Five silver strings bridge the curved arms of a moon lyre.',
  ({ b, r, loop, floor, gem, jewel }) => {
    loop(1, 0, -0.092, 0, 0.541, 16, 0.128);
    for (let s of both) {
      r(1, [s * 0.487, 0.123, 0], [s * 0.496, 0.672, 0], 0.086);
      gem(s * 0.496, 0.647, 0.071, 0.091);
    }
    b(0, [0, 0.517, 0], [1.147, 0.106, 0.124], 1.278);
    all(5, (i) => r(3, [(i - 2) * 0.136, 0.522, 0.046], [(i - 2) * 0.136, -0.59, 0.046], 0.024));
    floor(0, -0.719, 0, 0.659, 0.19, 0.242, 2);
    jewel(0, -0.568, 0.128, 0.111);
  },
);
treasure(
  'gilded_fan',
  'An open festival fan with gilded ribs and a tassel at its hinge.',
  ({ b, r, gem, jewel }) => {
    all(11, (j) => {
      const a = 0.291 + (2.549 * j) / 10;
      const v = (R) => add([0, -0.436, 0], pt(a, R));
      r(j % 2 ? 1 : 0, v(0.274), v(1.061), 0.241, 0.068, 1.331);
      r(2, v(0.018), add(v(0.964), [0, 0, 0.062]), 0.031);
      gem(...add(v(0.859), [0, 0, 0.091]), 0.063);
    });
    jewel(0, -0.431, 0.117, 0.131);
    b(1, [0, -0.656, 0], [0.061, 0.342, 0.054], 1.34);
  },
);
treasure('prism_cube', 'An open cube traps a cut prism behind riveted edges.', ({ tower, r, gem }) => {
  for (let x of both)
    for (let y of both) {
      for (let i = 0; i < 3; i++) {
        let a = [x * 0.438, y * 0.438];
        a.splice(i, 0, -0.438);
        let v = [...a];
        v[i] = 0.438;
        r(1, a, v, 0.071);
      }
      for (let z of both) gem(0.438 * x, 0.438 * y, 0.438 * z, 0.081, 0, 4);
    }
  tower(
    3,
    O,
    [
      [-0.413, 0.013],
      [0, 0.276],
      [0.413, 0.011],
    ],
    6,
    1.256,
  );
});
treasure(
  'lotus_crown',
  'A flower crown holds seven raised petals on two enamel hoops.',
  ({ drum, r, gem, jewel }) => {
    drum(2, 0, -0.394, 0, 0.448, 0.247);
    drum(1, 0, -0.394, 0, 0.487, 0.069);
    circle(7, (a) => {
      const P = (r, h) => [r * C(a), h, r * S(a)];
      r(1, P(0.437, -0.262), P(0.563, 0.319), 0.168);
      r(0, P(0.572, 0.173), P(0.604, 0.481), 0.073);
      gem(...P(0.601, 0.471), 0.088);
    });
    jewel(0, -0.166, 0.517, 0.206);
  },
);
treasure('bird_pin', 'A little firebird brooch fans out three gilded tail feathers.', ({ r, loop, jewel }) => {
  for (let s of both) {
    for (let j = 0; j < 3; j++)
      r(
        j % 2 ? 0 : 1,
        [0, -0.239 + j * 0.147, 0],
        [s * (0.671 + 0.044 * j), 0.038 + 0.253 * j, 0],
        0.143,
        0.091,
        1.342,
      );
    r(0, O, [0.233 * s, -0.581, 0], 0.107);
  }
  r(1, O, [0, -0.694, 0], 0.161);
  jewel(0, 0.011, 0.061, 0.239);
  loop(0, 0, 0.319, 0.022, 0.147, 10, 0.061);
});
treasure(
  'winding_dial',
  'A luminous clock face hangs from a small winding handle.',
  ({ b, coin, r, loop, jewel }) => {
    coin(1, 0, -0.098, 0, 0.565, 0.242, 16);
    coin(2, 0, -0.098, 0.132, 0.461, 0.075, 16);
    circle(12, (a) => r(0, add([0, -0.091, 0.193], pt(a, 0.367)), add([0, -0.09, 0.193], pt(a, 0.427)), 0.037));
    r(3, [0, -0.087, 0.188], [0.27, 0.017, 0.188], 0.061);
    r(0, [0, -0.088, 0.201], [-0.123, 0.21, 0.201], 0.047);
    jewel(0, -0.087, 0.233, 0.074);
    b(1, [0, 0.539, 0], [0.142, 0.194, 0.116], 1.291);
    loop(0, 0, 0.674, 0, 0.163, 9, 0.055);
  },
);
treasure('vine_bow', 'A vine bow holds a nocked luminous shaft and curled bark tips.', ({ r, gem }) => {
  for (let s of both) {
    r(1, [0.251, 0, 0], [0.212, s * 0.357, 0], 0.108);
    r(1, [0.212, s * 0.354, 0], [-0.241, s * 0.721, 0], 0.097);
    r(0, [-0.244, s * 0.723, 0], [-0.514, 0, 0], 0.028);
    gem(-0.241, s * 0.722, 0.038, 0.085);
  }
  r(0, [-0.569, 0, 0.086], [0.623, 0, 0.084], 0.066);
  gem(0.624, 0, 0.08, 0.142, 3, 4);
});
treasure(
  'clockwork_wing',
  'A clockwork glider with a geared pin and two arrays of steel winglets.',
  ({ r, loop, jewel }) => {
    for (let s of both)
      for (let i = 0; i < 4; i++) {
        r(
          i % 2 ? 2 : 1,
          [0.111 * s, 0.049 - i * 0.061, 0],
          [(0.811 - 0.113 * i) * s, 0.347 - i * 0.181, 0],
          0.126,
          0.054,
          1.4,
        );
      }
    loop(0, 0, 0, 0.073, 0.24, 12, 0.068);
    circle(8, (a) => r(1, pt(a, 0.239, 0.089), pt(a, 0.31, 0.089), 0.081));
    jewel(0, 0, 0.108, 0.149);
  },
);
treasure(
  'marine_locket',
  'A turquoise porthole opens on three little crests in a scalloped frame.',
  ({ coin, r, loop, gem }) => {
    coin(2, 0, 0, 0, 0.513, 0.144);
    loop(0, 0, 0, 0.068, 0.475, 14, 0.086);
    all(3, (i) =>
      all(6, (k) => {
        const p = (j) => [-0.367 + j * 0.119, i * 0.136 - 0.219 + 0.047 * S(j * 2), 0.122];
        r(i === 1 ? 1 : 3, p(k), p(k + 1), 0.046);
      }),
    );
    loop(1, 0, 0.611, 0, 0.164, 9, 0.076);
    gem(0.139, 0.177, 0.118, 0.089);
  },
);
treasure(
  'rose_compass',
  'A double needle sits above four compass points and a black enamel rose.',
  ({ r, loop, jewel }) => {
    loop(2, 0, 0, 0, 0.477, 12, 0.166);
    loop(1, 0, 0, 0.096, 0.525, 12, 0.076);
    circle(4, (a) => r(0, pt(a, 0.234, 0), pt(a, 0.722, 0), 0.139));
    for (let s of both) r(s > 0 ? 1 : 3, [0, 0, 0.112], [0.253 * s, 0.491 * s, 0.119], 0.106);
    jewel(0, 0, 0.163, 0.122);
  },
);
treasure(
  'lunar_quiver',
  'Three fletched arrows rise from a banded velvet quiver.',
  ({ tower, drum, r, jewel }) => {
    tower(
      1,
      [0, -0.073, 0],
      [
        [-0.614, 0.213],
        [0.229, 0.274],
      ],
      9,
      1.421,
    );
    drum(2, 0, -0.591, 0, 0.243, 0.091);
    drum(0, 0, 0.093, 0, 0.301, 0.091);
    for (let j of [-1, 0, 1]) {
      const q = [j * 0.291, 0.83 - 0.103 * Math.abs(j), 0];
      r(0, [0, -0.338, 0], q, 0.047);
      for (let s of both) r(3, add(q, [0, -0.247, 0]), add(q, [s * 0.091, 0, 0]), 0.072);
    }
    jewel(0, -0.164, 0.248, 0.146);
  },
);
treasure(
  'guardian_lantern',
  'A four-post lantern shows a suspended teal flame in a plated cage.',
  ({ tower, fin, r, loop, floor }) => {
    for (let y of [-0.419, 0.349]) floor(0, y, 0, 0.738, 0.106, 0.598, 1);
    for (let s of both)
      for (let t of both) r(2, [s * 0.309, -0.377, t * 0.242], [s * 0.309, 0.414, t * 0.242], 0.073);
    tower(
      3,
      O,
      [
        [-0.309, 0.064],
        [-0.123, 0.192],
        [0.227, 0.014],
      ],
      9,
      1.541,
    );
    fin(0, 0.421, 0, 0.431, 0.223, 0, 4);
    loop(1, 0, 0.694, 0, 0.128, 8, 0.059);
  },
);
treasure(
  'arc_companion',
  'A pair of electrodes hold a bent plasma filament in a steel frame.',
  ({ b, r, loop, gem }) => {
    loop(1, 0, 0, 0, 0.657, 12, 0.077);
    for (let s of both) {
      b(2, [0, s * 0.49, 0], [0.178, 0.286, 0.227], 1.328);
      gem(0, s * 0.374, 0.011, 0.093);
    }
    let q = [
      [0, 0.353, 0],
      [-0.236, 0.018, 0],
      [0.174, 0.059, 0],
      [0, -0.353, 0],
    ];
    all(3, (i) => r(3, q[i], q[i + 1], 0.086));
    circle(4, (a) => gem(...pt(a, 0.661, 0.034), 0.099, 0));
  },
);
treasure(
  'rune_hammer',
  'A long rune hammer with crystal pins and a wrapped haft.',
  ({ floor, gem, jewel, grip }) => {
    grip(0, -0.258, 0, 0.963, 0.139);
    floor(0, 0.067, 0, 1.092, 0.491, 0.343, 1);
    for (let s of both) {
      floor(0.503 * s, 0.007, 0, 0.167, 0.608, 0.401, 0);
      all(3, (i) => gem(s * 0.338, 0.164 + i * 0.137, 0.183, 0.054));
    }
    jewel(0, 0.31, 0.191, 0.207);
    gem(0, -0.757, 0.037, 0.124);
  },
);
treasure(
  'sun_mirror',
  'A hand mirror surrounded by flame rays catches a floating star.',
  ({ coin, r, loop, gem, star, grip }) => {
    grip(0, -0.471, 0, 0.582);
    coin(2, 0, 0.196, 0, 0.424, 0.16);
    loop(1, 0, 0.196, 0.083, 0.446, 16, 0.083);
    circle(14, (a) => r(0, add([0, 0.196, 0], pt(a, 0.473)), add([0, 0.196, 0], pt(a + 0.123, 0.605)), 0.072));
    star(0, 0.191, 0.116, 0.273, 4, 3);
    gem(0, 0.189, 0.148, 0.121, 0);
  },
);
treasure('aquifer_crystal', 'A faceted blue mineral shard rests in a three-claw clasp.', ({ tower, r, jewel }) => {
  tower(
    3,
    O,
    [
      [-0.541, 0.112],
      [-0.226, 0.29],
      [0.389, 0.252],
      [0.767, 0.018],
    ],
    6,
    1.36,
  );
  for (let j of [-1, 0, 1]) {
    r(1, [0, -0.653, 0], [j * 0.36, -0.321, 0.232], 0.103);
    r(0, [j * 0.36, -0.327, 0.231], [j * 0.419, -0.074, 0.306], 0.074);
  }
  jewel(0, -0.461, 0.243, 0.127);
});
treasure(
  'seed_pendant',
  'A young shoot climbs out of a golden pendant with three bright berries.',
  ({ r, loop, gem, jewel }) => {
    loop(1, 0, -0.114, 0, 0.527, 12, 0.078);
    r(2, [0, -0.549, 0], [0, 0.651, 0], 0.067);
    for (let j of [-1, 1]) {
      r(1, [0, 0.081, 0], [j * 0.336, 0.273, 0], 0.131);
      r(0, [0, 0.117, 0], [j * 0.523, 0.622, 0], 0.095);
      gem(j * 0.467, 0.56, 0.053, 0.109);
    }
    gem(0, 0.66, 0.044, 0.118);
    jewel(0, -0.271, 0.06, 0.177);
  },
);
treasure(
  'star_chalice',
  'A narrow stem and broad two-handled bowl support a golden wishing star.',
  ({ tower, drum, loop, jewel, star }) => {
    tower(
      1,
      O,
      [
        [-0.652, 0.359],
        [-0.546, 0.313],
        [-0.417, 0.098],
        [-0.239, 0.092],
        [0.034, 0.411],
        [0.269, 0.508],
      ],
      12,
      1.375,
    );
    drum(0, 0, 0.284, 0, 0.532, 0.067);
    for (let s of both) loop(0, 0.444 * s, 0.071, 0, 0.189, 10, 0.064);
    jewel(0, 0.054, 0.427, 0.126);
    star(0, 0.591, 0, 0.199, 5, 3);
  },
);
