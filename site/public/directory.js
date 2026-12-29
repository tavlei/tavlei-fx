import { eventFor, eventPhrase } from '../../scripts/event-search.mjs';
import { readIndexData } from '../../spec/src/search/browser.ts';
import { exactReference, searchEffects } from '../../spec/src/search/phrases.ts';
import { stillName } from '../../scripts/still-name.mjs';
import { byId as el, address } from './navigation.js';

const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[_/:.-]/g, ' ')
    .trim();
const index = readIndexData(__SEARCH_DATA__);
const cards = Array.from(document.querySelectorAll('#library .card')).map((a) => ({
  a,
  id: a.dataset.role + '/' + new URL(a.href).pathname.split('/').at(-2),
  words: normalize(a.dataset.key),
  pairs: JSON.parse(a.dataset.palettes),
  url: a.href,
}));
const ids = ['search', 'role', 'element', 'style'];
const suffix = document.body.dataset.count;
const { scope, value } = document.querySelector('.filters').dataset;
const fixed = ['element', 'role'].includes(scope) ? scope : '';
if (fixed) {
  el(fixed).value = value;
  el(fixed).disabled = true;
}
// Keep substring search for incomplete names. For a natural-language
// request, promote the same first choice as the CLI and link to its actual
// style and palette. Never interpret a missing exact ID as a broad search.
function rankedMatches(phrase, filters) {
  const matches = new Map();
  if (!phrase) return matches;
  const ranked = searchEffects(index, phrase, { ...filters, limit: index.cells.length });
  const required = ranked[0]?.matched.filter((k) => /^(variant|role|element):/.test(k));
  if (!required?.length) return matches;
  if (required.every((k) => k.startsWith('element:')) && /\s/u.test(phrase)) return matches;
  for (const hit of ranked) {
    if (!matches.has(hit.id) && required.every((key) => hit.matched.includes(key))) matches.set(hit.id, hit);
  }
  return matches;
}
let promoted;
function moveFirst(next) {
  if (next === promoted) return;
  const list = el('library');
  if (promoted) list.insertBefore(promoted.a, cards[cards.indexOf(promoted) + 1]?.a ?? null);
  if (next) list.prepend(next.a);
  promoted = next;
}

function filter() {
  const phrase = el('search').value.trim();
  const candidate = eventPhrase(phrase);
  const query = normalize(phrase).split(/\s+/);
  const exact = exactReference(phrase);
  const role = el('role').value,
    element = el('element').value,
    style = el('style').value;
  const ranked = rankedMatches(phrase, { role, element, style });
  const first = ranked.keys().next().value;
  let count = 0;
  for (const { a, id, words, pairs, url } of cards) {
    const hit = ranked.get(id);
    const selectedStyle = style || hit?.style;
    const selectedElement = element || hit?.element;
    const valid = pairs.find(
      ([s, e]) =>
        (!selectedStyle || s === selectedStyle) && (!selectedElement || e.includes(selectedElement)),
    );
    const literal = !exact && query.every((token) => words.includes(token));
    a.hidden = !!((role && a.dataset.role !== role) || !valid || (!hit && !literal));
    if (a.hidden) continue;
    count++;
    const ref = new URL(url);
    if (selectedStyle || selectedElement) ref.searchParams.set('style', valid[0]);
    if (selectedElement) ref.searchParams.set('element', selectedElement);
    const event = hit && eventFor(id, valid[5] ?? [], candidate);
    if (event) ref.searchParams.set('event', event);
    if (a.href !== ref.href) a.href = ref;
    const image = a.querySelector('img');
    const [variantStyle, , crop, defaultElement, crops] = valid;
    const slug = [a.dataset.role, ref.pathname.split('/').at(-2), variantStyle].join('/');
    const key = selectedElement || defaultElement;
    const src = 'thumbs/' + (crops ? stillName(slug, defaultElement, key) : slug) + '.png';
    const [zoom, x, y] = crops?.[key] ?? crop;
    if (!image.getAttribute('src').endsWith(src)) {
      image.src = src;
      image.style.transform = 'scale(' + zoom + ') translate(' + x + '%,' + y + '%)';
    }
  }
  moveFirst(cards.find((card) => card.id === first && !card.a.hidden));
  el('empty').hidden = count > 0;
  el('matches').textContent = count + ' ' + suffix;
  el('reset').hidden = !ids.some((id) => id !== fixed && el(id).value);
  address(Object.fromEntries(ids.map((id) => [id, id === fixed ? '' : el(id).value])));
}
const short = matchMedia('(max-width: 575px)');
const labels = {
  en: ['Role', 'Element', 'Style'],
  ru: ['Роль', 'Стихия', 'Стиль'],
  zh: ['类型', '元素', '风格'],
  ja: ['役割', '属性', 'スタイル'],
};
for (const [i, id] of ids.slice(1).entries()) {
  const first = el(id).options[0],
    text = first.textContent;
  const adjust = () => {
    first.textContent = short.matches ? labels[document.body.dataset.lang][i] : text;
  };
  short.addEventListener('change', adjust);
  adjust();
}
const initial = new URL(location.href);
for (const id of ids) {
  const input = el(id),
    value = initial.searchParams.get(id);
  if (id !== fixed && value && (id === 'search' || Array.from(input.options).some((o) => o.value === value)))
    input.value = value;
  input.addEventListener(id === 'search' ? 'input' : 'change', filter);
}
el('reset').onclick = () => {
  for (const id of ids) if (id !== fixed) el(id).value = '';
  filter();
  el('search').focus();
};
filter();
