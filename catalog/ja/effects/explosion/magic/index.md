# Magic · Explosion | Tavlei FX

Magic · Explosion · Toon / Stylized realistic · Arcane · Dark · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/magic/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/magic

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, neutral

```js
fx.play('explosion/magic:arcane', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → hold → linger → dissipation

## Stylized realistic

arcane

```js
fx.play('explosion/magic:arcane', { at: [0,0,0], style: 'stylized_realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/stylized_realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/magic/stylized_realistic.fx.json)

長さ  1.8 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/wan22/arcane_burst_s141.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/arcane_burst_s141.png.provenance.json)

## 関連エフェクト

- [explosion/large · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/large/index.md)
- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/cluster/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
