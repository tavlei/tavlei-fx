// The U coordinate stores faceted lighting, V picks a swatch. Warm highlights,
// cool reflected light, and narrow transitions keep faces distinct at icon size.
import { generator, clamp, smooth, bell } from './mask.mjs';
const write = generator(import.meta.url, '2026-12-28');
const ink = '0c1025 171e37 283657 465877';
const pearl = '74759c b4bcdb f1e5ce fffced';
const plum = '1e183e 39295d 53408c 8971bd';
const gold = '973347 e57723 faba43 fff494';
const swatches = {
  swallow: ['081948 0a376b 1179bc 7de3fc', pearl, '871e32 c33631 ff6239 ffb063', ink],
  crane: [gold, '555d94 8197b9 c9ccdd fff6de', '9f1536 d2263a f44128 ff8656', ink],
  bat: [plum, '472047 7c336c ce6197 ff9d93', gold, '10102d 17153f 322953 644786'],
  monarch: ['a62d1c e5490e ff7607 ffad2e', gold, pearl, '090b1c 131526 251c33 483149'],
};
const channels = (str) =>
  str.split(' ').map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
for (const [name, coats] of Object.entries(swatches)) {
  const ramps = coats.map(channels);
  write('flight_' + name, 'Feather, skin and wing pigments for the ' + name, () => 1, {
    side: 128,
    samples: 1,
    palette: (_, u, v) => {
      const i = Math.min(3, Math.floor(4 * v));
      const ramp = ramps[i];
      const grade = smooth(0.248, 0.331, u) + smooth(0.5, 0.585, u) + smooth(0.77, 0.827, u);
      const low = Math.min(2, Math.floor(grade));
      return ramp[low].map((c, j) =>
        clamp((c + (ramp[low + 1][j] - c) * (grade - low)) * (0.962 + 0.068 * (4 * v - i))),
      );
    },
  });
}

write(
  'flight_plume',
  'Curved flight feather with small separations between vanes',
  (x, y) => {
    const a = x + 0.28 * y * y + 0.071 * y - 0.13;
    const u = clamp(0.43 - y * 0.59);
    const width = 0.32 * Math.pow(Math.sin(Math.PI * u), 0.72) * (a < 0 ? 1 : 0.66);
    const bare = smooth(0, 0.24, Math.abs(a));
    const vane =
      clamp((width - Math.abs(a)) * 36) * (1 - bare * smooth(0.73, 0.97, Math.cos(41 * y + 37 * Math.abs(a))));
    const rachis = clamp((0.02 - Math.abs(a)) * 45) * smooth(0.97, 0.78, Math.abs(y));
    return [Math.max(rachis, vane), clamp(0.83 + a * 0.65 + rachis * 0.19)];
  },
  { side: 96, samples: 3 },
);
write(
  'flight_ripples',
  'Two low broken rings from wading feet',
  (x, y) => {
    const a = Math.atan2(y, x);
    const r = Math.hypot(x, y);
    return (
      0.88 * bell((r - 0.854 - 0.01 * Math.cos(5 * a)) / 0.036) +
      0.66 * bell((r - 0.674) / 0.022) * smooth(-0.32, 0.51, Math.sin(4 * a + 0.32))
    );
  },
  { side: 128, samples: 3 },
);
write('flight_shadow', 'Soft contact shadow below a wingbeat', (x, y) => bell(2.33 * x) * bell(3.81 * y), {
  side: 64,
});
write(
  'flight_pollen',
  'Speck of pollen with short crossed rays',
  (x, y) => {
    const r = Math.hypot(x, y),
      a = Math.atan2(y, x);
    return smooth(0.93, 0.14, r * (2.6 - 1.6 * Math.pow(Math.cos(2 * a), 6)));
  },
  { side: 64, samples: 3 },
);
