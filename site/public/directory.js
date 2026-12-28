import { stillName } from '../../scripts/still-name.mjs';
import { byId as el, address } from './navigation.js';

const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[_/:.-]/g, ' ')
    .trim();
const cards = Array.from(document.querySelectorAll('#library .card')).map((a) => ({
  a,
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
function filter() {
  const query = normalize(el('search').value).split(/\s+/);
  const role = el('role').value,
    element = el('element').value,
    style = el('style').value;
  let count = 0;
  for (const { a, words, pairs, url } of cards) {
    const valid = pairs.find(([s, e]) => (!style || s === style) && (!element || e.includes(element)));
    a.hidden = !!((role && a.dataset.role !== role) || !valid || !query.every((token) => words.includes(token)));
    if (a.hidden) continue;
    count++;
    const ref = new URL(url);
    if (style || element) ref.searchParams.set('style', valid[0]);
    if (element) ref.searchParams.set('element', element);
    if (a.href !== ref.href) a.href = ref;
    const image = a.querySelector('img');
    const [variantStyle, , crop, defaultElement, crops] = valid;
    const slug = [a.dataset.role, ref.pathname.split('/').at(-2), variantStyle].join('/');
    const key = element || defaultElement;
    const src = 'thumbs/' + (crops ? stillName(slug, defaultElement, key) : slug) + '.png';
    const [zoom, x, y] = crops?.[key] ?? crop;
    if (!image.getAttribute('src').endsWith(src)) {
      image.src = src;
      image.style.transform = 'scale(' + zoom + ') translate(' + x + '%,' + y + '%)';
    }
  }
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
