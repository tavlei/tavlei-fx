// Cinder flows. Solid rock polygons frame a moving network of hot seams.
// Each flare has an outer silhouette, an orange middle and a very short core.
import { draw, polar, tau, points, clamp, ease, lerp, cycle, still } from './draw.mjs';
const basalt = '#241c37',
  soot = '#422641',
  ash = '#855367',
  ember = '#c33136',
  heat = '#f35a22',
  lava = '#ff9732',
  sun = '#ffdc55',
  core = '#fff7b4';
const fill = (d, p, c, w = 0.028, e = basalt) => {
  d.polygon(p, c);
  d.line(p, w, e, true);
};
const stone = (d, P) => {
  const p = [
    [-0.71, 0.38],
    [-0.516, -0.337],
    [0.089, -0.806],
    [0.491, -0.357],
    [0.697, 0.409],
    [0.272, 0.696],
    [-0.284, 0.656],
  ].map(P);
  fill(d, p, basalt);
  d.polygon([p[0], p[1], p[2], P([-0.218, 0.094])], ash);
  d.polygon([p[2], p[3], P([0.423, 0.09]), P([-0.239, 0.067])], soot);
  d.polygon([p[1], p[2], P([-0.093, -0.237])], lava);
};
function lick(d, t, offset, scale, base, phase, c) {
  const a = t * tau + phase;
  const l = points(29, (_, i) => {
    let f = i / 28;
    const y = base - f * scale;
    const x = offset + scale * (0.16 * f * Math.cos(f * 4 - a) + 0.041 * Math.sin(a * 2 - f * 11));
    const w = scale * (0.221 + 0.03 * Math.sin(f * 13 - a * 2)) * Math.sin(Math.PI * f ** 0.692) ** 1.24;
    return { x, y, w };
  });
  d.polygon([...l.map((p) => [p.x - p.w, p.y]), ...l.map((p) => [p.x + p.w, p.y]).reverse()], c);
}
draw(
  'forge_jet',
  (d, t) => {
    for (const k of [-1, 1, 0]) {
      const a = t * tau + k * 1.329,
        x = k * 0.303,
        h = (k ? 1.16 : 1.531) + 0.161 * Math.sin(a);
      lick(d, t, x, h, 0.793, k * 2.817, ember);
      lick(d, t, x, h * 0.824, 0.778, k * 2.817, heat);
      lick(d, t, x, h * 0.654, 0.766, k * 2.817, lava);
      lick(d, t, x, h * 0.42, 0.763, k * 2.817, sun);
    }
    for (let i = 0; i < 9; i++) {
      const g = (t + i * 0.618) % 1;
      const x = 0.614 * Math.sin(i * 3.87 + g * 1.42),
        y = 0.441 - g * 1.21;
      d.star(x, y, 0.091 * (1 - g), 4, i % 2 ? core : lava, t, 0.473);
    }
  },
  cycle,
);
draw(
  'forge_rock',
  (d, t) => {
    const a = t * tau,
      P = d.local(0, 0, a, 0.989);
    stone(d, P);
    d.line(
      [
        [-0.692, 0.212],
        [-0.213, 0.137],
        [-0.033, -0.098],
        [0.397, -0.011],
        [0.441, -0.357],
      ].map(P),
      0.075,
      heat,
    );
    d.line(
      [
        [-0.64, 0.209],
        [-0.213, 0.136],
        [-0.037, -0.117],
        [0.388, -0.018],
      ].map(P),
      0.029,
      core,
    );
    d.line(
      [
        [-0.199, 0.137],
        [0.123, 0.368],
        [0.047, 0.62],
      ].map(P),
      0.043,
      lava,
    );
    d.line(
      [
        [0.321, -0.002],
        [0.27, 0.163],
        [0.491, 0.191],
      ].map(P),
      0.037,
      ember,
    );
  },
  cycle,
);
draw(
  'forge_caldera',
  (d, t) => {
    d.disk(0, 0, 0.896, basalt, 17);
    d.disk(0, 0, 0.838, ember, 17);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        k = Math.sin(t * tau + i * 1.571);
      const p = [
        [0.672, -0.217],
        [0.892, -0.107],
        [0.845, 0.224],
        [0.535 + 0.056 * k, 0.152],
        [0.513 + 0.068 * k, -0.091],
      ].map(d.local(0, 0, a));
      fill(d, p, soot, 0.051);
      d.polygon([p[2], p[3], p[4]], i % 2 ? ash : ember);
      d.line([p[3], p[4]], 0.032, lava);
    }
    for (let j = 0; j < 3; j++) {
      const wave = points(79, (u) =>
        polar(
          u * tau,
          0.523 -
            0.116 * j +
            0.064 * Math.cos(u * 7 * tau - t * tau * 2) +
            0.041 * Math.sin(u * 12 * tau - t * tau + j * 0.48),
        ),
      );
      d.polygon(wave, [heat, lava, sun][j]);
    }
    d.disk(0, 0, 0.208 + 0.027 * Math.sin(t * tau), core, 9, t);
  },
  cycle,
);
draw('forge_rift', (d, t) => {
  for (let i = 0; i < 9; i++) {
    const P = d.local(0, 0, (i * tau) / 9 + 0.106 * Math.sin(9 * i));
    const path = [
      [0, 0],
      [0.142, -0.029],
      [0.209, 0.063],
      [0.413, -0.016],
      [0.63, 0.048],
      [0.79, -0.109],
      [0.91, 0.034],
    ];
    const g = clamp(1.46 * t - 0.237 * (0.5 + 0.5 * Math.cos(i)));
    const q = path.map(([x, y]) => P([x * g, y]));
    d.line(q, 0.088, basalt);
    d.line(q, 0.056, heat);
    d.line(q, 0.023, sun);
    if (t > 0.27) d.line([q[4], P([0.66 * g, 0.143]), P([0.874 * g, 0.209])], 0.031, ember);
  }
  d.disk(0, 0, 0.161, soot, 8);
  d.disk(0, 0, 0.134, lava, 8);
});
draw(
  'forge_cloud',
  (d, t) => {
    const g = ease(t * 3.3),
      r = (0.08 + 0.397 * g) * (1 - t * 0.68);
    for (const pass of [0, 1, 2]) {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.39 + 0.44 * t;
        const [x, y] = polar(a, (0.127 + (0.261 * i) / 9) * g);
        const radius = r * (1 + 0.167 * Math.cos(i * 1.81 + t * 6)) - pass * 0.036;
        d.dot(x - 0.022 * pass, y - 0.035 * pass, radius, [basalt, soot, t < 0.348 ? ember : ash][pass]);
      }
    }
    for (let i = 0; i < 7; i++) {
      const [x, y] = polar((i * tau) / 7, 0.218 + 0.365 * t);
      d.dot(x, y, 0.051 * (1 - t), lava);
    }
  },
  { cols: 6, rows: 4 },
);
draw(
  'forge_vent',
  (d, t) => {
    const a = t * tau;
    for (let i = 0; i < 6; i++) {
      const P = d.local(0, 0, 0);
      const phase = a + i * 2.85,
        x = -0.6 + i * 0.24;
      const h = 0.916 + 0.472 * Math.sin(phase);
      const w = 0.194 - 0.054 * Math.cos(phase * 2);
      const p = [
        [x - w, 0.698],
        [x - w, 0.847 - h * 0.724],
        [x - w * 0.26, 0.719 - h],
        [x + w, 0.691 - h * 0.78],
        [x + w, 0.698],
      ].map(P);
      fill(d, p, basalt, 0.012);
      d.polygon([p[1], p[2], p[3], [x, 0.753 - h * 0.576]], ash);
      d.polygon([p[0], p[1], [x, 0.723 - h * 0.599], [x - 0.061, 0.611]], soot);
      d.line(
        [
          [x - w * 0.295, 0.858 - h * 0.854],
          [x - w * 0.639, 0.601 - h * 0.478],
          [x + 0.056, 0.551 - h * 0.36],
          [x + 0.019, 0.59],
        ],
        0.04,
        heat,
      );
    }
  },
  cycle,
);
draw(
  'forge_blast',
  (d, t) => {
    const g = ease(t * 4.72),
      s = 0.164 + 0.593 * g;
    for (let j = 0; j < 4; j++) {
      const r = s * (1 - j * 0.175) * (1 - Math.max(0, t - 0.27) * 0.49);
      const path = points(112, (u) => {
        const a = u * tau;
        return polar(
          a,
          r *
            (0.88 +
              0.114 * Math.sin(a * 11 + t * 6) +
              0.154 * Math.cos(a * 7 - 3.89 * t) +
              0.069 * Math.sin(a * 24 + t * 13)),
        );
      });
      d.polygon(path, [ember, heat, sun, core][j]);
    }
    if (t > 0.241) {
      const q = points(106, (u) =>
        polar(
          u * tau,
          (t - 0.241) * 1.04 * (0.82 + 0.153 * Math.sin(u * tau * 13 + t * 4) + 0.149 * Math.cos(7 * u * tau)),
        ),
      );
      d.polygon(q, null);
    }
    for (let i = 0; i < 13; i++) {
      const p = polar((i * tau) / 13, 0.19 + g * 0.661);
      d.dot(...p, 0.059 * Math.sin(t * Math.PI), i % 2 ? sun : heat);
    }
  },
  { cols: 6, rows: 4 },
);
draw(
  'forge_blade',
  (d) => {
    const p = [
      [0.04, -0.884],
      [0.293, -0.083],
      [0.21, 0.331],
      [0.286, 0.644],
      [0, 0.797],
      [-0.267, 0.652],
      [-0.201, 0.397],
      [-0.397, 0.087],
      [-0.24, 0.034],
    ];
    fill(d, p, basalt, 0.031);
    d.polygon([p[0], p[1], [0.121, 0.086], [0.034, 0.357]], ash);
    d.polygon([p[0], [-0.131, 0.028], p[7], p[8]], ember);
    const line = [
      [0.036, -0.659],
      [-0.099, 0.037],
      [0.071, 0.081],
      [-0.037, 0.352],
      [0.076, 0.514],
    ];
    d.line(line, 0.092, heat);
    d.line(line, 0.034, sun);
  },
  still,
);
draw(
  'forge_lavawall',
  (d) => {
    for (const [i, c] of [basalt, soot, ember, heat, lava, sun].entries()) {
      const path = points(121, (_, j) => {
        const t = j / 120,
          a = t * tau;
        return [
          2 * t - 1,
          1.29 -
            i * 0.38 +
            0.146 * Math.cos(a * 7 + i * 0.298) +
            0.116 * Math.cos(a * 11) +
            0.093 * Math.sin(a * 6 + i * 0.341),
        ];
      });
      d.polygon([[-1, -1], [1, -1], ...path.reverse()], c);
    }
    for (let i = 0; i < 35; i++)
      d.disk(
        Math.sin(i * 55),
        Math.cos(i * 2.28) * 0.52 + 0.329,
        0.039 + (i % 3) * 0.014,
        i % 2 ? ember : soot,
        5,
      );
  },
  still,
);
draw(
  'forge_scythe',
  (d, t) => {
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3 + (t * tau) / 3;
      const outer = points(30, (u) => polar(a + 2.517 * u, 0.42 + 0.478 * u));
      const inner = points(30, (u) =>
        polar(a + 2.517 * u, 0.42 + 0.478 * u - 0.26 * Math.sin(u * Math.PI)),
      ).reverse();
      fill(d, [...outer, ...inner], heat, 0.024, ember);
      d.line(outer.slice(8), 0.055, lava);
      d.line(outer.slice(14, 24), 0.027, sun);
    }
    d.star(0, 0, 0.376, 6, core, (t * tau) / 3, 0.41);
  },
  cycle,
);
draw('forge_coal', (d) => stone(d, d.local(0, 0, 0.32)), { ...still, size: 112 });
draw(
  'forge_hammer',
  (d) => {
    const p = [
      [-0.718, -0.514],
      [-0.569, -0.716],
      [0.652, -0.716],
      [0.817, -0.482],
      [0.694, -0.135],
      [-0.55, -0.135],
    ];
    d.line(
      [
        [0, -0.419],
        [0, 0.814],
      ],
      0.162,
      basalt,
    );
    d.line(
      [
        [0, -0.419],
        [0, 0.789],
      ],
      0.087,
      ember,
    );
    fill(d, p, soot, 0.073);
    d.polygon([p[0], p[1], p[2], [0.554, -0.579]], ash);
    d.line(
      [
        [-0.502, -0.414],
        [-0.216, -0.415],
        [0, -0.21],
        [0.269, -0.467],
        [0.619, -0.477],
      ],
      0.071,
      heat,
    );
    d.disk(0, -0.44, 0.226, basalt, 6);
    d.disk(0, -0.441, 0.163, lava, 6);
    d.disk(0, -0.441, 0.117, core, 4);
    d.disk(0, 0.739, 0.119, heat, 6);
  },
  still,
);
