// Carved facets, expanding frost and blowing snow. All shapes are local-space geometry.
import { draw, polar, tau, points, clamp, ease, cycle, still } from './draw.mjs';
const rim = '#192b68',
  cold = '#3564ca',
  blue = '#49bdf2',
  cyan = '#99faff',
  snow = '#eaffff',
  iris = '#8176f3';
const cut = (d, polygon, color, edge = rim, size = 0.026) => {
  d.polygon(polygon, color);
  d.line(polygon, size, edge, true);
};
function dendrite(d, x, y, r, a, t = 1, edge = cold, tip = snow) {
  const g = clamp(0.16 + t * 1.37);
  for (let pass = 0; pass < 2; pass++) {
    const w = r * (pass ? 0.051 : 0.105),
      color = pass ? tip : edge;
    for (let i = 0; i < 6; i++) {
      const P = d.local(x, y, a + (tau * i) / 6, r);
      d.line([P([0, 0]), P([g, 0])], w, color);
      for (const s of [-1, 1])
        for (const level of [0.41, 0.68]) {
          const k = ease((g - level) * 4);
          if (k < 0.01) continue;
          d.line([P([level, 0]), P([level + 0.18 * k, s * 0.199 * k])], w * 0.89, color);
        }
      if (g > 0.74) d.dot(...P([g, 0]), w * 0.79, color);
    }
    d.line(
      points(6, (u) => polar(a + tau * u, r * g * 0.317, x, y)),
      w,
      color,
      true,
    );
  }
  d.disk(x, y, 0.122 * r * g, cyan, 6, a);
}
function spike(d, P, h, w) {
  const head = P([0.118 * w, -h]),
    foot = P([-0.23 * w, 0]);
  const p = [
    [-1, (-h * 0.12) / w],
    [-0.86, (-h * 0.61) / w],
    [0.118, -h / w],
    [0.89, (-h * 0.47) / w],
    [1, 0],
    [-0.19, 0.059],
  ].map(([x, y]) => P([x * w, y * w]));
  cut(d, p, cold);
  d.polygon([p[1], head, foot, p[0]], blue);
  d.polygon([p[1], head, P([-0.31 * w, -h * 0.45])], snow);
  d.polygon([head, p[3], P([0.55 * w, -0.32 * h]), foot], cyan);
  d.polygon([p[3], p[4], foot, P([0.48 * w, -0.22 * h])], iris);
  d.line([p[2], foot], 0.018, snow);
  d.line(p, 0.023, rim, true);
}
// Mesh UVs wrap around the crystal. These bands deliberately meet at the tile boundary.
draw(
  'rime_facets',
  (d) => {
    for (let i = 0; i < 6; i++) {
      const x = -1 + i / 3;
      d.polygon(
        [
          [x, -1],
          [x + 1 / 3, -1],
          [x + 1 / 3, 1],
          [x, 1],
        ],
        [cyan, blue, iris, cold, blue, snow][i],
      );
      d.polygon(
        [
          [x, -1],
          [x + 1 / 3, -1],
          [x + 1 / 3, 0.31],
        ],
        i % 2 ? blue : snow,
      );
      d.polygon(
        [
          [x, 0.87],
          [x + 1 / 3, 0.52],
          [x + 1 / 3, 1],
          [x, 1],
        ],
        i % 2 ? rim : cold,
      );
    }
  },
  { ...still, size: 96 },
);
draw('rime_floe', (d, t) => {
  const a = -0.32;
  const vertices = points(6, (u) => polar(a + tau * u, 0.868));
  cut(d, vertices, cold, rim, 0.054);
  d.disk(0, 0, 0.773, blue, 6, a);
  for (let i = 0; i < 6; i++) {
    const P = d.local(0, 0, a + (i * tau) / 6);
    d.polygon(
      [
        [0.727, 0],
        [0.372, 0.568],
        [0.106, 0.12],
        [0.288, -0.056],
      ].map(P),
      i % 2 ? blue : '#71d4fc',
    );
    const edge = [
      [0.65, -0.131],
      [0.387, -0.173],
      [0.356, 0.023],
      [0, 0],
    ].map(P);
    const k = ease((t - 0.22 - i * 0.056) * 2.97);
    if (k > 0.04) {
      const path = edge.map(([x, y]) => [x * k, y * k]);
      d.line(path, 0.044, cold);
      d.line(path, 0.02, snow);
    }
  }
  const g = ease(t * 2.86);
  d.line([vertices[3], vertices[4], vertices[5]], 0.058, cyan);
  d.disk(0, 0, 0.199 * g, snow, 6, a);
});
draw('rime_spire', (d) => spike(d, d.local(0, 0.817, 0), 1.705, 0.402), still);
draw(
  'rime_chip',
  (d) => {
    const p = [
      [-0.58, 0.56],
      [-0.532, -0.1],
      [0.19, -0.84],
      [0.58, -0.092],
      [0.174, 0.727],
    ];
    cut(d, p, cold);
    d.polygon([p[0], p[1], p[2], [0.015, 0.18]], blue);
    d.polygon([p[2], p[3], [0.016, 0.191]], snow);
    d.polygon([p[0], [0.016, 0.191], p[4]], iris);
    d.line(p, 0.038, rim, true);
  },
  still,
);
draw('rime_dendrite', (d, t) => dendrite(d, 0, 0, 0.856, -tau / 4 + 0.43 * ease(t), t));
draw('rime_flake', (d, t) => dendrite(d, 0, 0, 0.857, (t * tau) / 3, 1, cold, snow), { ...cycle, size: 124 });
draw('rime_crown', (d, t) => {
  for (let i = -2; i <= 2; i++) {
    const k = ease((t - 0.069 * Math.abs(i)) * 2.14);
    if (k > 0.028) {
      spike(d, d.local(i * 0.227, 0.249, 0.23 * i), (0.914 - 0.128 * Math.abs(i)) * k, 0.169);
    }
  }
  const band = [
    [-0.678, 0.05],
    [-0.428, 0.23],
    [0, 0.34],
    [0.428, 0.23],
    [0.678, 0.05],
    [0.585, 0.418],
    [0, 0.673],
    [-0.585, 0.418],
  ];
  cut(d, band, cold, rim, 0.049);
  d.line(
    [
      [-0.545, 0.324],
      [0, 0.544],
      [0.545, 0.324],
    ],
    0.071,
    cyan,
  );
  d.disk(0, 0.352, 0.234, rim, 4);
  d.disk(0, 0.341, 0.196, iris, 4);
  d.disk(0, 0.341, 0.105, snow, 4);
  const x = -0.49 + 1.08 * t;
  d.star(x, 0.335 - Math.abs(x) * 0.29, 0.105, 4, snow);
});
draw(
  'rime_globe',
  (d, t) => {
    const a = t * tau;
    d.dot(0, 0, 0.872, rim);
    d.dot(0, 0, 0.837, '#3266be');
    d.dot(0, 0, 0.77, '#224a9c');
    const hills = [
      [-0.707, 0.21],
      [-0.451, -0.038],
      [-0.26, 0.1],
      [0.118, -0.385],
      [0.467, 0.133],
      [0.62, -0.03],
      [0.753, 0.19],
      [0.566, 0.488],
      [0, 0.716],
      [-0.493, 0.53],
    ];
    d.polygon(hills, '#497dcd');
    d.polygon(
      [
        [0.118, -0.385],
        [0.34, -0.051],
        [0.187, -0.118],
        [0.086, 0.045],
        [0.029, -0.079],
        [-0.066, -0.033],
      ],
      cyan,
    );
    d.polygon(
      [
        [0.118, -0.385],
        [0.512, 0.21],
        [0.215, 0.44],
      ],
      '#101e5b',
    );
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.25,
        b = 0.414 + 0.082 * Math.cos(i * 1.71),
        h = 0.39 + 0.14 * Math.sin(i * 2);
      const P = d.local(x, b, 0);
      for (const [w, y] of [
        [0.145, 0],
        [0.119, -0.13],
        [0.088, -0.27],
      ]) {
        d.polygon(
          [
            [-w, y],
            [0, y - h * 0.57],
            [w, y],
          ].map(P),
          rim,
        );
        d.polygon(
          [
            [-w * 0.57, y - h * 0.24],
            [0, y - h * 0.57],
            [w * 0.5, y - h * 0.25],
            [0.019, y - h * 0.284],
          ].map(P),
          snow,
        );
      }
    }
    const bank = [
      [-0.699, 0.288],
      [-0.334, 0.348],
      [0, 0.449],
      [0.497, 0.345],
      [0.68, 0.318],
      ...points(25, (_, i) => polar(0.418 + (2.31 * i) / 24, 0.747)),
    ];
    d.polygon(bank, cyan);
    for (let i = 0; i < 49; i++) {
      const x = Math.sin(i * 6.357 + Math.sin(i * 38.1)) * 0.647 + 0.071 * Math.sin(a + i);
      const y = 1.49 * ((t + i * 0.3971) % 1) - 0.746;
      if (x * x + y * y < 0.492) d.dot(x, y, 0.011 + (i % 3) * 0.009, snow);
    }
    d.arc(0, 0, 0.802, 0.197, 2.42, 0.044, blue);
    d.arc(0, 0, 0.793, 3.53, 4.72, 0.048, cyan);
    d.arc(0, 0, 0.712, 3.81, 4.06, 0.057, snow);
    d.star(0.538, -0.549, 0.119 + 0.034 * Math.cos(a), 4, snow);
  },
  cycle,
);
draw(
  'rime_wind',
  (d, t) => {
    // Three hooked brush strokes sweep around the inner eye.
    const a = (tau * t) / 3;
    for (let j = 0; j < 3; j++) {
      const angle = a + (j * tau) / 3;
      const path = points(35, (u) => polar(angle + 2.61 * u, 0.28 + 0.61 * u));
      const inner = points(35, (u) =>
        polar(angle + 2.61 * u, 0.28 + 0.61 * u - 0.121 * Math.sin(u * Math.PI)),
      ).reverse();
      cut(d, [...path, ...inner], j === 1 ? blue : cyan, cold, 0.022);
      d.line(path.slice(15, 32), 0.027, snow);
      d.dot(...polar(angle + 2.68, 0.91), 0.038, cyan);
    }
  },
  cycle,
);
draw(
  'rime_roller',
  (d, t) => {
    d.disk(0, 0, 0.795, cold, 14, t * tau);
    d.disk(-0.004, -0.061, 0.724, '#83ccf4', 14, t * tau);
    d.oval(-0.109, -0.151, 0.554, 0.514, snow);
    for (let i = 0; i < 12; i++) {
      const a = t * tau + i * 2.4,
        r = 0.185 + 0.043 * i;
      const [x, y] = polar(a, r);
      d.disk(x, y, 0.103, 0.6 * x + y > 0 ? blue : '#d2f5ff', 6, a);
      d.disk(x, y - 0.037, 0.062, snow, 6, a);
    }
  },
  cycle,
);
draw('rime_powder', (d, t) => {
  for (let i = 0; i < 8; i++) {
    const k = Math.sin(Math.PI * (0.1 + t * 0.89)),
      a = i * 2.42;
    const [x, y] = polar(a, ((i % 3) * 0.11 + 0.18) * t);
    d.dot(x, y, k * (0.39 + (i % 3) * 0.039), i % 2 ? blue : cold);
    d.dot(x - 0.024, y - 0.052, k * (0.31 + (i % 3) * 0.041), i % 2 ? snow : '#a7ebff');
  }
});
draw(
  'rime_warning',
  (d) => {
    cut(
      d,
      [
        [-0.819, 0.493],
        [0, -0.81],
        [0.819, 0.493],
      ],
      '#15448d',
      rim,
      0.055,
    );
    d.line(
      [
        [-0.626, 0.391],
        [0, -0.599],
        [0.626, 0.391],
      ],
      0.07,
      cyan,
    );
    for (const [x, y, r] of [
      [-0.27, 0.147, 0.078],
      [0.087, 0.012, 0.138],
      [0.328, 0.24, 0.091],
      [0.012, 0.297, 0.066],
    ])
      d.dot(x, y, r, snow);
    d.dot(-0.062, -0.294, 0.052, snow);
  },
  still,
);
