# Overhead orb · Cast / charge-up | Tavlei FX

Overhead orb · Cast / charge-up · Toon · Fire · Lightning · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/overhead_orb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/overhead_orb

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, lightning, neutral, water

```js
fx.play('cast/overhead_orb:fire', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/overhead_orb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/overhead_orb/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → release → dissipation

## 関連エフェクト

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/charge/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/hand_flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
