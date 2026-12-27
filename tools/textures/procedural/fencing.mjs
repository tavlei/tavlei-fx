// Moving blade traces. A stroke has a start time, a travelling head and
// an independently decaying wake. A tangent and normal at each point let
// the wash, white cutting edge and loose score marks follow the same path.
// node tools/textures/procedural/fencing.mjs [--check]
import { generator, clamp, bell, mix, smooth } from './mask.mjs';
const mask = generator(import.meta.url);
const { sin, cos, sqrt, floor, PI, abs, min, max, hypot, pow } = Math;
const tau = PI * 2,
  side = 256,
  half = side / 2,
  frames = 16;
const arc =
  (a, b, w, h = w, x = 0, y = 0) =>
  (u) => [x + w * cos(mix(a, b, u)), y + h * sin(mix(a, b, u))];
const rotate = (a, p) => [p[0] * cos(a) - p[1] * sin(a), p[1] * cos(a) + p[0] * sin(a)];
const rotateStroke = (a, path) => (u) => rotate(a, path(u));
const linear = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const bend = (a, b, c) => (u) => linear(linear(a, b, u), linear(b, c, u), u);
const line = (a, b) => (u) => linear(a, b, u);
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, (tau * i) / n));
const stroke = (path, width = 0.126, start = 0, span = 0.54, life = 0.379, side = 1) => ({
  path,
  width,
  start,
  span,
  life,
  side,
});
const expel = (n, r, twist = 0, w = 0.046, wait = 0.162) =>
  many(n, (i, a) =>
    stroke(
      (u) => rotate(a + twist, [r * (0.045 + u * 0.942), 0.087 * sin(PI * u)]),
      w,
      wait + (i % 3) * 0.032,
      0.346,
      0.284,
      i % 2 ? -1 : 1,
    ),
  );

function trace(name, title, curves) {
  const levels = Array.from({ length: frames }, () => new Float32Array(side * side));
  for (const { path, width, start, span, life, side: flip } of curves) {
    const samples = 481;
    for (let i = 0; i < samples; i++) {
      const u = i / (samples - 1),
        p = path(u),
        q = path(min(u + 0.002, 1)),
        r = path(max(0, u - 0.002));
      const dx = q[0] - r[0],
        dy = q[1] - r[1],
        l = hypot(dx, dy);
      if (l < 0.000001) continue;
      const norm = [(flip * dy) / l, (-flip * dx) / l];
      const enter = start + span * (1 - sqrt(1 - u));
      const taper = 0.082 + 0.918 * pow(sin(PI * u), 0.613);
      const w = width * taper * (1 + 0.067 * sin(27 * u) + 0.038 * cos(51 * u));
      const px = (p[0] + 1) * half - 0.5,
        py = (1 - p[1]) * half - 0.5;
      for (let k = 0; k < frames; k++) {
        const t = (k + 0.65) / frames,
          age = (t - enter) / life;
        if (age < -0.013 || age >= 1) continue;
        const v = clamp(age),
          mask = levels[k],
          power = 0.943 * smooth(1, 0.269, v) + 0.057;
        const weight = w * (1.04 - 0.536 * v) * (0.096 + 0.904 * smooth(-0.015, 0.137, v));
        const tail = weight * half * 1.052;
        for (let j = -tail; j <= tail; j += 0.72) {
          const y = j / (weight * half),
            core = bell((y + 0.34) / 0.177);
          const burn = bell(y / 0.653) * (0.852 - 0.143 * cos(35 * y + 12 * u + v * 3));
          const glint = 1.136 * bell((y - 0.817 - 0.052 * cos(u * 21)) / 0.061);
          const score = 0.863 * bell((y + 0.811 - 0.046 * sin(21 * u)) / 0.047);
          const strength = power * clamp(core + burn + glint + score);
          if (strength < 0.054) continue;
          const X = px + norm[0] * j,
            Y = py - norm[1] * j;
          if (X < 1 || X >= side - 2 || Y < 1 || Y >= side - 2) continue;
          const ax = floor(X),
            ay = floor(Y);
          for (let h = 0; h <= 1; h++)
            for (let g = 0; g <= 1; g++) {
              const d = (X - ax - g) ** 2 + (Y - ay - h) ** 2;
              const at = (ay + h) * side + ax + g;
              mask[at] = max(mask[at], strength * clamp(1.38 - 0.825 * d));
            }
        }
      }
    }
  }
  mask(
    'cut_' + name,
    title,
    (x, y, i) => {
      const X = floor((x + 1) * half),
        Y = floor((y + 1) * half);
      const v = levels[i][Y * side + X] * smooth(0.985, 0.911, max(abs(x), abs(y)));
      return v > 0.039 ? [Math.round(v * 63) / 63, clamp(0.429 + 0.594 * v)] : 0;
    },
    { cols: 4, rows: 4, side, samples: 1 },
  );
  // Expand by three samples inside each frame. A blur over the expanded
  // support separates the flash from the background without shifting its
  // centre line when a blade crosses the pivot.
  const tap = (src, stride, spread) => {
    const dst = new Float32Array(src.length);
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const pos = y * side + x;
        const coord = stride === 1 ? x : y;
        const at = (k) => src[pos + stride * (max(0, min(side - 1, coord + k)) - coord)];
        let v = src[pos];
        if (spread) {
          for (let k = 1; k <= 3; k++) v = max(v, at(-k), at(k));
        } else v = (at(-2) + 2 * at(-1) + 3 * v + 2 * at(1) + at(2)) / 9;
        dst[pos] = v;
      }
    return dst;
  };
  const border = levels.map((l) => tap(tap(tap(tap(l, 1, true), side, true), 1, false), side, false));
  mask(
    'edge_' + name,
    'Shaded blade backing. ' + title,
    (x, y, i) => {
      const j = floor((x + 1) * half) + side * floor((y + 1) * half);
      const v = border[i][j] * smooth(0.988, 0.924, max(abs(x), abs(y)));
      return v < 0.02 ? 0 : Math.round(63 * pow(v, 0.756)) / 63;
    },
    { cols: 4, rows: 4, side, samples: 1 },
  );
  console.log('cut_' + name);
}
trace('swallow', 'A shallow ascending wing with a much tighter returning hook', [
  stroke(bend([-0.891, -0.411], [0.883, -0.534], [0.533, 0.746]), 0.167),
  stroke(bend([0.533, 0.746], [0.334, 0.215], [-0.512, 0.034]), 0.087, 0.316, 0.319, 0.347, -1),
]);
trace(
  'orchid',
  'Five tall purple petals flare from a common hilt',
  many(5, (i, a) =>
    stroke(
      rotateStroke(a, (t) => {
        const p = t * tau;
        return [0.173 * sin(p) * (0.846 - 0.314 * cos(p)), 0.437 * (1 - cos(p))];
      }),
      0.067,
      i * 0.042,
      0.411,
      0.417,
    ),
  ),
);
trace('widow', 'Four parallel scissor cuts close across the same point', [
  ...[-1, 1].flatMap((s, i) => [
    stroke(bend([s * 0.871, 0.694], [s * 0.231, -0.421], [-s * 0.626, -0.73]), 0.117, 0.135 * i, 0.498, 0.372, s),
    stroke(
      bend([s * 0.711, 0.756], [s * 0.161, -0.131], [-s * 0.824, -0.414]),
      0.043,
      0.153 * i + 0.051,
      0.45,
      0.347,
      -s,
    ),
  ]),
]);
trace(
  'triskelion',
  'Three hooked turning blades in a tight asymmetric pinwheel',
  many(3, (i, a) =>
    stroke(rotateStroke(a, arc(0.236, 4.674, 0.428, 0.569, 0.37, 0)), 0.111, i * 0.05, 0.573, 0.381),
  ),
);
trace(
  'stag',
  'Paired swept antlers with fine branching prongs',
  [-1, 1].flatMap((s, i) => [
    stroke(bend([0.023 * s, -0.773], [1.118 * s, -0.184], [0.595 * s, 0.783]), 0.119, 0.035 * i, 0.431, 0.463, s),
    ...many(3, (j) =>
      stroke(
        bend(
          [s * (0.317 + 0.166 * j), -0.439 + 0.277 * j],
          [s * (0.265 + 0.193 * j), -0.056 + 0.264 * j],
          [s * (0.01 + 0.169 * j), 0.18 + 0.249 * j],
        ),
        0.059,
        0.108 + j * 0.096,
        0.261,
        0.378,
        s,
      ),
    ),
  ]),
);
trace(
  'manta',
  'Twin wave fronts crossing over a pointed tail',
  [-1, 1].flatMap((s, i) => [
    stroke(bend([0.921 * s, 0.232], [0.147 * s, 1.031], [0, -0.738]), 0.151, i * 0.055, 0.551, 0.393, s),
    stroke(bend([0.813 * s, 0.069], [0.319 * s, 0.279], [0, -0.676]), 0.054, 0.124 + 0.034 * i, 0.453, 0.296, s),
  ]),
);
trace('rift', 'A diagonal rupture opens into a row of broken spears', [
  stroke(line([-0.823, -0.627], [0.813, 0.632]), 0.137),
  ...many(10, (i) => {
    const t = i / 9,
      d = i % 2 ? 1 : -1,
      x = 1.326 * t - 0.661,
      y = x * 0.729;
    return stroke(
      bend([x, y], [x - 0.191 * d, y + 0.081 * d], [x - 0.092 * d, y + (0.229 + 0.187 * sin(3 * t)) * d]),
      0.059,
      0.077 + t * 0.327,
      0.202,
      0.394,
    );
  }),
]);
trace('viper', 'A long changing wave uncoils, then forks at its tip', [
  stroke((t) => [-0.873 + 1.624 * t, 0.467 * sin(2.363 * PI * t - 0.81)], 0.133, 0, 0.645, 0.371),
  ...[-1, 1].map((s) => stroke(line([0.446, 0.065], [0.863, 0.39 + 0.219 * s]), 0.054, 0.322, 0.268, 0.37)),
]);
trace('crescent', 'A falling hooked moon with a broken second edge', [
  stroke(arc(2.256, -1.86, 0.774, 0.782, -0.092, 0.112), 0.181, 0, 0.64, 0.395),
  stroke(arc(1.659, -1.396, 0.526, 0.664, -0.047, 0.107), 0.066, 0.154, 0.366, 0.353, -1),
]);
trace('tornado', 'A vertical stroke of three narrowing coils', [
  stroke(
    (t) => [(0.824 - 0.541 * t) * cos(3 * tau * t), 0.718 - 1.443 * t + 0.082 * sin(3 * tau * t)],
    0.096,
    0,
    0.659,
    0.443,
  ),
]);
trace('boar', 'Two rising tusks and a swift low crossing line', [
  ...[-1, 1].map((s, i) =>
    stroke(bend([s * 0.381, -0.658], [s * 1.034, 0.028], [s * 0.333, 0.779]), 0.159, i * 0.073, 0.435, 0.376, s),
  ),
  stroke(bend([-0.821, -0.441], [0, -0.7], [0.839, 0.132]), 0.123, 0.282, 0.386, 0.342),
]);
trace('fold', 'A half-turn folded into a second crossing loop', [
  stroke((t) => [0.838 * sin(tau * t), 0.502 * sin(2 * tau * t)], 0.11, 0, 0.611, 0.436),
  stroke((t) => [0.607 * sin(tau * t), -0.317 * sin(2 * tau * t)], 0.049, 0.131, 0.49, 0.361, -1),
]);
trace('lattice', 'Paired rakes meet across a square cage of cuts', [
  ...[-1, 0, 1].flatMap((s, i) => [
    stroke(line([-0.641, -0.459 * s - 0.138], [0.718, -0.459 * s + 0.128]), 0.086, 0.051 * i, 0.339, 0.346),
    stroke(line([0.464 * s - 0.12, 0.747], [0.464 * s + 0.119, -0.761]), 0.082, 0.2 + 0.05 * i, 0.333, 0.288, -1),
  ]),
]);
trace('dawn', 'The first rays of a sunrise break over a low sword line', [
  stroke(arc(PI, 0, 0.87, 0.755, 0, -0.316), 0.131),
  stroke(line([-0.911, -0.338], [0.901, -0.338]), 0.091, 0.094, 0.324, 0.534),
  ...many(7, (i) =>
    stroke(
      rotateStroke(0.25 + i * 0.435, line([0.116, -0.056], [0.743, -0.051])),
      0.052,
      0.082 + i * 0.018,
      0.352,
      0.446,
    ),
  ),
]);
trace('thorn', 'Barb after barb unfurls behind an arcing sting', [
  stroke(arc(-2.931, 1.595, 0.769, 0.713, -0.046, -0.012), 0.121),
  ...many(7, (i) =>
    stroke(
      rotateStroke(0.571 * i - 2.43, bend([0.686, 0], [0.393, 0.024], [0.264, -0.219])),
      0.068,
      0.033 + i * 0.056,
      0.224,
      0.391,
    ),
  ),
]);
trace(
  'helix',
  'Two contrary corkscrew strokes tighten along a horizontal thrust',
  [-1, 1].map((d, i) =>
    stroke(
      (t) => [1.77 * t - 0.871, d * (0.463 - 0.391 * t) * sin(t * 2.53 * tau)],
      0.089,
      0.034 * i,
      0.67,
      0.429,
      d,
    ),
  ),
);
trace(
  'ripple',
  'Three staggered wave cuts breaking across the lower edge',
  [-1, 0, 1].map((d, i) =>
    stroke(
      bend([-0.841, 0.391 + d * 0.227], [0.495, -0.983 + d * 0.377], [0.877, 0.097 + d * 0.347]),
      i === 1 ? 0.149 : 0.077,
      i * 0.078,
      0.473,
      0.338,
    ),
  ),
);
trace('sunburst', 'Nine lances fan into an arc around a central stab', [
  ...expel(9, 0.871, 0.116, 0.083, 0.133),
  stroke(arc(0.096, 1.834 * PI, 0.651, 0.615), 0.051, 0.023, 0.631, 0.367),
]);
trace('crane', 'A rising diagonal beak with a pair of long swept feathers', [
  stroke(bend([-0.732, -0.593], [0.333, -0.321], [0.845, 0.713]), 0.122, 0.18, 0.431, 0.393),
  ...many(4, (i) =>
    stroke(
      bend(
        [0.476 - i * 0.191, 0.242 - i * 0.156],
        [-0.083 - i * 0.21, -0.171 + i * 0.106],
        [-0.17 - i * 0.239, 0.819 - i * 0.133],
      ),
      0.072,
      0.092 * i,
      0.387,
      0.413,
    ),
  ),
]);
trace('scorpion', 'A coiled sting springs across an open pair of claws', [
  stroke((t) => [0.561 * cos(5.332 * t + 0.473), 0.511 * sin(5.332 * t + 0.473) + 0.296], 0.109, 0, 0.504, 0.321),
  stroke(line([0.472, -0.032], [-0.382, -0.881]), 0.129, 0.382, 0.28, 0.277),
  ...[-1, 1].map((s) =>
    stroke(
      rotateStroke(s * 0.071, bend([s * 0.682, 0.174], [s * 1.067, -0.571], [s * 0.322, -0.497])),
      0.094,
      0.054,
      0.378,
      0.397,
      s,
    ),
  ),
]);
trace('rapier', 'A precise forward point and a fan of glancing deflections', [
  stroke(line([-0.931, 0], [0.933, 0]), 0.096, 0.119, 0.271, 0.626),
  ...[-1, 1].flatMap((s, i) => [
    stroke(bend([0.425, 0], [0.146, s * 0.499], [-0.357, s * 0.536]), 0.062, 0.174 + i * 0.04, 0.429, 0.267, s),
    stroke(line([0.336, 0], [0.576, s * 0.434]), 0.049, 0.234, 0.198, 0.312, s),
  ]),
]);
trace(
  'eight',
  'An eight-point compass carved with four sweeping axes',
  many(4, (i, a) =>
    stroke(
      rotateStroke(a * 0.5, bend([-0.864, -0.192], [0, 0.138], [0.871, 0.031])),
      i % 2 ? 0.072 : 0.102,
      0.079 * i,
      0.39,
      0.433,
    ),
  ),
);
trace(
  'hurricane',
  'Two large hooks accelerate into a tight eye',
  [-1, 1].map((s, i) =>
    stroke((t) => rotate(6.617 * t + 0.391, [s * (0.839 - 0.68 * t), 0]), 0.097, i * 0.021, 0.64, 0.361, s),
  ),
);
trace('fang', 'Four ragged teeth around a pair of folding jaw lines', [
  ...[-1, 1].map((s, i) =>
    stroke(bend([-0.83, 0.441 * s], [0, 1.119 * s], [0.819, 0.476 * s]), 0.096, 0.018 * i, 0.474, 0.47, s),
  ),
  ...[-1, 1].flatMap((s, i) =>
    [-1, 1].map((d, j) =>
      stroke(
        bend([d * 0.615, 0.611 * s], [d * 0.561, 0.113 * s], [d * 0.157, 0.077 * s]),
        0.114,
        0.183 + j * 0.051 + i * 0.038,
        0.297,
        0.34,
        d * s,
      ),
    ),
  ),
]);
