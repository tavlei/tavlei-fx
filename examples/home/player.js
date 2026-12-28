// The local opener owns recipe generation, command copying and the #open link.
import '../showcase/start.ts';
import './lookup.js';
import { combos, recipes } from '../showcase/recipes.ts';

const el = (id) => document.getElementById(id);
const order = ['wings', 'void', 'frost', 'inferno', 'gate', 'bloom', 'meteor', 'tempest'];
const names = new Map(combos);
const rail = el('rail');
const combo = el('combo');
const movie = el('film');
const control = el('motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let requested = !reducedMotion.matches && !navigator.connection?.saveData;
let inFrame = false;
let selected;

function reflect() {
  const playing = !movie.paused && !movie.error;
  control.classList.toggle('playing', playing);
  control.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
}
function playback() {
  if (requested && inFrame && !document.hidden) {
    if (!movie.hasAttribute('src')) movie.src = 'home/' + selected + '.mp4';
    movie.play().catch(reflect);
  } else movie.pause();
}
control.hidden = false;
control.onclick = () => {
  requested = movie.paused;
  playback();
};
movie.onpause = movie.onplaying = reflect;
movie.onerror = () => {
  // A browser without H.264 can still display the poster and launch the arena.
  if (!movie.error) return;
  movie.removeAttribute('src');
  movie.load();
  control.hidden = true;
};
reducedMotion.addEventListener('change', () => {
  requested = !reducedMotion.matches && !navigator.connection?.saveData;
  playback();
});
document.addEventListener('visibilitychange', playback);
new IntersectionObserver(([entry]) => {
  inFrame = entry.isIntersecting;
  playback();
}).observe(movie);

function choose(key) {
  combo.value = key;
  combo.dispatchEvent(new Event('change'));
}

const buttons = order.map((key, i) => {
  const button = document.createElement('button');
  const tile = new Image(256, 159);
  tile.src = 'home/' + key + '-tile.webp';
  tile.alt = '';
  button.append(tile, names.get(key));
  button.onclick = () => choose(key);
  button.onkeydown = (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + order.length) % order.length;
    buttons[next].focus({ preventScroll: true });
    choose(order[next]);
  };
  rail.append(button);
  return button;
});
el('previous').onclick = () => choose(order[(order.indexOf(selected) + order.length - 1) % order.length]);
el('next').onclick = () => choose(order[(order.indexOf(selected) + 1) % order.length]);

combo.addEventListener('change', () => {
  const key = combo.value;
  if (!order.includes(key) || key === selected) return;
  const initial = selected === undefined;
  selected = key;
  const index = order.indexOf(key);
  el('index').textContent =
    String(index + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0');
  el('now').textContent = names.get(key);
  el('enter').ariaLabel = 'Play ' + names.get(key) + ' in the 3D arena';
  el('test').href = el('enter').href = el('open').href;
  el('layers').textContent = recipes[key].length + ' layers';
  el('parts').replaceChildren(
    ...recipes[key].map(({ title, ref, style }) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const [id, element] = ref.split(':');
      const variant = new URLSearchParams({ style });
      if (element) variant.set('element', element);
      link.href = 'catalog/en/effects/' + id + '/?' + variant;
      link.textContent = title;
      const code = document.createElement('code');
      code.textContent = ref;
      code.title = style;
      link.title = 'View the ' + style.replaceAll('_', ' ') + ' effect';
      item.append(link, code);
      return item;
    }),
  );
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  const target = buttons[index];
  rail.scrollTo({
    left: target.offsetLeft + (target.offsetWidth - rail.clientWidth) / 2,
    behavior: reducedMotion.matches || initial ? 'instant' : 'smooth',
  });
  movie.pause();
  movie.poster = 'home/' + key + '.webp';
  movie.removeAttribute('src');
  movie.load();
  control.hidden = false;
  reflect();
  playback();
  if (!initial) {
    const location = new URL(document.URL);
    location.searchParams.set('show', key);
    history.replaceState(null, '', location);
  }
});

const start = new URLSearchParams(location.search).get('show');
choose(order.includes(start) ? start : order[0]);
if (order.includes(start) && !location.hash) el('examples').scrollIntoView();
