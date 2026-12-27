# Crystals · Environment loop | Tavlei FX

Crystals · Environment loop · Toon / Realistic · Arcane · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/crystals/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/crystals

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, ice

```js
const handle = fx.loop('environment_loop/crystals:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/crystals/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/crystals/toon.fx.json)

長さ  4.4 s
フェーズ  intro → loop → outro

## Realistic

ice

```js
const handle = fx.loop('environment_loop/crystals:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/crystals/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/crystals/realistic.fx.json)

長さ  4.4 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/brazier/index.md)
- [environment_loop/broken_wire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/broken_wire/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/burning_wreck/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
