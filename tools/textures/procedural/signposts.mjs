// Sixteen looping poses of each wayfinding symbol. The camera-facing
// badge has a contrasting edge, a moving specular rim and a cut-out tail.
// node tools/textures/procedural/signposts.mjs [--check]
import { generator, clamp, segment, sdBox, mix } from './mask.mjs';
const mask = generator(import.meta.url);
const { abs, cos: C, sin: S, PI, max, min, floor, ceil, sqrt, hypot } = Math;
const tau = 2 * PI,
  side = 192,
  N = 16;
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i * tau) / n));
const pair = [-1, 1];
const at = (a, r, c = 0, y = 0) => [c + r * C(a), y + r * S(a)];
const point = (x, y, a, u, v) => [x + C(a) * u - S(a) * v, y + S(a) * u + C(a) * v];
function badge(key, title, colour, base, make) {
  const ramp = ['0f1327', '20233b', colour[0], colour[1], colour[2], 'fff9d8'].map((h) =>
    [0, 2, 4].map((j) => parseInt(h.slice(j, j + 2), 16) / 255),
  );
  const sheets = each(N, (i, a) => {
    const values = new Float32Array(side * side),
      coverage = new Float32Array(side * side);
    function fill(v, l, b, r, t, distance) {
      const t0 = max(0, floor(((100 - t) * side) / 200) - 1),
        t1 = min(side, ceil(((100 - b) * side) / 200) + 1);
      const x0 = max(0, floor(((100 + l) * side) / 200) - 1),
        x1 = min(side, ceil(((100 + r) * side) / 200) + 1);
      for (let j = t0; j < t1; j++)
        for (let k = x0; k < x1; k++) {
          const x = ((k + 0.5) * 200) / side - 100,
            y = 100 - ((j + 0.5) * 200) / side,
            q = j * side + k;
          const c = clamp(0.5 - (distance(x, y) * side) / 200);
          if (c <= 0) continue;
          const u = typeof v === 'function' ? v(x, y) : v;
          values[q] = coverage[q] > 0 ? mix(values[q], u / 5, c) : u / 5;
          coverage[q] = c + coverage[q] * (1 - c);
        }
    }
    const dot = (v, x, y, r, h = r) =>
      fill(v, x - r, y - h, x + r, y + h, (u, w) => (hypot((u - x) / r, (w - y) / h) - 1) * min(r, h));
    const box = (v, x, y, w, h, r = 0) =>
      fill(v, x - w, y - h, x + w, y + h, (u, z) => sdBox(u - x, z - y, w, h, r));
    const rod = (v, x, y, b, c, r) =>
      fill(v, min(x, b) - r, min(y, c) - r, max(x, b) + r, max(y, c) + r, (u, z) => segment(u, z, x, y, b, c) - r);
    const line = (v, w, ...pts) => pts.slice(1).forEach(([x, y], j) => rod(v, x, y, ...pts[j], w));
    function poly(v, ...pts) {
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      fill(v, min(...xs), min(...ys), max(...xs), max(...ys), (x, y) => {
        let d = Infinity,
          inside = false;
        for (let j = 0, k = pts.length - 1; j < pts.length; k = j++) {
          const [u, w] = pts[k],
            [r, s] = pts[j];
          if (s > y !== w > y && x < ((u - r) * (y - s)) / (w - s) + r) inside = !inside;
          d = min(d, segment(x, y, u, w, r, s));
        }
        return inside ? -d : d;
      });
    }
    const gem = (v, x, y, r, h = r) => poly(v, [x - r, y], [x, y + h], [x + r, y], [x, y - h]);
    const star = (v, x, y, r, points = 4, angle = PI * 0.5) =>
      poly(v, ...each(points * 2, (j, t) => at(t + angle, j % 2 ? r * 0.36 : r, x, y)));
    const arc = (v, x, y, r, lo, hi, w, h = r) =>
      line(v, w, ...each(21, (j) => [x + r * C(mix(lo, hi, j / 20)), y + h * S(mix(lo, hi, j / 20))]));
    const sweep = (x, y) => 2.746 + (1.014 * y) / 86 + 0.997 * max(0, (x * C(a) + y * S(a)) / 64) ** 5;
    const tile = (v, r, dy) => {
      if (base === 'square') box(v, 0, dy + 9, r * 0.858, r * 0.819, r * 0.239);
      if (base === 'round') dot(v, 0, dy + 9, r * 0.922);
      if (base === 'hex') poly(v, ...each(6, (_, b) => at(b + PI * 0.5, r, 0.01, dy + 9)));
      if (base === 'shield')
        poly(
          v,
          [-r * 0.821, dy + 0.794 * r],
          [0, dy + r * 0.96],
          [r * 0.821, dy + 0.794 * r],
          [r * 0.764, dy - 0.264 * r],
          [0, dy - 0.84 * r],
          [-r * 0.764, dy - 0.264 * r],
        );
      if (base === 'octagon') poly(v, ...each(8, (_, b) => at(b + PI * 0.125, r * 0.976, 0, dy + 9)));
    };
    gem(0.04, 0, -58, 28, 31);
    tile(0.08, 82, -3);
    gem(3.62, 0, -55, 22, 27);
    tile(sweep, 77, 0);
    gem(0.832, 0, -54, 13, 16);
    tile((x, y) => 0.734 + 0.448 * S(y * 0.02) + 0.164 * C(x * 0.042 + a), 69, 0);
    gem(4.819, 0, -69 + 1.66 * S(a), 4.7, 6.082);
    make({ dot, box, rod, line, poly, gem, star, arc }, a, i);
    return { values, coverage };
  });
  mask(
    'signpost_' + key,
    title,
    (x, y, i) => {
      // The generator supplies y increasing downwards.
      const j = floor((1 + y) * 0.5 * side) * side + floor((1 + x) * 0.5 * side);
      return [sheets[i].coverage[j], sheets[i].values[j]];
    },
    {
      side,
      cols: 4,
      rows: 4,
      samples: 1,
      palette: (u) => {
        const q = min(4, floor(u * 5));
        return ramp[q].map((v, j) => mix(v, ramp[q + 1][j], u * 5 - q));
      },
    },
  );
}
const gold = ['994323', 'ec8726', 'ffd873'],
  leaf = ['105647', '2ebb7d', '9afeaa'],
  ruby = ['892339', 'f44953', 'ffb17b'],
  aqua = ['143c79', '2a94ea', '62eee7'],
  iris = ['482b94', 'a24cf7', 'efb4fd'],
  honey = ['8e4125', 'da9d40', 'ffe895'];
badge(
  'shop',
  'A striped awning with a shop bell that swings above a counter',
  gold,
  'square',
  ({ box, line, dot, poly }, a) => {
    box(3.68, 0, -24, 35, 5, 2);
    pair.forEach((s) => box(3.177, s * 29, -1, 3, 21));
    poly(4, [-41, 19], [-31, 42], [31, 42], [41, 19]);
    each(5, (i) => {
      const x = (i - 2) * 16,
        c = i % 2 ? 5 : 3;
      poly(c, [x - 8, 20], [x * 0.79 - 6, 41], [x * 0.79 + 6, 41], [x + 8, 20]);
      dot(c, x, 18 + 1.3 * S(a + i), 8, 9);
    });
    const x = 8 * S(a);
    line(5, 1.83, [0, 16], [x, 6]);
    dot(4, x, -3, 9.2, 10.4);
    box(5, x, -11, 12, 2, 2);
    dot(3, x, -14, 3);
  },
);
badge(
  'lock',
  'The shackle rises, rotates to one side and clicks shut again',
  honey,
  'round',
  ({ arc, dot, box, poly }, a) => {
    const t = (1 - C(a)) * 0.5;
    arc(4.95, -9 * t, 24 + 11 * t, 19 - 9 * t, 0, PI, 4.65, 16);
    box(5, -19, 17, 4.6, 14, 4.58);
    box(5, 19 - 18 * t, 21 + 14 * t, 4.6, 9, 3);
    box(2, 0, -3, 33, 24, 7);
    box(3.9, 0, 0, 32, 22, 6);
    box(4.64, 0, 16, 28, 2, 1);
    dot(0, 0, 2, 7.56);
    poly(0.08, [-4, 3], [4, 3], [6, -14], [-6, -14]);
  },
);
badge(
  'anvil',
  'A hammer falls on an anvil and throws three bright chips',
  gold,
  'octagon',
  ({ box, line, poly, star }, a) => {
    poly(3.649, [-42, 3], [29, 3], [27, -9], [15, -15], [22, -27], [-22, -27], [-14, -12], [-29, -9]);
    line(5, 2.5, [-41, 4], [28, 4]);
    box(4.233, 0, -27, 26, 3, 2);
    const t = (1 + C(a)) * 0.5;
    const pos = (x, y) => point(30, 27, -0.27 + 0.78 * t, x, y);
    line(3.27, 4.61, pos(-34, 0), pos(8, 0));
    poly(
      4.88,
      ...[
        [-46, -10],
        [-29, -10],
        [-29, 13],
        [-47, 13],
      ].map((p) => pos(...p)),
    );
    if (t > 0.71) each(3, (i) => star(5, -18 + i * 13, 13 + 10 * (i % 2), 3 + 7 * t));
  },
);
badge('inn', 'A silver moon with three twinkling stars over a bed', iris, 'square', ({ dot, box, star }, a) => {
  dot(4.83, -10, 29, 17.7);
  dot(1.12, -3, 35, 16);
  each(3, (j) => star(j === 1 ? 5 : 3.97, 9 + j * 12, 21 + (j % 2) * 12, 4.6 + 3 * S(a + 2 * j)));
  box(3.08, 0, -12, 37, 6, 2);
  box(4.1, 8, -3, 28, 9, 4);
  box(5, -28, -3, 8, 6, 3);
  pair.forEach((s) => box(3.66, s * 36, -11, 3, 15, 2));
});
badge(
  'talk',
  'Two dialogue balloons with an animated typing indicator',
  aqua,
  'round',
  ({ box, dot, poly }, a) => {
    box(3.456, 13, -4, 28, 18, 8);
    poly(3.456, [11, -18], [32, -32], [30, -16]);
    box(0.764, -8, 16, 37, 23, 12);
    box(4.945, -9, 17, 34, 20, 10);
    poly(4.945, [-33, 2], [-30, -16], [-10, 4]);
    each(3, (i) => dot(1.3, -25 + i * 16, 15 + 4.1 * S(a - 1.49 * i), 4.11 + 0.94 * C(a - 1.49 * i)));
  },
);
badge(
  'mine',
  'Steel pick swinging over three exposed ore crystals',
  aqua,
  'hex',
  ({ line, poly, gem, star }, a) => {
    const p = (x, y) => point(-22, -22, 0.45 + 0.39 * (1 + C(a)), x, y);
    line(3.48, 4.54, p(0, 0), p(69, 0));
    poly(
      5,
      ...[
        [47, -27],
        [55, -8],
        [55, 10],
        [46, 24],
        [60, 16],
        [65, 3],
        [61, -15],
      ].map((x) => p(...x)),
    );
    each(3, (i) => gem(2.782 + 0.79 * i, 7 + i * 12, -18 + i * 2, 10, 13 + 7 * (i % 2)));
    star(5, 21, 5, 4.771 + 3.729 * S(a));
  },
);
badge('harvest', 'A ripening ear of grain bending back and forth', leaf, 'shield', ({ line, poly }, a) => {
  const p = (x, y) => point(0, -29, 0.173 * S(a), x, y);
  line(4.08, 2.52, p(0, 0), p(0, 66));
  pair.forEach((s) =>
    each(4, (i) => {
      const y = 7 + 13 * i;
      poly(i % 2 ? 3.68 : 4.739, p(s * 2, y), p(s * 18, y + 3), p(s * 25, y + 16), p(s * 8, y + 13));
    }),
  );
  poly(4.484, p(0, 54), p(-7, 65), p(0, 78), p(8, 65));
});
badge(
  'fishing',
  'A red bobber dips twice into a pair of concentric ripples',
  aqua,
  'round',
  ({ dot, line, arc, box }, a) => {
    each(2, (i) => arc(2.926 + 0.76 * i, 0, -16, 30 + 9 * i + 3 * S(2 * a - i), 0, tau, 2, 7 + 6 * i));
    const y = 5 + 7 * S(a) + 2.8 * C(a * 2);
    line(4.69, 1.77, [0, 44], [0, y + 12]);
    dot(0.67, 0, y, 16, 20);
    dot(5, 0, y, 14, 18);
    box(3.335, 0, y, 14, 6, 1);
    arc(3.94, 0, -12, 23, PI, 2 * PI, 2.3, 4.83);
  },
);
badge(
  'parcel',
  'A tied package with a springy lid and two loops of ribbon',
  ruby,
  'square',
  ({ box, line, arc }, a) => {
    const b = 4.571 * (1 - C(a));
    box(3.222, 0, -6, 30, 21, 4);
    box(4.735, 0, -6, 5.811, 21);
    box(4.088, 0, 13 + b, 36, 6, 3);
    box(5, 0, 14 + b, 6, 6);
    pair.forEach((s) => arc(4.687, s * 10, 25 + b, 10, 0, tau, 3, 7));
    line(5, 2.551, [0, 17 + b], [0, 31 + b]);
  },
);
badge(
  'mail',
  'A folded letter lifting out of an envelope with a wax seal',
  honey,
  'hex',
  ({ box, poly, line, dot }, a) => {
    poly(2.67, [-40, 10], [0, 39], [40, 10], [40, -20], [-40, -20]);
    const y = 11 + 10 * S(a);
    box(5, 0, y, 28, 24, 3);
    each(3, (i) => box(2.82, 0, y + 12 - i * 8, 17, 1.2));
    poly(3.438, [-40, -20], [-40, 13], [0, -8], [40, 13], [40, -20]);
    line(4.46, 2, [-37, -18], [0, -1], [37, -18]);
    dot(2.09, 0, -6, 9);
    dot(4.94, 0, -5, 5);
  },
);
badge('tracks', 'Alternating paw prints across a ranger marker', leaf, 'round', ({ dot, poly }, a) => {
  pair.forEach((s) => {
    const x = s * 18,
      y = 6 + s * 13 + 4 * S(a),
      t = 3.993 + 0.924 * s * C(a);
    dot(t, x, y - 4, 13, 10);
    dot(t, x, y, 9);
    each(4, (i) => {
      const b = 0.213 + i * 0.9;
      dot(t, x + 14 * C(b), y + 7 + 11 * S(b), 4.229, 5.881);
    });
  });
});
badge(
  'watch',
  'An iris turning left then blinking behind its eyelids',
  iris,
  'octagon',
  ({ dot, line, poly, arc }, a) => {
    const z = 0.112 + 0.888 * (1 - max(0, C(a)) ** 6);
    dot(4.863, 0, 9, 37, 21 * z);
    dot(3.13, 14 * S(a), 9, 16 * z, 16 * z);
    dot(0.371, 14 * S(a), 9, 9.583 * z);
    dot(5, 14 * S(a) - 4, 9 + 5 * z, 3.188 * z);
    for (const s of pair)
      line(4.01, 2.671, [-41, 9], [-24, 9 + 17 * s * z], [0, 9 + 25 * s * z], [24, 9 + 17 * s * z], [41, 9]);
    for (const s of pair) line(3.757, 2.087, [0, 10 + 29 * s], [0, 10 + 36 * s]);
  },
);
badge('revive', 'A green heart expanding around a steady cross', leaf, 'round', ({ dot, box, poly }, a) => {
  const r = 16 + 2.36 * (1 + C(a));
  dot(3.52, -r * 0.765, 16, r);
  dot(3.52, r * 0.765, 16, r);
  poly(3.52, [-1.705 * r, 11], [1.705 * r, 11], [0, -r * 1.37]);
  box(5, 0, 9, 17, 4.55, 1.89);
  box(5, 0, 9, 4.55, 17, 1.89);
});
badge(
  'boss',
  'A skull with a horned crown and narrowing eyes',
  ruby,
  'shield',
  ({ dot, line, box, poly, gem }, a) => {
    pair.forEach((s) => {
      poly(3.9, [s * 19, 19], [s * 35, 30], [s * 39, 44], [s * 42, 14], [s * 24, 2]);
    });
    dot(4.792, 0, 11, 29, 26);
    box(4.64, 0, -13, 19, 13, 6);
    pair.forEach((s) => {
      dot(0.32, s * 12, 9, 10, 9);
      dot(3.275, s * 12, 9, 6, 4 + 2.46 * S(a));
      line(4.935, 3.1, [s * 4, 13], [s * 23, 20]);
      box(0.58, s * 6, -24, 1.74, 7);
    });
    gem(0.82, 0, -5, 4, 6);
  },
);
badge(
  'duel',
  'Two swords crossing and glinting at their intersection',
  ruby,
  'octagon',
  ({ line, poly, gem, star }, a) => {
    for (const s of pair) {
      const p = (x, y) => point(0, 8, -s * (0.554 + 0.251 * (1 + C(a))), x, y);
      line(0.283, 7, p(0, -42), p(0, 41));
      line(3.77, 4, p(0, -42), p(0, -21));
      poly(4.918, p(-6, -21), p(-6, 32), p(0, 46), p(6, 32), p(6, -21));
      line(3.433, 3.681, p(-15, -24), p(15, -24));
      gem(4, ...p(0, -43), 5, 5);
    }
    star(5, 0, 8, 10 + 7 * C(2 * a), 5, a);
  },
);
badge(
  'timer',
  'The last spark moves along a coiled fuse above a round bomb',
  ruby,
  'hex',
  ({ dot, line, poly, star, box }, a) => {
    dot(4.606, -5, 0, 27);
    dot(1.267, -5, -2, 23);
    dot(3.445, -14, 7, 7, 8);
    box(3.814, -4, 25, 10, 5, 2);
    line(4.87, 2.5, [-5, 29], [-2, 39], [12, 42], [24, 33]);
    star(3.963, 24, 33, 13 + 4 * S(2 * a), 7, a);
    dot(5, 23, 34, 5);
  },
);
badge(
  'stairs',
  'A stepping light ascends four stairs toward a stone doorway',
  iris,
  'square',
  ({ dot, box, poly, arc }, a, i) => {
    arc(4.01, 17, 25, 16, 0, PI, 4.5);
    pair.forEach((s) => box(4, 17 + 16 * s, 16, 4.4, 10));
    each(4, (j) => {
      const x = j * 16 - 34,
        y = j * 11 - 21;
      box(2.481 + j * 0.389, x, y + 1, 8, 6.01);
      box(4.949, x, y + 6, 8.1, 1.61);
      if (floor(i / 4) === j) dot(5, x, y + 13 - 2.383 * C(4 * a), 4.479);
    });
  },
);
badge('safety', 'A pair of plated chevrons slide up the face of a shield', aqua, 'shield', ({ poly, line }, a) => {
  poly(4.936, [-36, 31], [0, 42], [36, 31], [28, -9], [0, -30], [-28, -9]);
  poly(2.649, [-28, 27], [0, 34], [28, 27], [21, -6], [0, -22], [-21, -6]);
  each(2, (j) => {
    const y = j * 14 + 4 * S(a) - 6;
    line(4.519 + 0.468 * j, 3.311, [-13, y], [0, y + 9], [13, y]);
  });
});
badge(
  'lift',
  'Counter-moving car and weight on two lift cables',
  honey,
  'square',
  ({ box, line, dot, poly }, a) => {
    pair.forEach((s) => {
      const x = s * 21,
        y = 9 + 20 * s * S(a);
      box(2.908, x, 9, 1.5, 36);
      dot(4.33, x, 42, 4);
      box(3.872, x, y, 14, 14, 3.67);
      poly(0.852, [x - 9, y - 5 * s], [x + 9, y - 5 * s], [x, y + 7 * s]);
    });
  },
);
badge('forge', 'Heat waves above a glowing smelting pot', gold, 'hex', ({ poly, box, line, dot }, a) => {
  poly(2.82, [-38, 8], [38, 8], [24, -24], [-24, -24]);
  box(4.886, 0, 9, 40, 4, 3);
  box(3.968, 0, -24, 26, 2.729, 1);
  each(3, (i) => {
    const x = 17 * (i - 1);
    line(i % 2 ? 5 : 3.87, 2.913, ...each(11, (j) => [x + 3 * S(j * 0.698 - a + i), 17 + j * 2.642]));
    dot(4.428, x, -7, 3.431 + 1.71 * C(a + i));
  });
});
badge(
  'forge_upgrade',
  'A pair of gears rolling into alignment over the upgrade wedge',
  aqua,
  'octagon',
  ({ box, line, dot, rod, poly }, a) => {
    pair.forEach((s) => {
      const x = s * 20,
        y = s * 7 + 18;
      dot(3.725, x, y, 14);
      each(8, (_, b) => line(4.21, 3.419, at(b + a * s, 13, x, y), at(b + a * s, 17, x, y)));
      dot(1.317, x, y, 7.761);
      dot(5, x, y, 3.74);
    });
    const y = -19 + 3.16 * S(a);
    line(4.89, 3.69, [-12, y], [0, y + 8], [12, y]);
  },
);
badge('squad', 'A leader steps forward in front of two companions', leaf, 'hex', ({ dot, box, line }, a) => {
  pair.forEach((s) => {
    const x = s * 25,
      y = 10 + 3 * S(s * a);
    dot(3.316, x, y + 9, 10);
    box(3.18, x, y - 12, 13, 8, 7);
  });
  const y = 5 + 3 * C(a);
  dot(0.93, 0, y + 17, 17);
  dot(4.891, 0, y + 17, 13);
  box(1.368, 0, y - 17, 23, 14, 10);
  box(4.739, 0, y - 16, 18, 10, 8);
  line(3.4, 2.484, [-6, y - 12], [0, y - 19], [6, y - 12]);
});
badge(
  'cart',
  'A mine cart rolling over uneven rails with two bouncing ore chunks',
  honey,
  'square',
  ({ box, poly, gem, dot, line }, a) => {
    const x = 6 * S(a);
    line(3.165, 2.882, [-41, -24], [40, -24]);
    for (const s of pair) {
      dot(4.762, x + s * 16, -13, 8);
      line(0.957, 1.441, at(a, 6, x + 16 * s, -13), at(a + PI, 6, x + 16 * s, -13));
      gem(s === 1 ? 4.17 : 3.659, x + s * 13, 24 + 3 * C(2 * a + s), 11, 14);
    }
    poly(3.415, [x - 33, 21], [x + 33, 21], [x + 22, -6], [x - 22, -6]);
    box(4.966, x, 21, 34, 3, 2);
    line(2.35, 1.87, [x - 15, 6], [x + 15, 6]);
  },
);
badge(
  'map',
  'A folded map, a dotted route and a pulsing destination pin',
  leaf,
  'round',
  ({ poly, line, dot, gem }, a) => {
    each(3, (i) => {
      const x = -36 + i * 24,
        y = i === 1 ? 16 : 3,
        z = i === 1 ? 3 : 16;
      poly(i === 1 ? 3.128 : 4.67, [x, y + 24], [x + 24, z + 24], [x + 24, z - 24], [x, y - 24]);
    });
    each(5, (i) => dot(1.45, -28 + i * 9, 6 + 4 * S(i * 1.72), 2.444));
    const y = 24 + 4 * S(a);
    gem(0.317, 17, y - 7, 10, 17);
    dot(0.317, 17, y, 13);
    dot(3.75, 17, y, 9);
    dot(5, 17, y, 4);
  },
);
