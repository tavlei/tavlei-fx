// Keep the standalone catalog usable on file:// and under a portal's
// subdirectory. Only load the selected ID. The ZIP gives it a numeric
// file name, so no user-supplied text is ever passed to a script URL.
import { parseSelection } from '../embed/links.mjs';
import { assetsFor } from '../../scripts/fx-assets.mjs';

function part(index) {
  return new Promise((resolve, reject) => {
    if (!Number.isSafeInteger(index) || index < 0) return reject(Error('No such catalog item'));
    const script = document.createElement('script');
    script.onload = () => {
      const content = globalThis.TavleiPart[index];
      delete globalThis.TavleiPart[index];
      script.remove();
      if (content == null) reject(Error('Missing content'));
      else resolve(content);
    };
    script.onerror = () => reject(Error('Cannot load data. Extract the complete ZIP first.'));
    script.src = '../parts/' + index + '.js';
    document.head.append(script);
  });
}

async function start() {
  const chosen = parseSelection(new URLSearchParams(location.search));
  if (!chosen || chosen.review) throw Error('Invalid selection');
  const [role, id, style] = chosen.slug.split('/');
  const item = await part(globalThis.TavleiFiles[role + '/' + id]);
  if (!Object.hasOwn(item, style)) throw Error('Missing style');
  const { fx, stills, files } = item[style];
  const element = chosen.palette || fx.defaultElement;
  if (fx.id + '/' + fx.style !== chosen.slug || !Object.hasOwn(stills, element))
    throw Error('Missing effect');
  globalThis.TavleiView = {
    poster: stills[element],
    // Wait until Play to load textures when reduced motion is enabled.
    async load() {
      const entries = await Promise.all(assetsFor(fx).map(async (file) => [file, await part(files[file])]));
      return { fx, assets: new Map(entries) };
    },
  };
  await import('../embed/player.js');
}
globalThis.TavleiPart = Object.create(null);
start().catch(() => {
  document.getElementById('status').textContent =
    'Could not open this effect. Extract the entire catalog and open index.html.';
  document.getElementById('links').hidden = true;
});
