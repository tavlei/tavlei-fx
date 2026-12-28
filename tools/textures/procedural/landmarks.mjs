// Four materials per sheet. The solid geometry generator bakes the light
// direction into U, leaving room for clearly separated shadow and rim colours.
import { generator, clamp, turbulence } from './mask.mjs';
const write = generator(import.meta.url, '2026-12-28');
const ramp = (row) =>
  row.split(' ').map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
const gold = '743122 c46317 f7ae33 fff3ac';
const timber = '26172f 582f36 8f4340 c07951';
const iron = '15152b 203354 435373 7888aa';
const cream = '82604d c99667 ead5aa fff7da';
const slate = '343448 54506c 7b7990 b6c4cc';
const vermilion = '6b1d31 951e30 e24321 ff9141';
const jade = '0f2640 114550 0a8881 47ccab';
const cobalt = '171750 20257a 3456bf 54bdef';
const greens = '173346 265948 67953a b3d958';
const swatches = {
  yard: [greens, slate, timber, gold],
  mill: [cream, vermilion, timber, gold],
  canvas: ['9a734f c1925b eace8b fff7cf', 'ad2826 cb340d e44615 ff7229', timber, gold],
  rampart: ['40445e 626981 8393ad c0cfe2', '65193f 98224e db3155 ff9664', iron, gold],
  dome: ['503544 824438 c16941 e19555', cobalt, iron, gold],
  lens: ['57c4de 95eeff bdfbfd ffffff', '0f275b 065583 06bced 89fdff', iron, gold],
  timber: [cream, vermilion, timber, gold],
  tiles: [jade, vermilion, '101730 25213c 463453 543259', gold],
};
for (const [name, bands] of Object.entries(swatches)) {
  const palette = bands.map(ramp);
  write('yard_' + name, 'Sunlight, bounce light and shadow swatches for ' + name, () => 1, {
    side: 128,
    samples: 1,
    palette: (_, u, v) => {
      const idx = Math.min(3, Math.floor(4 * v));
      const gain = 0.968 + 0.033 * clamp(2 * (v * 4 - idx)) + 0.026 * Math.sin(33 * u + 19 * v);
      return palette[idx][u < 0.333 ? 0 : u < 0.518 ? 1 : u < 0.783 ? 2 : 3].map((c) => clamp(c * gain));
    },
  });
}
const { hypot, atan2, cos, sin, abs } = Math;
write(
  'yard_dust',
  'Cloud of dry mortar with five rounded lobes and a soft broken rim',
  (x, y) => {
    const a = atan2(y, x),
      n = turbulence(x * 3.6, y * 3.6, 71);
    const d = hypot(x * 0.956, y) + 0.049 * cos(a * 5) + 0.058 * sin(a * 8) - 0.126 * n;
    return [clamp((0.861 - d) * 6) * (0.78 + 0.19 * n), clamp(0.801 + 0.182 * y - 0.11 * x + 0.197 * n)];
  },
  { side: 128, samples: 3 },
);
write(
  'yard_glint',
  'Four pointed copper reflection with a narrower second pair',
  (x, y) => {
    const r = hypot(x, y),
      q = atan2(y, x);
    const tip = (0.194 + 0.76 * Math.pow(abs(cos(q * 2)), 8)) * (0.9 + 0.1 * sin(q));
    return [clamp((tip - r) * 28), clamp(1.15 - r * 0.44)];
  },
  { side: 96, samples: 4 },
);
write(
  'yard_petals',
  'Falling fruit blossom with a notched tip and side vein',
  (x, y) => {
    const w = 0.622 * Math.sqrt(clamp(1 - y * y)) * (0.75 + 0.312 * y);
    return [
      Math.abs(x) < w && y < 0.788 + Math.abs(x) * 0.88 ? 1 : 0,
      abs(x + 0.12 * y) < 0.029 ? 0.91 : 0.769 + 0.165 * y - 0.096 * x,
    ];
  },
  { side: 80, samples: 4 },
);
write(
  'yard_spark',
  'Diamond-shaped ember with an offset highlight',
  (x, y) => {
    return [Math.abs(x) * 2.2 + Math.abs(y) < 0.95 ? 1 : 0, 0.82 + 0.16 * y - 0.13 * x];
  },
  { side: 64, samples: 4 },
);
