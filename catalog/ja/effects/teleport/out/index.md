# Out · Teleport in / out | Tavlei FX

Out · Teleport in / out · Toon · Arcane · Dark · Lightning · Void · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/out/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  teleport/out

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, lightning, void

```js
fx.play('teleport/out:arcane', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/out/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/teleport/out/toon.fx.json)

長さ  0.9 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [teleport/blink · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/blink/index.md)
- [teleport/in · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/in/index.md)
- [teleport/recall · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/recall/index.md)
- [teleport/vanish · Teleport in / out](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/teleport/vanish/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
