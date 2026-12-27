// Small PixiJS consumer in the 96-sheet archive. Requires npm install,
// then npm run dev. Each glint owns its own playhead and shares its sheet.
import { Application } from 'pixi.js';
import { createEffect } from './pixi.mjs';
const app = new Application();
const board = document.getElementById('board');
await app.init({ resizeTo: board, background: '#19182e', preference: 'webgl', antialias: true });
board.appendChild(app.canvas);
const select = document.querySelector('select');
const all = window.tavleiSprites;
for (const entry of all) select.add(new Option(entry.title, entry.name));
select.value = 'celebration-peony-shell-realistic';
const message = document.querySelector('output');
const live = new Set();
let request = 0,
  loading = 0;
async function trigger(x, y) {
  if (live.size + loading >= 12) return;
  const token = request;
  loading++;
  const name = select.value;
  try {
    const spr = await createEffect('./sheets/' + name + '/effect.json');
    if (token !== request) {
      spr.destroy();
      return;
    }
    spr.position.set(x, y);
    spr.scale.set(Math.min(1.55, app.screen.width / 292, app.screen.height / 297));
    spr.loop = false;
    spr.onComplete = () => {
      live.delete(spr);
      spr.destroy();
    };
    live.add(spr);
    app.stage.addChild(spr);
    spr.play();
  } catch {
    message.textContent = 'Could not load this sheet.';
  } finally {
    loading--;
  }
}
const middle = () => trigger(app.screen.width * 0.5, app.screen.height * 0.5);
function change() {
  request++;
  for (const spr of live) spr.destroy();
  live.clear();
  message.textContent = '';
  middle();
}
app.canvas.addEventListener('pointerdown', (e) => {
  const r = app.canvas.getBoundingClientRect();
  trigger(
    ((e.clientX - r.left) * app.screen.width) / r.width,
    ((e.clientY - r.top) * app.screen.height) / r.height,
  );
});
select.onchange = change;
document.querySelector('button').onclick = middle;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) middle();
document.body.dataset.ready = 'true';
