# Rune Break by Tavlei FX

[Play](https://tavlei.github.io/tavlei-fx/fiber/?seal=1) · [Press page](https://tavlei.github.io/tavlei-fx/fiber/press/) · [Source](https://github.com/tavlei/tavlei-fx/tree/main/examples/fiber)

Rune Break is a free browser puzzle with three spells, twelve seals and [a daily puzzle](https://tavlei.github.io/tavlei-fx/fiber/daily/). Every player gets the same three rows at 00:00 UTC. Each spell removes the front rune from every row that starts with its symbol. Save moves by lining up two or three rows. Try seal five, where a single lightning strike sets up a triple hit. In Sprint, match nine runes as quickly as you can.

The game doubles as an example for developers. Open View spell code to see how projectiles and impacts connect. Copy the three.js or Unity C# example or a task for a coding agent. The game uses React Three Fiber and eight effects from the open-source Tavlei FX library.

## 日本語

[プレイ](https://tavlei.github.io/tavlei-fx/fiber/?seal=1&lang=ja) · [今日の問題](https://tavlei.github.io/tavlei-fx/fiber/daily/?lang=ja) · [第5問](https://tavlei.github.io/tavlei-fx/fiber/?seal=5&lang=ja)

『Rune Break』は炎・氷・雷の魔法で12の封印を解く無料のブラウザゲームです。各段の先頭に同じルーンが並べば、一度の魔法でまとめて消せます。第5問では、先に雷で一つ消すと、次の氷で三つ消せます。最少手数を目指すパズルのほかに、9個のルーンを消す速さを競うタイム戦もあります。

ゲーム中に「魔法のコードを見る」を選ぶと、発射や着弾の演出を three.js と Unity で使う例を確認できます。

## Facts

- Developer credit — Tavlei FX
- Website — https://tavlei.github.io/tavlei-fx/
- Public studio contact — hello@tavlei.com
- Free, single-player, WebGL 2. No registration or download required.
- Interface — English, Japanese, Simplified Chinese and Russian.
- Controls — tap a spell, press 1, 2 or 3, or use Z, X and C.
- Built with AI assistance. The game source is distributed under MIT.

## Media

The MP4 shows the actual solution to seal five. It runs 11.5 seconds, 1280 × 720, 30 fps, with no audio. Volt, Frost, Ember, Volt and Frost break eleven runes in five moves. The JPGs include four languages, a vertical view and a square icon.

You may use the screenshots and footage to cover the game. Please credit Rune Break by Tavlei FX and link to the game.

## Recreate the kit

From the project root, build the starter as described in examples/fiber/README.md. With Chromium installed for Playwright and ffmpeg on the system path, run the following commands using fresh output directories.

```sh
node scripts/record-rune-press.mjs out/rune/dist out/rune-media ffmpeg
node scripts/build-rune-press.mjs out/rune-media out/rune-press
node scripts/check-rune-press.mjs out/rune-press
```

Serve the result under `fiber/press/` next to the game.
