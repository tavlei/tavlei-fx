// Build the 1200×630 sharing image using an actual arena frame.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { effectCount } from './home.mjs';

const media = 'docs/media/home/';
const uri = (file, mime) => 'data:image/' + mime + ';base64,' + readFileSync(file, 'base64');
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await browser.newPage();
  const jpg = await page.evaluate(
    async ({ poster, icon, count }) => {
      const make = async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
      };
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const g = canvas.getContext('2d');
      g.fillStyle = '#101014';
      g.fillRect(0, 0, 1200, 630);
      g.drawImage(await make(poster), 449, -38, 751, 751);
      const blend = g.createLinearGradient(449, 0, 842, 0);
      blend.addColorStop(0, '#101014');
      blend.addColorStop(0.4, '#101014be');
      blend.addColorStop(1, '#10101400');
      g.fillStyle = blend;
      g.fillRect(448, 0, 400, 630);
      g.drawImage(await make(icon), 66, 76, 56, 52);
      g.fillStyle = '#fff6e9';
      g.font = 'bold 42px Georgia, serif';
      g.fillText('Tavlei FX', 133, 117);
      g.font = '94px Georgia, serif';
      g.fillText('Cast a spell.', 64, 284, 525);
      g.fillStyle = '#ffca86';
      g.font = 'italic 94px Georgia, serif';
      g.fillText('Take the code.', 64, 389, 600);
      g.fillStyle = '#fff6e9';
      g.font = '500 32px system-ui, sans-serif';
      g.fillText(count + ' free 3D game effects', 69, 517);
      g.fillStyle = '#c6bfc6';
      g.font = '25px system-ui, sans-serif';
      g.fillText('three.js   ·   React Three Fiber   ·   MIT', 70, 564);
      return canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
    },
    {
      poster: uri(media + 'wings.webp', 'webp'),
      icon: uri('examples/home/mark.svg', 'svg+xml'),
      count: effectCount(),
    },
  );
  writeFileSync(media + 'cover.jpg', Buffer.from(jpg, 'base64'));
} finally {
  await browser.close();
}
