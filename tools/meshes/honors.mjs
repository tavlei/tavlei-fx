// Career awards. Filigree, ribbons and raised inlays are solid geometry.
// node tools/meshes/honors.mjs [--check]
import { workshop, xy, circle, both, front } from './workshop.mjs';
import { tau, all } from './solids.mjs';
const { PI, cos: C, sin: S } = Math,
  make = workshop(import.meta.url);
function award(key, note, outline, trim, badge) {
  make('medal_' + key, note, ({ tower, box, rod, plate }) => {
    const disc = (c, x, y, R, z = 0.173, d = 0.077, n = 14) =>
      tower(
        c,
        [x, y, z],
        [
          [-d / 2, R],
          [d / 2, R],
        ],
        n,
        1.43,
        front,
        PI / n,
      );
    const bar = (x, y, a, b, w = 0.066, c = 3, z = 0.217) => rod(c, [x, y, z], [a, b, z], w, 0.067, 1.528);
    const block = (x, y, w, h, c = 3, a = 0, z = 0.193) =>
      box(c, [x, y, z], [w, h, 0.108], 1.501, (q) => xy(a, q));
    const rim = (c, x, y, R, n, w = 0.047, z = 0.216, off = 0) =>
      circle(
        n,
        (a) => bar(x + R * C(a), y + R * S(a), x + R * C(a + tau / n), y + R * S(a + tau / n), w, c, z),
        off,
      );
    const gem = (x, y, R, c = 3) =>
      tower(
        c,
        [x, y, 0.219],
        [
          [-R, 0.01],
          [0, R * 0.717],
          [R, 0.01],
        ],
        5,
        1.6,
      );
    const star = (x, y, R, n, c = 3) => {
      disc(c, x, y, R * 0.407, 0.216, 0.116, 8);
      circle(
        n,
        (a) => {
          bar(x + R * 0.341 * C(a), y + R * 0.341 * S(a), x + R * C(a), y + R * S(a), R * 0.25, c, 0.247);
        },
        PI / 2,
      );
    };
    const point = (x, y, s, c = 0) => {
      for (const t of both) bar(x, y, x + t * s * 0.68, y - s, 0.067, c);
    };
    const n = [6, 8, 16, 5, 4][outline];
    if (outline === 4) {
      for (const [c, z, w] of [
        [0, -0.042, 1.163],
        [1, 0.046, 1.037],
        [2, 0.113, 0.936],
      ])
        plate(c, [0, 0, z], w, w, 0.106, 0.151, 1.34, (q) => xy(PI / 4, q));
    } else {
      disc(0, 0, 0, 0.759, -0.013, 0.173, n);
      disc(1, 0, 0, 0.691, 0.064, 0.104, n);
      disc(2, 0, 0, 0.584, 0.116, 0.058, n);
    }
    if (trim === 0 || trim === 3)
      for (const s of both) {
        block(0.319 * s, -0.684, 0.318, 0.894, 1, s * 0.321, -0.114);
        block(0.319 * s, -0.684, 0.051, 0.914, 3, s * 0.321, -0.047);
        if (trim === 3) disc(0, 0.487 * s, -1.135, 0.113, -0.077, 0.086, 5);
      }
    if (trim === 1)
      for (const s of both)
        all(4, (i) =>
          bar(
            s * 0.568,
            0.235 - i * 0.129,
            s * (1.248 - i * 0.144),
            0.47 - i * 0.235,
            0.135,
            i % 2 ? 0 : 3,
            -0.047,
          ),
        );
    if (trim === 2)
      circle(9, (a) => bar(0.523 * C(a), 0.523 * S(a), 0.923 * C(a), 0.923 * S(a), 0.082, 3, -0.114));
    if (trim === 4)
      for (const s of both) {
        all(7, (i) => {
          const t = i * 0.327 - 1.044;
          bar(
            s * 0.781 * C(t),
            0.76 * S(t),
            s * 1.042 * C(t + 0.158),
            0.965 * S(t + 0.158),
            0.099,
            i % 2 ? 3 : 0,
            -0.078,
          );
        });
        bar(0, -0.735, s * 0.649, -0.494, 0.111, 0, -0.146);
      }
    badge({ disc, bar, block, rim, gem, star, point });
  });
}
award('knight_order', 'Twin silver swords cross beneath a golden guard.', 0, 0, ({ bar, gem }) => {
  for (const s of both) {
    bar(0.303 * s, 0.342, -0.254 * s, -0.337, 0.077, 0);
    bar(-0.311 * s, -0.128, -0.084 * s, -0.326, 0.061, 3, 0.264);
    gem(-s * 0.299, -0.374, 0.047);
  }
});
award('archer_guild', 'A red arrow crosses the enamel centre of a target.', 2, 1, ({ disc, bar, rim }) => {
  rim(0, 0, 0, 0.283, 16, 0.044);
  rim(1, 0, 0, 0.421, 16, 0.033);
  disc(3, 0, 0, 0.114, 0.214);
  bar(0, 0, 0.398, 0.398, 0.061, 3, 0.269);
  for (const s of both) bar(0.311, 0.311, 0.33 + 0.123 * s, 0.33 - 0.123 * s, 0.053, 0, 0.27);
});
award(
  'tide_captain',
  'An admiral’s anchor holds a luminous crosspiece between two silver flukes.',
  1,
  4,
  ({ bar, rim }) => {
    bar(0, 0.231, 0, -0.361, 0.098, 0);
    bar(-0.234, 0.13, 0.234, 0.13, 0.077);
    rim(0, 0, 0.316, 0.116, 10, 0.054);
    for (const s of both) {
      bar(0, -0.346, 0.318 * s, -0.19, 0.087, 0);
      bar(s * 0.319, -0.212, s * 0.341, -0.037);
    }
  },
);
award(
  'guild_healer',
  'A vermilion healing cross rises through the centre of a white bandage.',
  4,
  3,
  ({ disc, block }) => {
    block(0, 0, 0.663, 0.246, 0);
    block(0, 0, 0.194, 0.692, 3, 0, 0.244);
    block(0, 0, 0.547, 0.16, 3, 0, 0.265);
    disc(0, 0, 0, 0.061, 0.337);
  },
);
award('heart_mender', 'A gilded heartbeat runs through a ruby heart.', 2, 4, ({ disc, bar }) => {
  for (const s of both) {
    disc(1, 0.159 * s, 0.141, 0.212, 0.198);
    bar(0.174 * s, 0.014, 0, -0.243, 0.219, 1, 0.213);
    bar(0.344 * s, 0.016, 0.144 * s, 0.016, 0.037, 0, 0.294);
  }
  bar(-0.138, 0.019, -0.009, 0.128, 0.041, 0, 0.29);
  bar(-0.016, 0.122, 0.064, -0.087, 0.047, 0, 0.29);
  bar(0.064, -0.087, 0.158, 0.029, 0.041, 0, 0.29);
});
award(
  'master_smith',
  'The turquoise hammer of the smiths is set at a diagonal over two rivets.',
  0,
  2,
  ({ disc, bar, block }) => {
    bar(-0.327, -0.312, 0.19, 0.138, 0.117, 1);
    block(0.143, 0.172, 0.571, 0.217, 3, -0.755, 0.239);
    for (const s of both) disc(0, s * 0.312, -s * 0.21, 0.057, 0.213);
  },
);
award('sky_scout', 'A split silver wing curls beneath a compass point.', 1, 1, ({ bar, gem }) => {
  for (const s of both)
    all(3, (i) =>
      bar(s * 0.041, 0.077 - i * 0.134, s * (0.382 - i * 0.062), 0.271 - i * 0.148, 0.088, i === 0 ? 3 : 0),
    );
  gem(0, 0, -0.261, 0.121);
});
award('first_summit', 'Two bright mountain peaks meet under a red morning disk.', 0, 3, ({ disc, bar }) => {
  for (const [x, h] of [
    [-0.144, 0.279],
    [0.189, 0.102],
  ]) {
    bar(x - 0.216, -0.214, x, h, 0.08, 0);
    bar(x + 0.217, -0.214, x, h, 0.08, 0);
  }
  bar(-0.317, -0.234, 0.332, -0.234, 0.051);
  disc(1, 0.169, 0.268, 0.088, 0.236);
});
award('moon_keeper', 'A pale crescent curls around a gold eight-pointed guide star.', 2, 0, ({ disc, star }) => {
  disc(0, -0.036, 0, 0.388, 0.195);
  disc(2, 0.129, 0.096, 0.332, 0.25);
  star(0.169, 0.013, 0.169, 8, 3);
});
award('storm_rider', 'An angular lightning flash joins two copper storm clouds.', 3, 1, ({ disc, bar }) => {
  bar(0.118, 0.444, -0.13, 0.014, 0.128);
  bar(-0.145, 0.012, 0.144, 0.012, 0.113);
  bar(0.123, 0.04, -0.114, -0.421, 0.123);
  for (const s of both) {
    disc(0, 0.24 * s, 0.126 * s, 0.091, 0.197);
    disc(1, 0.348 * s, 0.133 * s, 0.06, 0.205);
  }
});
award(
  'tournament_cup',
  'A gold cup carries a pair of shining handles and one pearl.',
  1,
  4,
  ({ disc, bar, block, rim }) => {
    for (const s of both) rim(3, s * 0.214, 0.128, 0.127, 9, 0.042, 0.188);
    block(0, 0.146, 0.369, 0.304, 3);
    bar(0, -0.023, 0, -0.244, 0.095);
    bar(-0.203, -0.28, 0.196, -0.28, 0.093);
    disc(0, 0, 0.097, 0.087, 0.268);
  },
);
award(
  'bee_keeper',
  'The apiary badge carries a striped bee between two glass wings.',
  0,
  4,
  ({ disc, bar, block }) => {
    for (const s of both) {
      disc(3, s * 0.216, 0.097, 0.144, 0.179);
      disc(0, s * 0.22, -0.089, 0.122, 0.18);
    }
    block(0, -0.061, 0.241, 0.433, 1);
    disc(2, 0, 0.203, 0.123, 0.219);
    for (const h of [-0.181, -0.024]) bar(-0.119, h, 0.119, h, 0.061, 0, 0.258);
  },
);
award('reward_marathon', 'A runner’s golden boot leaves a row of silver speed marks.', 1, 1, ({ bar, block }) => {
  block(-0.113, 0.032, 0.288, 0.466, 3, 0.218);
  block(0.045, -0.16, 0.566, 0.185, 3, -0.076);
  bar(-0.188, -0.274, 0.298, -0.274, 0.044, 0, 0.271);
  for (const h of [0, 0.142, 0.293]) bar(-0.428, h, -0.242, h, 0.041, 0);
});
award('book_master', 'Two engraved pages frame an enamel bookmark.', 1, 3, ({ bar, block }) => {
  for (const s of both) {
    block(0.184 * s, 0.011, 0.342, 0.462, 0, 0.124 * s);
    for (const y of [0, 0.107, 0.214]) bar(s * 0.091, y - 0.071, s * 0.294, y - 0.055, 0.027, 2, 0.258);
  }
  bar(0, -0.24, 0, 0.278, 0.05, 3, 0.26);
});
award('master_baker', 'A scored loaf rises above a warm wheat stalk.', 2, 0, ({ disc, bar, block }) => {
  disc(3, 0, -0.013, 0.302, 0.205, 0.07, 11);
  block(0, -0.152, 0.657, 0.171, 3);
  for (const x of [-0.148, 0, 0.148]) bar(x - 0.047, 0.036, x + 0.01, 0.197, 0.041, 2, 0.269);
  bar(-0.334, -0.271, 0.337, -0.271, 0.047, 0, 0.276);
});
award(
  'city_builder',
  'Three silver towers catch the light in a blue city crest.',
  4,
  2,
  ({ disc, bar, block }) => {
    for (const s of both) {
      block(0.24 * s, -0.048, 0.176, 0.431, 0);
      bar(s * 0.243, -0.144, s * 0.243, 0.068, 0.067, 1, 0.247);
    }
    block(0, 0.041, 0.191, 0.681, 3);
    for (const y of [-0.162, 0, 0.162]) disc(2, 0, y, 0.049, 0.269, 0.052, 6);
    bar(-0.329, -0.311, 0.332, -0.311, 0.063, 0);
  },
);
award(
  'cloud_alchemist',
  'A round glass flask bears a meniscus and two bright bubbles.',
  1,
  3,
  ({ disc, bar, rim }) => {
    rim(0, 0, -0.107, 0.277, 14, 0.057);
    for (const s of both) bar(s * 0.075, 0.132, s * 0.075, 0.312, 0.062, 0);
    bar(-0.129, 0.334, 0.131, 0.334, 0.057, 0);
    disc(3, 0, -0.137, 0.179, 0.219);
    disc(1, 0.062, -0.111, 0.041, 0.275);
    disc(3, 0.225, 0.257, 0.053, 0.234);
  },
);
award('puzzle_solver', 'A golden puzzle tab fits into a field of indigo tiles.', 4, 0, ({ disc, block }) => {
  for (const s of both) for (const t of both) block(s * 0.153, t * 0.153, 0.27, 0.27, s + t === 2 ? 3 : 1);
  disc(3, 0.159, 0.025, 0.079, 0.238);
  disc(0, -0.147, 0.079, 0.053, 0.238);
  disc(1, 0.001, -0.167, 0.071, 0.236);
});
award('beast_tamer', 'Four turquoise pads and a pale claw mark form the beast master’s paw.', 3, 2, ({ disc }) => {
  disc(3, 0, -0.122, 0.197, 0.241);
  for (const s of both) {
    disc(3, s * 0.243, 0.097, 0.086, 0.21);
    disc(0, s * 0.104, 0.241, 0.088, 0.21);
    disc(3, s * 0.122, -0.179, 0.117, 0.223);
  }
});
award(
  'first_mate',
  'Two crossed oars and a tiny blue sail form a regatta badge.',
  0,
  3,
  ({ bar, block, point }) => {
    for (const s of both) {
      bar(0.297 * s, 0.299, -0.322 * s, -0.283, 0.051, 1);
      block(0.271 * s, 0.251, 0.172, 0.108, 0, 0.764 * s);
    }
    block(0, -0.134, 0.458, 0.088, 3);
    bar(0, -0.05, 0, 0.353, 0.042, 0);
    point(0.074, 0.157, 0.137, 3);
  },
);
award('first_signal', 'Concentric blue pulses appear around a white transmission mast.', 1, 1, ({ disc, bar }) => {
  bar(0, -0.367, 0, 0.031, 0.054, 0);
  disc(1, 0, 0.117, 0.094, 0.217);
  for (const s of both) {
    for (const R of [0.218, 0.38])
      all(5, (i) => {
        const a = (i - 2.5) * 0.403;
        bar(s * R * C(a), 0.098 + R * S(a), s * R * C(a + 0.403), 0.098 + R * S(a + 0.403), 0.037, 3);
      });
  }
});
award('pearl_diver', 'A silver pearl rises from a fluted shell with a scalloped edge.', 2, 4, ({ disc, bar }) => {
  all(7, (i) => {
    const a = 0.392 + i * 0.393;
    bar(0, -0.211, 0.406 * C(a), 0.377 * S(a), 0.091, i % 2 === 0 ? 1 : 3);
    disc(3, 0.406 * C(a), 0.377 * S(a), 0.048, 0.229);
  });
  disc(0, 0, -0.092, 0.152, 0.311);
  bar(-0.176, -0.266, 0.176, -0.266, 0.071, 0);
});
award(
  'night_warden',
  'A half-open violet eye keeps watch under a pair of small stars.',
  0,
  1,
  ({ disc, bar, star }) => {
    for (const s of both) for (const t of both) bar(s * 0.429, 0, 0, t * 0.213, 0.061, 0);
    disc(3, 0, 0, 0.157, 0.228);
    disc(2, 0, 0, 0.074, 0.309);
    for (const s of both) star(s * 0.201, 0.281, 0.086, 4, 3);
  },
);
award('canyon_outlaw', 'A brimmed scarlet hat frames two white enamel eyes.', 1, 2, ({ bar, block }) => {
  block(0, 0.073, 0.409, 0.32, 1, -0.158);
  bar(-0.389, 0.038, 0.374, -0.08, 0.091, 3, 0.282);
  for (const s of both) bar(0.056 * s, -0.193, 0.24 * s, -0.144, 0.061, 0);
});
award('swordmaster', 'A single silver sword pierces a three-rung golden chevron.', 3, 1, ({ bar }) => {
  bar(0, -0.397, 0, 0.462, 0.079, 0, 0.296);
  for (const y of [-0.25, -0.106, 0.036]) for (const s of both) bar(0, y, 0.243 * s, y + 0.133, 0.074, 3);
  bar(-0.187, -0.266, 0.184, -0.266, 0.051, 1, 0.333);
});
award('dune_tracker', 'A pair of stepped dunes unfolds under a turquoise sun.', 2, 2, ({ disc, bar }) => {
  disc(3, 0, 0.232, 0.158, 0.199);
  for (const s of both) {
    bar(-0.37 * s, -0.051, -0.146 * s, 0.114, 0.085, 0);
    bar(-0.169 * s, 0.122, 0.344 * s, -0.128, 0.079, 1);
  }
  bar(-0.244, -0.259, 0.247, -0.259, 0.076, 0);
});
award('green_thumb', 'Two fresh leaves and a red bud climb a pale stem.', 0, 4, ({ bar, block, gem }) => {
  bar(0, -0.341, 0, 0.258, 0.049, 0);
  for (const s of both) {
    block(0.164 * s, -0.024, 0.289, 0.157, 1, 0.724 * s);
    bar(0.04 * s, -0.192, 0.284 * s, 0.094, 0.031, 0, 0.262);
  }
  gem(0, 0.252, 0.156, 3);
});
award(
  'seal_breaker',
  'A diagonal golden key with two steps crosses the centre of an open seal.',
  4,
  1,
  ({ disc, bar, rim }) => {
    rim(3, -0.179, 0.168, 0.177, 10, 0.072);
    bar(-0.05, 0.037, 0.303, -0.312, 0.099);
    bar(0.159, -0.186, 0.043, -0.311, 0.074);
    bar(0.298, -0.302, 0.151, -0.412, 0.072);
    disc(0, 0.242, 0.217, 0.057, 0.259);
  },
);
award(
  'master_navigator',
  'A bright compass needle lands on north as the final star glints.',
  2,
  3,
  ({ bar, rim, gem }) => {
    rim(0, 0, 0, 0.348, 16, 0.031);
    for (const s of both) {
      bar(-0.123 * s, 0, 0, 0.433 * s, 0.061, 3);
      bar(0.114 * s, 0, 0, 0.445 * s, 0.062, 3);
      bar(s * 0.141, 0, 0.417 * s, 0, 0.048, 0);
    }
    gem(0, 0, 0.144, 1);
  },
);
