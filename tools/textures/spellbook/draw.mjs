// Original procedural VFX sprites and animation atlases, with no source images.
// Usage: node tools/textures/spellbook/<theme>.mjs [--check]
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const { PNG } = createRequire(new URL('../../render/package.json', import.meta.url))('pngjs');
export const tau = Math.PI * 2;
export const polar = (a, r, x = 0, y = 0) => [x + r * Math.cos(a), y + r * Math.sin(a)];
export const points = (n, at) => Array.from({ length: n }, (_, i) => at(i / n, i));
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// Scan conversion in [-1, 1]², sampled at subpixel centres. Filled shapes are
// opaque or erase to transparent. Downsample in premultiplied space to avoid halos.
function drawing(n) {
  const pixels = new Uint32Array(n * n);
  const ink = (color) => (color ? parseInt(color.replace('#', ''), 16) + 0x1000000 : 0);
  const px = (x) => ((x + 1) * n) / 2;
  const edge = (x) => Math.min(n, Math.max(0, Math.ceil(x - 0.5)));
  function polygon(vertices, color) {
    const pts = vertices.map(([x, y]) => [px(x), px(y)]),
      value = ink(color);
    const ys = pts.map((p) => p[1]);
    const end = edge(Math.max(...ys));
    for (let y = edge(Math.min(...ys)); y < end; y++) {
      const scan = y + 0.5,
        cuts = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [x0, y0] = pts[j],
          [x1, y1] = pts[i];
        if (y0 > scan !== y1 > scan) cuts.push(x0 + ((x1 - x0) * (scan - y0)) / (y1 - y0));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2)
        pixels.fill(value, y * n + edge(cuts[i]), y * n + edge(cuts[i + 1]));
    }
  }
  function oval(x, y, rx, ry, color) {
    if (rx <= 0 || ry <= 0) return;
    const value = ink(color),
      end = edge(px(y + ry));
    for (let row = edge(px(y - ry)); row < end; row++) {
      const u = (row + 0.5 - px(y)) / ((ry * n) / 2);
      const w = rx * Math.sqrt(Math.max(0, 1 - u * u));
      pixels.fill(value, row * n + edge(px(x - w)), row * n + edge(px(x + w)));
    }
  }
  const dot = (x, y, r, c) => oval(x, y, r, r, c);
  function line(path, w, c, closed = false) {
    for (const [i, [x, y]] of path.entries()) {
      dot(x, y, w / 2, c);
      if (!i && !closed) continue;
      const [a, b] = path[(i + path.length - 1) % path.length],
        d = Math.hypot(x - a, y - b);
      if (!d) continue;
      const dx = ((y - b) * w) / (2 * d),
        dy = ((a - x) * w) / (2 * d);
      polygon(
        [
          [a + dx, b + dy],
          [x + dx, y + dy],
          [x - dx, y - dy],
          [a - dx, b - dy],
        ],
        c,
      );
    }
  }
  const disk = (x, y, r, c, sides = 48, turn = 0) =>
    polygon(
      points(sides, (u) => polar(turn + u * tau, r, x, y)),
      c,
    );
  const star = (x, y, r, n, c, turn = 0, ratio = 0.38) =>
    polygon(
      points(n * 2, (u, i) => polar(turn + u * tau, i % 2 ? r * ratio : r, x, y)),
      c,
    );
  function arc(x, y, r, a, b, w, c) {
    line(
      points(50, (_, i) => polar(lerp(a, b, i / 49), r, x, y)),
      w,
      c,
    );
  }
  function local(x, y, a, s = 1, h = s) {
    const cs = Math.cos(a),
      sn = Math.sin(a);
    return ([u, v]) => [x + cs * s * u - sn * h * v, y + sn * s * u + cs * h * v];
  }
  return { pixels, polygon, line, dot, oval, disk, star, arc, local };
}
export function draw(name, paint, { cols = 4, rows = 4, size = 192, loop = false } = {}) {
  const ss = 3,
    n = size * ss;
  const result = new PNG({ width: size * cols, height: size * rows });
  const total = cols * rows;
  for (let frame = 0; frame < total; frame++) {
    const d = drawing(n);
    const t = frame / Math.max(1, total - (loop ? 0 : 1));
    paint(d, t, frame);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let r = 0,
          g = 0,
          b = 0,
          count = 0;
        for (let oy = 0; oy < ss; oy++)
          for (let ox = 0; ox < ss; ox++) {
            const p = d.pixels[(y * ss + oy) * n + x * ss + ox];
            if (p) {
              r += (p >>> 16) & 255;
              g += (p >>> 8) & 255;
              b += p & 255;
              count++;
            }
          }
        if (!count) continue;
        const dst = ((Math.floor(frame / cols) * size + y) * result.width + (frame % cols) * size + x) * 4;
        result.data[dst] = Math.round(r / count);
        result.data[dst + 1] = Math.round(g / count);
        result.data[dst + 2] = Math.round(b / count);
        result.data[dst + 3] = Math.round((count * 255) / (ss * ss));
      }
  }
  const dir = fileURLToPath(new URL('../../../textures/toon/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  const file = dir + name + '.png';
  const provenance = {
    asset: basename(file),
    made_by: 'tavlei-fx',
    licence: 'CC0-1.0',
    tool: 'pngjs',
    generator: 'procedural geometry',
    script: 'tools/textures/spellbook/' + basename(process.argv[1]),
    ai_generated: false,
    code_assisted: true,
    cols,
    rows,
    loop,
  };
  const bytes = PNG.sync.write(result);
  const metadata = JSON.stringify(provenance, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    const ref = PNG.sync.read(readFileSync(file));
    if (
      ref.width !== result.width ||
      ref.height !== result.height ||
      !ref.data.equals(result.data) ||
      readFileSync(file + '.provenance.json', 'utf8') !== metadata
    )
      throw Error('Stale atlas: ' + file);
  } else {
    writeFileSync(file, bytes);
    writeFileSync(file + '.provenance.json', metadata);
  }
  console.log(name, total + ' frames', Math.ceil(bytes.length / 1024) + ' KiB');
}
export const still = { cols: 1, rows: 1, size: 256 };
export const cycle = { cols: 6, rows: 4, loop: true };
