# Flash · Impact / hit | Tavlei FX

Flash · Impact / hit · Toon / Realistic · Neutral · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/flash/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/flash

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, physical

```js
fx.play('impact/flash:physical', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/flash/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/flash/toon.fx.json)

長さ  0.7 s
フェーズ  impact → dissipation

## Realistic

neutral, physical

```js
fx.play('impact/flash:physical', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/flash/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact/flash/realistic.fx.json)

長さ  1.2 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/smoke_puff_s21.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s21.png.provenance.json)

## 関連エフェクト

- [impact/armored · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/armored/index.md)
- [impact/backstab · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/backstab/index.md)
- [impact/bite · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/bite/index.md)
- [impact/block · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/block/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
