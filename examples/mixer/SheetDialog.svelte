<script>
  import { onDestroy } from 'svelte';
  import { grids, sizes } from './atlas.mjs';
  import { gifClip } from './gif.js';
  import { renderAtlas, bundleAtlas } from './sprites.js';
  import { saveDownload } from '../previews/download.js';
  import { resolveLayers } from './data.js';
  import { endTime } from './mix.mjs';
  let { engine, layers, link, playing, disabled } = $props();
  let dialog,
    preview,
    control,
    resume = false;
  let grid = $state(6),
    tile = $state(256),
    frame = $state(0),
    result = $state.raw(null),
    running = $state(false);
  let working = $state(false),
    error = $state(''),
    progress = $state(0),
    backdrop = $state('checker'),
    save = $state(false);
  let count = $derived(grid ** 2),
    seconds = $derived(endTime(layers));
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  function dismiss() {
    control?.abort();
    save = false;
    running = false;
    result = null;
    if (resume) engine?.pause(false);
    resume = false;
  }
  onDestroy(() => control?.abort());
  async function generate() {
    const token = new AbortController();
    control?.abort();
    control = token;
    error = '';
    working = true;
    running = false;
    result = null;
    progress = 0;
    try {
      const camera = engine.camera();
      const items = await resolveLayers(layers);
      token.signal.throwIfAborted();
      const next = await renderAtlas({
        items,
        camera,
        grid,
        tile,
        signal: token.signal,
        onTick: (n) => {
          progress = n;
        },
      });
      if (token.signal.aborted) return;
      result = next;
      frame = Math.min(Math.floor(count * 0.36), count - 1);
      running = !motion.matches;
    } catch (e) {
      if (!token.signal.aborted)
        error = e.message?.startsWith('Nothing visible')
          ? e.message
          : 'The sheet could not be rendered. Try a smaller size.';
    } finally {
      if (control === token) working = false;
    }
  }
  function open() {
    resume = playing;
    engine.pause(true);
    dialog.showModal();
    generate();
  }
  async function saveGif() {
    if (!result || save) return;
    const token = new AbortController();
    control?.abort();
    control = token;
    save = 'gif';
    running = false;
    progress = 0;
    error = '';
    try {
      const file = await gifClip(result, backdrop, token.signal, (done, total) => {
        progress = Math.round((100 * done) / total);
      });
      if (!token.signal.aborted) saveDownload(file);
    } catch {
      if (!token.signal.aborted) error = 'GIF export failed. Try a smaller frame size.';
    } finally {
      if (control === token) save = false;
    }
  }
  async function download() {
    if (!result || save) return;
    const token = new AbortController();
    control?.abort();
    control = token;
    save = 'sprites';
    try {
      const file = await bundleAtlas(result, layers, link());
      if (!token.signal.aborted) saveDownload(file);
    } catch {
      if (!token.signal.aborted) error = 'Check your connection and try downloading again.';
    } finally {
      if (control === token) save = false;
    }
  }
  $effect(() => {
    if (!running || !result) return;
    const id = setInterval(
      () => {
        if (!document.hidden) frame = (frame + 1) % count;
      },
      Math.max(16, (1000 * seconds) / count),
    );
    return () => clearInterval(id);
  });
  $effect(() => {
    if (!result) return;
    const ctx = preview.getContext('2d');
    preview.width = preview.height = tile;
    ctx.clearRect(0, 0, tile, tile);
    ctx.drawImage(
      result.sheet,
      (frame % grid) * tile,
      Math.floor(frame / grid) * tile,
      tile,
      tile,
      0,
      0,
      tile,
      tile,
    );
  });
</script>

<button
  class="sprite-button"
  {disabled}
  onclick={open}
  title="Export a transparent sprite sheet or animated GIF"
  aria-label="Sprite sheet"
>
  <svg viewBox="0 0 24 24" aria-hidden="true"
    ><path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM3 12h18M12 3v18" /></svg
  >
  <span>Sprites + GIF</span>
</button>
<dialog bind:this={dialog} aria-labelledby="sheet-title" onclose={dismiss}>
  <div class="bar">
    <h2 id="sheet-title">Sprite sheet & GIF</h2>
    <button class="dismiss" aria-label="Close" onclick={() => dialog.close()}>×</button>
  </div>
  <p>
    The square crop uses your camera without the stage or actors. Sprites keep transparency. GIFs use the {backdrop ===
    'paper'
      ? 'light'
      : 'dark'} background.
  </p>
  <div class="fields">
    <label
      >Frames
      <select
        aria-label="Frame count"
        value={grid}
        disabled={working || !!save}
        onchange={(e) => {
          grid = Number(e.currentTarget.value);
          if (tile * grid > 2048) tile = 256;
          generate();
        }}
      >
        {#each grids as g}<option value={g}>{g * g} ({g} × {g})</option>{/each}
      </select>
    </label>
    <label
      >Frame size
      <select
        aria-label="Frame size"
        value={tile}
        disabled={working || !!save}
        onchange={(e) => {
          tile = Number(e.currentTarget.value);
          generate();
        }}
      >
        {#each sizes as d}<option value={d} disabled={grid * d > 2048}>{d} px</option>{/each}
      </select>
    </label>
    <label
      >Preview
      <select aria-label="Preview background" disabled={!!save} bind:value={backdrop}
        ><option value="checker">Grid</option><option value="ink">Dark</option><option value="paper"
          >Light</option
        ></select
      >
    </label>
  </div>
  <div class={'sprite-view ' + backdrop}>
    <canvas aria-label="Current sprite" hidden={!result} bind:this={preview}></canvas>
    {#if working}<span role="status">Rendering {progress} / {count}</span>{/if}
  </div>
  <div class="bar controls">
    <button disabled={!result} onclick={() => (running = !running)}>{running ? 'Pause' : 'Play'}</button>
    <input
      aria-label="Sprite frame"
      type="range"
      min="0"
      max={count - 1}
      step="1"
      value={frame}
      disabled={!result}
      oninput={(e) => {
        running = false;
        frame = Number(e.currentTarget.value);
      }}
    />
    <output>{result ? frame + 1 : '–'} / {count}</output>
  </div>
  {#if error}<p class="note" role="alert">{error}</p>
  {:else if result?.edge}<p class="note">Some frames reach the edge. Zoom out in the mixer to add space.</p>
  {:else}<p>Use a dark background for additive lights. Refraction depends on the original scene.</p>{/if}
  <div class="bar final">
    <span>{tile * grid} × {tile * grid} px · {(count / seconds).toFixed(1)} fps</span>
    <button disabled={!result || !!save} onclick={saveGif}
      >{save === 'gif' ? progress + '%' : 'Save GIF'}</button
    >
    <button class="solid" disabled={!result || !!save} onclick={download}
      >{save === 'sprites' ? 'Preparing…' : 'Save sprites'}</button
    >
  </div>
</dialog>

<style>
  .sprite-button {
    white-space: nowrap;
  }
  dialog {
    width: min(480px, 94vw);
    max-height: 94svh;
    border: 1px solid #48474f;
    border-radius: 17px;
    background: #19191f;
    color: #f6f5f2;
    padding: 20px 23px;
    box-shadow: 0 24px 84px #0009;
  }
  dialog::backdrop {
    background: #090911c9;
    backdrop-filter: blur(3px);
  }
  .bar,
  .fields {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .dismiss {
    font-size: 22px;
    line-height: 1;
  }
  p,
  .final span {
    font-size: 13px;
    color: #bfbeca;
    margin: 12px 0;
  }
  .fields {
    margin: 12px 0;
  }
  label {
    display: grid;
    gap: 4px;
    flex: 1;
    min-width: 0;
    font-size: 12px;
    color: #cfced8;
  }
  select {
    width: 100%;
    font-size: 14px;
    color: white;
  }
  .sprite-view {
    height: clamp(138px, 34svh, 296px);
    display: grid;
    place-items: center;
    border-radius: 10px;
    overflow: hidden;
    position: relative;
  }
  .checker {
    background: repeating-conic-gradient(#303039 0 25%, #23232c 0 50%) 0/32px 32px;
  }
  .ink {
    background: #101014;
  }
  .paper {
    background: #e8e8ec;
  }
  .sprite-view canvas {
    height: 100%;
    width: 100%;
    object-fit: contain;
    min-height: 0;
    position: absolute;
    inset: 0;
  }
  .sprite-view canvas[hidden] {
    display: none;
  }
  .sprite-view span {
    background: #121215e0;
    color: #fff;
    padding: 10px 14px;
    border-radius: 10px;
  }
  .controls {
    margin-top: 8px;
  }
  .controls input {
    min-width: 0;
    flex: 1;
    accent-color: #ffda9f;
  }
  .controls output {
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  .controls button {
    min-width: 66px;
  }
  .note {
    color: #f9c281;
  }
  .final {
    flex-wrap: wrap;
    gap: 7px;
    padding-top: 8px;
    border-top: 1px solid #373741;
  }
  .final span {
    margin-right: auto;
  }
  .final button {
    font-size: 13px;
    padding: 10px 12px;
  }
  @media (max-width: 500px) {
    .final span {
      flex-basis: 100%;
      margin: 0 0 5px;
    }
    .final button {
      flex: 1;
    }
  }
  @media (max-width: 1150px) {
    .sprite-button span {
      display: none;
    }
  }
  @media (max-width: 620px) {
    dialog {
      padding: 11px 13px;
    }
    .fields {
      gap: 6px;
    }
    .fields select {
      font-size: 13px;
      padding: 6px 2px;
    }
    .final span {
      font-size: 12px;
    }
  }
</style>
