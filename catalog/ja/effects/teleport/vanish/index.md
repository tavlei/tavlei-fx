# Vanish · Teleport in / out | Tavlei FX

Vanish · Teleport in / out · Toon · Dark · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/vanish/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/vanish

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

dark, neutral

```js
fx.play('teleport/vanish:dark', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/vanish/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/vanish/toon.fx.json)

長さ  1.35 s
フェーズ  anticipation → release → impact → dissipation

## 関連エフェクト

- [teleport/blink · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/blink/index.md)
- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/in/index.md)
- [teleport/out · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/out/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/recall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
