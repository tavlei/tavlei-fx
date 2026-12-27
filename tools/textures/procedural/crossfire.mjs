// node --import tsx tools/textures/procedural/crossfire.mjs [--check]
// The shape and the impact samples use the same normalized coordinate system.
import { fieldAt, patterns } from '../../../spec/src/threat.ts';
import { bell, clamp, generator, smooth } from './mask.mjs';
const mask = generator(import.meta.url);
const { floor, abs, cos, PI, max } = Math;
const side = 192;
for (const key of Object.keys(patterns)) {
  const fields = Array.from({ length: side * side }, (_, i) =>
    fieldAt(key, (((i % side) + 0.5) * 2) / side - 1, ((floor(i / side) + 0.5) * 2) / side - 1),
  );
  mask(
    'danger_' + key,
    'Locked perimeter and time of arrival for the ' + key.replaceAll('_', ' ') + ' pattern',
    (x, z, k) => {
      const index = floor((x + 1) * side * 0.5) + floor((z + 1) * side * 0.5) * side;
      const { edge, arrival } = fields[index];
      if (edge > 0.006) return 0;
      const t = k / 23;
      const outer = smooth(0.005, -0.009, edge);
      const lip = bell((edge + 0.019) / 0.011);
      const fringe = bell((edge + 0.049) / 0.012);
      const wake = bell((arrival - t) / 0.037);
      const before = smooth(arrival - 0.01, arrival + 0.032, t);
      const stripes = 0.5 + 0.5 * cos((x + z) * PI * 17);
      const shimmer = bell((edge + 0.077 + 0.018 * cos(9 * x + 6 * z + 13 * t)) / 0.029);
      const score = 0.614 * lip + 0.263 * fringe + 0.098 * shimmer + 0.154 * stripes ** 4;
      return [
        outer * clamp(0.453 + score + 0.548 * wake + 0.423 * before),
        clamp(0.291 + score + 0.641 * wake + 0.489 * before + 0.111 * t),
      ];
    },
    { cols: 6, rows: 4, side, samples: 1 },
  );
  console.log(key);
}
