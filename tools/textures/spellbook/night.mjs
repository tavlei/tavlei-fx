// Shadows leave narrow blue edges visible against a night background.
// A secondary sulphur or pink accent marks the dangerous part of each silhouette.
import { draw, polar, tau, points, ease, clamp, cycle, still } from './draw.mjs';
const deep = '#100f26',
  coat = '#272043',
  edge = '#6753ca',
  iris = '#9f77ff',
  silk = '#debcff',
  pink = '#ff4f98',
  sun = '#ffcc58',
  bone = '#ffedbf',
  jade = '#38d3c4';
function glyph(d, p, color = deep, w = 0.035, border = edge) {
  d.polygon(p, color);
  d.line(p, w, border, true);
}
function tear(d, x, y, a, r, c) {
  const P = d.local(x, y, a, r);
  d.polygon(
    [
      [0, -1],
      [0.347, -0.168],
      [0.421, 0.203],
      [0.221, 0.481],
      [0, 0.569],
      [-0.361, 0.446],
      [-0.39, 0.088],
    ].map(P),
    c,
  );
}
function eye(d, x, y, r, blink, look, light) {
  const lid = points(38, (u) => {
    const a = u * tau;
    return [x + r * Math.cos(a), y + r * blink * 0.496 * Math.sin(a) ** 3 + r * 0.045 * Math.sin(a)];
  });
  glyph(d, lid, light, 0.046 * r, iris);
  if (blink > 0.228) {
    const u = x + r * 0.19 * look;
    d.oval(u, y, r * 0.273, r * 0.47 * blink, deep);
    d.oval(u, y, r * 0.093, r * 0.41 * blink, pink);
    d.dot(u - 0.094 * r, y - 0.127 * r, r * 0.076, bone);
  }
}
draw(
  'dusk_eye',
  (d, t) => {
    const a = tau * t,
      g = clamp(Math.sin(Math.PI * t) * 2.64);
    for (let i = 0; i < 16; i++) {
      const b = (i * tau) / 16;
      const r = 0.673 + (i % 2) * 0.054;
      const k = 0.033 + g * (0.069 + 0.062 * Math.sin(a + i));
      glyph(d, [polar(b - 0.067, r), polar(b, r + k), polar(b + 0.067, r)], iris, 0.018, coat);
    }
    d.arc(0, 0, 0.625, 0, tau, 0.046, edge);
    eye(d, 0, 0, 0.842, g, Math.sin(a), sun);
  },
  cycle,
);
draw(
  'dusk_bat',
  (d, t) => {
    const a = t * tau,
      g = Math.sin(a),
      span = 0.726 + 0.248 * Math.cos(a);
    for (const s of [-1, 1]) {
      const P = d.local(0, 0, 0, s * span, 1);
      const p = [
        [0.083, -0.076],
        [0.334, -0.319 - 0.211 * g],
        [0.572, -0.214 - 0.277 * g],
        [0.939, -0.081 - 0.521 * g],
        [0.777, 0.014 - 0.466 * g],
        [0.668, 0.253 - 0.378 * g],
        [0.516, 0.142 - 0.219 * g],
        [0.376, 0.322 - 0.168 * g],
        [0.241, 0.196 - 0.109 * g],
        [0.146, 0.351],
        [0.064, 0.067],
      ].map(P);
      glyph(d, p, '#503581', 0.057, silk);
      d.line([p[1], p[6]], 0.027, edge);
      d.line([p[1], p[8]], 0.021, edge);
      d.polygon(
        [
          [0.046, -0.09],
          [0.153, -0.293],
          [0.171, 0.034],
        ].map(P),
        edge,
      );
    }
    d.oval(0, 0.052, 0.162, 0.249, deep);
    d.oval(0, 0.032, 0.126, 0.187, coat);
    for (const s of [-1, 1]) d.dot(s * 0.069, -0.031, 0.038, sun);
  },
  { ...cycle, size: 144 },
);
draw(
  'dusk_crow',
  (d, t) => {
    const a = t * tau,
      g = Math.sin(a);
    const wing = [
      [0.226, 0.018],
      [0.109, -0.364 * g],
      [-0.259, -0.481 * g],
      [-0.632, -0.743 * g],
      [-0.457, -0.41 * g],
      [-0.648, -0.49 * g],
      [-0.499, -0.191 * g],
      [-0.609, -0.191 * g],
      [-0.209, 0.134],
    ];
    glyph(
      d,
      wing.map(([x, y]) => [-x * 0.9, y * 0.82]),
      edge,
      0.02,
      iris,
    );
    const body = [
      [-0.794, 0.26],
      [-0.432, -0.062],
      [0.183, -0.137],
      [0.368, -0.3],
      [0.593, -0.191],
      [0.834, -0.103],
      [0.521, -0.028],
      [0.232, 0.177],
      [-0.247, 0.216],
    ];
    glyph(d, body);
    glyph(d, wing, '#49358f', 0.054, silk);
    d.line([wing[2], wing[5]], 0.033, edge);
    d.dot(0.444, -0.166, 0.053, sun);
    d.polygon(
      [
        [0.62, -0.159],
        [0.838, -0.102],
        [0.594, -0.097],
      ],
      pink,
    );
  },
  { ...cycle, size: 144 },
);
draw(
  'dusk_mask',
  (d, t) => {
    const a = t * tau;
    const skull = [
      [-0.474, -0.413],
      [-0.249, -0.623],
      [0.094, -0.656],
      [0.39, -0.52],
      [0.561, -0.267],
      [0.544, 0.044],
      [0.279, 0.291],
      [0.214, 0.582],
      [0.078, 0.459],
      [0, 0.593],
      [-0.116, 0.457],
      [-0.218, 0.596],
      [-0.294, 0.28],
      [-0.531, 0.103],
      [-0.562, -0.181],
    ];
    glyph(d, skull, iris, 0.073, deep);
    d.polygon(
      skull.slice(0, 6).concat([
        [0.084, 0.166],
        [-0.226, 0.063],
        [-0.439, -0.106],
      ]),
      silk,
    );
    for (const s of [-1, 1]) {
      const p = d.local(0, 0, 0, s, 1);
      glyph(
        d,
        [
          [0.059, -0.091],
          [0.412, -0.218],
          [0.359, 0.081],
          [0.154, 0.108],
        ].map(p),
        deep,
        0.023,
        coat,
      );
      d.dot(s * 0.233, -0.042, 0.067 + 0.023 * Math.sin(a), pink);
    }
    d.polygon(
      [
        [0, 0.123],
        [0.066, 0.266],
        [-0.077, 0.266],
      ],
      deep,
    );
    d.star(0, -0.421, 0.083, 4, bone);
  },
  cycle,
);
draw('dusk_grasp', (d, t) => {
  const k = ease(t * 2.4),
    w = ease((t - 0.4) * 2.6);
  const curl = [
    [-0.422, -0.46],
    [-0.233, -0.717],
    [0.003, -0.886],
    [0.265, -0.743],
    [0.515, -0.468],
  ];
  for (let i = 0; i < 5; i++) {
    const [x, y] = curl[i];
    const start = [(i - 2) * 0.114, 0.174],
      mid = [x * 0.917, 0.124 + (y + 0.146) * k],
      end = [x * (1 - w * 0.777), 0.117 + y * k + w * 0.229];
    const finger = [start, [x * 0.85, 0.074 - 0.285 * k], mid, end];
    d.line(finger, 0.159, iris);
    d.line(finger, 0.097, deep);
    d.line([mid, end], 0.041, pink);
  }
  glyph(
    d,
    [
      [-0.36, 0.037],
      [-0.169, 0.731],
      [0.058, 0.824],
      [0.262, 0.659],
      [0.358, 0.068],
    ],
    coat,
    0.046,
    iris,
  );
  eye(d, 0, 0.289, 0.213, 0.79, Math.sin(t * tau), pink);
});
draw(
  'dusk_scythe',
  (d) => {
    const blade = points(34, (u) => polar(2.328 + 3.541 * u, 0.881));
    const cut = points(35, (u) => polar(5.777 - 3.836 * u, 0.707, 0.247, 0.191));
    glyph(d, [...blade, ...cut], coat, 0.03, iris);
    d.line(blade.slice(1, 28), 0.066, silk);
    d.line(blade.slice(7, 19), 0.041, pink);
    d.star(-0.68, -0.52, 0.134, 4, bone);
  },
  still,
);
draw(
  'dusk_ghost',
  (d, t) => {
    const a = t * tau;
    const body = points(26, (_, i) => polar(Math.PI + (Math.PI * i) / 25, 0.584, 0, -0.134));
    const hem = points(27, (_, i) => {
      const x = 0.582 - (1.164 * i) / 26;
      return [x + 0.116 * Math.sin(a), 0.368 + 0.297 * Math.cos(x * 14 + a) + 0.117 * Math.sin(25 * x + a)];
    });
    glyph(d, [...body, ...hem], coat, 0.055, iris);
    d.arc(0, -0.124, 0.469, 3.26, 5.55, 0.042, edge);
    for (const s of [-1, 1]) d.oval(s * 0.191, -0.111, 0.069, 0.145 + 0.037 * Math.cos(a), jade);
    d.oval(0, 0.114, 0.065, 0.091, deep);
    for (let i = 0; i < 3; i++)
      d.dot((i - 1) * 0.368 + 0.079 * Math.cos(a + i), 0.764 + 0.068 * Math.sin(a + i), 0.043, iris);
  },
  cycle,
);
draw(
  'dusk_maw',
  (d, t) => {
    const g = 0.5 + 0.5 * Math.sin(t * tau);
    const h = 0.34 + 0.39 * g;
    d.oval(0, 0, 0.892, h, iris);
    d.oval(0, 0, 0.862, h * 0.946, coat);
    d.oval(0, 0, 0.796, h * 0.832, deep);
    for (const s of [-1, 1])
      for (let i = -4; i <= 4; i++) {
        const x = 0.154 * i;
        const y = s * h * 0.795 * Math.sqrt(1 - (x * x) / 0.63);
        const l = 0.109 + (i % 2 === 0 ? 0.091 : 0.158) + 0.08 * g;
        const p = [
          [x - 0.084, y],
          [x + 0.084, y],
          [x * 0.966, y - l * s],
        ];
        glyph(d, p, bone, 0.019, deep);
      }
    d.arc(0, 0, 0.11 + 0.074 * g, 0, tau, 0.039, pink);
    d.dot(0, 0, 0.046, pink);
  },
  cycle,
);
draw(
  'dusk_thorn',
  (d) => {
    const p = [
      [0, -0.902],
      [0.203, -0.339],
      [0.106, -0.376],
      [0.189, 0.39],
      [0.294, 0.616],
      [0, 0.821],
      [-0.282, 0.613],
      [-0.164, 0.281],
      [-0.102, -0.41],
      [-0.2, -0.344],
    ];
    glyph(d, p, deep, 0.045, iris);
    d.polygon(
      [
        [0, -0.812],
        [0.141, 0.445],
        [0.023, 0.693],
      ],
      edge,
    );
    d.line(
      [
        [0, -0.543],
        [-0.024, 0.38],
      ],
      0.034,
      pink,
    );
    d.star(0, 0.373, 0.129, 4, bone);
  },
  still,
);
draw('dusk_mist', (d, t) => {
  const a = t * tau;
  for (let i = 0; i < 7; i++) {
    const r = (0.412 - 0.16 * t) * (1 - i * 0.032);
    const [x, y] = polar((i * tau) / 7 + a * 0.102, 0.291 + 0.16 * t);
    d.dot(x, y, r, i % 2 ? edge : coat);
    d.dot(x * 0.951, y + 0.056, r * 0.863, deep);
  }
  d.dot(0, 0.04, 0.364 + 0.049 * Math.cos(a), deep);
  d.arc(0, 0, 0.28, 2.79 + a, 5.4 + a, 0.024, edge);
});
draw(
  'dusk_orchid',
  (d, t) => {
    const a = t * tau;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 7; i++) {
        const P = d.local(0, 0, (i * tau) / 7 + j * 0.338 + 0.217 * Math.sin(a - j));
        const r = 0.639 + 0.206 * Math.cos(a) - 0.191 * j;
        const p = [
          [0.087, -0.062],
          [r * 0.45, -0.192],
          [r * 0.663, -0.119],
          [r, 0],
          [r * 0.521, 0.19],
          [0.134, 0.105],
        ].map(P);
        glyph(d, p, j ? edge : coat, 0.031, j ? pink : iris);
        d.line([P([0.108, 0]), P([r * 0.693, 0])], 0.024, silk);
      }
    d.dot(0, 0, 0.226, deep);
    d.star(0, 0, 0.176, 4, sun, a);
  },
  cycle,
);
draw(
  'dusk_glyph',
  (d, t) => {
    const a = t * tau;
    d.arc(0, 0, 0.797, 0, tau, 0.133, coat);
    d.arc(0, 0, 0.816, 0, tau, 0.046, iris);
    for (let i = 0; i < 6; i++) {
      const p = d.local(0, 0, (i * tau) / 6 + a / 6);
      glyph(
        d,
        [
          [0.368, 0],
          [0.719, -0.192],
          [0.561, 0.031],
          [0.794, 0.137],
        ].map(p),
        deep,
        0.039,
        edge,
      );
      d.dot(...p([0.73, 0]), 0.051, pink);
    }
    d.line(
      points(4, (u) => polar(tau * u - 0.097 * Math.sin(a), 0.47)),
      0.059,
      iris,
      true,
    );
    d.line(
      points(4, (u) => polar(tau * u + 0.785, 0.431)),
      0.029,
      pink,
      true,
    );
  },
  cycle,
);
draw(
  'dusk_chain',
  (d) => {
    d.oval(0, 0, 0.417, 0.826, edge);
    d.oval(0, 0, 0.339, 0.738, coat);
    d.oval(0, 0, 0.199, 0.582, null);
    d.line(
      [
        [-0.311, -0.346],
        [-0.226, -0.549],
        [-0.081, -0.704],
      ],
      0.064,
      silk,
    );
    d.line(
      [
        [0.33, 0.037],
        [0.271, 0.406],
      ],
      0.034,
      pink,
    );
  },
  { ...still, size: 128 },
);
