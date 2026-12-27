# Breath · Cone / breath | Tavlei FX

Breath · Cone / breath · Toon / Realistic · Fire · Ice · Poison · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/breath/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/breath

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/toon.fx.json)

長さ  2.75 s
フェーズ  intro → loop → outro

## Realistic

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/realistic.fx.json)

長さ  3.4 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/flame_stream_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/flame_stream_r6_s801.png.provenance.json)

## 関連エフェクト

- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/flamethrower/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/gust/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cone/sonic/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
