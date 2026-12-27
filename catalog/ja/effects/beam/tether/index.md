# Tether · Beam / laser | Tavlei FX

Tether · Beam / laser · Toon / Realistic · Arcane · Dark · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/tether/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/tether

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, nature

```js
fx.play('beam/tether:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/toon.fx.json)

長さ  2.3 s
フェーズ  anticipation → release → impact → hold → dissipation

## Realistic

nature

```js
fx.play('beam/tether:nature', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/beam/tether/realistic.fx.json)

長さ  3.2 s
フェーズ  anticipation → release → impact → hold → dissipation → linger

### 素材の出典

- [textures/procedural/tether_leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/tether_leaf.png.provenance.json)

## 関連エフェクト

- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/ray/index.md)
- [beam/spiral · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/spiral/index.md)
- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/index.md)
- [beam/drain · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/drain/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
