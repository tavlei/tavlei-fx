# Checkpoint · In-world UI | Tavlei FX

Checkpoint · In-world UI · Toon · Fire · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/checkpoint/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/checkpoint

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, neutral

```js
fx.play('world_ui/checkpoint:fire', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/checkpoint/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/world_ui/checkpoint/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [world_ui/alert · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/alert/index.md)
- [world_ui/capture_point · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/capture_point/index.md)
- [world_ui/cooldown_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/cooldown_ring/index.md)
- [world_ui/damage_number · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/damage_number/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
