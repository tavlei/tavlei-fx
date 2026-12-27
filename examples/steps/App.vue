<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import manifest from './assets.json';
import { loadArena, playArena } from './game.js';
import { limit } from './logic.mjs';

const root = 'https://tavlei.github.io/tavlei-fx/';
const repo = 'https://github.com/tavlei/tavlei-fx';
const source = repo + '/releases/download/v0.1.0-preview.1/Tavlei-FX-Spellstep.zip';
const requested = new URL(location.href).searchParams.get('spell');
const first = ref(manifest.patterns.some((p) => p.key === requested) ? requested : 'ember_spiral');
const canvas = ref(null),
  bar = ref(null),
  slow = ref(false),
  error = ref(false);
const state = ref({ status: 'loading', round: 1, key: first.value, hearts: 3, danger: false });
const status = computed(() => state.value.status);
const active = computed(() => ['playing', 'paused'].includes(status.value));
const label = computed(
  () =>
    ({
      loading: 'Loading spells…',
      ready: 'Start run',
      playing: 'Pause',
      paused: 'Resume',
      won: 'Play again',
      lost: 'Try again',
    })[status.value],
);
const cue = computed(() => {
  const { danger, resolving } = state.value;
  if (status.value === 'playing')
    return resolving ? (danger ? 'Hit!' : 'Dodged!') : danger ? 'Move!' : 'Safe';
  return { loading: 'Preparing', ready: 'Preview', paused: 'Paused', won: 'Escaped!', lost: 'Caught!' }[
    status.value
  ];
});
const id = computed(() => 'telegraph/' + state.value.key + '/realistic');
const title = (key) => key.charAt(0).toUpperCase() + key.slice(1).replaceAll('_', ' ');
const safe = computed(() => !state.value.danger);
let game,
  unmounted = false;
onMounted(async () => {
  try {
    const assets = await loadArena();
    if (!unmounted) game = playArena(canvas.value, bar.value, assets, (s) => (state.value = s), first.value);
  } catch (e) {
    console.error(e);
    error.value = true;
  }
});
onBeforeUnmount(() => {
  unmounted = true;
  game?.dispose();
});
function action() {
  if (status.value === 'playing') game.pause();
  else if (status.value === 'paused') game.resume();
  else game.start(first.value, slow.value);
}
</script>

<template>
  <header>
    <a :href="root" class="studio"><span class="crest" aria-hidden="true">✦</span> TAVLEI <em>FX</em></a>
    <a :href="repo" target="_blank" rel="noopener" class="star">☆ Star on GitHub</a>
  </header>
  <main>
    <div class="intro">
      <span class="kicker">A fox &amp; 24 spells</span>
      <h1>Spellstep</h1>
      <p>
        Keep the dot under your fox off the red tiles when the timer runs out. Dodge {{ limit }} spells with
        three hearts.
      </p>
    </div>
    <section aria-label="Game board">
      <div class="stats">
        <div>
          <small>Round</small
          ><b
            >{{ String(state.round).padStart(2, '0') }} <i>/ {{ limit }}</i></b
          >
        </div>
        <div class="center">
          <small>Spell</small><b>{{ title(state.key) }}</b>
        </div>
        <div class="hearts">
          <small>Health</small
          ><b :aria-label="state.hearts + ' hearts'"
            ><span v-for="n in 3" :key="n" :class="{ empty: n > state.hearts }">♥</span></b
          >
        </div>
      </div>
      <div class="timer" aria-hidden="true"><div ref="bar"></div></div>
      <div class="frame">
        <canvas
          ref="canvas"
          width="960"
          height="960"
          tabindex="0"
          aria-label="Arena. Use arrow keys, WASD, or drag anywhere inside the board. Escape pauses."
        />
        <div v-if="error" class="banner" role="alert">
          <b>Couldn’t load the spell sheets.</b> Reload or use Play.html from the kit.
        </div>
        <div
          v-else-if="status === 'paused' || status === 'won' || status === 'lost'"
          class="banner"
          aria-live="polite"
        >
          <b>{{ cue }}</b>
          <span>{{
            status === 'paused'
              ? 'Your clock has stopped.'
              : status === 'won'
                ? 'You made it through every spell.'
                : 'Reached round ' + state.round + ' of ' + limit
          }}</span>
          <button @click="action">{{ label }}</button>
        </div>
      </div>
      <div class="caption">
        <strong aria-live="polite" :class="{ warn: !safe && status === 'playing' }">{{ cue }}</strong>
        <a :href="root + 'preview/?fx=' + encodeURIComponent(id)" target="_blank" rel="noopener"
          >See {{ title(state.key) }} in 3D ↗</a
        >
      </div>
    </section>
    <div class="controls">
      <div v-if="!active" class="config">
        <label for="spell">First spell</label>
        <select id="spell" v-model="first" :disabled="status === 'loading'" @change="game.choose(first)">
          <option v-for="p in manifest.patterns" :key="p.key" :value="p.key">{{ title(p.key) }}</option>
        </select>
        <label class="toggle"><input type="checkbox" v-model="slow" /> Extra time</label>
      </div>
      <div class="row">
        <button class="start" :disabled="status === 'loading'" @click="action">
          {{ label }} <span aria-hidden="true">{{ active ? '' : '→' }}</span>
        </button>
        <button v-if="active" class="reset" @click="game.choose(first)">Reset</button>
      </div>
      <p class="hint">
        Tap or drag to move, or use <kbd>WASD</kbd> and <kbd>← ↑ ↓ →</kbd>. Press <kbd>Esc</kbd> to pause.
      </p>
      <div class="kit">
        <a :href="source">↓ Download game &amp; source</a>
        <span>Vue 3 · Canvas · MIT · Plays offline</span>
        <a :href="repo + '/tree/main/examples/steps'" target="_blank" rel="noopener">Read the code ↗</a>
      </div>
    </div>
  </main>
</template>
