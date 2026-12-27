// Celestial geometry for the sky collection.
import { draw, cycle, still, polar, points, tau, clamp, ease, lerp } from './draw.mjs';
const edge = '#211946',
  violet = '#5734b4',
  blue = '#4763e4',
  teal = '#32d9df',
  cream = '#fff2bd',
  gold = '#ffaf39',
  pink = '#f771ac';
const border = (d, p, w, c) => {
  d.line(p, w, edge, true);
  d.polygon(p, c);
};
function jewel(d, x, y, r, c = gold, a = 0) {
  d.star(x, y, r * 1.18, 4, edge, a, 0.34);
  d.star(x, y, r, 4, c, a, 0.3);
  d.dot(x, y, r * 0.16, cream);
}
draw('astro_constellation', (d, t) => {
  // A little dipper, with one side drawn before its handle.
  const pos = [
    [-0.77, -0.31],
    [-0.53, -0.09],
    [-0.27, -0.06],
    [0.04, 0.22],
    [0.13, 0.55],
    [0.58, 0.36],
    [0.72, -0.12],
    [0.04, 0.22],
  ];
  const p = pos.map(([x, y], i) => [x, y + 0.028 * Math.sin(t * tau + (i === 7 ? 3 : i))]);
  for (let i = 1; i < p.length; i++) {
    const u = ease(t * 10 - i + 0.95);
    if (!u) continue;
    const start = p[i - 1],
      end = p[i];
    const path = [start, start.map((c, j) => lerp(c, end[j], u))];
    d.line(path, 0.044, edge);
    d.line(path, 0.018, teal);
  }
  for (let i = 0; i < 7; i++) {
    const r = clamp(t * 11 - i + 0.45) * (0.074 + 0.044 * Math.sin(3 * t + i) ** 2);
    if (r > 0) jewel(d, ...p[i], r, i % 2 ? cream : gold, t * 0.56);
  }
});
draw(
  'astro_moon',
  (d, t) => {
    // The terminator moves independently of a slow tumbling surface.
    d.dot(0, 0, 0.89, edge);
    d.dot(0, 0, 0.838, violet);
    d.dot(-0.048, -0.045, 0.78, blue);
    const arc = points(43, (u) => [-Math.sin(Math.PI * u) * 0.8, 0.8 * Math.cos(Math.PI * u)]);
    const phase = 0.68 * (0.5 - 0.5 * Math.cos(t * tau)) - 0.18;
    const cap = [...arc, ...arc.map(([x, y]) => [-x * phase, y]).reverse()];
    d.polygon(cap, cream);
    for (const [x, y, r] of [
      [-0.47, -0.19, 0.12],
      [-0.31, 0.38, 0.18],
      [-0.16, -0.53, 0.08],
      [-0.59, 0.1, 0.07],
      [0.27, -0.19, 0.147],
      [0.46, 0.28, 0.08],
    ]) {
      const a = x + 0.09 * Math.sin(t * tau + y);
      const lit = a < phase * Math.sqrt(0.64 - y * y);
      d.oval(a, y, r * 0.8, r, lit ? gold : violet);
      d.oval(a + 0.014, y + 0.031, r * 0.65, r * 0.81, lit ? '#ffd777' : '#4642ac');
    }
    d.arc(0, 0, 0.809, -2.68, -1.56, 0.042, '#fffded');
  },
  cycle,
);
draw(
  'astro_orbits',
  (d, t) => {
    for (const i of [0, 1, 2]) {
      const map = d.local(0, 0, (i * tau) / 3 + t * tau);
      const loop = points(64, (u) => map([Math.cos(u * tau) * 0.82, Math.sin(u * tau) * 0.35]));
      d.line(loop, 0.063, edge, true);
      d.line(loop, 0.027, [gold, teal, pink][i], true);
      const planet = map([0.82 * Math.cos(t * tau + i * 2.1), 0.35 * Math.sin(t * tau + i * 2.1)]);
      d.dot(...planet, 0.095, edge);
      d.dot(...planet, 0.068, cream);
    }
    jewel(d, 0, 0, 0.24, gold, -t * tau);
  },
  cycle,
);
draw(
  'astro_compass',
  (d, t) => {
    const a = t * tau;
    for (const [r, w, c] of [
      [0.79, 0.089, edge],
      [0.79, 0.038, gold],
      [0.58, 0.025, teal],
    ])
      d.arc(0, 0, r, 0, tau, w, c);
    for (let i = 0; i < 32; i++) {
      const dir = (i * tau) / 32 - a / 4;
      d.line([polar(dir, 0.76), polar(dir, i % 4 ? 0.69 : 0.58)], i % 4 ? 0.018 : 0.035, cream);
    }
    for (let i = 0; i < 8; i++) jewel(d, ...polar((i * tau) / 8, 0.793), i % 2 ? 0.065 : 0.12, gold);
    const tip = d.local(0, 0, a);
    for (const s of [-1, 1])
      border(
        d,
        [
          [0, 0],
          [-0.14, s * 0.05],
          [0, s * 0.73],
          [0.14, s * 0.05],
        ].map(tip),
        0.047,
        s < 0 ? pink : teal,
      );
    d.dot(0, 0, 0.136, edge);
    d.dot(0, 0, 0.08, cream);
  },
  cycle,
);
draw('astro_sundial', (d, t) => {
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    const u = clamp(t * 1.25 - i * 0.04);
    const L = 0.49 + 0.36 * u;
    if (u > 0)
      border(
        d,
        [polar(a - 0.16, 0.39), polar(a, L), polar(a + 0.16, 0.39), polar(a, 0.29)],
        0.048,
        i % 2 ? gold : '#e15937',
      );
  }
  d.dot(0, 0, 0.4, edge);
  d.dot(0, 0, 0.36, gold);
  d.dot(-0.04, -0.04, 0.28, cream);
  const needle = [polar(t * tau - 0.4, 0.08), polar(t * tau, 0.73), polar(t * tau + 0.43, 0.1)];
  border(d, needle, 0.032, violet);
  d.dot(0, 0, 0.079, edge);
});
draw(
  'astro_hourglass',
  (d, t) => {
    const u = 0.5 - 0.5 * Math.cos(t * tau);
    const rot = d.local(0, 0, t < 0.5 ? 0 : Math.PI);
    const q = points(24, (_, i) => {
      const h = i / 23;
      return [0.5 - 0.44 * Math.sin((h * Math.PI) / 2), -0.63 + h * 0.63];
    });
    for (const k of [-1, 1]) {
      const right = q.map(([x, y]) => [x, y * k]);
      const path = [...right, ...right.map(([x, y]) => [-x, y]).reverse()].map(rot);
      border(d, path, 0.055, teal);
      d.polygon(
        path.map(([x, y]) => [x * 0.8, y * 0.95]),
        violet,
      );
    }
    const f = t < 0.5 ? u : 1 - u;
    const y = -0.56 * Math.sqrt(1 - f),
      w = 0.33 * (1 - f) + 0.041;
    d.polygon(
      [
        [-w, y],
        [w, y],
        [0.032, 0],
        [-0.032, 0],
      ].map(rot),
      gold,
    );
    d.polygon(
      [
        [-0.41, 0.58],
        [0, 0.58 - 0.47 * f],
        [0.41, 0.58],
      ].map(rot),
      gold,
    );
    d.line(
      [
        [0, -0.03],
        [0, 0.56 - 0.48 * f],
      ].map(rot),
      0.025,
      cream,
    );
    for (const k of [-1, 1]) {
      d.line(
        [
          [-0.55, k * 0.69],
          [0.55, k * 0.69],
        ],
        0.18,
        edge,
      );
      d.line(
        [
          [-0.54, k * 0.69],
          [0.54, k * 0.69],
        ],
        0.1,
        gold,
      );
      d.line(
        [
          [k * 0.56, -0.6],
          [k * 0.56, 0.6],
        ],
        0.045,
        cream,
      );
    }
  },
  cycle,
);
draw(
  'astro_armillary',
  (d, t) => {
    const rim = points(64, (u) => polar(u * tau, 0.72));
    d.line(rim, 0.115, edge, true);
    d.line(rim, 0.064, gold, true);
    for (const i of [-1, 1]) {
      const orbit = d.local(0, 0, i * 0.65);
      const path = points(76, (u) =>
        orbit([0.9 * Math.cos(tau * u), 0.25 * Math.sin(tau * u + i * 0.18 * Math.cos(t * tau))]),
      );
      d.line(path, 0.067, edge, true);
      d.line(path, 0.031, i < 0 ? pink : teal, true);
      jewel(d, ...path[Math.floor(76 * (i === 1 ? t : 1 - t)) % 76], 0.102);
    }
    d.star(0, 0, 0.57, 6, edge, t * tau, 0.41);
    d.star(0, 0, 0.47, 6, cream, t * tau, 0.32);
    d.dot(0, 0, 0.12, violet);
  },
  cycle,
);
draw(
  'astro_plume',
  (d, t) => {
    for (const side of [-1, 1])
      for (let j = 0; j < 5; j++) {
        const wing = d.local(
          side * 0.11,
          0.13,
          side * (-0.96 + 0.257 * j + 0.14 * Math.sin(t * tau - j * 0.2)),
          side * (0.875 - 0.075 * j),
          1,
        );
        const p = [
          [0, 0],
          [0.44, -0.23],
          [0.95, -0.19],
          [0.77, 0.051],
          [0.32, 0.135],
          [0.15, 0.09],
        ].map(wing);
        border(d, p, 0.052, edge);
        d.polygon(p, j % 2 ? blue : violet);
        d.polygon(
          [
            [0.04, 0.02],
            [0.43, -0.16],
            [0.87, -0.16],
            [0.33, 0.03],
          ].map(wing),
          j % 2 ? teal : gold,
        );
        d.line(
          [
            [0.15, 0.04],
            [0.72, -0.108],
          ].map(wing),
          0.025,
          cream,
        );
      }
    jewel(d, 0, 0.12, 0.173, cream);
  },
  cycle,
);
draw(
  'astro_shard',
  (d, t) => {
    const angle = t * tau;
    const front = points(6, (u, i) => polar(angle + u * tau, i % 2 ? 0.54 : 0.89));
    border(d, front, 0.088, edge);
    for (let i = 0; i < 6; i++)
      d.polygon([front[i], front[(i + 1) % 6], [0.08, -0.08]], [blue, pink, violet, teal, gold, cream][i]);
    d.line(front, 0.04, cream, true);
    d.star(0, 0, 0.35, 4, cream, -angle, 0.31);
  },
  cycle,
);
draw(
  'astro_beacon',
  (d, t) => {
    const a = Math.sin(t * tau) * 0.14;
    for (const k of [-1, 1]) {
      d.arc(0, 0, 0.72, a + (k === 1 ? 0.15 : Math.PI + 0.15), a + (k === 1 ? 2.98 : Math.PI + 2.98), 0.088, edge);
      d.arc(0, 0, 0.72, a + (k === 1 ? 0.15 : Math.PI + 0.15), a + (k === 1 ? 2.98 : Math.PI + 2.98), 0.046, teal);
    }
    const compass = d.local(0, 0, a);
    border(
      d,
      [
        [0, -0.91],
        [0.4, 0.43],
        [0, 0.18],
        [-0.4, 0.43],
      ].map(compass),
      0.076,
      cream,
    );
    d.polygon(
      [
        [0, -0.91],
        [0.4, 0.43],
        [0, 0.18],
      ].map(compass),
      gold,
    );
    jewel(d, 0, 0.55, 0.13, pink);
  },
  cycle,
);
