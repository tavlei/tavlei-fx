# Game effects in motion

[Open the press kit](https://tavlei.github.io/tavlei-fx/press/) · [Русский](https://tavlei.github.io/tavlei-fx/press/#ru) · [日本語](https://tavlei.github.io/tavlei-fx/press/#ja) · [中文](https://tavlei.github.io/tavlei-fx/press/#zh)

The silent 15-second recording shows four effects in the three.js WebGL renderer. Each chapter links to the corresponding call in the [home search](https://tavlei.github.io/tavlei-fx/). The captions and downloadable JPEGs are separate files.

| Start | Event | Placement |
| --- | --- | --- |
| 0:00 | [Ice ring on landing](https://tavlei.github.io/tavlei-fx/?fx=nova%2Fring%3Aice&style=toon&event=landing) | Read the feet position once when the character lands. |
| 0:05 | [Fire wings in flight](https://tavlei.github.io/tavlei-fx/?fx=aura%2Fwings%3Afire&style=realistic&event=flight) | Attach one loop to the back and stop it on landing. |
| 0:10 | [Homing missile](https://tavlei.github.io/tavlei-fx/?fx=projectile%2Fmissile%3Afire&style=toon&event=launch) | Pass the wand anchor and the moving target. Play `impact/finisher:fire` at the reported hit. |

The shots use the arena actors, the published effect definitions and a clock stepped at 60 Hz. The recorder draws every other frame and checks the two landing events, the wing lifecycle and three hit positions. It creates the code captions from the same templates as search. The camera and labels are specific to the recording. Unity 6 URP is in preview. Verify any effect in the target game.

## Rebuild

The page ships with the home build. From the repository root, run `npm ci` and install the Playwright browsers used for testing.

```sh
node --input-type=module -e "import {writeHome} from './scripts/home.mjs';await writeHome('out/arena-pages')"
node scripts/check-press.mjs
```

The check serves just the built files over loopback. It covers all four languages, desktop and phone layouts, chapter seeking, the clipboard fallback, downloads and links to supported engine calls.

To capture a new take, use a fresh directory and FFmpeg with H.264 support on PATH. The optional `FFMPEG` environment variable selects an executable. Append `--stills` to render just the screenshots and poster.

```sh
node --import tsx scripts/record-gameplay.mjs out/new-take
```

Inspect the result before replacing the files in `docs/media/gameplay/`. Keep the timing of the four WebVTT files in sync with the three chapters.

Credit Tavlei FX and link to [the project](https://github.com/tavlei/tavlei-fx). See the [MIT license](../../LICENSE) and the [texture provenance files](../../textures).
