import * as THREE from 'three';

// The panorama is painted once in sky coordinates. Its height defines the scale
// of the moon and the scenery, even in narrow mobile viewports.
export function createSky(scene: THREE.Scene): void {
  const sky = document.createElement('canvas');
  const w = sky.width = 2560, h = sky.height = 1024;
  const g = sky.getContext('2d')!;
  const cx = w / 2, cy = 213, tau = Math.PI * 2;
  let seed = 93751;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  function wash(y: number, height: number, colors: string[]) {
    const grad = g.createLinearGradient(0, y, 0, y + height);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    g.fillStyle = grad;
    g.fillRect(0, y, w, height);
  }
  function disk(x: number, y: number, r: number, color: string | CanvasGradient) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fillStyle = color;
    g.fill();
  }
  function bloom(x: number, y: number, r: number, color: string) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + '00');
    disk(x, y, r, grad);
  }
  function shape(color: string, ...xy: number[]) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]);
    g.fill();
  }
  wash(0, 630, ['#121536', '#2c3374', '#6253a5', '#b26caa', '#fc9a8b', '#ffce9c', '#9c6694']);
  wash(630, h - 630, ['#9c6694', '#393260', '#11132e']);
  bloom(cx, cy + 180, 680, '#ffb58783');
  for (let i = 0; i < 1450; ++i) {
    const x = rand() * w, y = rand() * 365, r = rand() ** 5;
    g.globalAlpha = (1 - y / 410) * (0.25 + 0.75 * rand());
    disk(x, y, 0.45 + r * 1.15, '#f2faff');
    if (r > .88) {
      bloom(x, y, 10, '#9dcfff98');
      shape('#fff5e3', x - 6, y, x - 1, y - 1, x, y - 8, x + 1, y - 1, x + 6, y, x + 1, y + 1, x, y + 8, x - 1, y + 1);
    }
  }
  g.globalAlpha = 1;

  // A gilded lunar halo with an engraved dial and four compass points.
  g.save();
  g.translate(cx, cy);
  bloom(0, 0, 306, '#ffd59f88');
  bloom(0, 0, 145, '#fff0b9de');
  for (const r of [90, 118, 122]) {
    g.strokeStyle = '#ffe4aa85';
    g.lineWidth = r === 118 ? 1.4 : 0.8;
    g.beginPath();
    g.arc(0, 0, r, 0, tau);
    g.stroke();
  }
  for (let i = 0; i < 120; i++) {
    g.rotate(tau / 120);
    g.fillStyle = '#fff2bb80';
    g.fillRect(-.65, 110, 1.3, i % 5 ? 2 : 6);
    if (i % 15 === 14) {
      shape('#ffe7ad', 0, 111, 4, 120, 0, i % 30 === 29 ? 145 : 129, -4, 120);
      bloom(0, 120, 16, '#ffd08078');
    }
  }
  const ivory = g.createLinearGradient(0, -82, 0, 82);
  ivory.addColorStop(0, '#ffffed');
  ivory.addColorStop(.58, '#fff1be');
  ivory.addColorStop(1, '#ffc58f');
  disk(0, 0, 81, ivory);
  g.clip();
  for (let i = 0; i < 74; ++i) {
    const x = rand() * 162 - 81, y = rand() * 162 - 81;
    if (x + y > 16) disk(x, y, 1 + rand() * 13, '#ea955b15');
  }
  g.restore();

  // Turbulent elongated bands. Offset samples darken the upper face and catch
  // a narrow fringe of reflected light on each cloud's lower edge.
  const table = Float32Array.from({ length: 65536 }, rand);
  const smooth = (f: number) => f * f * (3 - 2 * f);
  function noise(x: number, y: number) {
    const u = Math.floor(x), v = Math.floor(y);
    const i = u + 256 * v, a = smooth(x - u), b = smooth(y - v);
    return (1 - b) * (table[i & 65535] * (1 - a) + table[i + 1 & 65535] * a)
      + b * (table[i + 256 & 65535] * (1 - a) + table[i + 257 & 65535] * a);
  }
  const layer = document.createElement('canvas');
  layer.width = w / 2; layer.height = 265;
  const ctx = layer.getContext('2d')!, data = ctx.createImageData(layer.width, layer.height);
  for (let y = layer.height - 1; y >= 0; y--) {
    for (let x = 0; x < layer.width; x++) {
      const u = x / 98, v = y / 12 + Math.abs(x - cx / 2) / 73 + noise(x / 68, y / 47) * 1.4;
      const f = noise(u, v) * .55 + noise(2 * u, 2 * v) * .25 + noise(4 * u, 4 * v) * .13 + noise(9 * u, 9 * v) * .07;
      const i = (y * layer.width + x) * 4;
      const low = Math.min(1, y / 215), rim = 1 - (data.data[i + 4 * layer.width + 3] || 0) / 144;
      const lit = Math.max(0, rim) * low;
      data.data[i] = 45 + low * 93 + lit * 147;
      data.data[i+1] = 52 + low * 29 + lit * 126;
      data.data[i+2] = 113 + low * 40 + lit * 44;
      const clear = Math.max(0, 1 - Math.hypot(x - cx / 2, y - cy / 2) / 115);
      data.data[i+3] = Math.min(165, Math.max(0, (f - .51 - clear * .135) * 860));
    }
  }
  ctx.putImageData(data, 0, 0);
  g.drawImage(layer, 0, 0, w, 530);

  function island(x: number, y: number, scale: number) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    const stone = '#40366b';
    shape(stone, -58, 0, -22, -6, 53, -1, 25, 30, 17, 26, -6, 66, -30, 18, -38, 21);
    shape('#72619a', 53, -1, 25, 30, 17, 26, -6, 66, 6, 12);
    for (const dx of [-38, -20, 6, 20, 34]) {
      const sy = -18 - rand() * 28;
      g.fillStyle = stone;
      g.fillRect(dx, sy, 7, -sy);
      g.fillRect(dx - 2, sy - 3, 11, 3);
    }
    shape(stone, -15, 0, -13, -62, -5, -101, 2, -62, 4, 0);
    shape('#a189b1', -5, -101, 2, -62, 4, 0, -3, -24);
    bloom(-5, -102, 14, '#ffb25a');
    disk(-5, -102, 1.8, '#fff9cb');
    for (let i = 0; i < 11; ++i) {
      const sx = rand() * 105 - 50, sy = rand() * 98 + 10;
      shape(stone, sx, sy, sx + 5, sy - 2, sx + 3, sy + rand() * 14);
    }
    g.restore();
  }
  island(cx - 370, 269, .81);
  island(cx + 471, 219, .54);
  island(cx + 252, 329, .36);
  for (let n = 0; n < 4; n++) {
    const ridge = ['#9d6899', '#71578c', '#4b457b', '#262859'][n];
    const sun = ['#e38d99', '#a96f9e', '#796094', '#494278'][n];
    for (let x = -68; x < w; x += 23 + rand() * 57) {
      const y = 418 + n * 68 - noise(x / 108, n * 11) * 116 - rand() * 58 + 104 * Math.exp(-(((x - cx) / 310) ** 2));
      const d = x < cx ? 1 : -1;
      const wide = .68 + 1.5 * noise(x / 28, n * 13);
      shape(ridge, x - 246, y + 600, x - 18 * wide, y + 40, x, y, x + 34 * wide, y + 64, x + 280, y + 600);
      shape(sun, x, y, x + 15*d*wide, y + 34, x + 12*d*wide, y + 49, x + 42*d*wide, y + 122, x + 3*d*wide, y + 68);
    }
    wash(340 + n * 60, 184, ['#ffb89900', '#f695a534', '#95699f00']);
  }
  wash(480, 544, ['#21184200', '#221e4dc9', '#121330']);
  const texture = new THREE.CanvasTexture(sky);
  texture.colorSpace = THREE.SRGBColorSpace;
  scene.background = texture;
  const previous = scene.onBeforeRender;
  scene.onBeforeRender = function (...args) {
    previous.apply(this, args);
    const camera = args[2];
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const ratio = camera.aspect * h / w;
    texture.repeat.set(Math.min(1, ratio), Math.min(1, 1 / ratio));
    texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) * (1 - cy / h));
  };
}
