// Layered silhouettes, hot cores and specular highlights use the same gradient as their slot.
const spells = [
  ['fireball', 'Fireball', '#ff651a', '#ffe559',
    '<path d="M4 3Q10 19 24 16L17 7Q28 15 37 15Q52 16 54 37Q58 54 39 56Q20 59 13 40L20 42Q10 33 4 18L13 24Z"/><path fill="white" d="M28 22Q50 27 47 43Q43 53 33 49Q45 44 31 30L34 38Q25 32 28 22Z"/>'],
  ['frost', 'Frost orb', '#168dff', '#7fffff',
    '<path d="M32 2 38 14 51 9 48 22 61 24 52 34 60 43 46 43 47 56 36 50 32 62 26 50 14 56 18 42 4 44 13 33 3 24 17 22 12 9 26 15Z"/><path fill="#0644ab" d="M32 11 47 29 32 52 17 29Z"/><path fill="#fff" d="M32 11 29 27 17 29ZM29 27 47 29 32 52Z"/><path d="M32 11 29 27 47 29Z"/>'],
  ['beam', 'Holy beam', '#ffac22', '#fffab6',
    '<path d="M25 0H39L36 24 55 31 36 35 44 56H20L28 35 8 31 28 24Z"/><path fill="#fff" d="M30 0H34L33 28 48 31 33 33 35 57H29L31 33 16 31 31 29Z"/><ellipse cx="32" cy="51" rx="26" ry="6" fill="none" stroke="#fff195" stroke-width="2"/>'],
  ['slash', 'Sword slash', '#ef235b', '#ff96aa',
    '<path d="M1 58Q48 44 59 1Q63 46 1 58M12 61Q47 55 61 27Q53 55 12 61M5 45Q32 37 48 11Q43 33 5 45"/><path fill="#fff" d="M1 58Q48 44 59 1Q50 48 1 58M41 14 44 24 52 26 44 28 41 39 39 28 31 26 39 24Z"/>'],
  ['shield', 'Arcane shield', '#873eff', '#ffb8ff',
    '<path fill-rule="evenodd" d="M32 4 56 14Q56 45 32 59Q8 45 8 14ZM32 9 13 17Q14 42 32 53Q50 42 51 17Z"/><path d="M31 13 18 20 24 37 31 47ZM34 13 47 20 40 37 34 47Z"/><path fill="white" d="M32 12 35 27 49 29 35 32 32 48 29 32 16 29 29 27Z"/>'],
  ['coin', 'Coin pickup', '#ed7d08', '#ffe161',
    '<ellipse cx="31" cy="34" rx="19" ry="24" transform="rotate(25 31 34)"/><ellipse cx="31" cy="34" rx="13" ry="19" fill="#af530a" stroke="#fff085" stroke-width="2" transform="rotate(25 31 34)"/><path d="M38 18 38 36 24 50 23 30Z"/><path fill="#fff" d="M46 1 48 10 58 13 48 16 46 25 43 16 33 13 43 10Z"/>'],
  ['torch', 'Torches', '#ff4714', '#ffbe37',
    '<path d="M31 2Q54 13 43 25L51 19Q54 31 42 38H23Q7 30 18 14L21 23Q35 15 31 2Z"/><path fill="#fffaab" d="M31 14Q33 21 26 28L24 25Q20 36 32 39Q47 36 36 21L37 29Q37 19 31 14Z"/><path d="M14 37 50 37 43 44 22 44ZM25 47H39L35 63H29Z"/>'],
  ['storm', 'Thunderbolt', '#7655ff', '#85edff',
    '<path d="M37 1 7 36 26 34 15 63 58 22 37 25 52 1Z"/><path fill="#fff" d="M39 7 18 31 33 29 24 51 49 27 32 30Z"/><path fill="#dbffff" d="M9 6 11 13 18 15 11 17 9 23 7 17 1 15 7 13Z"/>'],
] as const;

const glyphs = [
  'M9 15l6-6m-5-3 2-2a5 5 0 0 1 7 7l-2 2m-3 5-2 2a5 5 0 0 1-7-7l2-2',
  'M8 8h13v13H8zM4 16H3V3h13v1',
  'M12 3a9 9 0 1 1-9 9M12 7v5l4 2M4 7l1-1M7 4l1-1',
  'M3 12a9 9 0 1 0 9-9 9 9 0 0 0-9 9M10 8l6 4-6 4z',
  'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
];

export function initHud(notice: HTMLElement, copyCode: HTMLButtonElement): void {
  if (document.body.classList.contains('capture')) return;
  const ui = document.getElementById('ui')!;
  const code = document.getElementById('code')!;
  const buttons = Array.from(ui.querySelectorAll('button'));
  const slots = document.createElement('div');
  slots.className = 'slots';
  const dock = document.createElement('div');
  dock.className = 'dock';
  const name = document.createElement('div');
  name.className = 'spell-name';
  dock.append(name, slots, notice);
  const tools = document.createElement('div');
  tools.className = 'tools';
  ui.append(dock, tools);

  spells.forEach(([, label, color, glow, art], index) => {
    const b = buttons[index];
    b.className = 'spell';
    b.title = label;
    b.setAttribute('aria-label', label);
    b.style.setProperty('--color', color);
    b.style.setProperty('--glow', glow);
    b.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 64 64" aria-hidden="true" fill="url(#s${index})">
      <defs><linearGradient id="s${index}" x2=".28" y2="1">
        <stop stop-color="${color}"/><stop offset=".58" stop-color="${glow}"/><stop offset="1" stop-color="${color}"/>
      </linearGradient></defs>${art}</svg>`);
    slots.append(b);
  });
  const toggle = document.createElement('button');
  toggle.textContent = 'View code';
  toggle.setAttribute('aria-controls', 'code');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.onclick = () => {
    code.hidden = !code.hidden;
    toggle.setAttribute('aria-expanded', String(!code.hidden));
  };
  const syncCode = () => {
    const empty = !code.textContent?.trim();
    copyCode.disabled = toggle.disabled = empty;
    if (empty) {
      code.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
  };
  new MutationObserver(syncCode).observe(code, { childList: true, characterData: true, subtree: true });
  syncCode();
  buttons.push(toggle);
  buttons.slice(spells.length).forEach((b, i) => {
    b.title = b.textContent!.replace(/^AAuto/, 'Auto');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[i]}"/></svg>`;
    b.style.setProperty('--glyph', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    tools.append(b);
  });
  const copy = buttons[spells.length];
  const sync = () => {
    const active = spells.findIndex(([id]) => id === copy.dataset.spell);
    name.dataset.label = active < 0 ? copy.dataset.label : spells[active][1];
    buttons.slice(0, spells.length).forEach((b, i) => b.classList.toggle('selected', i === active));
  };
  new MutationObserver(sync).observe(copy, { attributes: true, attributeFilter: ['data-spell'] });
  sync();
}
