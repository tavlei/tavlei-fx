// Each entry points to an adjacent 6-by-6 PNG. Keep this a classic script
// so the downloaded gallery works without a web server or fetch().
(() => {
  const el = (id) => document.getElementById(id);
  const canvas = el('view'),
    ctx = canvas.getContext('2d'),
    local = location.protocol === 'file:';
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const grid = el('grid'),
    filter = el('filter'),
    query = el('find');
  const files = window.tavleiSprites;
  let speed = 1,
    chosen,
    visible,
    playing = !media.matches,
    last = 0,
    frame = 0,
    image,
    pending = 0,
    taps = [];
  drawValley(el('land'));
  const folder = (row) => 'sheets/' + row.name + '/';
  const cards = new Map();
  const step = () => {
    if (!image) return;
    ctx.clearRect(0, 0, 960, 540);
    const cell = (index, x, y, size) => {
      const i = Math.floor(index) % 36;
      ctx.drawImage(
        image,
        (i % 6) * 256,
        Math.floor(i / 6) * 256,
        256,
        256,
        x - size / 2,
        y - size / 2,
        size,
        size,
      );
    };
    cell(frame, 480, 265, 516);
    for (const t of taps) cell(t.index, t.x, t.y, 327);
    el('seek').value = String(Math.floor(frame) + 1);
    el('clock').textContent = Math.floor(frame) + 1 + ' / 36';
  };
  function tick(now) {
    if (!document.hidden && image && (playing || taps.length)) {
      const dt = last ? Math.min(0.11, (now - last) * 0.001) * speed : 0;
      const progress = (dt * 36) / chosen.duration;
      if (playing) frame = (frame + progress) % 36;
      for (const t of taps) t.index += progress;
      taps = taps.filter((t) => t.index < 36);
      step();
    }
    last = now;
    requestAnimationFrame(tick);
  }
  function setPlaying(value) {
    playing = value;
    el('play').textContent = playing ? 'Pause' : 'Play';
    last = 0;
  }
  function show(row) {
    if (!row) return;
    const id = ++pending;
    taps = [];
    if (chosen) cards.get(chosen).setAttribute('aria-pressed', 'false');
    chosen = row;
    const card = cards.get(row);
    card.setAttribute('aria-pressed', 'true');
    if (innerWidth > 850) {
      const pos = card.getBoundingClientRect(),
        bounds = grid.getBoundingClientRect();
      if (pos.top < bounds.top || pos.bottom > bounds.bottom) grid.scrollTop += pos.top - bounds.top - 8;
    }
    if (!local) {
      const address = new URL(location.href);
      address.searchParams.set('sprite', row.name);
      history.replaceState(null, '', address);
    }
    el('title').textContent = row.title;
    el('category').textContent = row.group + ' / ' + row.element;
    el('details').textContent =
      label(row.style) +
      ' · ' +
      row.duration.toFixed(2) +
      ' s · ' +
      (36 / row.duration).toFixed(1) +
      ' fps' +
      (row.pr ? ' · In review' : '');
    el('mixer').href = row.href;
    el('pixi').href = 'https://tavlei.github.io/tavlei-fx/sprites/pixi/?sprite=' + row.name;
    for (const ext of ['json', 'png']) {
      el(ext).href = folder(row) + 'effect.' + ext;
      el(ext).download = 'effect.' + ext;
    }
    image = null;
    ctx.clearRect(0, 0, 960, 540);
    el('loading').hidden = false;
    el('loading').textContent = 'Loading sheet…';
    const next = new Image();
    next.onload = () => {
      if (id !== pending) return;
      image = next;
      frame = playing ? 0 : row.still;
      el('loading').hidden = true;
      last = 0;
      step();
    };
    next.onerror = () => {
      if (id === pending)
        el('loading').textContent = 'Could not load this sheet. Keep the sheets folder beside the player.';
    };
    next.src = folder(row) + 'effect.png';
  }
  const label = (s) => s.replaceAll('_', ' ').replace(/^./, (x) => x.toUpperCase());
  function browse() {
    const q = query.value.toLowerCase().trim().split(/\s+/);
    visible = files.filter(
      (r) =>
        (!filter.value || filter.value === r.group) &&
        q.every((t) => [r.title, r.slug, r.element, r.group].join(' ').toLowerCase().includes(t)),
    );
    el('count').textContent = visible.length;
    el('empty').hidden = !!visible.length;
    for (const [row, card] of cards) card.hidden = !visible.includes(row);
    for (const name of ['prev', 'next']) el(name).disabled = !visible.length;
    grid.scrollTop = 0;
  }
  for (const family of new Set(files.map((r) => r.group))) filter.add(new Option(family, family));
  for (const row of files) {
    const b = document.createElement('button'),
      icon = new Image(),
      name = document.createElement('span');
    icon.loading = 'lazy';
    icon.src = folder(row) + 'poster.png';
    icon.alt = '';
    name.textContent = row.title;
    b.setAttribute('aria-pressed', 'false');
    b.title = row.title;
    b.append(icon, name);
    b.onclick = () => {
      show(row);
      if (innerWidth <= 850) el('stage').scrollIntoView({ block: 'center' });
    };
    cards.set(row, b);
    grid.append(b);
  }
  const move = (n) => {
    const i = visible.indexOf(chosen);
    if (visible.length)
      show(visible[i < 0 ? (n < 0 ? visible.length - 1 : 0) : (i + n + visible.length) % visible.length]);
  };
  filter.onchange = query.oninput = browse;
  el('clear').onclick = () => {
    query.value = filter.value = '';
    browse();
  };
  el('prev').onclick = () => move(-1);
  el('next').onclick = () => move(1);
  el('play').onclick = () => setPlaying(!playing);
  el('reset').onclick = () => {
    taps = [];
    frame = 0;
    setPlaying(true);
    step();
  };
  el('rate').onchange = (e) => {
    speed = Number(e.target.value);
  };
  el('scene').onchange = (e) => {
    el('stage').className = e.target.value;
  };
  el('seek').oninput = (e) => {
    setPlaying(false);
    taps = [];
    frame = Number(e.target.value) - 1;
    step();
  };
  canvas.addEventListener('click', (e) => {
    if (!image) return;
    const r = canvas.getBoundingClientRect();
    taps = [
      ...taps.slice(-6),
      { x: ((e.clientX - r.left) * 960) / r.width, y: ((e.clientY - r.top) * 540) / r.height, index: 0 },
    ];
    el('hint').hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('button,input,a,select') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') move(e.key === 'ArrowLeft' ? -1 : 1);
    if (e.code === 'Space') {
      e.preventDefault();
      setPlaying(!playing);
    }
  });
  media.addEventListener('change', () => {
    if (media.matches) setPlaying(false);
  });
  if (local) {
    el('pack').href = 'sheets/';
    el('pack').textContent = 'Browse files ↗';
  }
  browse();
  setPlaying(playing);
  const initial = new URL(location.href).searchParams.get('sprite');
  show(
    files.find((r) => r.name === initial) ??
      files.find((r) => r.slug === 'summon/familiar/realistic') ??
      files[0],
  );
  requestAnimationFrame(tick);
})();
