import { mount } from 'svelte';
import Player from './Player.svelte';

export function play(score, assets = {}) {
  return mount(Player, { target: document.getElementById('app'), props: { score, assets } });
}
