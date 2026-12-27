# Column · Smoke / dust cloud | Tavlei FX

Column · Smoke / dust cloud · Toon / Realistic · Fire · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/column/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/column

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, neutral

```js
fx.play('smoke_cloud/column:fire', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/toon.fx.json)

長さ  2.6 s
フェーズ  release → hold → dissipation

## Realistic

neutral

```js
fx.play('smoke_cloud/column:neutral', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/column/realistic.fx.json)

長さ  3 s
フェーズ  release → hold → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/smoke_column_r5_s704.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_column_r5_s704.png.provenance.json)

## 関連エフェクト

- [smoke_cloud/ring · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/ring/index.md)
- [smoke_cloud/signal · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/signal/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
