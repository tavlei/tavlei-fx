// Field coordinates use x across the map and z down its surface. The boundary
// is fixed for the full telegraph. Only the time-of-arrival field changes the fill.
// A negative distance means inside. Values are in units of the half-width.
const { abs, cos, sin, atan2, max, min, hypot, PI, floor } = Math;
const tau = PI * 2;
const clip = (x: number) => max(0, min(1, x));
const turn = (a: number) => a - floor(a);
const sector = (x: number, z: number, n: number, angle = 0) => turn(((atan2(z, x) + angle) * n) / tau + 0.5) - 0.5;
const box = (x: number, z: number, w: number, h: number, r = 0.018) => {
  const a = abs(x) - w + r,
    b = abs(z) - h + r;
  return min(0, max(a, b)) + hypot(max(a, 0), max(b, 0)) - r;
};
const diag = (x: number, z: number) => (x + z) * Math.SQRT1_2;
const circle = (x: number, z: number, h: number) => hypot(x, z) - h;
const spoke = (x: number, z: number, n: number, offset = 0) => {
  const a = (sector(x, z, n, offset) * tau) / n,
    r = hypot(x, z);
  return [r * cos(a), r * sin(a)] as const;
};
const tile = (x: number, n: number) => Math.round(x / n);
const linear = (z: number) => clip(0.5 + 0.529 * z);
type Shape = (x: number, z: number, r: number, a: number) => [number, number];
export const patterns = {
  checkerboard: (x, z) => {
    const i = tile(x, 0.392),
      k = tile(z, 0.392);
    return [
      max(box(x - 0.392 * i, z - 0.392 * k, 0.18, 0.18), abs(i) > 2 || abs(k) > 2 || (i + k) % 2 !== 0 ? 1 : -1),
      clip(0.5 + (i + k) * 0.08 + 0.5 * hypot(x - 0.392 * i, z - 0.392 * k)),
    ];
  },
  twin_fans: (x, z, r) => [max(r - 0.935, 0.142 - r, abs(z) - 0.661 * abs(x)), clip((r - 0.143) / 0.79)],
  anchor_cross: (x, z, r) => [
    min(box(x, z, 0.148, 0.91), box(x, z + 0.338, 0.766, 0.137), max(abs(r - 0.731) - 0.137, -z + 0.16)),
    linear(z),
  ],
  ember_spiral: (x, z, r, a) => {
    const d = abs(turn(a / tau - r * 1.334) - 0.5);
    return [max(0.128 - r, r - 0.936, (d - 0.153) * min(1, r * 3.9)), clip(1 - r / 0.941)];
  },
  rail_pair: (x, z) => [box(abs(x) - 0.467, z, 0.136, 0.931, 0.056), linear(z)],
  hex_ring: (x, z) => {
    const [u, v] = spoke(x, z, 6);
    return [max(abs(u - 0.662) - 0.209, abs(v) - 0.323), clip(0.5 + v * 1.553)];
  },
  safe_lane: (x, z, r) => [max(r - 0.946, 0.149 - abs(diag(x, z))), clip(1 - r / 0.941)],
  bullseyes: (x, z, r) => [min(r - 0.227, abs(r - 0.523) - 0.097, abs(r - 0.862) - 0.087), clip(1 - r / 0.95)],
  hour_hand: (x, z, r) => {
    const [u, v] = spoke(x, z, 3, -0.324);
    return [max(min(r - 0.238, box(u - 0.46, v, 0.461, 0.128)), r - 0.939), clip((u - 0.115) / 0.78)];
  },
  lunar_crescent: (x, z, r) => [max(r - 0.918, 0.689 - hypot(x - 0.389, z + 0.113)), linear(x)],
  nested_diamonds: (x, z) => {
    const m = abs(x) + abs(z);
    return [min(abs(m - 0.371) - 0.128, abs(m - 0.839) - 0.096) * 0.707, clip(m / 0.937)];
  },
  pollen_wheel: (x, z, r) => {
    const [u, v] = spoke(x, z, 7, -0.16);
    return [min(r - 0.19, circle(u - 0.606, v, 0.226)), clip(0.241 + abs(u - 0.603) * 0.721 + v)];
  },
  sawtooth: (x, z) => {
    const u = turn(z * 1.438 + 0.291);
    return [max(abs(z) - 0.937, (abs(x - 0.647 * (4 * abs(u - 0.5) - 1)) - 0.292) * 0.462), linear(z)];
  },
  tidal_split: (x, z, r) => [max(r - 0.94, abs(abs(z - 0.27 * sin(6 * x)) - 0.365) - 0.166), linear(x)],
  double_helix: (x, z) => [max(abs(z) - 0.917, abs(abs(x) - 0.622 * abs(sin(5 * z))) - 0.145), linear(z)],
  blast_grid: (x, z) => {
    const d = min(abs(abs(x) - 0.479), abs(abs(z) - 0.479));
    return [max(box(x, z, 0.87, 0.87, 0.123), d - 0.116), clip((abs(x) + abs(z)) * 0.604)];
  },
  pincer: (x, z) => {
    const u = diag(x, z),
      v = diag(x, -z);
    return [
      min(box(u, v, 0.965, 0.147, 0.116), box(u, v, 0.147, 0.968, 0.119), circle(abs(x) - 0.739, z, 0.192)),
      clip(0.843 - 0.5 * min(1, abs(u) + abs(v))),
    ];
  },
  fault_rings: (x, z) => [abs(hypot(abs(x) - 0.412, z) - 0.396) - 0.128, clip(1 - abs(x) / 0.954)],
  start_gate: (x, z) => [
    min(box(abs(x) - 0.697, z, 0.131, 0.859), box(x, z + 0.721, 0.753, 0.132), box(x, z - 0.74, 0.223, 0.132)),
    linear(z),
  ],
  scarab: (x, z, r) => {
    const [u, v] = spoke(x, z, 6, PI / 6);
    return [min(box(x, z, 0.263, 0.43, 0.218), max(box(u - 0.616, v, 0.305, 0.093), r - 0.909)), clip(r / 0.94)];
  },
  zigzag_wall: (x, z) => {
    const k = tile(x, 0.36);
    return [
      max(box(x - k * 0.36, z - 0.234 * (k % 2 ? 1 : -1), 0.141, 0.607, 0.04), abs(k) > 2 ? 1 : -1),
      clip(0.5 + 0.41 * z + 0.151 * k),
    ];
  },
  meteor_marks: (x, z, r) => {
    const [u, v] = spoke(x, z, 4, PI * 0.25);
    return [
      min(r - 0.331, circle(u - 0.734, v, 0.205)),
      clip(min(0.974, r < 0.485 ? r * 1.52 : 0.482 + hypot(u - 0.734, v) * 2.56)),
    ];
  },
  serpent_lane: (x, z) => [max(abs(z) - 0.942, (abs(x - 0.547 * sin(5.13 * z)) - 0.237) * 0.773), linear(-z)],
  radiant_star: (x, z, r) => {
    const [u, v] = spoke(x, z, 5, -PI * 0.5);
    return [max(r - 0.933, abs(v) + 0.426 * u - 0.412), clip(r / 0.939)];
  },
} satisfies Record<string, Shape>;
export type Threat = keyof typeof patterns;
export function fieldAt(key: Threat, x: number, z: number) {
  const [edge, arrival] = patterns[key](x, z, hypot(x, z), atan2(z, x));
  return { edge, arrival };
}
export function inThreat(key: Threat, x: number, z: number, diameter: number) {
  if (!Number.isFinite(diameter) || diameter <= 0) throw Error('Invalid marker diameter');
  return fieldAt(key, (x * 2) / diameter, (z * 2) / diameter).edge <= 0;
}
