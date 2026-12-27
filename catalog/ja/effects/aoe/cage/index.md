# Cage · Area burst at a point | Tavlei FX

Cage · Area burst at a point · Toon · Fire · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/cage/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/cage

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, ice, lightning

```js
fx.play('aoe/cage:fire', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/cage/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/cage/toon.fx.json)

長さ  1.95 s
フェーズ  anticipation → impact → hold → linger → dissipation

## 関連エフェクト

- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/eruption/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/firestorm/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
