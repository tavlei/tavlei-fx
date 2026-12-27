# Snow · Weather | Tavlei FX

Snow · Weather · Toon / Realistic · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/snow/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/snow

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice

```js
const handle = fx.loop('weather/snow:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/toon.fx.json)

長さ  2.9 s
フェーズ  intro → loop → outro

## Realistic

ice

```js
const handle = fx.loop('weather/snow:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/snow/realistic.fx.json)

長さ  5.2 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/procedural/snow_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/snow_flake.png.provenance.json)
- [textures/procedural/snow_flake_soft.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/snow_flake_soft.png.provenance.json)

## 関連エフェクト

- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/aurora/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/ash/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
