// The whole 2D arena is drawn in normalized map coordinates. Bake the static
// inlaid stone once, then composite a single tile from the atlas per frame.
export function layer(side) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  return canvas.getContext('2d');
}
function ring(ctx, r, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 2 * Math.PI);
  ctx.stroke();
}
function diamond(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x, y - r * 1.55);
  c.lineTo(x + r, y);
  c.lineTo(x, y + r * 1.55);
  c.lineTo(x - r, y);
  c.closePath();
  c.fill();
}
function floor() {
  const f = layer(960);
  f.fillStyle = '#061719';
  f.fillRect(0, 0, 960, 960);
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 16; i++) {
      const l = 16 + Math.cos(9 * i + 4 * j) * 1.9;
      const x = i * 60,
        y = j * 60;
      f.fillStyle = 'hsl(177 34% ' + l + '%)';
      f.fillRect(x + 0.7, y + 0.7, 59, 59);
      f.fillStyle = '#59a59524';
      f.fillRect(x + 0.7, y + 0.7, 59, 1.5);
    }
  const glow = f.createRadialGradient(480, 480, 30, 480, 480, 660);
  glow.addColorStop(0, '#2699855a');
  glow.addColorStop(0.65, '#0c383737');
  glow.addColorStop(1, '#001418de');
  f.fillStyle = glow;
  f.fillRect(0, 0, 960, 960);
  f.translate(480, 480);
  const patina = '#b4eac74a',
    gold = '#cfb877a3';
  ring(f, 435, patina, 3);
  ring(f, 426, gold);
  ring(f, 309, patina);
  ring(f, 297, patina, 2);
  ring(f, 110, patina, 2);
  ring(f, 96, gold);
  for (let i = 0; i < 96; i++) {
    f.fillStyle = i % 4 ? patina : gold;
    f.fillRect(-1, 406 + (i % 4 ? 9 : 0), 2, i % 4 ? 6 : 15);
    if (i % 12 === 0) {
      diamond(f, 0, 363, 13, gold);
      diamond(f, 0, 363, 10, '#0c3837');
      diamond(f, 0, 363, 5, patina);
      f.strokeStyle = patina;
      f.beginPath();
      f.moveTo(-54, 293);
      f.lineTo(0, 337);
      f.lineTo(54, 293);
      f.stroke();
      f.beginPath();
      f.moveTo(-43, 101);
      f.lineTo(0, 273);
      f.lineTo(43, 101);
      f.lineTo(0, 140);
      f.closePath();
      f.stroke();
    }
    if (i % 24 === 0) {
      f.beginPath();
      f.moveTo(451, 270);
      f.lineTo(451, 400);
      f.lineTo(400, 451);
      f.lineTo(270, 451);
      f.strokeStyle = gold;
      f.lineWidth = 3;
      f.stroke();
      f.beginPath();
      f.moveTo(441, 306);
      f.lineTo(441, 380);
      f.lineTo(380, 441);
      f.lineTo(306, 441);
      f.stroke();
      diamond(f, 396, 396, 10, gold);
      diamond(f, 440, 440, 5, '#fcda92');
    }
    f.rotate(Math.PI / 48);
  }
  return f.canvas;
}

export function createPainter(canvas, fox) {
  const ctx = canvas.getContext('2d'),
    stone = floor(),
    tint = layer(192);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const last = { name: null, index: -1 };
  function frameTile(sheet, index) {
    if (last.name === sheet.src && last.index === index) return tint.canvas;
    last.name = sheet.src;
    last.index = index;
    tint.globalCompositeOperation = 'source-over';
    tint.clearRect(0, 0, 192, 192);
    tint.drawImage(sheet, (index % 6) * 192, Math.floor(index / 6) * 192, 192, 192, 0, 0, 192, 192);
    // Preserve the seam's variable white highlights and its alpha.
    tint.globalCompositeOperation = 'source-atop';
    tint.fillStyle = 'rgba(241, 49, 27, .71)';
    tint.fillRect(0, 0, 192, 192);
    return tint.canvas;
  }
  return ({ sheet, index, position, target, danger, elapsed, impact }) => {
    ctx.drawImage(stone, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(frameTile(sheet, index), 0, 0, 960, 960);
    if (impact > 0) {
      ctx.fillStyle = danger
        ? 'rgba(243,57,24,' + 0.36 * impact + ')'
        : 'rgba(134,255,212,' + 0.14 * impact + ')';
      ctx.fillRect(0, 0, 960, 960);
    }
    if (target) {
      ctx.save();
      ctx.translate(target.x * 960, target.y * 960);
      ring(ctx, 19, '#e7e8bc', 2);
      diamond(ctx, 0, 0, 5, '#fbecb5');
      ctx.restore();
    }
    ctx.translate(position.x * 960, position.y * 960);
    ctx.save();
    ctx.scale(1, 0.66);
    ctx.fillStyle = '#021010bb';
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, 2 * Math.PI);
    ctx.fill();
    ring(ctx, 47, '#061616', 13);
    ring(ctx, 47, danger ? '#ffcb79' : '#8cfbe4', 7);
    ctx.restore();
    const pose = reduced.matches ? 29 : 27 + Math.floor((Math.sin(elapsed * 0.009) + 1) * 1.99);
    const bob = reduced.matches ? 0 : Math.sin(elapsed * 0.005) * 3.2;
    ctx.drawImage(
      fox,
      (pose % 6) * 256,
      Math.floor(pose / 6) * 256 + 40,
      256,
      185,
      -124,
      -151 + bob,
      248,
      179,
    );
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 6;
    ring(ctx, 9, '#061616', 7);
    ring(ctx, 9, '#fef5cd', 4);
    diamond(ctx, 0, 0, 4, '#fff');
    if (danger) {
      ctx.font = 'bold 40px system-ui';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff5d6';
      ctx.fillText('!', 0, 79);
    }
    ctx.restore();
  };
}
