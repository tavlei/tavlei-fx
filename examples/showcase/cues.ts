/// <reference types="vite/client" />
import fire from './audio/firestorm.mp3';
import storm from './audio/tempest-now.mp3';

// Cues describe the complete preset. A solo layer should never trigger the entire mix.
export function createCues(replay: () => void) {
  const button = document.createElement('button');
  button.className = 'cue';
  button.hidden = true;
  button.textContent = 'Sound';
  button.setAttribute('aria-pressed', 'false');
  document.querySelector('#hud')!.append(button);
  let enabled = false;
  let suspended = false;
  let playing: HTMLAudioElement | undefined;
  let url = '';
  let rate = 1;
  function stop() {
    const old = playing;
    playing = undefined;
    if (!old || old.paused) return;
    let ticks = 4;
    const fade = window.setInterval(() => {
      old.volume = --ticks / 4;
      if (!ticks) { old.pause(); window.clearInterval(fade); }
    }, 12);
  }
  function toggle(value: boolean) {
    enabled = value;
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Mute preset sound' : 'Replay with sound';
  }
  toggle(false);
  function play(clip: HTMLAudioElement) {
    clip.play().catch(() => {
      if (clip === playing && !suspended) toggle(false);
    });
  }
  button.onclick = () => {
    toggle(!enabled);
    if (enabled) replay();
    else stop();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return {
    select(shot: string) {
      stop();
      url = shot === 'inferno' ? fire : shot === 'tempest' ? storm : '';
      button.hidden = !url;
    },
    start() {
      if (!enabled || !url || document.hidden) return;
      const clip = playing = new Audio(url);
      clip.playbackRate = rate;
      if (!suspended) play(clip);
    },
    pause(value: boolean) {
      suspended = value;
      const clip = playing;
      if (!clip || clip.ended) return;
      if (value) clip.pause();
      else if (enabled && !document.hidden) play(clip);
    },
    slow(value: boolean) {
      rate = value ? .25 : 1;
      if (playing) playing.playbackRate = rate;
    },
  };
}
