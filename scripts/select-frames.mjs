// Select three moments on one timeline and one camera. Independent crops
// make slow movement look stationary and a growing ring look constant in size.
export function measureFrame({ data, width, height }, background, step) {
  let score = 0,
    count = 0;
  let x0 = width,
    x1 = -1,
    y0 = height,
    y1 = -1;
  const bins = new Float32Array(16 * 16 * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (x + y * width) * 4;
      const r = data[i],
        g = data[i + 1],
        b = data[i + 2];
      const d = Math.max(
        Math.abs(r - background[0]),
        Math.abs(g - background[1]),
        Math.abs(b - background[2]),
      );
      if (d < 12) continue;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const signal = Math.min(1, d / 164) * (0.77 + chroma / 214);
      const bin = ((((y * 16) / height) | 0) * 16 + (((x * 16) / width) | 0)) * 3;
      bins[bin] += Math.abs(r - background[0]);
      bins[bin + 1] += Math.abs(g - background[1]);
      bins[bin + 2] += Math.abs(b - background[2]);
      score += signal;
      count++;
      x0 = Math.min(x, x0);
      x1 = Math.max(x, x1);
      y0 = Math.min(y, y0);
      y1 = Math.max(y, y1);
    }
  }
  return { step, bins, score, count, x0, x1, y0, y1 };
}

function difference(a, b) {
  let changed = 0,
    total = 0;
  for (let i = 0; i < a.bins.length; i++) {
    const x = a.bins[i],
      y = b.bins[i];
    changed += Math.abs(x - y);
    total += x + y;
  }
  return changed / Math.max(1, total);
}

export function phaseAt(phases, step) {
  // The parity rig does not trigger optional proc overlays.
  const t = step / 60;
  return phases.find((p) => p.name !== 'proc' && p.start <= t && p.end > t)?.name;
}

export function selectFrames(stats, width, phases = []) {
  const peak = Math.max(...stats.map((f) => f.score));
  if (!(peak > 0)) throw Error('No visible frame');
  const all = stats
    .map((f, index) => ({ ...f, index, phase: phaseAt(phases, f.step) }))
    .filter((f, index) => f.count > 0 && f.step !== stats[index - 1]?.step);
  const travel = phases.some((p) => p.name === 'travel');
  const visible = all.filter((f) => f.score >= peak * 0.065);
  const options = visible.length >= 3 ? visible : all;
  let picked,
    best = -1;
  const last = stats.at(-1).step || 1;
  const distances = options.map((a) => options.map((b) => difference(a, b)));
  const quality = (f) => Math.sqrt(f.score / peak);
  for (let i = 0; i < options.length - 2; i++)
    for (let j = i + 1; j < options.length - 1; j++)
      for (let k = j + 1; k < options.length; k++) {
        const a = options[i],
          b = options[j],
          c = options[k];
        const left = (b.step - a.step) / last,
          right = (c.step - b.step) / last;
        const spread = Math.sqrt(left * right);
        const changes = distances[i][j] + distances[j][k] + 0.4 * distances[i][k];
        // On travelling effects a broad puff of smoke can otherwise displace
        // the actual hit. Reward coverage of both beats when they are visible.
        const represented = new Set([a.phase, b.phase, c.phase]);
        const beats = travel ? Number(represented.has('travel')) + Number(represented.has('impact')) : 0;
        const score = quality(a) + quality(b) + quality(c) + 2.7 * spread + 0.67 * changes + 3 * beats;
        if (score > best) {
          picked = [a, b, c];
          best = score;
        }
      }
  // A very short flash can have only one or two visible rig samples.
  if (!picked) picked = all;
  const x0 = Math.min(...picked.map((f) => f.x0)),
    y0 = Math.min(...picked.map((f) => f.y0));
  const x1 = Math.max(...picked.map((f) => f.x1)),
    y1 = Math.max(...picked.map((f) => f.y1));
  const size = Math.min(width, Math.ceil(Math.max(width / 3.5, 1.16 * (1 + x1 - x0), 1.16 * (1 + y1 - y0))));
  const start = (center) => Math.max(0, Math.min(width - size, Math.round(center - size / 2)));
  return {
    indices: picked.map((f) => f.index),
    steps: picked.map((f) => f.step),
    crop: [start((x0 + x1 + 1) / 2), start((y0 + y1 + 1) / 2), size],
  };
}
