# Link · Chain / bounce | Tavlei FX

Link · Chain / bounce · Toon · Lightning · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/link/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/link

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

lightning, poison

```js
fx.play('chain/link:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/link/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/link/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → travel → impact → hold → linger → dissipation

## 関連エフェクト

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/bounce/index.md)
- [chain/lightning · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/lightning/index.md)
- [chain/heal · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/heal/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
