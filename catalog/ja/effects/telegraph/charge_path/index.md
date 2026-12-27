# Charge path · Telegraph / AoE indicator | Tavlei FX

Charge path · Telegraph / AoE indicator · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/charge_path/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  telegraph/charge_path

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
fx.play('telegraph/charge_path:neutral', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/telegraph/charge_path/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/telegraph/charge_path/toon.fx.json)

長さ  2.35 s
フェーズ  telegraph → impact → dissipation

## 関連エフェクト

- [telegraph/arrow · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/arrow/index.md)
- [telegraph/circle · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/circle/index.md)
- [telegraph/cone · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/cone/index.md)
- [telegraph/cross · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/cross/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
