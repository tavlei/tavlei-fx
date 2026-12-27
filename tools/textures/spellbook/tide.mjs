// Salt water in cross section. The same aquamarine bands follow the curl,
// the spray and the 3D skirts without requiring additive blending.
import { draw, polar, tau, points, lerp, clamp, ease, cycle, still } from './draw.mjs';
const abyss = '#082c50',
  marine = '#105b9d',
  sea = '#0a9fc5',
  mint = '#34e1d0',
  sky = '#92fbf3',
  foam = '#f6fff7',
  gold = '#ffaf55',
  coral = '#fd675c',
  wine = '#b03664',
  pink = '#ff99a1';
const trim = (d, p, c, w = 0.031, edge = abyss) => {
  d.polygon(p, c);
  d.line(p, w, edge, true);
};
const oval = (d, x, y, w, h, ink) => {
  d.oval(x, y, w, h, abyss);
  d.oval(x, y, w * 0.9, h * 0.91, ink);
};
function pearl(d, x, y, r) {
  d.dot(x, y, r, abyss);
  d.dot(x, y, r * 0.914, '#9185db');
  d.dot(x - r * 0.124, y - r * 0.139, r * 0.766, '#87eaea');
  d.dot(x - r * 0.218, y - r * 0.251, r * 0.56, '#ffd7e3');
  d.dot(x - r * 0.317, y - r * 0.386, r * 0.295, foam);
  d.star(x + 0.55 * r, y - 0.56 * r, r * 0.393, 4, foam);
}
draw('tide_pearl', (d) => pearl(d, 0, 0, 0.844), still);
draw(
  'tide_drop',
  (d) => {
    const p = [
      [0, -0.847],
      [-0.512, -0.034],
      [-0.552, 0.284],
      [-0.336, 0.645],
      [0, 0.765],
      [0.369, 0.627],
      [0.54, 0.283],
      [0.477, -0.022],
    ];
    trim(d, p, sea, 0.04, marine);
    d.oval(-0.119, 0.179, 0.332, 0.388, mint);
    d.oval(-0.201, 0.072, 0.134, 0.188, foam);
    d.dot(0.219, 0.429, 0.091, sky);
  },
  { ...still, size: 104 },
);
draw(
  'tide_lace',
  (d, t) => {
    const a = tau * t;
    for (let k = 0; k < 2; k++) {
      const path = points(98, (u) => {
        const theta = tau * u;
        const r = (k ? 0.66 : 0.813) + Math.sin(theta * 9 - a) * 0.028 + 0.023 * Math.cos(theta * 6 + 2 * a);
        return polar(theta, r);
      });
      d.line(path, k ? 0.072 : 0.13, marine, true);
      d.line(path, k ? 0.032 : 0.084, k ? mint : sky, true);
    }
    for (let i = 0; i < 18; i++) {
      const b = (i * tau) / 18 + a / 9;
      const [x, y] = polar(b, 0.81 + 0.04 * Math.cos(b * 9 - a));
      d.dot(x, y, 0.051, foam);
    }
  },
  cycle,
);
draw('tide_wash', (d, t) => {
  const g = Math.sin(Math.PI * (0.145 + 0.825 * t));
  const swell = points(23, (_, i) => {
    const a = (Math.PI * i) / 22;
    return [0.837 * Math.cos(a), 0.538 - g * (0.57 + 0.273 * Math.cos(a * 8 + t * 6)) * Math.sin(a)];
  });
  trim(d, swell, marine);
  for (let i = 0; i < 8; i++) {
    let a = (Math.PI * i) / 7;
    const x = -0.689 + i * 0.197,
      y = 0.52 - g * (0.543 + 0.67 * Math.abs(Math.sin(a * 2))) - 0.111 * Math.sin(i * 3 + t * 4);
    d.line(
      [
        [x * 0.76, 0.392],
        [x, y],
      ],
      0.139,
      sea,
    );
    d.line(
      [
        [x * 0.76, 0.396],
        [x + 0.079 * Math.sin(a), y],
      ],
      0.083,
      sky,
    );
    d.dot(x, y, 0.133 * g + 0.029, foam);
  }
  d.oval(0, 0.503, 0.818, 0.184, sea);
  d.oval(0, 0.498, 0.63, 0.117, mint);
  d.line(
    [
      [-0.59, 0.47],
      [0, 0.41],
      [0.6, 0.463],
    ],
    0.047,
    foam,
  );
});
draw('tide_crest', (d, t) => {
  const p = ease(t * 0.94);
  const outer = points(39, (_, i) => {
    let u = i / 38,
      a = 3.051 + u * (3.49 + 1.95 * p);
    const r = lerp(0.884, 0.191, u * u);
    return [0.074 + r * Math.cos(a), 0.08 + r * Math.sin(a)];
  });
  const path = [
    [-0.9, 0.59],
    ...outer,
    [0.286, 0.114],
    [0.32, -0.128],
    [0.126, -0.26],
    [-0.056, -0.162],
    [-0.14, 0.01],
    [0.03, 0.354],
    [0.403, 0.496],
    [0.844, 0.48],
    [0.756, 0.648],
    [0.06, 0.742],
    [-0.58, 0.681],
  ];
  trim(d, path, marine);
  const inner = outer.map(([x, y]) => [0.74 * x + 0.04, 0.71 * y + 0.132]).reverse();
  d.polygon([...outer, ...inner], mint);
  d.line(outer, 0.063, sky);
  d.line(inner.slice(6, 29), 0.04, sea);
  for (let i = 16; i < 39; i += 3) {
    const [x, y] = outer[i];
    d.dot(x, y, 0.036 + 0.051 * (0.5 + 0.5 * Math.cos(i + t * 7)), foam);
  }
  for (let i = 0; i < 3; i++) {
    d.arc(0.278, 0.106, 0.633 - i * 0.091, 2.37, 3.94, 0.022, i ? sky : foam);
  }
});
draw(
  'tide_veil',
  (d) => {
    for (const [k, color] of [marine, sea, mint, sky, foam].entries()) {
      const line = points(97, (_, i) => {
        const a = (tau * i) / 96;
        return [-1 + i / 48, 0.83 - k * 0.319 + Math.sin(5 * a + k * 0.72) * 0.13 + Math.cos(12 * a) * 0.042];
      });
      d.polygon([[-1, -1], [1, -1], ...line.reverse()], color);
    }
    for (let i = 0; i < 21; i++) {
      d.dot(Math.sin(i * 4.913), -0.38 + Math.cos(i * 5.625) * 0.32, 0.022 + (i % 4) * 0.013, foam);
    }
  },
  { ...still, size: 192 },
);
draw('tide_flukes', (d, t) => {
  const s = 0.3 + 0.7 * Math.sin(0.26 + t * 2.51);
  const dy = 0.131 * Math.cos(t * 5.26);
  for (const side of [-1, 1]) {
    const P = d.local(0, dy, side * 0.074 * Math.sin(t * 6), side * s, 1);
    const tail = [
      [0, 0.711],
      [0.146, 0.583],
      [0.177, 0.208],
      [0.569, 0.086],
      [0.791, -0.173],
      [0.885, -0.608],
      [0.547, -0.419],
      [0.219, -0.417],
      [0, -0.194],
    ].map(P);
    trim(d, tail, abyss, 0.037, abyss);
    d.polygon(
      [
        [0, 0.592],
        [0.096, 0.237],
        [0.323, 0.044],
        [0.68, -0.134],
        [0.802, -0.443],
        [0.37, -0.276],
        [0.118, -0.159],
      ].map(P),
      marine,
    );
    d.line(
      [
        [0.12, 0.064],
        [0.391, -0.093],
        [0.638, -0.182],
      ].map(P),
      0.034,
      sky,
    );
    for (let i = 1; i <= 3; i++) d.dot(...P([0.03 + i * 0.126, -0.127 - i * 0.034]), 0.027, foam);
  }
});
draw(
  'tide_jelly',
  (d, t) => {
    const a = t * tau,
      k = Math.sin(a),
      r = 0.559 + 0.087 * k;
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.12;
      const path = points(19, (_, j) => {
        const u = j / 18;
        return [x + 0.083 * Math.cos(5 * u + a + i * 0.63) * u, -0.116 + u * (0.892 - Math.abs(i) * 0.094)];
      });
      d.line(path, 0.077, marine);
      d.line(path, 0.038, i % 2 ? pink : mint);
      d.dot(...path[18], 0.044, i % 2 ? foam : gold);
    }
    const bell = points(32, (_, i) => [
      r * Math.cos((i * Math.PI) / 31),
      -0.073 - (0.599 - 0.084 * k) * Math.sin((i * Math.PI) / 31),
    ]);
    trim(d, bell, '#9967dc', 0.053);
    d.oval(-0.081, -0.344, r * 0.569, 0.189, '#ff93c5');
    for (let i = -3; i <= 3; i++) {
      d.dot(i * r * 0.264, -0.082 + Math.sin(i + a) * 0.033, 0.107, marine);
      d.dot(i * r * 0.264, -0.086 + Math.sin(i + a) * 0.033, 0.079, i % 2 ? mint : sky);
    }
    d.oval(-0.187, -0.416, 0.094, 0.053, foam);
    d.dot(-0.051, -0.49, 0.04, foam);
  },
  cycle,
);
draw(
  'tide_urchin',
  (d, t) => {
    const a = t * tau;
    d.star(0, 0, 0.746 + 0.059 * Math.sin(a), 17, abyss, a, 0.67);
    d.star(0, 0, 0.671 + 0.059 * Math.sin(a), 17, coral, a, 0.734);
    oval(d, 0, 0.014, 0.552, 0.513, gold);
    d.oval(0.088, 0.17, 0.437, 0.243, '#ffe493');
    for (const x of [-0.15, 0.268]) {
      d.dot(x, -0.067, 0.14, abyss);
      d.dot(x + 0.046, -0.126, 0.051, foam);
    }
    d.oval(0.069, 0.181, 0.14, 0.113, wine);
    d.oval(0.069, 0.179, 0.081, 0.067, abyss);
    d.oval(-0.333, 0.167, 0.082, 0.049, coral);
    d.oval(0.422, 0.143, 0.076, 0.046, coral);
  },
  cycle,
);
draw(
  'tide_koi',
  (d, t) => {
    const a = tau * t;
    const center = (u) => [0.677 - u * 1.218, u * u * 0.215 * Math.cos(a - u * 3)];
    const path = (s) =>
      points(33, (_, i) => {
        const u = i / 32,
          [x, y] = center(u);
        return [x, y + s * 0.247 * Math.sin(Math.PI * Math.sqrt(u)) ** 0.72];
      });
    for (const s of [-1, 1]) {
      const [x, y] = center(1),
        P = d.local(x, y, 0, 1, s);
      trim(
        d,
        [
          [0.084, -0.081],
          [-0.372, 0.261 + 0.07 * s * Math.sin(a)],
          [-0.229, -0.018],
          [0.039, -0.164],
        ].map(P),
        coral,
      );
      const fin = [
        [0.287, 0.114],
        [0.013, 0.416],
        [-0.148, 0.377],
        [-0.058, 0.128],
      ].map(([u, v]) => [u, v * s]);
      trim(d, fin, gold);
      d.line([fin[0], fin[2]], 0.021, coral);
    }
    const body = [...path(1), ...path(-1).reverse()];
    trim(d, body, foam, 0.035);
    for (const [u, r] of [
      [0.271, 0.158],
      [0.506, 0.112],
      [0.73, 0.079],
    ]) {
      const p = center(u);
      d.dot(...p, r, coral);
    }
    d.dot(0.082, 0.057, 0.104, abyss);
    for (const s of [-1, 1]) d.dot(0.509, s * 0.092, 0.044, abyss);
  },
  cycle,
);
draw(
  'tide_coral',
  (d, t) => {
    const pulse = 0.068 * Math.cos(tau * t);
    const branch = (p, w, c) => {
      d.line(p, w, abyss);
      d.line(p, w * 0.784, c);
      d.line(p, w * 0.26, gold);
    };
    branch(
      [
        [0, 0.803],
        [-0.063, 0.477],
        [0.059, 0.026],
        [0, -0.394],
        [pulse, -0.772],
      ],
      0.185,
      coral,
    );
    for (const s of [-1, 1]) {
      branch(
        [
          [0, 0.473],
          [s * 0.45, 0.302],
          [s * 0.545 + pulse, -0.214],
          [s * 0.735 + pulse, -0.413],
        ],
        0.154,
        coral,
      );
      branch(
        [
          [s * 0.483, 0.061],
          [s * 0.273, -0.059],
          [s * 0.229 + pulse, -0.237],
        ],
        0.125,
        pink,
      );
      branch(
        [
          [s * 0.598 + pulse, -0.262],
          [s * 0.493 + pulse, -0.459],
          [s * 0.57 + pulse, -0.66],
        ],
        0.127,
        wine,
      );
    }
    branch(
      [
        [0, -0.213],
        [0.247 + pulse, -0.388],
        [0.224 + pulse, -0.593],
      ],
      0.124,
      coral,
    );
  },
  cycle,
);
draw('tide_shell', (d, t) => {
  const g = 0.472 + 0.528 * ease(t * 1.409);
  for (let i = -3; i <= 3; i++) {
    const P = d.local(0, 0.566, i * 0.37 * g);
    const h = 1.3 - Math.abs(i) * 0.129;
    const p = points(23, (u) => P([0.221 * Math.sin(tau * u), -h * (0.49 + 0.51 * Math.cos(tau * u))]));
    trim(d, p, i % 2 ? pink : coral, 0.034, wine);
    d.line(
      [
        [0, -0.076],
        [0, -h * 0.86],
      ].map(P),
      0.046,
      i % 2 ? foam : gold,
    );
  }
  d.oval(0, 0.564, 0.441, 0.116, abyss);
  d.oval(0, 0.531, 0.382, 0.086, coral);
  pearl(d, 0, 0.313, 0.219);
});
draw(
  'tide_anchor',
  (d) => {
    d.dot(0, -0.664, 0.218, abyss);
    d.dot(0, -0.664, 0.118, null);
    for (const [w, c] of [
      [0.211, abyss],
      [0.115, marine],
    ]) {
      d.line(
        [
          [0, -0.485],
          [0, 0.731],
        ],
        w,
        c,
      );
      d.line(
        [
          [-0.422, -0.28],
          [0.422, -0.28],
        ],
        w,
        c,
      );
      d.arc(0, 0.053, 0.24, Math.PI - 0.24, w, c);
    }
    d.line(
      [
        [-0.032, -0.431],
        [-0.032, 0.6],
      ],
      0.033,
      sky,
    );
    for (const s of [-1, 1]) {
      const P = d.local(0, 0, 0, s, 1);
      trim(
        d,
        [
          [0.411, 0.267],
          [0.744, -0.076],
          [0.875, 0.367],
        ].map(P),
        gold,
        0.054,
        abyss,
      );
      d.dot(s * 0.426, -0.264, 0.089, gold);
    }
  },
  still,
);
draw(
  'tide_starfish',
  (d, t) => {
    const a = (t * tau) / 5;
    d.star(0, 0, 0.879, 5, wine, a, 0.49);
    d.star(0, 0, 0.791, 5, coral, a, 0.49);
    for (let i = 0; i < 5; i++) {
      const b = a + (tau * i) / 5;
      d.line([[0, 0], polar(b, 0.61)], 0.046, gold);
      for (let j = 1; j < 4; j++) d.dot(...polar(b, 0.154 * j + 0.115), 0.072 - j * 0.009, foam);
    }
    d.dot(0, 0, 0.126, gold);
  },
  { ...cycle, size: 128 },
);
