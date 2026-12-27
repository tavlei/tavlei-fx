// Field instruments and machinery. Hard circular tracks are sized to leave
// a transparent gutter around every cel, including the open shutter.
import { draw, polar, tau, points, clamp, ease, lerp, cycle, still } from './draw.mjs';
const black = '#161831',
  gun = '#393f61',
  steel = '#778fb4',
  silver = '#cef3ff',
  copper = '#ed6940',
  metal = '#ffc254',
  teal = '#2bd6d2',
  lemon = '#e2ff84',
  violet = '#9670ef';
function plate(d, v, c, ink = black, w = 0.031) {
  d.polygon(v, c);
  d.line(v, w, ink, true);
}
function box(d, x, y, w, h, c) {
  d.polygon(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    c,
  );
}
function gear(d, x, y, r, a, n, tone) {
  const outline = points(n * 4, (u, i) => polar(a + u * tau, r * (i % 4 < 2 ? 1 : 0.842), x, y));
  plate(d, outline, tone, black, 0.031);
  d.disk(x, y, r * 0.66, black, 24);
  d.disk(x, y, r * 0.57, gun, 24);
  for (let i = 0; i < 6; i++)
    d.line([polar(a + (i * tau) / 6, r * 0.23, x, y), polar(a + (i * tau) / 6, r * 0.642, x, y)], r * 0.116, tone);
  d.disk(x, y, r * 0.344, black, 6, a);
  d.disk(x, y, r * 0.264, silver, 6, a);
  d.disk(x, y, r * 0.147, teal, 6, a);
}
draw(
  'coil_radar',
  (d, t) => {
    const a = tau * t;
    d.dot(0, 0, 0.883, black);
    d.dot(0, 0, 0.844, '#125567');
    d.dot(0, 0, 0.812, '#132d42');
    for (let i = 1; i <= 3; i++) d.arc(0, 0, 0.257 * i, 0, tau, 0.017, teal);
    for (let i = 0; i < 24; i++) {
      const u = (i * tau) / 24;
      d.line([polar(u, i % 6 ? 0.738 : 0), polar(u, 0.813)], i % 6 ? 0.016 : 0.025, '#24718a');
    }
    for (let j = 0; j < 3; j++)
      d.polygon(
        [[0, 0], ...points(18, (_, i) => polar(a - (3 - j) * 0.306 + ((3 - j) * 0.306 * i) / 17, 0.746))],
        ['#185469', '#178781', '#28b692'][j],
      );
    d.line([[0, 0], polar(a, 0.756)], 0.041, lemon);
    for (const [b, r] of [
      [0.25, 0.519],
      [2.27, 0.38],
      [4.14, 0.635],
      [5.89, 0.351],
    ]) {
      const g = 1 - ((t - b / tau + 1) % 1),
        p = polar(b, r);
      d.dot(...p, 0.054 + 0.03 * g, black);
      d.dot(...p, 0.031 + 0.03 * g, g > 0.7 ? lemon : copper);
      if (g > 0.76) d.arc(...p, 0.071 + (1 - g) * 0.467, 0, tau, 0.017, metal);
    }
    d.dot(0, 0, 0.049, silver);
  },
  cycle,
);
draw(
  'coil_pcb',
  (d, t) => {
    for (let i = 0; i < 4; i++) {
      const P = d.local(0, 0, (i * tau) / 4);
      for (let j = 0; j < 4; j++) {
        const y = -0.58 + j * 0.138;
        const trace = [
          [0.059, y + 0.143],
          [0.262, y + 0.143],
          [0.41, y],
          [0.65 + j * 0.053, y],
        ].map(P);
        d.line(trace, 0.064, black);
        d.line(trace, 0.028, j % 2 ? steel : teal);
        const end = trace[3];
        d.dot(...end, 0.067, black);
        d.dot(...end, 0.043, copper);
        const lead = (t + j * 0.192 + i * 0.25) % 1;
        const k = Math.floor(lead * 3),
          g = lead * 3 - k;
        d.dot(...trace[k].map((n, u) => lerp(n, trace[k + 1][u], g)), 0.037, lemon);
      }
    }
    d.disk(0, 0, 0.366, black, 8, tau / 16);
    d.disk(0, 0, 0.311, teal, 8, tau / 16);
    d.disk(0, 0, 0.261, gun, 8, tau / 16);
    box(d, -0.149, -0.149, 0.298, 0.298, metal);
    box(d, -0.101, -0.101, 0.202, 0.202, black);
    d.disk(0, 0, 0.081 + 0.025 * Math.sin(t * tau), lemon, 4);
  },
  cycle,
);
draw(
  'coil_cell',
  (d, t) => {
    box(d, -0.239, -0.89, 0.478, 0.312, black);
    box(d, -0.165, -0.825, 0.33, 0.214, metal);
    const shell = [
      [-0.397, -0.679],
      [0.397, -0.679],
      [0.491, -0.541],
      [0.491, 0.572],
      [0.372, 0.718],
      [-0.372, 0.718],
      [-0.491, 0.572],
      [-0.491, -0.541],
    ];
    plate(d, shell, steel, black, 0.07);
    box(d, -0.386, -0.536, 0.772, 1.108, black);
    for (let i = 0; i < 4; i++) {
      const y = 0.282 - 0.25 * i;
      box(d, -0.304, y, 0.608, 0.178, t > i * 0.196 ? teal : gun);
      if (t > i * 0.196) box(d, -0.304, y, 0.119, 0.178, lemon);
    }
    plate(
      d,
      [
        [0.089, -0.477],
        [-0.241, 0.09],
        [-0.021, 0.09],
        [-0.124, 0.433],
        [0.262, -0.099],
        [0.05, -0.099],
      ],
      metal,
      black,
      0.048,
    );
    d.line(
      [
        [-0.407, -0.568],
        [-0.279, -0.623],
        [0.167, -0.623],
      ],
      0.036,
      silver,
    );
  },
  cycle,
);
draw('coil_rotor', (d, t) => gear(d, 0, 0, 0.876, (t * tau) / 3, 12, metal), cycle);
draw(
  'coil_hatch',
  (d, t) => {
    d.dot(0, 0, 0.906, black);
    d.dot(0, 0, 0.857, gun);
    d.arc(0, 0, 0.776, 0, tau, 0.054, teal);
    const iris = 0.214 + 0.406 * (0.5 - 0.5 * Math.cos(tau * t));
    for (let i = 0; i < 10; i++) {
      const a = (tau * i) / 10,
        rot = iris * 0.83;
      const p = [
        polar(a, 0.727),
        polar(a + 0.619, 0.727),
        polar(a + rot + 1.071, iris),
        polar(a + rot + 0.433, iris),
      ];
      plate(d, p, i % 2 ? steel : gun, black, 0.028);
      d.line([p[1], p[2]], 0.026, i % 2 ? metal : copper);
      d.disk(...polar(a, 0.848), 0.048, i % 2 ? copper : metal, 6, a);
    }
    d.disk(0, 0, iris, black, 10, iris * 0.83 + 0.434);
    d.disk(0, 0, iris * 0.918, teal, 10, iris * 0.83 + 0.434);
    d.disk(0, 0, iris * 0.813, null, 10, iris * 0.83 + 0.434);
  },
  cycle,
);
draw(
  'coil_probe',
  (d, t) => {
    const a = t * tau;
    for (const s of [-1, 1]) {
      const P = d.local(0, 0, 0, s, 1);
      d.line(
        [
          [0.182, 0.062],
          [0.55, -0.114],
          [0.596, -0.326],
        ].map(P),
        0.131,
        black,
      );
      const y = -0.327 + 0.046 * Math.sin(a);
      d.oval(s * 0.572, y, 0.343, 0.138, black);
      d.oval(s * 0.572, y, 0.25, 0.062, teal);
      d.line(
        [
          [s * 0.572 - 0.23 * Math.sin(3 * a), y - 0.056],
          [s * 0.572 + 0.23 * Math.sin(3 * a), y + 0.056],
        ],
        0.044,
        silver,
      );
      d.line(
        [
          [0.23, 0.143],
          [0.467, 0.351],
          [0.467, 0.486],
        ].map(P),
        0.069,
        black,
      );
    }
    const body = [
      [-0.412, -0.187],
      [-0.22, -0.369],
      [0.22, -0.369],
      [0.412, -0.187],
      [0.354, 0.216],
      [0.101, 0.348],
      [-0.101, 0.348],
      [-0.354, 0.216],
    ];
    plate(d, body, steel, black, 0.072);
    d.oval(0, -0.046, 0.325, 0.206, black);
    d.dot(0.141 * Math.cos(a), -0.05, 0.144, copper);
    d.dot(0.131 * Math.cos(a), -0.065, 0.091, metal);
    d.dot(0.125 * Math.cos(a) - 0.02, -0.103, 0.041, silver);
    d.line(
      [
        [-0.196, 0.21],
        [0.196, 0.21],
      ],
      0.044,
      teal,
    );
  },
  { ...cycle, size: 148 },
);
draw(
  'coil_hex',
  (d, t) => {
    const phase = 0.5 + 0.5 * Math.sin(t * tau);
    d.disk(0, 0, 0.93, black, 6);
    d.disk(0, 0, 0.86, teal, 6);
    d.disk(0, 0, 0.736, '#174d67', 6);
    d.disk(0, 0, 0.682, null, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6;
      d.line([polar(a, 0.786), polar(a + 0.34, 0.693)], 0.05, i % 2 ? silver : metal);
    }
    const s = 0.24 + 0.37 * phase;
    d.line(
      points(6, (u) => polar(u * tau, s)),
      0.037,
      teal,
      true,
    );
  },
  cycle,
);
draw(
  'coil_gyro',
  (d, t) => {
    d.dot(0, 0, 0.429, black);
    d.dot(0, 0, 0.373, violet);
    d.dot(-0.087, -0.074, 0.218, '#eb9bff');
    d.dot(-0.12, -0.17, 0.074, silver);
    for (let i = 0; i < 3; i++) {
      const a = t * tau + (i * tau) / 3,
        P = d.local(0, 0, a);
      const path = points(42, (u) => P([0.789 * Math.cos(tau * u), 0.279 * Math.sin(tau * u)]));
      d.line(path, 0.079, black, true);
      d.line(path, 0.042, [teal, metal, '#f473bd'][i], true);
      const pt = P([0.77, 0]);
      d.disk(...pt, 0.113, black, 6, a);
      d.disk(...pt, 0.068, silver, 6, a);
    }
  },
  cycle,
);
draw(
  'coil_bolt',
  (d, t, i) => {
    const p = points(9, (_, k) => [
      -0.91 + (1.82 * k) / 8,
      k && k !== 8 ? 0.217 * Math.sin(i * 1.42 + k * 33) + 0.065 * Math.sin(i * 3 + k * 2) : 0,
    ]);
    for (const k of [2, 5]) {
      const [x, y] = p[k],
        s = k === 2 ? 1 : -1;
      d.line(
        [
          [x, y],
          [x + 0.104, y - 0.243 * s],
          [x + 0.25, y - 0.174 * s],
          [x + 0.322, y - 0.37 * s],
        ],
        0.044,
        violet,
      );
    }
    d.line(p, 0.118, '#5634ab');
    d.line(p, 0.064, teal);
    d.line(p, 0.03, silver);
  },
  { ...cycle, size: 132 },
);
draw('coil_phase', (d, t) => {
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++) {
      const x = i * 0.18 - 0.81,
        y = j * 0.18 - 0.81,
        k = Math.sin(i * 15.17 + j * 8.17);
      const g = clamp(1 - (t * 1.74 - 0.29 - k * 0.23 - j * 0.067) * 2.1);
      if (g > 0 && Math.hypot(x + 0.068, y + 0.068) < 0.86)
        box(
          d,
          x + 0.074 * (1 - g),
          y + 0.074 * (1 - g),
          0.165 * g,
          0.165 * g,
          k > 0.44 ? teal : k < -0.72 ? violet : gun,
        );
    }
});
draw(
  'coil_hazard',
  (d) => {
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12;
      plate(
        d,
        [polar(a, 0.61), polar(a + 0.179, 0.871), polar(a + 0.47, 0.871), polar(a + 0.292, 0.61)],
        i % 2 ? metal : copper,
        black,
        0.046,
      );
    }
  },
  still,
);
draw(
  'coil_block',
  (d) => {
    box(d, -1, -1, 2, 2, gun);
    for (let i = 0; i < 4; i++) {
      const x = -1 + i * 0.5;
      box(d, x + 0.023, -0.932, 0.457, 1.87, i % 2 ? steel : '#5f6a90');
      box(d, x + 0.077, -0.44, 0.349, 1.151, black);
      box(d, x + 0.127, -0.367, 0.249, 1.031, gun);
      box(d, x + 0.065, -0.81, 0.37, 0.199, i % 2 ? copper : metal);
      box(d, x + 0.12, -0.763, 0.229, 0.067, silver);
    }
  },
  { ...still, size: 128 },
);
draw(
  'coil_plate',
  (d) => {
    const p = points(8, (u) => polar(tau * u + tau / 16, 0.965));
    plate(d, p, gun, black, 0.055);
    d.line(
      points(8, (u) => polar(tau * u + tau / 16, 0.759)),
      0.08,
      metal,
      true,
    );
    for (let i = 0; i < 4; i++) {
      const P = d.local(0, 0, (i * tau) / 4);
      d.line(
        [
          [0.225, -0.125],
          [0.44, 0],
          [0.225, 0.125],
        ].map(P),
        0.091,
        copper,
      );
    }
    d.dot(0, 0, 0.167, black);
    d.dot(0, 0, 0.118, teal);
  },
  still,
);
