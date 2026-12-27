// Works entirely from a folder on disk. CSS supplies the shared clock.
(() => {
  const $ = (id) => document.getElementById(id);
  const rows = window.tavleiMarkers;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const play = (running) => {
    document.body.dataset.motion = running ? 'running' : 'paused';
    $('play').textContent = running ? 'Pause' : 'Play';
  };
  play(!motion.matches);
  motion.addEventListener('change', () => play(!motion.matches));
  $('play').onclick = () => play(document.body.dataset.motion !== 'running');
  $('tone').onclick = () =>
    $('tone').setAttribute('aria-pressed', String(document.body.classList.toggle('light')));
  const cls = (item) => 'tavlei-marker tavlei-' + item.id;
  let active;
  const buttons = rows.map((item) => {
    const btn = document.createElement('button');
    const symbol = document.createElement('span');
    symbol.className = cls(item);
    symbol.setAttribute('aria-hidden', 'true');
    btn.append(symbol, item.title);
    btn.onclick = () => select(item, true);
    $('markers').append(btn);
    return btn;
  });
  function select(item, manual) {
    active = item;
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(rows[i] === item)));
    $('zoom').className = cls(item);
    $('name').textContent = item.title;
    $('info').textContent = '16 frames / ' + item.ms + ' ms';
    $('text').textContent = item.description;
    for (const file of ['png', 'json']) {
      $(file).href = './' + item.id + '/effect.' + file;
      $(file).download = 'effect.' + file;
    }
    $('demo').href = 'https://tavlei.github.io/tavlei-fx/preview/?fx=' + encodeURIComponent(item.slug);
    $('snippet').value = '<span class="' + cls(item) + '" role="img" aria-label="' + item.title + '"></span>';
    $('copy').textContent = 'Copy HTML';
    if (manual) {
      location.hash = item.id;
      if (matchMedia('(max-width: 850px)').matches) $('detail').scrollIntoView({ block: 'nearest' });
    }
  }
  function restore() {
    const item =
      rows.find((r) => r.id === location.hash.slice(1)) ?? rows.find((r) => r.id === 'blacksmith') ?? rows[0];
    if (active !== item) select(item, false);
  }
  restore();
  window.addEventListener('hashchange', restore);
  $('copy').onclick = async () => {
    const field = $('snippet'),
      current = active;
    try {
      await navigator.clipboard.writeText(field.value);
      if (current === active) $('copy').textContent = 'Copied';
    } catch {
      field.focus();
      field.select();
      $('copy').textContent = 'Selected for copying';
    }
  };
})();
