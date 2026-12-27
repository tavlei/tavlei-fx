<script>
  import { onMount } from 'svelte';
  import SheetDialog from './SheetDialog.svelte';
  import {
    MAX,
    settings,
    layer,
    label,
    source,
    queryRows,
    choices,
    serialize,
    parseQuery,
    endTime,
    round,
    clamp,
    accents,
  } from './mix.mjs';
  import { collection, resolveLayers, resources } from './data.js';
  import { createPlayer } from './engine.js';
  import { pack } from './export.js';
  import { saveDownload } from '../previews/download.js';

  let canvas,
    feed,
    library,
    picker = $state.raw();
  let engine = $state.raw(null),
    index = $state.raw(new Map()),
    rows = $state.raw([]),
    presets = $state.raw([]);
  let layers = $state.raw([]),
    setting = $state('mage'),
    selected = $state(0);
  let saved = $state.raw([]),
    forward = $state.raw([]);
  let time = $state(0),
    playing = $state(false),
    rate = $state(1),
    busy = $state(true),
    saving = $state(false);
  let issue = $state(''),
    notice = $state(''),
    manual = $state(''),
    fatal = $state(''),
    offline = $state(false);
  let search = $state(''),
    role = $state(''),
    scope = $state('all'),
    limit = $state(48);
  let selection = $derived(layers[selected]);
  let duration = $derived(endTime(layers));
  let key = $derived(serialize(layers, setting));
  let title = $derived(presets.find((p) => serialize(p.layers, p.setting) === key)?.name ?? 'Custom mix');
  let roles = $derived([...new Set(rows.map((r) => r.role))].sort());
  let matches = $derived(queryRows(rows, search, role, scope));
  let progress = $derived(Math.min(100, (time / duration) * 100));
  let epoch = 0,
    refreshTimer,
    clearTimer,
    download;
  function message(s) {
    notice = s;
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => (notice = ''), 3100);
  }
  function bookmark() {
    const url = new URL(location.href);
    url.search = key;
    url.hash = '';
    return url.href;
  }
  function record() {
    saved = [...saved.slice(-39), { layers, setting, selected }];
    forward = [];
  }
  function restore(back) {
    const list = back ? saved : forward;
    if (!list.length) return;
    const entry = list.at(-1),
      previous = { layers, setting, selected };
    if (back) {
      saved = saved.slice(0, -1);
      forward = [...forward, previous];
    } else {
      forward = forward.slice(0, -1);
      saved = [...saved, previous];
    }
    layers = entry.layers;
    setting = entry.setting;
    selected = entry.selected;
    refresh(0, 'keep');
  }
  function refresh(wait = 0, start = 'auto') {
    const id = ++epoch;
    if (!layers.length) return;
    manual = '';
    issue = '';
    busy = true;
    clearTimeout(refreshTimer);
    history.replaceState(null, '', bookmark());
    refreshTimer = setTimeout(async () => {
      try {
        const resolved = await resolveLayers(layers);
        if (id !== epoch) return;
        const at =
          start === 'keep'
            ? Math.min(duration, time)
            : start === 'active'
              ? Math.min(duration, layers[selected].at + 0.03)
              : undefined;
        if (engine) await engine.load(resolved, Object.fromEntries(resources(resolved)), setting, at);
      } catch (e) {
        if (id === epoch) issue = 'Could not load a layer. Check the connection or use Undo.';
      } finally {
        if (id === epoch) busy = false;
      }
    }, wait);
  }
  function loadPreset(p) {
    if (!p) return;
    record();
    layers = p.layers;
    setting = p.setting;
    selected = 0;
    refresh();
  }
  function add(row) {
    if (layers.length === MAX) {
      message('Six layers in use. Remove one to make room.');
      return;
    }
    record();
    layers = [...layers, layer(index, row.slug, null, 0)];
    selected = layers.length - 1;
    refresh();
    if (innerWidth <= 880) document.getElementById('mix').scrollIntoView({ block: 'start' });
  }
  function remove(i) {
    if (layers.length <= 1) return;
    record();
    layers = layers.filter((_, k) => i !== k);
    selected = clamp(selected - (i < selected ? 1 : 0), 0, layers.length - 1);
    refresh(0, 'keep');
  }
  function change(i, changes, remember = true, wait = 0) {
    if (remember) record();
    layers = layers.map((l, k) => (k === i ? { ...l, ...changes } : l));
    selected = i;
    refresh(wait, 'keep');
  }
  function edit(key, value) {
    const next = Number(value);
    if (!Number.isFinite(next)) return;
    const [lo, hi] = key === 'at' ? [0, 6] : key === 'x' ? [-2, 2] : [-1, 2];
    const bounded = round(clamp(next, lo, hi));
    if (bounded !== selection[key]) change(selected, { [key]: bounded });
  }
  function move(e, i) {
    if (e.button !== 0) return;
    const origin = e.clientX,
      at = layers[i].at;
    const bar = e.currentTarget;
    const k = Math.max(2, duration) / bar.parentElement.clientWidth;
    selected = i;
    let started = false;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = (event) => {
      const distance = event.clientX - origin;
      if (!started && Math.abs(distance) < 3) return;
      if (!started) {
        record();
        started = true;
      }
      change(i, { at: round(clamp(at + k * distance, 0, 6)) }, false, 85);
    };
    bar.onlostpointercapture = () => {
      bar.onpointermove = null;
      bar.onlostpointercapture = null;
    };
  }
  function resetFilter() {
    limit = 48;
    if (feed) feed.scrollTop = 0;
  }
  async function share() {
    const link = bookmark();
    manual = '';
    try {
      await navigator.clipboard.writeText(link);
      message('Mix link copied');
    } catch {
      manual = link;
      requestAnimationFrame(() => picker?.select());
    }
  }
  async function exportProject() {
    saving = true;
    const list = layers,
      view = setting,
      link = bookmark();
    download = new AbortController();
    try {
      const resolved = await resolveLayers(list);
      saveDownload(await pack(resolved, view, link, download.signal));
      message('ZIP ready. Open Play.html after extraction.');
    } catch {
      message('Download failed. Check your connection and try again.');
    } finally {
      saving = false;
    }
  }
  function shortcuts(e) {
    if (document.querySelector('dialog[open]')) return;
    if (e.defaultPrevented || e.target.closest('button,input,select,a,textarea')) return;
    if (e.code === 'Space' && engine && !busy) {
      e.preventDefault();
      engine.toggle();
    }
    if ((e.metaKey || e.ctrlKey) && e.code === 'KeyZ') {
      e.preventDefault();
      restore(!e.shiftKey);
    }
  }
  onMount(() => {
    let closed = false;
    (async () => {
      try {
        const result = await collection();
        if (closed) return;
        index = result;
        const featured = [
          'familiar',
          'windmill',
          'wings',
          'aurora',
          'orb',
          'crescent_wings',
          'frozen_spires',
          'portal',
          'tome',
          'crystals',
          'firestorm',
          'tornado',
          'gold_willow',
          'lotus',
          'rain_lens',
          'shield',
          'mushroom_circle',
          'sword_rain',
          'watermill',
          'lightning_strike',
          'lucky_cat',
          'star_burst',
        ];
        const order = (r) => {
          const i = featured.indexOf(r.variant);
          return i < 0 ? 100 : i;
        };
        rows = [...index.values()].sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name));
        presets = choices(index);
        const query = new URL(location.href).searchParams;
        const imported = parseQuery(query, index);
        if (query.has('fx') && !imported) message('This mix uses unavailable layers. Showing Phoenix.');
        const first =
          imported ??
          presets.find((p) => p.name.toLowerCase() === query.get('preset')?.toLowerCase()) ??
          presets[0];
        if (!first) throw Error('No layers');
        layers = first.layers;
        setting = first.setting;
        try {
          if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) throw Error('No WebGL 2');
          engine = createPlayer(
            canvas,
            (n, _, p) => {
              time = n;
              playing = p;
            },
            (e) => {
              issue = e;
            },
          );
        } catch {
          offline = true;
        }
        refresh();
      } catch {
        fatal = 'Could not load the library. Reload this page to try again.';
      }
    })();
    return () => {
      closed = true;
      epoch++;
      clearTimeout(clearTimer);
      clearTimeout(refreshTimer);
      download?.abort();
      engine?.dispose();
    };
  });
</script>

<svelte:window onkeydown={shortcuts} />
<header>
  <a class="brand" href="../"><img src="./mark.svg" alt="" />Tavlei FX</a>
  <span class="crumb">Effect mixer</span>
  <nav>
    <a href="../catalog/" class="link">Catalog</a>
    <a class="github" href="https://github.com/tavlei/tavlei-fx" target="_blank" rel="noreferrer"
      ><svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"><path d="m12 2 3 6 6.6 1-4.8 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7L2.4 9 9 8Z" /></svg
      ><span>Star on </span>GitHub</a
    >
  </nav>
</header>
{#if fatal}<p class="fatal">{fatal} <a href="../catalog/">Open catalog</a></p>{/if}
<main>
  <section id="mix" aria-label="Scene editor">
    <div class="toolbar">
      <div class="presets" title="Change the preset">
        <select
          aria-label="Choose a mix"
          value={title}
          onchange={(e) => loadPreset(presets.find((p) => p.name === e.currentTarget.value))}
        >
          {#if title === 'Custom mix'}<option disabled>Custom mix</option>{/if}
          {#each presets as p}<option>{p.name}</option>{/each}
        </select>
      </div>
      <div class="spacer"></div>
      <button class="share" aria-label="Copy link" title="Copy link" disabled={!layers.length} onclick={share}
        ><svg aria-hidden="true" viewBox="0 0 24 24"
          ><path d="M9 15l6-6m-4-3 2.5-2.5a5 5 0 0 1 7 7L18 13M6 11l-2.5 2.5a5 5 0 0 0 7 7L13 18" /></svg
        ><span>Copy link</span></button
      >
      <SheetDialog
        {engine}
        {layers}
        {playing}
        link={bookmark}
        disabled={!engine || saving || busy || !!issue || layers.every((l) => l.mute)}
      />
      <button
        class="solid"
        disabled={saving || busy || !layers.length || layers.every((l) => l.mute)}
        onclick={exportProject}
        ><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" /></svg
        >{saving ? 'Packing…' : 'Download ZIP'}</button
      >
    </div>
    {#if manual}<input
        aria-label="Mix link"
        class="manual"
        bind:this={picker}
        value={manual}
        readonly
        onclick={(e) => e.currentTarget.select()}
      />{/if}
    <div class="view">
      <canvas bind:this={canvas} aria-label="3D scene, drag to orbit"></canvas>
      <div class="hud">
        <select
          aria-label="Preview scene"
          value={setting}
          onchange={(e) => {
            record();
            setting = e.currentTarget.value;
            refresh(0, 'keep');
          }}
        >
          {#each settings as mode}<option value={mode}>{label(mode)}</option>{/each}
        </select>
        <button title="Reset view" aria-label="Reset view" onclick={() => engine?.home()}
          ><svg aria-hidden="true" viewBox="0 0 24 24"
            ><circle cx="12" cy="12" r="7" /><path d="M12 2v5m0 10v5M2 12h5m10 0h5" /></svg
          ></button
        >
      </div>
      {#if issue || offline || busy || layers.every((l) => l.mute)}
        <p class="status" role="status">
          {issue ||
            (offline
              ? 'Live preview needs WebGL 2. You can still export the project.'
              : busy
                ? 'Loading layers…'
                : 'All layers hidden')}
        </p>
      {/if}
      {#if notice}<div class="toast" role="status">{notice}</div>{/if}
    </div>
    <div class="transport">
      <button
        aria-label={playing ? 'Pause' : 'Play'}
        disabled={busy || offline}
        class="play"
        onclick={() => engine?.toggle()}
      >
        {#if playing}<svg viewBox="0 0 24 24" aria-hidden="true"
            ><path d="M8 5v14m8-14v14" stroke-width="4" /></svg
          >
        {:else}<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4v16l14-8Z" /></svg
          >{/if}
      </button>
      <button
        title="Replay"
        aria-label="Replay"
        class="replay"
        disabled={busy || offline}
        onclick={() => engine?.replay()}>↻</button
      >
      <input
        aria-label="Playhead"
        class="scrub"
        type="range"
        min="0"
        max={duration}
        step=".001"
        disabled={busy || offline}
        value={time}
        oninput={(e) => engine?.seek(Number(e.currentTarget.value))}
        style:--percent={progress + '%'}
      />
      <output>{time.toFixed(2)} <span>/ {duration.toFixed(2)}</span></output>
      <select
        aria-label="Playback speed"
        value={rate}
        onchange={(e) => {
          rate = Number(e.currentTarget.value);
          engine?.rate(rate);
        }}
      >
        {#each [0.25, 0.5, 1, 1.5, 2] as r}<option value={r}>{r}×</option>{/each}
      </select>
    </div>
    <div class="score">
      <div class="score-head">
        <h2>Layers <span>{layers.length} / {MAX}</span></h2>
        <div class="spacer"></div>
        <button
          class="quiet"
          title="Undo"
          aria-label="Undo"
          disabled={!saved.length}
          onclick={() => restore(true)}>↶</button
        >
        <button
          class="quiet"
          title="Redo"
          aria-label="Redo"
          disabled={!forward.length}
          onclick={() => restore(false)}>↷</button
        >
        <button
          class="add"
          disabled={layers.length === MAX}
          onclick={() => {
            library?.focus({ preventScroll: true });
            library?.scrollIntoView({ block: 'center' });
          }}>+ Add layer</button
        >
      </div>
      <div class="lanes">
        {#each layers as l, i}
          <div
            class={'track' + (i === selected ? ' selected' : '') + (l.mute ? ' muted' : '')}
            style:--accent={accents[i]}
          >
            <button
              class="eye"
              aria-label={(l.mute ? 'Show ' : 'Hide ') + l.name}
              aria-pressed={!l.mute}
              onclick={() => change(i, { mute: !l.mute })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"
                ><path d="M2 12c5-10 15-10 20 0-5 10-15 10-20 0Z" /><circle
                  cx="12"
                  cy="12"
                  r="3"
                />{#if l.mute}<path d="M3 3l18 18" />{/if}</svg
              >
            </button>
            <button class="track-title" aria-pressed={i === selected} onclick={() => (selected = i)}
              ><span>{l.name}</span></button
            >
            <div class="rail">
              <button
                class="segment"
                style:left={Math.min(100, (100 * l.at) / duration) + '%'}
                style:width={Math.max(
                  0,
                  Math.min(
                    (100 * (l.lifecycle === 'one_shot' ? l.duration : duration - l.at)) / duration,
                    100 - (100 * l.at) / duration,
                  ),
                ) + '%'}
                aria-label={'Move ' + l.name}
                title={'Drag to adjust start time · ' + l.at + ' s'}
                onpointerdown={(e) => move(e, i)}
                onclick={() => (selected = i)}
                onkeydown={(e) => {
                  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                    e.preventDefault();
                    change(i, { at: round(clamp(l.at + (e.key === 'ArrowLeft' ? -0.1 : 0.1), 0, 6)) });
                  }
                }}
              >
                <i></i><span>{label(l.element)}</span>{#if l.lifecycle !== 'one_shot'}<b>∞</b>{/if}
              </button>
              <div class="line" style:left={progress + '%'}></div>
            </div>
            <button
              disabled={layers.length === 1}
              class="remove"
              aria-label={'Remove ' + l.name}
              onclick={() => remove(i)}>×</button
            >
          </div>
        {/each}
      </div>
      {#if selection}
        <div class="edit">
          <label
            >Palette<select
              value={selection.element}
              disabled={selection.elements.length < 2}
              onchange={(e) => change(selected, { element: e.currentTarget.value })}
            >
              {#each selection.elements as el}<option value={el}>{label(el)}</option>{/each}
            </select></label
          >
          {#each [['at', 'Start (s)', 0, 6], ['x', 'X (m)', -2, 2], ['y', 'Y (m)', -1, 2]] as [name, caption, min, max]}
            <label
              >{caption}<input
                type="number"
                {min}
                {max}
                step=".01"
                value={selection[name]}
                onchange={(e) => {
                  edit(name, e.currentTarget.value);
                  e.currentTarget.value = String(layers[selected][name]);
                }}
              /></label
            >
          {/each}
          <a
            href={selection.pr
              ? '../preview/?fx=' + encodeURIComponent(selection.slug) + '&element=' + selection.element
              : '../catalog/en/effects/' +
                selection.role +
                '/' +
                selection.variant +
                '/?style=' +
                selection.style +
                '&element=' +
                selection.element}
            target="_blank"
            rel="noreferrer">{selection.pr ? 'In review' : 'Library'} ↗</a
          >
        </div>
      {/if}
    </div>
    <footer>
      Drag a bar to change its start time. ZIP includes an offline player and Svelte project. <a
        href="https://github.com/tavlei/tavlei-fx/tree/main/examples/mixer"
        rel="noreferrer"
        target="_blank">Source ↗</a
      >
    </footer>
  </section>
  <aside aria-label="Effect library">
    <div class="find">
      <div class="heading">
        <h2>Effects</h2>
        <small>{matches.length} styles</small>
      </div>
      <div class="query">
        <svg viewBox="0 0 24 24" aria-hidden="true"
          ><circle cx="10.5" cy="10.5" r="6.9" /><path d="m16 16 5 5" /></svg
        >
        <input
          bind:this={library}
          aria-label="Search effects"
          type="search"
          placeholder="Find fire, ice, wings…"
          bind:value={search}
          oninput={resetFilter}
        />
      </div>
      <div class="filters">
        <select aria-label="Role" bind:value={role} onchange={resetFilter}
          ><option value="">All roles</option>{#each roles as r}<option value={r}>{label(r)}</option
            >{/each}</select
        >
        <select aria-label="Collection" bind:value={scope} onchange={resetFilter}
          ><option value="all">All effects</option><option value="core">Library</option><option value="review"
            >In review</option
          ></select
        >
      </div>
    </div>
    <div class="results" bind:this={feed}>
      {#if layers.length === MAX}<p class="full">
          All six layers are in use. Remove a layer to add another.
        </p>{/if}
      <div class="grid">
        {#each matches.slice(0, limit) as row (row.slug)}
          <button
            class="card"
            disabled={layers.length === MAX}
            onclick={() => add(row)}
            title={row.name + ' · ' + row.style + ' · ' + row.role + (row.pr ? ' · In review' : '')}
            aria-label={'Add ' + row.slug}
          >
            <img
              loading="lazy"
              alt=""
              width="160"
              height="160"
              src={source(row) + 'thumbs/' + row.slug + '.png'}
            />
            <span class="badge" aria-hidden="true">+</span>
            <strong>{row.name}</strong>
            <span class="meta"
              >{label(row.style)}{#if row.pr}<span class="draft"> · Draft</span>{/if}</span
            >
          </button>
        {:else}
          {#if rows.length}
            <div class="empty">
              <p>No matching effects</p>
              <button
                onclick={() => {
                  search = '';
                  role = '';
                  scope = 'all';
                  resetFilter();
                }}>Reset filters</button
              >
            </div>
          {/if}
        {/each}
      </div>
      {#if matches.length > limit}<button class="more" onclick={() => (limit += 48)}>Show more</button>{/if}
    </div>
    <small class="legend">Draft effects may change during review.</small>
  </aside>
</main>
