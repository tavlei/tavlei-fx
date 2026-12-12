import { starterCommand, agentPrompt, singlePrompt, combos, recipes, layerMask } from './recipes';
import { defaultRegistry, type EffectId, type Style, type Element as FxElement } from 'tavlei-fx';

export type Pick = { shot?: string; layers?: string; id: EffectId; style: Style; element: FxElement };
export const registry = defaultRegistry();
const ids = registry.ids();
const pretty = (s: string) => s.replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
export const title = (id: string) => pretty(id.split('/')[1]!);
export function pick(id: string, style = registry.defaultStyle(id), element?: string): Pick | null {
  const def = style && registry.get(id, style);
  if (!def) return null;
  const name = element ?? def.defaultElement;
  if (!Object.hasOwn(def.elements, name)) return null;
  return { id: id as EffectId, style: style as Style, element: name as FxElement };
}
export function readPick(params: URLSearchParams) {
  const special = shows.find(item => item.shot === params.get('show'));
  if (special) {
    const layers = layerMask(special.shot!, params.get('layers'));
    return layers.includes('0') ? { ...special, layers } : special;
  }
  return pick(params.get('fx') ?? '', params.get('style') ?? undefined, params.get('element') ?? undefined);
}
export function key(p: Pick) {
  if (p.shot) {
    const layers = layerMask(p.shot, p.layers);
    return 'show=' + p.shot + (layers.includes('0') ? '&layers=' + layers : '');
  }
  return new URLSearchParams({ fx: p.id, style: p.style, element: p.element }).toString();
}

const featured = [
  'sky_strike/meteor', 'vortex/black_hole', 'aura/wings', 'sky_strike/barrage',
  'nova/pulse', 'ground_slam/quake', 'vortex/tornado', 'magic_circle/ritual',
  'explosion/large', 'portal/vertical', 'aoe/eruption', 'sky_strike/lightning_strike',
];
export const highlights = featured.map(id => pick(id, 'realistic')!).filter(Boolean);

// Name each combo's base effect explicitly so changing the catalogue cannot change a shared link.
export const shows: Pick[] = combos.map(([shot, , id, style, element]) => {
  const base = pick(id, style, element);
  if (!base) throw new Error('Unavailable arena combo: ' + shot);
  return { ...base, shot };
});
export const shotNames = combos.map(([, label]) => label);

export function mountLibrary(play: (p: Pick) => void, stop: () => void, pause: () => void) {
  const root = document.createElement('section');
  root.className = 'library';
  root.innerHTML = `
    <div class="rail"><button class="browse" aria-controls="catalog" aria-expanded="false">✦ Effects <b></b></button>
    <button class="replay" hidden>↻ Replay</button><button class="stop" hidden>Stop</button>
    <button class="mix" hidden aria-expanded="false" aria-controls="layers">Layers</button>
    <button class="single-prompt" hidden aria-label="Copy AI prompt" title="Copy instructions for a three.js coding agent"><span aria-live="polite">AI prompt</span></button></div>
    <section id="layers" aria-label="Combo layers" hidden>
      <div class="library-head">Layers<button class="dismiss" aria-label="Close layers">×</button></div>
      <div class="layer-list"></div>
      <div class="layer-actions">
        <button class="restore">Restore all</button>
        <button class="prompt" aria-label="Copy AI prompt" title="Copy instructions for a three.js coding agent"><span aria-live="polite">Copy AI prompt</span></button>
        <button class="starter" aria-label="Copy starter command" aria-describedby="starter-help"><span aria-live="polite">Copy starter command</span></button>
      </div>
      <small id="starter-help">Run in Tavlei FX after npm ci</small>
    </section>
    <section id="catalog" hidden aria-label="Effect library">
      <div class="library-head"><strong>Effect library</strong><button class="close" aria-label="Close library">×</button></div>
      <input type="search" aria-label="Search effects" placeholder="Search meteor, wings, fire…">
      <div class="filters"><select aria-label="Category"></select><select aria-label="Style"></select></div>
      <div class="results" aria-live="polite"></div><div class="choices" role="group" aria-label="Results, use arrow keys to browse"></div>
      <div class="variant"><select aria-label="Effect style"></select><select aria-label="Element"></select></div>
      <button class="launch">Play again</button>
    </section>`;
  document.querySelector('#hud')!.append(root);
  const browse = root.querySelector<HTMLButtonElement>('.browse')!;
  browse.querySelector('b')!.textContent = String(ids.length);
  const panel = root.querySelector<HTMLElement>('#catalog')!;
  const search = root.querySelector('input')!;
  const [role, style, look, element] = Array.from(root.querySelectorAll('select'));
  const list = root.querySelector<HTMLElement>('.choices')!;
  const replay = root.querySelector<HTMLButtonElement>('.replay')!;
  const clear = root.querySelector<HTMLButtonElement>('.stop')!;
  const launch = root.querySelector<HTMLButtonElement>('.launch')!;
  let current: Pick | null = null;
  const mix = root.querySelector<HTMLButtonElement>('.mix')!;
  const editor = root.querySelector<HTMLElement>('#layers')!;
  const optionsBox = editor.querySelector<HTMLElement>('.layer-list')!;
  const allLayers = editor.querySelector<HTMLButtonElement>('.restore')!;
  const singleButton = root.querySelector<HTMLButtonElement>('.single-prompt')!;
  const comboButton = editor.querySelector<HTMLButtonElement>('.prompt')!;
  const starter = editor.querySelector<HTMLButtonElement>('.starter')!;
  let request = '';
  let command = '';
  let timer: number | undefined;
  const resetPrompt = () => {
    window.clearTimeout(timer);
    starter.querySelector('span')!.textContent = 'Copy starter command';
    singleButton.querySelector('span')!.textContent = 'AI prompt';
    comboButton.querySelector('span')!.textContent = 'Copy AI prompt';
  };
  for (const button of [singleButton, comboButton, starter]) {
    const value = () => button === starter ? command : request;
    button.onclick = async () => {
      pause();
      const prompt = value();
      if (!prompt) return;
      try {
        await navigator.clipboard.writeText(prompt);
        if (value() !== prompt) return;
        resetPrompt();
        button.querySelector('span')!.textContent = button === starter ? 'Command copied' : button === singleButton ? 'Copied' : 'Prompt copied';
        timer = window.setTimeout(resetPrompt, 1800);
      } catch {
        if (value() === prompt) window.prompt(button === starter
          ? 'Copy this command for the Tavlei FX checkout' : 'Copy this prompt for your coding agent', prompt);
      }
    };
  }
  let editing = '';
  const expand = (open: boolean) => {
    editor.hidden = !open;
    mix.setAttribute('aria-expanded', String(open));
    if (open) { pause(); panel.hidden = true; browse.setAttribute('aria-expanded', 'false'); }
  };
  const focusLayer = () => optionsBox.querySelector<HTMLInputElement>('input:enabled')?.focus();
  mix.onclick = e => {
    expand(editor.hidden);
    if (!editor.hidden && e.detail === 0) focusLayer();
  };
  editor.querySelector<HTMLButtonElement>('.dismiss')!.onclick = () => { expand(false); mix.focus(); };
  const remix = (mask: string) => {
    if (!current?.shot) return;
    play({ ...current, layers: mask.includes('0') ? mask : undefined });
  };
  allLayers.onclick = e => {
    if (!editing) return;
    remix(layerMask(editing));
    if (e.detail === 0) focusLayer();
  };
  const syncEditor = (p: Pick | null) => {
    resetPrompt();
    mix.hidden = !p?.shot;
    if (!p?.shot) { expand(false); editing = ''; return; }
    const shot = p.shot;
    if (editing !== shot) {
      editing = shot;
      expand(false);
      optionsBox.replaceChildren();
      for (const [i, layer] of recipes[shot].entries()) {
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.value = String(i);
        box.onchange = () => {
          const mask = Array.from(optionsBox.querySelectorAll('input')).map(b => b.checked ? '1' : '0').join('');
          if (!mask.includes('1')) { box.checked = true; return; }
          remix(mask);
        };
        label.append(box, layer.title);
        label.title = layer.ref + ' · ' + layer.style;
        optionsBox.append(label);
      }
    }
    const mask = layerMask(shot, p.layers);
    const count = mask.split('1').length - 1;
    optionsBox.querySelectorAll('input').forEach((box, i) => {
      box.checked = mask[i] === '1';
      box.disabled = count === 1 && box.checked;
    });
    mix.textContent = p.layers ? 'Layers ' + count : 'Layers';
    allLayers.disabled = count === mask.length;
  };
  const setOpen = (open: boolean, keyboard = false) => {
    if (open) expand(false);
    panel.hidden = !open;
    browse.setAttribute('aria-expanded', String(open));
    if (open) { pause(); if (keyboard || innerWidth > 850) search.focus(); }
    else browse.focus({ preventScroll: true });
  };
  browse.onclick = e => setOpen(panel.hidden, e.detail === 0);
  root.querySelector<HTMLButtonElement>('.close')!.onclick = () => setOpen(false);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return;
    if (!panel.hidden) setOpen(false);
    else if (!editor.hidden) { expand(false); mix.focus(); }
  });
  const options = (values: string[]) => values.map(v => new Option(pretty(v), v));
  role.add(new Option('All categories', ''));
  role.add(new Option('✦ Featured', '*'));
  role.append(...options([...new Set(ids.map(id => id.split('/')[0]!))]));
  style.add(new Option('All styles', ''));
  style.append(...options([...new Set(ids.flatMap(id => registry.styles(id)))].sort()));
  const quick = document.createElement('div');
  quick.className = 'specials';
  const dock = document.querySelector('.dock')!;
  dock.prepend(quick);
  shows.forEach((p, i) => {
    const b = document.createElement('button');
    b.textContent = shotNames[i];
    b.onclick = () => { if (!panel.hidden) setOpen(false); play(p); };
    quick.append(b);
  });
  const variant = root.querySelector<HTMLElement>('.variant')!;
  const mark = () => {
    let visible = false;
    list.querySelectorAll('button').forEach(b => {
      const chosen = !!current && (b.dataset.shot ? b.dataset.shot === current.shot : b.dataset.id === current.id);
      b.classList.toggle('chosen', chosen);
      if (chosen) visible = true;
    });
    launch.hidden = !visible;
    variant.hidden = !visible || !!current?.shot;
  };
  const select = (p: Pick) => {
    play(p);
    if (!panel.hidden && (p.id.startsWith('aura/') || innerWidth <= 850 || innerHeight < 600)) setOpen(false);
  };
  function render() {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    const matches = [...featured, ...ids.filter(id => !featured.includes(id))].filter(id => {
      if (role.value === '*' ? !featured.includes(id) : role.value && !id.startsWith(role.value + '/')) return false;
      const styles = registry.styles(id).filter(s => !style.value || s === style.value);
      return styles.some(s => Object.keys(registry.get(id, s)!.elements)
        .some(el => words.every(w => id.includes(w) || el.includes(w))));
    });
    // A named combination plays the complete show, not just its base effect.
    const combos = shows.flatMap((p, i) => {
      if (!search.value.trim() || !words.every(w => shotNames[i].toLowerCase().includes(w))) return [];
      if (role.value && role.value !== '*' && !p.id.startsWith(role.value + '/')) return [];
      if (style.value && style.value !== p.style) return [];
      const b = document.createElement('button');
      b.dataset.shot = p.shot;
      b.textContent = shotNames[i];
      const sub = document.createElement('small');
      sub.textContent = 'Combo';
      b.append(sub);
      b.onclick = () => { setOpen(false); play(p); };
      return [b];
    });
    const total = combos.length + matches.length;
    root.querySelector('.results')!.textContent = combos.length
      ? total + (total === 1 ? ' result' : ' results')
      : matches.length
      ? matches.length + (matches.length === 1 ? ' effect' : ' effects') + (!role.value && !search.value && !style.value ? ' · Featured first' : '')
      : 'No matches. Try a different filter.';
    const buttons = matches.map(id => {
      const b = document.createElement('button');
      b.dataset.id = id;
      const featuredPick = highlights.find(p => p.id === id);
      b.textContent = (featuredPick ? '✦ ' : '') + title(id);
      const sub = document.createElement('small');
      sub.textContent = pretty(id.split('/')[0]!);
      b.append(sub);
      b.onclick = () => {
        const styles = registry.styles(id);
        const preferred = style.value || featuredPick?.style || registry.defaultStyle(id)!;
        const variants = [preferred, ...styles.filter(s => !style.value && s !== preferred)];
        for (const s of variants) {
          const def = registry.get(id, s)!;
          const el = Object.keys(def.elements).find(el => words.every(w => id.includes(w) || el.includes(w)));
          if (el) return select(pick(id, s, words.every(w => id.includes(w)) ? undefined : el)!);
        }
        select(pick(id, preferred)!);
      };
      return b;
    });
    const rows = [...combos, ...buttons];
    rows.forEach((row, i) => { row.tabIndex = i === 0 ? 0 : -1; });
    list.replaceChildren(...rows);
    list.scrollTop = 0;
    mark();
  }
  search.oninput = render;
  // Keep the variant controls one Tab away, even with the whole library visible.
  list.addEventListener('focusin', e => {
    if (!(e.target instanceof HTMLButtonElement)) return;
    const previous = list.querySelector<HTMLButtonElement>('button[tabindex="0"]');
    if (previous) previous.tabIndex = -1;
    e.target.tabIndex = 0;
  });
  search.onkeydown = e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const first = list.firstElementChild as HTMLButtonElement | null;
    if (e.key === 'Enter') first?.click();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? first : list.lastElementChild;
      if (next instanceof HTMLElement) next.focus();
    }
  };
  list.onkeydown = e => {
    const row = e.target;
    if (!(row instanceof HTMLButtonElement) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    let next: Element | null;
    switch (e.key) {
      case 'ArrowUp': next = row.previousElementSibling ?? search; break;
      case 'ArrowDown': next = row.nextElementSibling; break;
      case 'Home': next = list.firstElementChild; break;
      case 'End': next = list.lastElementChild; break;
      default: return;
    }
    e.preventDefault();
    if (next instanceof HTMLElement) next.focus();
  };
  role.onchange = style.onchange = render;
  look.onchange = () => {
    if (!current) return;
    const next = pick(current.id, look.value, current.element) ?? pick(current.id, look.value);
    if (next) play(next);
  };
  element.onchange = () => { if (current) play(pick(current.id, current.style, element.value)!); };
  replay.onclick = launch.onclick = () => { if (current) select(current); };
  clear.onclick = e => {
    stop();
    if (e.detail === 0) browse.focus({ preventScroll: true });
  };
  render();
  return (p: Pick | null, snippet = '', shortcutAssets: string[] = []) => {
    current = p;
    command = p?.shot ? starterCommand(p.shot, p.layers) : '';
    request = p?.shot ? agentPrompt(p.shot, p.layers) : snippet ? singlePrompt(snippet, p ? [p.id + '/' + p.style] : shortcutAssets) : '';
    singleButton.hidden = !request || !!p?.shot;
    syncEditor(p);
    quick.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(p?.shot === shows[i]!.shot)));
    clear.hidden = replay.hidden = !p;
    if (p) {
      look.replaceChildren(...options(registry.styles(p.id)));
      look.value = p.style;
      element.replaceChildren(...options(Object.keys(registry.get(p.id, p.style)!.elements)));
      element.value = p.element;
      const index = p.shot ? shows.findIndex(show => show.shot === p.shot) : -1;
      launch.textContent = 'Play ' + (index < 0 ? title(p.id) : shotNames[index]);
    }
    mark();
  };
}
