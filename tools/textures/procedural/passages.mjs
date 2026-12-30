// Small, cut-out apparitions. Each signed distance field is sampled into a
// 16-frame reveal whose break-up follows the same feature across all frames.
// node tools/textures/procedural/passages.mjs [--check]
import { generator, clamp, smooth, bell, noise, hash, segment, sdBox } from './mask.mjs';
const { abs, sin: S, cos: C, min, max, atan2, hypot, floor, PI } = Math;
const mask = generator(import.meta.url);
const id = (x, y, a, b) => hypot(x - a, y - b);
const trim = (outer, ...holes) => max(outer, -min(...holes));
function visit(key, desc, entry, shape) {
  mask(
    'visit_' + key,
    desc,
    (u, v, k) => {
      const f = k / 15,
        t = entry ? 1 - f : f;
      // The bitmap is top first. All shape coordinates have +y up.
      const y = -v,
        x = abs(u),
        r = hypot(x, y),
        a = atan2(y, x);
      const orb = (cx, cy, R) => id(x, y, cx, cy) - R;
      const oval = (cx, cy, w, h) => (hypot((x - cx) / w, (y - cy) / h) - 1) * min(h, w);
      const box = (cx, cy, w, h, c = 0.018) => sdBox(x - cx, y - cy, w, h, c);
      const rod = (x0, y0, x1, y1, w = 0.036) => segment(x, y, x0, y0, x1, y1) - w;
      const arc = (cx, cy, R, w = 0.029) => abs(orb(cx, cy, R)) - w;
      const [d, mark = 1] = shape(x, y, r, a, t, orb, oval, box, rod, arc);
      if (d > 0.067) return 0;
      const grain = 0.71 * noise(u * 7.5, 8 * y) + 0.29 * hash(floor(54 * u), floor(54 * y));
      const cut = 0.64 * (0.5 + 0.5 * y) + 0.375 * grain;
      const front = smooth(0.248, 1, t) * 1.094 - 0.092;
      const edge = bell((cut - front) / 0.046),
        bead = bell((d + 0.044) / 0.012);
      const alpha = smooth(0.032, 0.005, d) * smooth(front - 0.055, front + 0.016, cut);
      const ink = 0.196 + 0.59 * smooth(0.01, -0.074, d) + 0.102 * y + 0.129 * grain;
      return [alpha, clamp(ink + 0.271 * bead + 0.326 * edge - 0.58 * smooth(0.017, -0.012, mark))];
    },
    { side: 128, cols: 4, rows: 4, samples: 2, timing: 'lifetime' },
  );
}
visit(
  'little_ghost',
  'An escaping ghost peeks out of a ragged, fluttering sheet.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    trim(
      min(orb(0, 0.221, 0.506), max(box(0, -0.154, 0.506, 0.407), -0.461 + 0.099 * C(16 * x + 6 * t) - y)),
      oval(0.18, 0.235, 0.081, 0.126),
      oval(0, -0.036, 0.049, 0.066),
    ),
    rod(0.326, 0.003, 0.387, 0.028, 0.022),
  ],
);
visit(
  'bone_token',
  'A cracked bone token hangs for a breath above a burst of pale splinters.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    trim(
      min(oval(0, 0.212, 0.568, 0.507), box(0, -0.319, 0.341, 0.267, 0.063), orb(0.388, -0.114, 0.129)),
      orb(0.203, 0.121, 0.144),
      rod(0.047, -0.051, 0.098, -0.166, 0.041),
    ),
    min(
      rod(0.131, -0.379, 0.131, -0.601, 0.028),
      rod(0, -0.392, 0, -0.584, 0.025),
      rod(0.353, 0.569, 0.201, 0.399, 0.017),
    ),
  ],
);
visit(
  'burnt_candle',
  'A shrinking candle drops a bead of wax as its flame drifts up.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      box(0, -0.226, 0.231, 0.362, 0.03),
      box(0, -0.581, 0.421, 0.067),
      rod(0, 0.103, 0, 0.278, 0.032),
      oval(0.049 * S(t * 4), 0.437, 0.146, 0.278 - 0.093 * t),
      orb(0.248, 0.043 - 0.306 * t, 0.066),
    ),
    min(oval(0, 0.423, 0.069, 0.128), rod(0.164, 0.04, 0.164, -0.283)),
  ],
);
visit(
  'broken_heart',
  'A cleft heart pulls apart above a fan of falling red sparks.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    max(
      min(orb(0.299, 0.267, 0.322), max(1.127 * x - y - 0.665, y - 0.235, x - 0.57)),
      -y * 0.014 + 0.037 + 0.19 * t + 0.059 * S(13 * y) - x,
    ),
    rod(0.361, 0.432, 0.427, 0.378, 0.043),
  ],
);
visit(
  'fallen_crown',
  'Four jewels break free from a fallen crown above a fading gold ring.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      max(box(0, 0.043, 0.619, 0.393), y - 0.064 - 0.39 * abs(C(5 * x))),
      box(0, -0.42, 0.532, 0.076),
      orb(0.603, 0.518 + 0.13 * t, 0.082),
      orb(0, 0.549 + 0.114 * t, 0.084),
    ),
    min(orb(0.339, -0.137, 0.088), orb(0, -0.137, 0.124)),
  ],
);
visit(
  'broken_vial',
  'An alchemist’s vial splits along a jagged fault and exhales a puff of vapour.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      trim(
        min(orb(0, -0.186, 0.437), box(0, 0.253, 0.171, 0.243), box(0, 0.494, 0.259, 0.069)),
        max(orb(0, -0.176, 0.319), -0.088 - y),
      ),
      orb(0.357, 0.35 + 0.22 * t, 0.061),
      orb(0.551, 0.501 + 0.201 * t, 0.095),
    ),
    min(abs(x - 0.174 - 0.068 * S(16 * y)) - 0.028, orb(0, -0.377, 0.083)),
  ],
);
visit(
  'lost_signal',
  'A tiny receiver loses two last radio pulses before its display goes dark.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      box(0, -0.228, 0.568, 0.283, 0.127),
      rod(0.289, 0.029, 0.448, 0.329),
      orb(0.48, 0.361, 0.084),
      max(arc(0, 0.121, 0.483 + 0.115 * t, 0.041), 0.465 - y),
      max(arc(0, 0.129, 0.682 + 0.091 * t, 0.041), 0.593 - y),
    ),
    min(rod(0.161, -0.116, 0.311, -0.303), rod(0.158, -0.303, 0.302, -0.116)),
  ],
);
visit(
  'farewell_lantern',
  'A sky lantern climbs, leaving two small tassels and a trail of embers.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      oval(0, 0.166, 0.466, 0.469),
      box(0, 0.616, 0.258, 0.062),
      box(0, -0.244, 0.261, 0.081),
      rod(0.141, -0.246, 0.197 + 0.069 * S(7 * t), -0.671, 0.038),
      oval(0, -0.462, 0.068, 0.159),
    ),
    min(arc(0.279, 0.147, 0.336, 0.023), box(0.192, -0.236, 0.037, 0.053)),
  ],
);
visit(
  'withered_bloom',
  'Bent leaves and a seed head peel away from the stem of a wilting flower.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      rod(0, -0.648, 0, 0.299, 0.043),
      rod(0, -0.394, 0.379, -0.252 - 0.24 * t, 0.087),
      orb(0, 0.372, 0.149),
      orb(0.257, 0.403 - 0.173 * t, 0.148),
      orb(0.127, 0.598, 0.119),
      orb(0.21, 0.129 - 0.381 * t, 0.103),
    ),
    orb(0, 0.37, 0.094),
  ],
);
visit(
  'vanishing_fang',
  'A grinning mouth with two long fangs evaporates into violet dust.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      max(arc(0, 0.316, 0.557, 0.093), y - 0.171),
      max(abs(x - 0.33) - 0.083 - 0.116 * y, -0.574 - y, y + 0.104),
      rod(0.136, 0.281, 0.44, 0.477, 0.071),
    ),
    orb(0.264, 0.354, 0.042),
  ],
);
visit(
  'last_chime',
  'A cracked bell swings beneath two arcs of diminishing echoes.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      max(box(0, 0.086, 0.39, 0.398, 0.207), x - 0.294 + 0.167 * y),
      box(0, -0.321, 0.437, 0.098),
      orb(0, -0.522, 0.119),
      orb(0, 0.511, 0.108),
      max(arc(0, 0.025, 0.573 + 0.298 * t, 0.044), 0.526 - x),
    ),
    min(rod(0.049, 0.049, 0.187, -0.089), rod(0.187, -0.089, 0.017, -0.273)),
  ],
);
visit(
  'fractured_mask',
  'A pierced half mask splits into upward drifting porcelain flecks.',
  false,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    trim(
      max(oval(0, 0.063, 0.613, 0.729), x - 0.473 - 0.232 * y),
      rod(0.153, 0.121, 0.419, 0.209, 0.069),
      box(0, -0.26, 0.161, 0.041),
    ),
    min(abs(x - 0.263 - 0.076 * S(12 * y)) - 0.022, arc(0.024, 0.591, 0.151)),
  ],
);
visit(
  'sun_hatch',
  'Sun rays split a rough eggshell as a young star rises.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      orb(0, 0.269, 0.297),
      max(r - 0.639, y + 0.112 - 0.083 * C(19 * x)),
      max(abs(hypot(x, y - 0.251) - 0.48) - 0.071, S(10 * atan2(y - 0.251, x)) - 0.17, 0.044 - y),
    ),
    min(orb(0.277, -0.362, 0.063), orb(0.081, -0.443, 0.09)),
  ],
);
visit(
  'spark_fox',
  'A fox face peeks through an ember trail before the first step.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      max(oval(0, -0.116, 0.564, 0.441), 0.677 * x - y - 0.604),
      max(0.091 - y, abs(x - 0.4) - 0.263 + 0.326 * y, y - 0.704),
    ),
    min(
      oval(0.204, -0.116, 0.047, 0.089),
      orb(0, -0.351, 0.069),
      max(0.236 - y, abs(x - 0.401) - 0.15 + 0.233 * y),
    ),
  ],
);
visit(
  'tide_key',
  'Water beads join the bow of a key as it lifts out of a ripple.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      arc(0, 0.313, 0.338, 0.087),
      box(0, -0.266, 0.076, 0.387),
      box(0.106, -0.594, 0.156, 0.069),
      box(0.11, -0.379, 0.169, 0.058),
      orb(0.533, 0.111 + 0.293 * t, 0.079),
    ),
    box(0, -0.26, 0.023, 0.239),
  ],
);
visit(
  'mushroom_circle_in',
  'A spotted mushroom grows on a short spray of grass.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      max(oval(0, 0.074, 0.612, 0.518), 0.024 - y),
      oval(0, -0.17, 0.273, 0.381),
      rod(0.297, -0.47, 0.466, -0.282),
      rod(0.357, -0.493, 0.563, -0.44),
    ),
    min(orb(0.173, 0.373, 0.088), orb(0.427, 0.194, 0.065), oval(0.103, -0.196, 0.039, 0.077)),
  ],
);
visit(
  'clockwork_chick',
  'A wind-up chick opens tiny wings around a diamond-shaped beak.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      orb(0, -0.121, 0.448),
      orb(0, 0.293, 0.323),
      rod(0.375, -0.097, 0.635, 0.19 * S(7 * t), 0.104),
      rod(0.168, -0.465, 0.187, -0.674, 0.049),
      box(0.224, -0.666, 0.121, 0.048),
      arc(0, 0.662, 0.082, 0.041),
    ),
    min(orb(0.132, 0.343, 0.051), abs(x) + abs(y - 0.19) - 0.104, box(0, -0.19, 0.219, 0.058)),
  ],
);
visit(
  'clear_sky',
  'A round sun emerges over three banks of cloud and rising wind.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      max(orb(0, 0.362, 0.307), 0.095 - y),
      orb(0, 0.073, 0.287),
      orb(0.343, -0.071, 0.264),
      box(0, -0.214, 0.517, 0.125, 0.11),
      rod(0.143, -0.483, 0.558, -0.483, 0.037),
      rod(0, -0.619, 0.301, -0.619, 0.041),
    ),
    min(rod(0.143, 0.126, 0.368, 0.093, 0.027), orb(0.328, -0.147, 0.049)),
  ],
);
visit(
  'seed_capsule',
  'A tiny leaf grows inside a ribbed pod before a green flash.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      arc(0, 0, 0.637, 0.073),
      rod(0, -0.523, 0, 0.115),
      rod(0.087, 0.064, 0.366, 0.346, 0.104),
      oval(0.232, 0.223, 0.129, 0.169),
      box(0, -0.416, 0.351, 0.093, 0.076),
    ),
    rod(0.041, 0.071, 0.351, 0.309, 0.024),
  ],
);
visit(
  'winter_owl',
  'A round owl leaves a fan of frost on the ground.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      oval(0, 0, 0.468, 0.576),
      oval(0.433, -0.126, 0.141, 0.281),
      max(y - 0.69, 0.195 - y, abs(x - 0.344) - 0.267 + 0.341 * y),
      rod(0.089, -0.534, 0.23, -0.558, 0.057),
    ),
    min(
      arc(0.196, 0.122, 0.163, 0.036),
      orb(0.179, 0.112, 0.061),
      abs(x) + abs(y + 0.079) - 0.088,
      rod(0.031, -0.312, 0.144, -0.225, 0.024),
    ),
  ],
);
visit(
  'rock_helmet',
  'Stone chips lock into the crest of a heavy helmet.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      trim(max(oval(0, 0.049, 0.51, 0.56), -y - 0.149), box(0.27, 0.035, 0.189, 0.061, 0.044)),
      rod(0.378, -0.11, 0.267, -0.512, 0.118),
      box(0, 0.123, 0.065, 0.614),
      rod(0, 0.495, 0.362, 0.673, 0.072),
    ),
    min(arc(0.084, 0.136, 0.346), box(0, -0.066, 0.027, 0.201)),
  ],
);
visit(
  'new_moon',
  'Two rising moons frame a small four-pointed star.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      trim(orb(0.196, 0.073, 0.483), orb(-0.052, 0.146, 0.443)),
      0.883 * x + abs(y - 0.299) - 0.266,
      orb(0, -0.479, 0.077),
      orb(0.19, -0.641, 0.042),
    ),
    min(orb(0.573, 0.267, 0.038), orb(0.523, 0.032, 0.062), orb(0.396, -0.126, 0.043)),
  ],
);
visit(
  'rook_arrival',
  'A stone rook snaps onto a marked square with a burst of mortar.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      box(0, -0.47, 0.456, 0.108),
      box(0, -0.256, 0.324, 0.051),
      box(0, 0.038, 0.232, 0.304),
      box(0, 0.335, 0.37, 0.128),
      box(0.336, 0.513, 0.091, 0.128),
      box(0, 0.523, 0.084, 0.141),
    ),
    min(box(0, 0.048, 0.061, 0.122), box(0, -0.478, 0.333, 0.023)),
  ],
);
visit(
  'deep_diver',
  'A brass diving helmet surfaces in a spray of luminous bubbles.',
  true,
  (x, y, r, a, t, orb, oval, box, rod, arc) => [
    min(
      orb(0, 0.022, 0.514),
      box(0.491, 0.01, 0.107, 0.174, 0.059),
      box(0, -0.464, 0.437, 0.135),
      orb(0.48, 0.432 + 0.251 * t, 0.069),
      orb(0.258, 0.619 + 0.083 * t, 0.042),
    ),
    min(
      arc(0, 0.034, 0.356, 0.048),
      max(orb(0, 0.037, 0.297), min(abs(x - 0.143) - 0.023, abs(y - 0.052) - 0.024)),
      box(0, -0.448, 0.313, 0.032),
    ),
  ],
);
