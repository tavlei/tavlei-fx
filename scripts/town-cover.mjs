// Social image rendered by the same offline GLB viewer as the map.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const folder = process.argv[2] ?? 'out/town';
const output = process.argv[3] ?? 'docs/media/home/town.jpg';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
    offline: true,
  });
  await p.goto(pathToFileURL(join(folder, 'index.html')).href);
  await p.locator('#save:enabled').waitFor();
  if (await p.locator('#message').isVisible()) throw Error('The scene needs WebGL');
  await p.addStyleTag({
    content: `
 body{display:block;background:#192338}
 header,footer,.options,#tips,section,nav{display:none}
 main{display:block;width:1050px;height:706px;position:absolute;left:367px;top:-14px}
 .field{height:100%}
 aside{z-index:2;position:absolute;inset:0;padding:56px 54px;background:linear-gradient(90deg,#10131e 0%,#10131e 26%,#151b2cf0 33%,#16203980 41%,transparent 57%)}
 aside .brand{display:flex;font-size:32px;letter-spacing:-1.2px}
 aside svg{width:40px}
 b{display:block;margin:24px 0 0 -8px;font-size:158px;letter-spacing:-11px;color:#ffd085;line-height:1.07}
 h2{font-size:63px;letter-spacing:-3px;line-height:1.01}
 p{font-size:29px;line-height:1.4;color:#c9d8ef}
 small{font-size:22px;letter-spacing:0;text-transform:none;position:absolute;bottom:45px}
 `,
  });
  await p.evaluate(() => {
    const note = document.createElement('aside');
    note.innerHTML =
      '<b>96</b><h2>animated<br>dioramas</h2><p>Four districts to explore.<br>Take any model as a GLB.</p><small>github.com/tavlei/tavlei-fx</small>';
    note.prepend(document.querySelector('.brand').cloneNode(true));
    document.body.append(note);
  });
  await p.waitForFunction(() => document.querySelector('canvas').width === 1050);
  await p.screenshot({ path: output, quality: 93, type: 'jpeg' });
} finally {
  await browser.close();
}
