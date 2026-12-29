// Generate a standalone three.js game using only the spells listed in the example.
import { accessSync, copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { ensureStarterBuild, packStarter } from './pack-starter';
import { assetSelection } from './combo-assets';
import { viteTextures } from './vite-textures';
import { blocked, finish, spells } from '../examples/fiber/spells.mjs';

const [dest, ...extra] = process.argv.slice(2);
const npm = process.env.npm_execpath;
if (!npm || !dest || extra.length) throw Error('Usage: npm run fiber:starter -- ../rune-break');
const output = resolve(dest);
if (existsSync(output)) throw Error('Choose a new directory for the React Three Fiber starter.');
accessSync(dirname(output));
const files = new Set<string>();
const definitions: Record<string, unknown> = {};
const refs = [blocked, finish, ...spells.flatMap(({ shot, impact }) => [shot, impact])];
for (const ref of refs) {
  const [id, element] = ref.split(':');
  const key = id + '/toon';
  const match = assetSelection(key);
  const fx = match?.definitions[key] as { elements: Record<string, unknown> } | undefined;
  if (!match || !fx || !Object.hasOwn(fx.elements, element)) throw Error('Unknown selection ' + ref);
  definitions[key] = fx;
  for (const texture of match.files) files.add(texture);
}
ensureStarterBuild(files, npm);
mkdirSync(output);
const write = (name: string, text: string) => writeFileSync(join(output, name), text, { flag: 'wx' });
for (const name of [
  'index.html',
  'spells.mjs',
  'daily.mjs',
  'Daily.jsx',
  'languages.mjs',
  'puzzles.mjs',
  'Seals.jsx',
  'spells.test.mjs',
  'html5.mjs',
  'main.jsx',
  'Stage.jsx',
  'game.css',
  'README.md',
]) {
  copyFileSync(join('examples/fiber', name), join(output, name));
}
mkdirSync(join(output, 'daily'));
copyFileSync('examples/fiber/daily/index.html', join(output, 'daily/index.html'));
copyFileSync('LICENSE', join(output, 'LICENSE'));
packStarter(join(output, 'tavlei-fx.tgz'), files, npm);
write('effects.json', JSON.stringify(definitions));
write('fx-textures.mjs', viteTextures(files));
write(
  'vite.config.js',
  "import textures from './fx-textures.mjs'\nexport default { base: './', appType: 'mpa', plugins: [textures], build: { rolldownOptions: { input: ['index.html', 'daily/index.html'] }, license: { fileName: 'licenses.md' } } }\n",
);
write(
  'package.json',
  JSON.stringify(
    {
      name: 'tavlei-rune-break',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        html5: 'node html5.mjs',
        preview: 'vite preview',
        test: 'node --test spells.test.mjs',
      },
      dependencies: {
        'tavlei-fx': 'file:./tavlei-fx.tgz',
        three: '0.187.0',
        react: '19.3.1',
        'react-dom': '19.3.1',
        '@react-three/fiber': '9.8.2',
      },
      devDependencies: { vite: '8.4.1', '@types/three': '0.187.0' },
    },
    null,
    2,
  ) + '\n',
);
console.log('Created ' + output + ' with ' + Object.keys(definitions).length + ' effect definitions.');
