# Heal · Chain / bounce | Tavlei FX

Heal · Chain / bounce · Toon · Nature · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/heal/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  chain/heal

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature, water

```js
fx.play('chain/heal:nature', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/heal/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/chain/heal/toon.fx.json)

長さ  1.2 s
フェーズ  anticipation → travel → impact → linger

### 素材の出典

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 関連エフェクト

- [chain/bounce · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/bounce/index.md)
- [chain/lightning · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/lightning/index.md)
- [chain/link · Chain / bounce](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/chain/link/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
