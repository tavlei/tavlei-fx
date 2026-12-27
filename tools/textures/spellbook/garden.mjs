// Woodland spells. Leaves and petals share a curved midrib but are drawn at
// different inclinations and stages of opening, including the folded backs.
import { draw, polar, tau, points, clamp, lerp, ease, cycle, still } from './draw.mjs';
const D = '#1e3246',
  mint = '#9ef482',
  leaf = '#34bf82',
  fir = '#168276',
  light = '#fff6b8',
  pulp = '#ffcd48',
  rose = '#f65372',
  berry = '#a82e63';
function blade(d, P, len, w, colors = [fir, leaf, mint], curl = 0) {
  const xy = (u, side) => P([u * len, side * w * Math.sin(u * Math.PI) * (1.16 - 0.27 * u) + curl * u * u]);
  const edge = (s) => points(11, (_, i) => xy(i / 10, s));
  const whole = [...edge(-1), ...edge(1).reverse()];
  d.polygon(whole, colors[0]);
  d.line(whole, 0.019, D, true);
  d.polygon([...edge(-0.93), ...edge(0).reverse()], colors[1]);
  d.line(
    points(9, (_, i) => xy(0.05 + i * 0.093, 0)),
    0.013,
    colors[2],
  );
}
draw('grove_cap', (d, t) => {
  const bounce = Math.sin(t * 4 * Math.PI) * (1 - t) * 0.16;
  const cap = -0.31 - bounce,
    w = 0.72 - bounce * 0.6;
  const stem = [
    [-0.32, 0.76],
    [-0.22, 0.62],
    [-0.11, 0.05],
    [0.16, 0.05],
    [0.17, 0.45],
    [0.3, 0.75],
    [0, 0.85],
  ];
  d.polygon(stem, '#ffb875');
  d.line(stem, 0.043, D, true);
  d.polygon(
    [
      [-0.27, 0.72],
      [-0.12, 0.32],
      [0.066, 0.35],
      [0.09, 0.78],
      [-0.03, 0.81],
    ],
    light,
  );
  d.oval(0, cap + 0.38, w * 0.95, 0.207, D);
  d.oval(0, cap + 0.382, w * 0.9, 0.178, '#ff9b61');
  for (let i = -4; i < 5; i++)
    d.line(
      [
        [i * 0.14, cap + 0.389],
        [i * 0.055, cap + 0.53],
      ],
      0.022,
      berry,
    );
  const top = points(31, (_, i) => [
    w * Math.cos((i * Math.PI) / 30),
    cap + 0.37 - 0.81 * Math.sin((i * Math.PI) / 30) ** 1.6,
  ]);
  d.polygon(top, rose);
  d.line(top, 0.055, D, true);
  const shade = [...top.slice(0, 10), [0.34, cap + 0.1], [0.14, cap + 0.235], [-w + 0.06, cap + 0.337]];
  d.polygon(shade, berry);
  for (const [x, y, r] of [
    [-0.37, -0.052, 0.127],
    [0.029, -0.26, 0.11],
    [0.35, 0.01, 0.14],
    [-0.075, 0.163, 0.105],
  ]) {
    d.oval(x, cap + y, r, r * 0.82, light);
  }
  d.line(
    [
      [-0.55, cap + 0.1],
      [-0.485, cap + 0.034],
    ],
    0.047,
    '#fff4df',
  );
});
draw(
  'grove_briar',
  (d, t) => {
    const wind = 0.12 * Math.sin(t * tau);
    for (const s of [-1, 1]) {
      const path = points(29, (_, i) => {
        const u = i / 28;
        return [s * (0.17 + 0.31 * Math.sin(u * 7.1 + s * 0.61)) + wind * u, 0.81 - 1.47 * u];
      });
      d.line(path, 0.143, D);
      d.line(path, 0.096, s === 1 ? fir : leaf);
      d.line(path, 0.021, mint);
      for (let i = 4; i <= 28; i += 4) {
        const [x, y] = path[i],
          side = (i / 4) % 2 ? -s : s;
        const P = d.local(x, y, side * 0.06, side, 1);
        const spike = [
          [0, 0.03],
          [0.2, -0.23],
          [0.045, -0.111],
        ].map(P);
        d.polygon(spike, rose);
        d.line(spike, 0.017, D, true);
      }
    }
    d.dot(0.13 + wind * 0.4, 0.045, 0.119, D);
    d.dot(0.13 + wind * 0.4, 0.045, 0.09, rose);
    d.dot(0.16 + wind * 0.4, 0.021, 0.031, light);
  },
  { ...cycle },
);
draw('grove_frond', (d, t) => {
  const curl = 0.1 * Math.sin(t * tau);
  const path = points(30, (_, i) => {
    let u = i / 29;
    return [Math.sin(u * 6) * 0.107 + u * curl, 0.84 - u * 1.52];
  });
  const n = Math.max(2, Math.round(30 * ease(t / 0.8)));
  d.line(path.slice(0, n), 0.095, D);
  d.line(path.slice(0, n), 0.055, leaf);
  for (let i = 1; i <= 7; i++) {
    let g = ease((t - 0.071 * i) * 3.04);
    if (g < 0.06) continue;
    const s = i % 2 ? 1 : -1;
    const [x, y] = path[i * 4];
    blade(
      d,
      d.local(x, y, -0.44 * g, s * g, g),
      0.75 - i * 0.057,
      0.169 - i * 0.009,
      [fir, i % 3 ? mint : leaf, light],
      -0.056,
    );
  }
});
draw('grove_crocus', (d, t) => {
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 6; i++) {
      const a = tau * ((i + k * 0.5) / 6 + 0.041 * Math.sin(t * Math.PI));
      const P = d.local(0, 0, a);
      const r = (0.86 - k * 0.23) * (0.3 + 0.7 * ease((t - 0.1 * k) * 2.3));
      const edge = points(28, (u) =>
        P([r * (0.46 + 0.54 * Math.cos(tau * u)), 0.243 * Math.sin(tau * u) * (0.36 + ease(t) * 0.64)]),
      );
      d.polygon(edge, k ? '#ffca8e' : rose);
      d.line(edge, 0.024, berry, true);
      d.line([P([0.13, 0]), P([r * 0.77, 0])], 0.028, k ? light : '#ff9866');
    }
  }
  d.dot(0, 0, 0.26, berry);
  d.dot(0, 0, 0.21, pulp);
  for (const pt of points(7, (u) => polar(tau * u, 0.124))) d.dot(...pt, 0.042, light);
});
draw(
  'grove_lily',
  (d, t) => {
    const a = tau * t,
      rot = 0.1 * Math.sin(a);
    const rim = points(70, (u) => polar(0.15 + rot + 5.85 * u, 0.8 + 0.048 * Math.sin(u * 52)));
    d.polygon([[0, 0], ...rim], fir);
    d.line([[0, 0], ...rim], 0.05, D, true);
    for (let i = 1; i < 10; i++) {
      const P = d.local(0, 0, 0.1 + i * 0.57 + rot);
      d.polygon(
        [
          [0.15, 0],
          [0.66, -0.11],
          [0.75, 0.06],
          [0.54, 0.09],
        ].map(P),
        leaf,
      );
    }
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 7; i++) {
        const P = d.local(-0.15, -0.062, (i * tau) / 7 + k * 0.39 + 0.031 * Math.sin(a));
        blade(
          d,
          P,
          0.466 - k * 0.14 + 0.018 * Math.cos(a),
          0.123 - k * 0.021,
          k ? ['#ffafc3', light, '#fff7ea'] : [berry, rose, '#ffdac6'],
        );
      }
    d.dot(-0.15, -0.062, 0.113, pulp);
    d.dot(-0.19, -0.099, 0.047, light);
    for (const [x, y] of [
      [0.36, -0.411],
      [0.49, -0.371],
      [0.46, 0.3],
    ]) {
      d.dot(x, y, 0.056, '#00757c');
      d.dot(x - 0.012, y - 0.017, 0.034, '#cbfff8');
    }
  },
  cycle,
);
draw(
  'grove_moth',
  (d, t) => {
    const s = Math.sin(t * tau),
      span = 0.17 + 0.83 * (0.5 + 0.5 * s);
    for (const dir of [-1, 1]) {
      const P = d.local(0, 0, 0.117 * s * dir, span * dir, 1);
      for (const k of [1, -1]) {
        const wing = (
          k === 1
            ? [
                [0.05, 0],
                [0.49, 0.01],
                [0.764, 0.182],
                [0.65, 0.504],
                [0.416, 0.64],
                [0.225, 0.55],
                [0.121, 0.27],
              ]
            : [
                [0.05, 0.12],
                [0.073, -0.164],
                [0.38, -0.516],
                [0.819, -0.73],
                [0.895, -0.497],
                [0.72, -0.071],
                [0.46, 0.066],
              ]
        ).map(P);
        d.polygon(wing, D);
        const center = P([0.37, k * 0.25]);
        d.polygon(
          wing.map(([x, y]) => [lerp(x, center[0], 0.18), lerp(y, center[1], 0.18)]),
          k === 1 ? rose : '#ff9344',
        );
        d.line([P([0.1, 0.016]), P([0.67, k * 0.22])], 0.029, berry);
        d.dot(...P([0.522, k * 0.31]), span * 0.11, D);
        d.dot(...P([0.522, k * 0.31]), span * 0.067, light);
      }
      d.line(
        [
          [0, -0.29],
          [dir * 0.143, -0.487],
          [dir * 0.21, -0.51],
        ],
        0.035,
        D,
      );
    }
    d.oval(0, 0, 0.077, 0.383, D);
    d.oval(-0.006, -0.02, 0.038, 0.25, pulp);
    d.dot(0, -0.309, 0.112, D);
  },
  { ...cycle, size: 128 },
);
draw(
  'grove_parachute',
  (d, t) => {
    const x = 0.21 * Math.sin(tau * t);
    d.line(
      [
        [x, -0.14],
        [0, 0.39],
        [-x, 0.66],
      ],
      0.045,
      D,
    );
    d.oval(-x, 0.63, 0.092, 0.181, berry);
    d.oval(-x - 0.011, 0.62, 0.048, 0.12, pulp);
    for (let i = -6; i <= 6; i++) {
      const pos = polar(-tau / 4 + i * 0.29, 0.5 + 0.048 * Math.cos(tau * t + i), x, -0.182);
      d.line([[x, -0.14], pos], 0.025, '#ffb94c');
      d.dot(...pos, 0.086, '#da8c45');
      d.dot(...pos, 0.061, light);
    }
    d.dot(x, -0.15, 0.089, light);
  },
  { ...cycle, size: 112 },
);
function splitSeed(d, t) {
  const g = ease((t - 0.13) * 2.35);
  for (const s of [-1, 1]) {
    let P = d.local(s * g * 0.23, g * 0.33, g * s * 0.554, s, 1);
    let half = [
      [0, -0.74],
      [0.36, -0.23],
      [0.432, 0.147],
      [0.284, 0.496],
      [0.111, 0.561],
      [0, 0.536],
    ].map(P);
    d.polygon(half, s === 1 ? '#99514a' : '#de824e');
    d.line(half, 0.04, D, true);
    d.line(
      [
        [0.13, -0.342],
        [0.256, 0.085],
        [0.183, 0.291],
      ].map(P),
      0.062,
      pulp,
    );
  }
  if (g > 0.1) {
    const crown = [0.01, -0.61 * g];
    d.line([[0, 0.47], crown], 0.064, D);
    d.line([[0, 0.47], crown], 0.045, leaf);
    for (const s of [-1, 1]) blade(d, d.local(...crown, -s * 0.22, g * s, g), 0.628, 0.177);
  }
}
draw('grove_husk', splitSeed);
draw('grove_nut', splitSeed, still);
draw(
  'grove_barb',
  (d) => {
    const shape = [
      [-0.26, 0.59],
      [-0.31, 0.167],
      [-0.163, -0.21],
      [0.35, -0.878],
      [0.175, 0.016],
      [0.344, 0.62],
      [0.019, 0.414],
    ];
    d.polygon(shape, berry);
    d.line(shape, 0.061, D, true);
    d.polygon(
      [
        [-0.26, 0.37],
        [-0.217, 0.1],
        [0.305, -0.736],
        [0.004, 0.17],
      ],
      rose,
    );
    d.polygon(
      [
        [-0.174, 0.087],
        [0.285, -0.71],
        [-0.037, -0.004],
      ],
      '#ffca8c',
    );
    d.line(
      [
        [-0.26, 0.6],
        [0.02, 0.418],
        [0.338, 0.604],
      ],
      0.103,
      leaf,
    );
  },
  still,
);
draw(
  'grove_pod',
  (d, t) => {
    const a = tau * t;
    for (let i = 0; i < 3; i++) {
      const P = d.local(0, 0, a + (i * tau) / 3);
      blade(d, P, 0.892, 0.224, [fir, leaf, '#d5fc92'], 0.17);
    }
    d.dot(0, 0, 0.377, D);
    d.dot(0, 0, 0.322, '#ad4549');
    d.dot(-0.033, -0.048, 0.272, '#ff9e42');
    d.dot(-0.079, -0.122, 0.146, pulp);
    d.dot(-0.095, -0.151, 0.068, light);
  },
  cycle,
);
draw(
  'grove_leaf',
  (d, t) => {
    const a = tau * t;
    blade(
      d,
      d.local(-0.761, 0.076, 0.14 * Math.sin(a), 1, 0.39 + 0.61 * (0.5 + 0.5 * Math.sin(a))),
      1.53,
      0.406,
      [fir, mint, light],
      -0.12,
    );
  },
  { ...cycle, size: 100 },
);
