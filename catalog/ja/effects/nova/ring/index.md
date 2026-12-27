# Ring · Nova / shockwave ring | Tavlei FX

Ring · Nova / shockwave ring · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/ring/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/ring

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, fire, holy, ice, lightning

```js
fx.play('nova/ring:ice', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/ring/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/ring/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → dissipation

## Realistic

ice

```js
fx.play('nova/ring:ice', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/ring/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/nova/ring/realistic.fx.json)

長さ  2 s
フェーズ  anticipation → impact → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/ring_glow_r5_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_glow_r5_s702.png.provenance.json)

## 関連エフェクト

- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/pulse/index.md)
- [nova/shard · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/shard/index.md)
- [nova/shockwave · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/shockwave/index.md)
- [nova/flashbang · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/flashbang/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
