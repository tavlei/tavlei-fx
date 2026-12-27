# Critical · Impact / hit | Tavlei FX

Critical · Impact / hit · Toon / Realistic · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/critical/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/critical

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/toon.fx.json)

長さ  0.6 s
フェーズ  impact → dissipation

## Realistic

neutral

```js
fx.play('impact/critical:neutral', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/critical/realistic.fx.json)

長さ  1.5 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/procedural/rock_grit.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_grit.png.provenance.json)

## 関連エフェクト

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/blunt/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/flash/index.md)
- [impact/resist · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/resist/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
