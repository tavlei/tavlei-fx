<script>
  import { onMount } from 'svelte';
  import { createPlayer } from './engine.js';
  let { score, assets = {} } = $props();
  let canvas,
    player = $state.raw(null);
  let time = $state(0),
    span = $state(1),
    playing = $state(false),
    message = $state('Loading scene…');
  onMount(() => {
    const fail = (error) => {
      message = error;
    };
    try {
      player = createPlayer(
        canvas,
        (t, n, running) => {
          time = t;
          span = n;
          playing = running;
        },
        fail,
      );
      player
        .load(score.layers, assets, score.setting)
        .then((ok) => {
          if (ok) message = '';
        })
        .catch(() => fail('A file could not be loaded. Check your assets.'));
    } catch {
      fail('The player needs WebGL 2.');
    }
    return () => player?.dispose();
  });
</script>

<main>
  <canvas bind:this={canvas} aria-label="Drag to orbit the effects"></canvas>
  {#if message}<p role="status">{message}</p>{/if}
  <section aria-label="Playback">
    <button onclick={() => player?.toggle()} disabled={!!message}>{playing ? 'Pause' : 'Play'}</button>
    <button onclick={() => player?.replay()} aria-label="Replay" disabled={!!message}>↻</button>
    <input
      type="range"
      min="0"
      max={span}
      step=".001"
      value={time}
      oninput={(e) => player?.seek(Number(e.currentTarget.value))}
      aria-label="Position"
    />
    <output>{time.toFixed(2)} s</output>
    <button onclick={() => player?.home()} disabled={!!message}>Reset view</button>
  </section>
  <a href="https://github.com/tavlei/tavlei-fx" target="_blank" rel="noreferrer">Tavlei FX</a>
</main>

<style>
  :global(body) {
    margin: 0;
    background: #111118;
    color: #fff;
    font: 15px system-ui;
  }
  main {
    height: 100svh;
    display: flex;
    flex-direction: column;
  }
  canvas {
    width: 100%;
    flex: 1;
    min-height: 0;
    touch-action: none;
  }
  p {
    position: absolute;
    top: 48%;
    align-self: center;
    background: #111118db;
    padding: 14px;
    border-radius: 10px;
  }
  a {
    position: absolute;
    top: 14px;
    left: 14px;
    color: #ffdb9a;
    text-decoration: none;
    background: #15131de3;
    border-radius: 7px;
    padding: 9px 14px;
    font-weight: 650;
  }
  section {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 16px max(4vw, 12px);
  }
  button {
    border: 1px solid #41414d;
    background: #24252e;
    color: #fff;
    border-radius: 7px;
    padding: 10px 14px;
    font: 600 14px system-ui;
    cursor: pointer;
  }
  button:first-child {
    background: #ffd692;
    color: #241d19;
    min-width: 72px;
  }
  input {
    flex: 1;
    min-width: 22px;
    accent-color: #ffd692;
  }
  output {
    font-variant-numeric: tabular-nums;
  }
  @media (max-width: 480px) {
    section {
      gap: 5px;
      padding: 10px 6px;
    }
    button {
      padding: 9px;
      font-size: 12px;
    }
    button:first-child {
      min-width: 56px;
    }
    output {
      font-size: 12px;
    }
  }
</style>
