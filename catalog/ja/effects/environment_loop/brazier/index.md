# Brazier · Environment loop | Tavlei FX

Brazier · Environment loop · Toon / Realistic · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/brazier/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/brazier

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire

```js
const handle = fx.loop('environment_loop/brazier:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/brazier/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/brazier/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro

## Realistic

fire

```js
const handle = fx.loop('environment_loop/brazier:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/brazier/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/brazier/realistic.fx.json)

長さ  5.4 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## 関連エフェクト

- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/campfire/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/candle/index.md)
- [environment_loop/embers · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/embers/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
