import { assetMime, assetsFor } from '../../scripts/fx-assets.mjs';
import { gameplayRow } from '../../scripts/gameplay-row.ts';
import { agentTask, exampleText } from '../../scripts/effect-call.mjs';
import rig from '../../spec/render-rig.json';
import { saveDownload } from './save.mjs';

const marker = '__TAVLEI_EFFECT__';
const banner = '// Tavlei FX single effect module v1';
const slugPattern = /^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/;
const comment = (s) =>
  s
    .split(/\r\n?|\n|\u2028|\u2029/)
    .map((line) => '// ' + line)
    .join('\n');

function pngUri(bytes) {
  if (![137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b)) throw Error('Invalid texture');
  let encoded = '';
  for (let i = 0; i < bytes.length; i += 16384)
    encoded += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return 'data:image/png;base64,' + btoa(encoded);
}

export function moduleFilename(slug, element) {
  if (!slugPattern.test(slug) || !/^[a-z0-9_]+$/.test(element)) throw Error('Invalid selection');
  return 'tavlei-' + (slug + '-' + element).replaceAll('/', '-').replaceAll('_', '-') + '.mjs';
}

// The visible example, the handoff and the module header all describe the
// same file. Only validated identifiers and known event keys reach code.
export function moduleGuide(effect, { slug, element, event, study }) {
  const filename = moduleFilename(slug, element);
  if (effect.id + '/' + effect.style !== slug || !Object.hasOwn(effect.elements, element))
    throw Error('Selection changed');
  const row = gameplayRow(effect, rig);
  const setup = [
    "import { createFx } from './" + filename + "'",
    'const fx = await createFx({ scene, camera, renderer })',
  ].join('\n');
  const snippet = exampleText(row, element, 'three', event);
  const burst = row.lifecycle === 'compound' && /^(shield|pickup)\//.test(row.id);
  const replay = !burst
    ? ''
    : row.id.startsWith('shield/')
      ? 'On a confirmed block, call handle.proc() on this shield. Do not spawn another shield.'
      : 'On collection, call handle.proc() once. Let the burst finish before stopping the pickup.';
  const task = [
    agentTask(row, element, 'three', event, filename),
    replay,
    study && 'This is a study in review. Use the local module even if the same ID exists in the catalog.',
  ]
    .filter(Boolean)
    .join('\n');
  return { row, filename, setup, snippet, replay, task };
}

// Only a selected catalog row supplies paths. A search term, event name or
// provenance string must never be interpreted as code in the downloaded file.
export async function packModule({ slug, element, event, study }, read, signal) {
  moduleFilename(slug, element); // Validate the path before invoking the reader.
  const decode = new TextDecoder('utf-8', { fatal: true });
  const json = async (path) => JSON.parse(decode.decode(await read(path)));
  const [effect, source] = await Promise.all([json('data/' + slug + '.json'), read('kit/effect.mjs.txt')]);
  const template = decode.decode(source);
  if (!template.startsWith(banner) || template.split(marker).length !== 2) throw Error('Unexpected runtime');
  const { filename, setup, snippet, replay, task } = moduleGuide(effect, { slug, element, event, study });
  const images = Object.create(null);
  const meshes = Object.create(null);
  const provenance = Object.create(null);
  const paths = assetsFor(effect).sort();
  const results = await Promise.all(
    paths.map((path) => Promise.all([read('assets/' + path), json('assets/' + path + '.provenance.json')])),
  );
  signal.throwIfAborted();
  paths.forEach((path, i) => {
    const [data, record] = results[i];
    if (assetMime(path) === 'image/png') images[path] = pngUri(data);
    else meshes[path] = JSON.parse(decode.decode(data));
    provenance[path] = record;
  });
  const header = comment(
    [
      'Tavlei FX · ' + effect.id + ':' + element + ' · ' + effect.style + (study ? ' · study in review' : ''),
      'https://github.com/tavlei/tavlei-fx · MIT · Includes artwork credits in provenance.',
      '',
      'Use your existing three@0.187.0 game. Initialize once.',
      setup,
      '',
      'When the game triggers the effect',
      snippet,
      ...(replay ? [replay] : []),
      '',
      'Each frame before rendering, call fx.update(dt) with elapsed seconds.',
      'On scene teardown, call fx.dispose().',
      '',
    ].join('\n'),
  );
  // Parse as data even when JSON keys have special object-literal semantics.
  const data = JSON.stringify(JSON.stringify({ effect, element, images, meshes, provenance }))
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
  const code = header + '\n' + template.replace(marker, () => 'JSON.parse(' + data + ')');
  return { filename, task, bytes: new TextEncoder().encode(code), mime: 'text/javascript;charset=utf-8' };
}

const labels = {
  en: [
    'Download .mjs',
    'One file with assets for an existing three.js game',
    'Preparing module…',
    'Import createFx from the downloaded file. See the first lines for setup with three@0.187.0.',
    'Could not build the module. Check your connection and try again.',
  ],
  ru: [
    'Скачать .mjs',
    'Один файл с ресурсами для игры на three.js',
    'Готовим модуль…',
    'Импортируйте createFx из скачанного файла. В начале есть пример для three@0.187.0.',
    'Не удалось собрать модуль. Проверьте подключение и повторите попытку.',
  ],
  zh: [
    '下载 .mjs',
    '单个文件包含 three.js 游戏所需的特效资源',
    '正在准备模块…',
    '从下载的文件导入 createFx，文件开头有 three@0.187.0 的使用示例。',
    '模块生成失败，请检查网络后重试。',
  ],
  ja: [
    '.mjs を取得',
    'three.js のゲームに組み込める素材入りのファイル',
    'モジュールを準備中…',
    'ダウンロードしたファイルから createFx をインポートします。冒頭に three@0.187.0 の使用例があります。',
    'モジュールを作成できません。接続を確認して再度お試しください。',
  ],
};

// Only the task survives after the Blob URL is released. A failed clipboard
// operation still leaves the exact instructions available for manual copying.
function offerTask(status, task, lang) {
  const [label, copied] = {
    en: ['Copy module task', 'Task copied'],
    ru: ['Скопировать задание для модуля', 'Задание скопировано'],
    zh: ['复制模块接入任务', '任务已复制'],
    ja: ['組み込み手順をコピー', 'コピーしました'],
  }[lang] ?? ['Copy module task', 'Task copied'];
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'text';
  copy.id = 'copy-module-task';
  copy.textContent = label;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(task);
      if (!copy.isConnected) return;
      copy.textContent = copied;
      status.querySelector('textarea')?.remove();
    } catch {
      if (!copy.isConnected) return;
      copy.textContent = label;
      let area = status.querySelector('textarea');
      if (!area) {
        area = document.createElement('textarea');
        area.rows = 5;
        area.readOnly = true;
        area.value = task;
        area.setAttribute('aria-label', label);
        status.append(area);
      }
      area.focus();
      area.select();
    }
  };
  status.append(' ', copy);
}

export function moduleButton({ after, status, base = '', lang = 'en' }) {
  const [title, tip, working, done, failed] = labels[lang] ?? labels.en;
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'get-module';
  button.className = 'text';
  button.textContent = title;
  button.title = tip;
  button.setAttribute('aria-label', title + ' · ' + tip);
  button.hidden = true;
  after.after(button);
  let request, current;
  button.onclick = async () => {
    if (!current || button.disabled) return;
    request = new AbortController();
    const { signal } = request;
    button.disabled = true;
    status.textContent = working;
    const read = async (path) => {
      const response = await fetch(base + path, { signal, redirect: 'error' });
      if (!response.ok) throw Error('Missing ' + path);
      return new Uint8Array(await response.arrayBuffer());
    };
    try {
      const download = await packModule(current, read, signal);
      if (signal.aborted) return;
      saveDownload(download);
      status.textContent = done;
      offerTask(status, download.task, lang);
    } catch {
      if (!signal.aborted) status.textContent = failed;
    } finally {
      if (!signal.aborted) button.disabled = false;
    }
  };
  return (selection) => {
    request?.abort();
    if ([working, failed].includes(status.textContent) || status.querySelector('#copy-module-task'))
      status.textContent = '';
    current = selection;
    button.hidden = !selection;
    button.disabled = false;
  };
}
