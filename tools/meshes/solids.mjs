// A face's U coordinate is baked illumination. V selects a material band and carries its surface grain. Normals and winding stay consistent across engines.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { clamp } from '../textures/procedural/mask.mjs';
const meshFolder = new URL('../../meshes/', import.meta.url);
const check = process.argv.includes('--check');
if (!check) mkdirSync(meshFolder, { recursive: true });
function emit(name, content) {
  const path = new URL(name, meshFolder),
    text = JSON.stringify(content, null, name.endsWith('provenance.json') ? 2 : 0) + '\n';
  if (check) {
    if (readFileSync(path, 'utf8') !== text) throw Error('Rebuild ' + name);
  } else writeFileSync(path, text);
}
const round = (x) => Number(x.toFixed(6)),
  tau = Math.PI * 2;
const sub = (p, q) => p.map((x, i) => x - q[i]);
const add = (p, q) => p.map((x, i) => x + q[i]);
const mul = (a, s) => a.map((c) => c * s);
const dot = (a, b) => a.reduce((d, v, i) => d + v * b[i], 0);
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
const unit = (p) => mul(p, 1 / Math.hypot(...p));
const forward = unit([-0.41, 0.84, 0.43]);
const upper = unit([0.38, 0.46, -0.79]);
const all = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export function modelWriter(moduleUrl, date = '2026-12-27', bands = 4) {
  const file = new URL(moduleUrl);
  const here = new URL('./', import.meta.url).href;
  const stem = file.href.slice(here.length);
  if (!file.href.startsWith(here) || !/^[\w-]+\.mjs$/.test(stem))
    throw Error('Expected a model generator within tools/meshes');
  const script = 'tools/meshes/' + stem;
  return function model(name, describe, build) {
    if (!/^[a-z][a-z0-9_]+$/.test(name)) throw Error('Invalid model name');
    let band = 0;
    const material = (n) => {
      if (!Number.isInteger(n) || n < 0 || n >= bands) throw Error('Invalid material band');
      band = n;
    };
    const data = { positions: [], normals: [], indices: [], uvs: [] };
    function triangle(a, b, c, amount = 1) {
      const normal = cross(sub(b, a), sub(c, a)),
        n = unit(normal);
      if (Math.hypot(...normal) < 1e-8) throw Error('Degenerate face in ' + name);
      const luminance =
        0.26 + 0.54 * Math.max(0, dot(n, forward)) + 0.34 * Math.max(0, dot(n, upper)) + 0.14 * Math.abs(n[0]);
      const i = data.positions.length / 3;
      for (const p of [a, b, c]) {
        data.positions.push(...p.map(round));
        data.normals.push(...n.map(round));
        data.uvs.push(
          round(0.028 + 0.944 * clamp(luminance * amount + 0.046 * p[1] + 0.056 * p[0])),
          round((band + 0.164 + 0.659 * clamp(0.19 + p[1] * 0.46 + p[2] * 0.23)) / bands),
        );
      }
      data.indices.push(i, i + 1, i + 2);
    }
    // A stack of convex, equally segmented loops. In XZ each loop is CCW,
    // with +Z on the second axis. The initial cap faces -Y.
    function stack(rings, amount = 1, transform = (p) => p, close = true) {
      const loops = rings.map((row) => row.map(transform));
      for (let j = 1; j < loops.length; j++) {
        const a = loops[j - 1],
          b = loops[j];
        if (a.length !== b.length || a.length < 3) throw Error('Incompatible rings');
        for (let i = 0; i < a.length; i++) {
          const k = (i + 1) % a.length;
          triangle(a[i], b[i], b[k], amount);
          triangle(a[i], b[k], a[k], amount);
        }
      }
      if (close)
        for (const j of [0, loops.length - 1]) {
          const row = loops[j],
            mid = mul(row.reduce(add, [0, 0, 0]), 1 / row.length);
          for (let i = 0; i < row.length; i++) {
            const a = row[i],
              b = row[(i + 1) % row.length];
            if (!j) triangle(mid, a, b, amount);
            else triangle(mid, b, a, amount);
          }
        }
    }
    function lathe(sections, n, amount = 1, transform, angle = 0) {
      const loop = sections.map(([y, rx, rz = rx]) =>
        all(n, (i) => [rx * Math.cos((i * tau) / n + angle), y, rz * Math.sin((i * tau) / n + angle)]),
      );
      stack(loop, amount, transform);
    }
    function bevel(sections, amount = 1, transform) {
      const rings = sections.map(([y, x, z, c, dx = 0]) =>
        [
          [x - c, z],
          [-x + c, z],
          [-x, z - c],
          [-x, -z + c],
          [-x + c, -z],
          [x - c, -z],
          [x, -z + c],
          [x, z - c],
        ].map(([u, v]) => [u + dx, y, v]),
      );
      stack(rings, amount, transform);
    }
    build({ triangle, stack, lathe, bevel, material });
    const allValues = Object.values(data).flat();
    if (!allValues.every(Number.isFinite) || data.positions.length < 9) throw Error('Bad geometry ' + name);
    const file = name + '.mesh.json';
    // A new group must not overwrite a mesh already used by another effect.
    const provenance = new URL(file + '.provenance.json', meshFolder);
    if (!check && existsSync(provenance)) {
      const author = JSON.parse(readFileSync(provenance, 'utf8')).generator?.script;
      if (author !== script) throw Error(file + ' is already generated by ' + author);
    }
    emit(file, data);
    emit(file + '.provenance.json', {
      asset: file,
      kind: describe,
      triangles: data.indices.length / 3,
      generator: {
        script,
        tool: 'Original procedural solid geometry in Node.js, no imported models',
      },
      output_licence: 'CC0-1.0',
      ai_generated: false,
      date,
    });
    console.log(name, data.indices.length / 3, 'triangles');
  };
}
export { add, mul, cross, unit, tau, all };
