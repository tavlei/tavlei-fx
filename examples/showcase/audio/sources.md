# Tavlei FX arena audio · 433

Two standalone one-shot mixes, stereo MP3, 48 kHz, 112 kbps. No generated music, speech or synthesized alert tones. Play from the start of the corresponding preset and fade out on stop or preset change. These clips cover the opening only. Do not loop them independently of the animation.

## Firestorm

`firestorm.mp3` · 3.65 s decoded · −20.7 LUFS integrated · −6.7 dBTP · SHA-256 `17770d5dc8fa06d8b2b7f95a578709c23e0f360841fa4c5c8d897be10ad6bd74`

The initial moving gust opens into an ignition sound at 0.173 s. Three differently timed fireplace layers build around the fire spiral at 0.32 s. The second rush runs across the stereo field before the tail recedes.

- [Short wind sound](https://opengameart.org/content/short-wind-sound) by remaxim, `short-wind-sound.wav`.
- [Storm Arwen 2022](https://opengameart.org/content/storm-arwen-2022) by Tsorthan Grove, local file `full.flac`.
- [Catching fire](https://opengameart.org/content/catching-fire) by themightyglider, `flame_0.ogg`, derived from [qubodup's Freesound 159725](https://freesound.org/people/qubodup/sounds/159725/).
- [Fire crackling](https://opengameart.org/content/fire-crackling) by AntumDeluge, `fire-1.wav`.

## Tempest

`tempest-now.mp3` · 3.95 s decoded · −20.9 LUFS integrated · −3.7 dBTP · SHA-256 `fbd5db0f15b5b591500651571df643efd6c568237ba76570ca21d8bf60d69be0`

The attack follows the flash in sky_strike/lightning_strike realistic. Over the same wind sources as Firestorm, a continuous bed of rain carries two additional cracks, first distant left, then near right. In weather/storm realistic the 0.60 s intro precedes the 0.90 s flicker and 2.18 s bolt. Measured local 1 ms RMS peaks land at 0.021, 1.504 and 2.782 s after decoding. The 4.05 s distant return falls outside the clip. Fireworks reinforce the transients. The recording of rain with thunder supplies the rolling tail.

- [Rain + long thunder](https://opengameart.org/content/rain-long-thunder) by WuxiaScrub, `rain-thunder.ogg`.
- [25 CC0 bang / firework SFX](https://opengameart.org/content/25-cc0-bang-firework-sfx) by rubberduck, `fw_03.ogg`, `fw_04.ogg`, `fw_06.ogg` from `25-CC0-bang-sfx.zip`.
- [Short wind sound](https://opengameart.org/content/short-wind-sound) by remaxim.
- [Storm Arwen 2022](https://opengameart.org/content/storm-arwen-2022) by Tsorthan Grove.

## Provenance and checks

All six OpenGameArt entries above link to [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) in their archived author pages. Files came from the local sound363 source archive. Source recording methods are those described by their creators. The ignition derivative's OpenGameArt entry supplies its declared licence and upstream credit.

The edits use speed, source offsets, short equal-power pans, low-pass filtering, squared-sine gain envelopes, a 47 Hz high-pass and loudness normalization. The local production files for task 433 include `mix.cjs` and `tracks.json` with source SHA-256 hashes and cue timings. Run `node mix.cjs <sound363-directory>` with FFmpeg on PATH to reproduce the mixes. Both finished files were decoded for duration and EBU R128 measurement and auditioned as mono downmixes. Timing references come from the FXIR sources. Browser autoplay, hardware latency and synchronization against the final arena build need an in-app check.
