// All lookup and code generation happens in the browser. Query text is
// never used to construct paths, prompts, or URLs sent to another service.
import { placementLink } from '../place/link.mjs';
import { moduleButton } from '../previews/module.mjs';
import { searchEffects, exactReference, suggest } from '../../spec/src/search/phrases.ts';
import { readIndexData } from '../../spec/src/search/browser.ts';
import { gameEvent, gameEvents } from '../../scripts/game-events.mjs';
import { eventIn } from '../../scripts/event-search.mjs';
import { agentTask, exampleText } from '../../scripts/effect-call.mjs';
const by = (id) => document.getElementById(id);
const form = by('find');
const phrase = by('phrase');
const matches = by('matches');
const stage = by('viewport');
const shell = by('preview');
const variant = by('variant');
const trigger = by('trigger');
const share = by('take-link');
const engineButtons = [...document.querySelectorAll('[data-engine]')];
const samples = [...document.querySelectorAll('[data-phrase]')];
const portable = document.documentElement.hasAttribute('data-portable');
const offerModule = portable ? null : moduleButton({
  after: by('take-task'), status: by('copy-state'), base: 'catalog/',
});
const offerPlacement = portable ? null : placementLink(by('detail'), 'place/');
const publicRoot = portable ? 'https://tavlei.github.io/tavlei-fx/' : new URL('./', location.href).href;
// A bundled lesson can link directly to an effect. Resolve only authored
// ID, element and style pairs. Share URLs are always rebuilt from that row.
const initial = new URLSearchParams(location.search);
let engine = initial.get('engine') === 'unity' ? 'unity' : 'three';
let active,
  data,
  variants,
  current = '',
  revision = 0;
const name = (s) => s.replaceAll('_', ' ').replace(/^./, (s) => s.toUpperCase());
const clearNotice = () => {
  revision++;
  share.classList.remove('copied');
  by('manual-copy').hidden = true;
  by('copy-state').textContent = '';
};
function recipe() {
  if (!active) return;
  const { row, element, event } = active;
  clearNotice();
  offerModule?.(engine === 'three' ? { slug: row.id + '/' + row.style, element, event } : null);
  offerPlacement?.(engine === 'three' ? row : null, element, event);
  trigger.toggleAttribute('data-active', Boolean(event));
  by('take-task').disabled = false;
  by('task-text').hidden = false;
  by('call').textContent = exampleText(row, element, engine, event);
  by('instructions').textContent = agentTask(row, element, engine, event);
  by('engine-note').textContent =
    engine === 'unity'
      ? 'Use Tavlei.Fx in a Unity 6 URP MonoBehaviour. The visual preview runs in three.js.'
      : 'Use your existing scene. Call fx.update(dt) once per frame, in seconds.';
  const args = new URLSearchParams({ style: row.style, element });
  if (engine === 'unity') args.set('engine', 'unity');
  if (event) args.set('event', event);
  by('detail').href = publicRoot + 'catalog/en/effects/' + row.id + '/?' + args;
  for (const b of engineButtons) {
    b.disabled = false;
    b.setAttribute('aria-pressed', String(engine === b.dataset.engine));
  }
}
function selectionUrl() {
  const { row, element } = active;
  const url = new URL(publicRoot);
  url.searchParams.set('fx', row.id + ':' + element);
  url.searchParams.set('style', row.style);
  if (engine === 'unity') url.searchParams.set('engine', 'unity');
  if (active.event) url.searchParams.set('event', active.event);
  return url;
}
function address() {
  if (!portable) history.replaceState(null, '', selectionUrl());
}

function showVariants(row, element) {
  // Offer only the pairs suggested by the shipped catalog. An explicit
  // direct link can also select a definition's neutral fallback.
  const key = row.style + ':' + element;
  const choices = new Set(data.cells.filter((c) => c.id === row.id).map((c) => c.style + ':' + c.element));
  choices.add(key);
  const options = [...choices]
    .sort()
    .map((choice) => new Option(choice.split(':').map(name).join(' · '), choice, false, choice === key));
  variant.replaceChildren(...options);
  variant.hidden = options.length < 2;
  by('style-name').hidden = !variant.hidden;
}
variant.onchange = () => {
  const [style, element] = variant.value.split(':');
  const { id } = active.row;
  phrase.value = id + ':' + element;
  for (const b of samples) b.setAttribute('aria-pressed', 'false');
  matches.replaceChildren();
  by('result-message').hidden = true;
  apply(variants.get(id + '/' + style), element, active.event);
};
trigger.onchange = () => {
  active.event = gameEvent(active.row, trigger.value)?.key ?? '';
  recipe();
  address();
};
function apply(row, element, keyForEvent, update = true) {
  if (!row || !row.elements.includes(element)) return;
  const options = gameEvents(row);
  const event = gameEvent(row, keyForEvent)?.key ?? '';
  active = { row, element, event };
  trigger.replaceChildren(
    new Option('No event', ''),
    ...options.map((item) => new Option(item.title, item.key)),
  );
  trigger.value = event;
  trigger.hidden = !options.length;
  const key = row.id + '/' + row.style;
  const args = new URLSearchParams({ fx: key, element, source: 'home' });
  by('selection').textContent = name(row.id.split('/')[1]);
  by('selected-id').textContent = row.id + ':' + element;
  by('style-name').textContent = name(row.style);
  showVariants(row, element);
  share.hidden = false;
  if (current !== String(args)) {
    current = String(args);
    // Replace the frame rather than navigating it. Previous searches
    // should not consume back-button history or keep a renderer alive.
    const frame = document.createElement('iframe');
    frame.title = 'Interactive preview of ' + row.id + ' in three.js';
    frame.src = (portable ? 'embed/index.html?' : 'embed/?') + args;
    frame.referrerPolicy = 'no-referrer';
    stage.replaceChildren(frame);
  }
  shell.hidden = false;
  recipe();
  if (update) address();
}
function choose(hits, i, query) {
  const { id, style, element } = hits[i];
  const row = variants.get(id + '/' + style);
  apply(row, element, eventIn(row, query));
  [...matches.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
}
function resolve(text, update = true) {
  const words = text.trim();
  if (!words || !data) return;
  const seen = new Set();
  const ranked = searchEffects(data, words, { limit: 32 });
  // Keep the strongest match identical to the CLI. Use the selector
  // for style changes. Show other IDs only for the same intent.
  const requested = ranked[0]?.matched.filter((key) => /^(variant|role|element):/.test(key)) ?? [];
  const hits = ranked
    .filter((h) => {
      if (!requested.every((key) => h.matched.includes(key))) return false;
      if (seen.has(h.id)) return false;
      seen.add(h.id);
      return true;
    })
    .slice(0, 4);
  for (const button of samples) button.setAttribute('aria-pressed', String(button.dataset.phrase === words));
  matches.replaceChildren();
  const message = by('result-message');
  if (!hits.length) {
    const fallback = suggest(data, exactReference(words)?.id || words)[0];
    message.textContent =
      'No match.' +
      (fallback ? ' Try ' + fallback + '.' : ' Try a role or an element.') +
      (active ? ' Still showing ' + by('selection').textContent + '.' : '');
    message.hidden = false;
    return;
  }
  message.hidden = true;
  const h = hits[0];
  const row = variants.get(h.id + '/' + h.style);
  apply(row, h.element, eventIn(row, words), update);
  if (hits.length > 1 && update) {
    for (const [i, hit] of hits.entries()) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name(hit.id.split('/')[1]) + ' · ' + name(hit.element) + ' · ' + name(hit.style);
      b.onclick = () => choose(hits, i, words);
      b.setAttribute('aria-pressed', String(!i));
      matches.append(b);
    }
  }
}
for (const button of engineButtons)
  button.onclick = () => {
    engine = button.dataset.engine;
    recipe();
    address();
  };
for (const [source, button] of [
  ['link', 'take-link'],
  ['call', 'take-code'],
  ['instructions', 'take-task'],
  ['install', 'take-install'],
]) {
  by(button).onclick = async () => {
    const content = source === 'link' ? selectionUrl().href : by(source).textContent;
    clearNotice();
    const token = revision;
    const note = source === 'install' ? by('installed') : by('copy-state');
    try {
      await navigator.clipboard.writeText(content);
      if (token !== revision) return;
      note.textContent = {
        link: 'Link copied',
        instructions: 'Task copied',
        call: 'Code copied',
        install: 'Command copied',
      }[source];
      if (source === 'link') share.classList.add('copied');
      setTimeout(() => {
        if (note === by('installed') || token === revision) note.textContent = '';
        if (token === revision) share.classList.remove('copied');
      }, 2200);
    } catch {
      if (token !== revision) return;
      if (source === 'install') {
        const range = document.createRange();
        range.selectNodeContents(by('install'));
        const s = getSelection();
        s.removeAllRanges();
        s.addRange(range);
        note.textContent = 'Command selected. Copy it with your keyboard.';
        return;
      }
      const box = by('manual-copy');
      box.value = content;
      box.hidden = false;
      box.focus();
      box.select();
      note.textContent = 'Text selected. Copy it with your keyboard.';
    }
  };
}
async function readIndex() {
  if (portable) return globalThis.TavleiCatalog;
  const r = await fetch('home/effects.json');
  if (!r.ok) throw Error('Missing catalog');
  return r.json();
}
async function start() {
  const json = await readIndex();
  variants = new Map(json.variants.map((row) => [row.id + '/' + row.style, row]));
  data = readIndexData(json);
  const searchButton = form.querySelector('button');
  searchButton.disabled = false;
  if (portable) {
    searchButton.onclick = () => resolve(phrase.value);
    phrase.onkeydown = (event) => {
      if (event.key === 'Enter' && !event.isComposing) searchButton.click();
    };
  } else {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      resolve(phrase.value);
    });
  }
  for (const b of samples) {
    b.disabled = false;
    b.onclick = () => {
      phrase.value = b.dataset.phrase;
      resolve(phrase.value);
    };
  }
  const ref = exactReference(initial.get('fx') || '');
  const entry = ref && variants.get(ref.id + '/' + initial.get('style'));
  if (entry && entry.elements.includes(ref.element)) {
    phrase.value = ref.id + ':' + ref.element;
    apply(entry, ref.element, initial.get('event'), false);
  } else resolve(samples[0].dataset.phrase, false);
}
start().catch(() => {
  by('result-message').textContent = 'Search is unavailable. Open the full catalog below.';
  by('result-message').hidden = false;
});
