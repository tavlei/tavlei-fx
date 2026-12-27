# Fog · Weather | Tavlei FX

Fog · Weather · Toon / Realistic · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/fog/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/fog

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/toon.fx.json)

長さ  24.5 s
フェーズ  intro → loop → outro

## Realistic

neutral

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/fog/realistic.fx.json)

長さ  9.5 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/haze/index.md)
- [weather/shooting_stars · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/shooting_stars/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
