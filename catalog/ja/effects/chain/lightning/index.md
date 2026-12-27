# Lightning · Chain / bounce | Tavlei FX

Lightning · Chain / bounce · Toon · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/lightning/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/lightning

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

lightning

```js
fx.play('chain/lightning:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/lightning/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/lightning/toon.fx.json)

長さ  1 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/bounce/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/link/index.md)
- [chain/heal · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
