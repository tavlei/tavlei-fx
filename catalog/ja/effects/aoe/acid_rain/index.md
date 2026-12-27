# Acid rain · Area burst at a point | Tavlei FX

Acid rain · Area burst at a point · Toon · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/acid_rain/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/acid_rain

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

poison

```js
fx.play('aoe/acid_rain:poison', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/acid_rain/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/acid_rain/toon.fx.json)

長さ  2.5 s
フェーズ  anticipation → impact → hold → linger → dissipation

## 関連エフェクト

- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/bramble/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/eruption/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
