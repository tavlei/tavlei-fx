// A tiny background painted directly into the 480 × 270 stage.
function drawValley(canvas) {
  const g = canvas.getContext('2d');
  const { round, sin, cos, abs, max } = Math;
  let seed = 98131;
  const dice = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function rect(color, x, y, w, h) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function ellipse(color, cx, cy, rx, ry) {
    for (let j = -ry; j <= ry; j++) {
      const x = Math.max(1, round(rx * Math.sqrt(1 - (j * j) / ry / ry)));
      rect(color, cx - x, cy + j, 2 * x, 1);
    }
  }
  function tower(x, y, h, w, base, roof) {
    const a = w * 0.5;
    rect(base, x - a, y - h, w, h);
    rect('#483255', x + a * 0.15, y - h, a * 0.75, h);
    rect(roof, x - a - 2, y - h - 1, w + 4, 3);
    for (let i = 0; i < w * 0.83; i++) rect(roof, x - a - 2 + i * 0.73, y - h - 2 - i, w + 4 - 1.46 * i, 1);
    rect(roof, x, y - h - w, 1, 7);
    for (let i = 0; i < h / 9; i++) {
      rect('#e29777', x - a * 0.62, y - h + 5 + i * 9, 2, 3);
      rect('#87536f', x + 1, y - h + 5 + i * 9, 2, 3);
    }
  }
  const grad = g.createLinearGradient(0, 0, 0, 183);
  for (const [v, c] of [
    [0, '#181b3c'],
    [0.39, '#493769'],
    [0.741, '#93567f'],
    [1, '#fcac7f'],
  ])
    grad.addColorStop(v, c);
  g.fillStyle = grad;
  g.fillRect(0, 0, 480, 270);
  for (let i = 0; i < 117; i++) {
    const x = dice() * 480,
      y = dice() * 112;
    rect('#c49cc9', x, y, 1, 1);
    if (i % 19 === 2) {
      rect('#f9bb99', x - 1, y, 3, 1);
      rect('#ffe09a', x, y - 2, 1, 5);
    }
  }
  const sunX = 108,
    sunY = 86;
  const light = g.createRadialGradient(sunX, sunY, 21, sunX, sunY, 90);
  light.addColorStop(0, '#ffa9816b');
  light.addColorStop(1, '#ff977100');
  g.fillStyle = light;
  g.fillRect(13, 0, 184, 189);
  ellipse('#ffdcab', sunX, sunY, 27, 27);
  ellipse('#ffeabd', sunX - 1, sunY - 1, 24, 24);
  for (let i = 0; i < 31; i++) {
    const x = dice() * 457,
      y = 32 + dice() * 113,
      w = 21 + 47 * dice();
    for (let q = 0; q < 9; q++)
      rect(
        y < 66 ? '#8170aa1f' : '#f2949946',
        x + dice() * w * 0.6,
        y + dice() * 8,
        w * dice(),
        1 + dice() * 2,
      );
    rect('#ffb7a057', x + 3, y + 9, w * 0.7, 1);
  }
  for (let i = 0; i < 3; i++) {
    for (let x = 0; x < 480; x++) {
      const h = round(
        132 +
          i * 16 +
          19 * sin(x * 0.04 + i * 2.21) +
          11 * sin(x * 0.086 - 0.36 * i) +
          5 * cos(x * 0.18) -
          abs(x - 256) * 0.122 +
          dice() * 2,
      );
      rect(['#724477', '#543865', '#352955'][i], x, h, 1, 195 - h);
      rect(i === 0 ? '#fb9f824d' : '#ca77953b', x, h, 1, 3);
    }
  }
  const shadow = '#292347';
  for (const [x, y, h, w] of [
    [370, 162, 51, 18],
    [392, 153, 77, 18],
    [404, 152, 56, 11],
    [355, 172, 36, 13],
    [380, 159, 42, 13],
    [38, 153, 43, 12],
    [63, 147, 73, 17],
    [81, 149, 38, 16],
  ])
    tower(x, y, h, w, shadow, '#211d3c');
  function pine(x, y, h, base, col) {
    rect(base, x - 1, y - h, 2, h);
    for (let k = 0; k < 5; k++) {
      const n = round(h * (0.097 + 0.03 * k));
      for (let j = 0; j < n * 2; j++) {
        const u = round(0.59 * j + 0.92 * dice());
        rect(k % 2 ? base : col, x - u, y - h + round(0.128 * h * k) + j, u * 2 + 1, 1);
      }
    }
  }
  for (let x = 0; x < 480; x++) {
    const edge = abs(x - 240) / 240;
    const h = round(196 - edge ** 2 * 67 + 4 * sin(x * 0.091) + 2 * cos(x * 0.214));
    rect(shadow, x, h, 1, 208 - h);
    if (x % 6 === 2 && edge > 0.23) pine(x, h + 6, 12 + round(dice() * 29 * edge), shadow, '#32274f');
  }
  const river = g.createLinearGradient(0, 183, 0, 270);
  river.addColorStop(0, '#90548a');
  river.addColorStop(0.3, '#493974');
  river.addColorStop(1, '#222547');
  g.fillStyle = river;
  g.fillRect(0, 184, 480, 90);
  for (let i = 0; i < 270; i++) {
    const x = 45 + dice() * 409,
      y = 184 + dice() * 77;
    rect(
      abs(x - 117) < 24 + dice() * 17 ? '#ec9a8788' : dice() < 0.5 ? '#20295266' : '#eb91b442',
      x,
      y,
      3 + dice() * 16,
      1,
    );
  }
  for (const s of [1, -1]) {
    for (let x = 0; x < 138; x++) {
      const i = s === 1 ? x : 479 - x,
        h = 149 + 0.55 * x + 7 * cos(x * 0.075) + 3 * sin(x * 0.21);
      rect('#171a32', i, h, 1, 274 - h);
      if (x % 13 === 5) pine(i, h + 9, round(79 - (58 * x) / 136 + dice() * 17), '#171a32', '#1f203e');
    }
  }
  for (let x = 0; x < 480; x++) {
    const h = 222 - 0.00031 * (x - 227) ** 2 + 3 * cos(x * 0.026) + dice() * 2;
    rect('#151527', x, h, 1, 270 - h);
    rect('#795277', x, h, 1, 2);
    rect('#3e325d', x, h + 2, 1, 3 + dice() * 3);
    if (dice() < 0.26) rect('#342a4b', x, h - 2 - dice() * 6, 1, 9);
  }
  for (let i = 0; i < 61; i++) {
    const x = dice() * 484,
      y = 225 + dice() * 55;
    rect('#222039', x, y, 4 + dice() * 27, 2 + dice() * 4);
  }
  for (const x of [63, 407]) {
    rect('#100f21', x - 3, 163, 6, 61);
    rect('#bb7650', x - 1, 169, 1, 43);
    rect('#221628', x - 9, 169, 18, 3);
    rect('#dc7443', x - 8, 165, 16, 4);
    for (let k = 0; k < 6; k++)
      ellipse(k % 2 ? '#ffba56' : '#f84828', x + round((dice() - 0.5) * 8), 155 + round(dice() * 10), 4, 8);
    ellipse('#fff3a9', x, 161, 4, 6);
    const fog = g.createRadialGradient(x, 162, 2, x, 162, 36);
    fog.addColorStop(0, '#ff9e28a8');
    fog.addColorStop(1, '#ff751400');
    g.fillStyle = fog;
    g.fillRect(x - 43, 119, 86, 86);
    for (let i = 0; i < 10; i++) rect('#ffc84f', x + (dice() - 0.5) * 16, 129 + dice() * 26, 1, 2);
  }
}
