// Render the social card and an optional short silent clip with the real
// 36-frame sheets. No wall-clock time or network resources enter the scene.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = resolve(process.argv[2] ?? 'out/sprites');
const frames = process.argv[3];
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    offline: true,
    reducedMotion: 'reduce',
  });
  await page.goto(pathToFileURL(dir + '/Open.html').href);
  await page.evaluate(async () => {
    const names = [
      'summon-familiar-realistic',
      'summon-snowy-owl-realistic',
      'summon-snow-hare-realistic',
      'celebration-peony-shell-realistic',
      'celebration-ringed-planet-realistic',
      'environment-loop-airship-realistic',
      'celebration-gold-willow-realistic',
    ];
    const images = await Promise.all(
      names.map(async (name) => {
        const i = new Image();
        i.src = './sheets/' + name + '/effect.png';
        await i.decode();
        return i;
      }),
    );
    const sky = document.getElementById('land');
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const g = canvas.getContext('2d');
    document.body.replaceChildren(canvas);
    window.stageAt = (t, cover) => {
      g.imageSmoothingEnabled = false;
      g.drawImage(sky, 0, -20, 1200, 675);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      const show = (id, x, y, w, start = 0, still) => {
        const row = window.tavleiSprites.find((r) => r.name === names[id]);
        const k = cover ? (still ?? row.still) : Math.floor((36 * (t - start)) / row.duration);
        if (k >= 0 && k < 36)
          g.drawImage(
            images[id],
            (k % 6) * 256,
            Math.floor(k / 6) * 256,
            256,
            256,
            x - w / 2,
            y - w / 2,
            w,
            w,
          );
      };
      show(3, 303, 207, 418, -0.5, 13);
      show(4, 957, 154, 369, 0.29, 16);
      if (!cover) {
        show(6, 621, 179, 460, 1.364);
        show(5, 30 + 339 * t, 177 - 45 * Math.sin(2 * t), 268, -0.16);
      }
      show(1, 324, 363, 439, 0.011);
      show(2, 872, 362, 476, 0.361);
      show(0, 579, 344, 597, 0.187);
      if (cover) {
        const grad = g.createLinearGradient(0, 440, 0, 630);
        grad.addColorStop(0, '#10102300');
        grad.addColorStop(1, '#101023f5');
        g.fillStyle = grad;
        g.fillRect(0, 440, 1200, 190);
        g.textAlign = 'center';
        g.fillStyle = '#ffdda4';
        g.font = 'bold 29px system-ui';
        g.fillText('TAVLEI FX', 600, 73);
        g.fillStyle = '#fff8ed';
        g.font = 'bold 66px Georgia';
        g.fillText('96 free sprite sheets', 600, 575);
      }
    };
  });
  await page.evaluate(() => window.stageAt(0, true));
  await page.screenshot({ path: dir + '/cover.jpg', quality: 93 });
  if (frames) {
    mkdirSync(frames, { recursive: true });
    await page.setViewportSize({ width: 648, height: 340 });
    for (let i = 0; i < 56; i++) {
      await page.evaluate((i) => window.stageAt(i / 16, false), i);
      await page.screenshot({ path: resolve(frames, String(i).padStart(3, '0') + '.png') });
    }
  }
} finally {
  await browser.close();
}
