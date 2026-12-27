# Bolt · Projectile | Tavlei FX

Bolt · Projectile · Toon / Realistic · Arcane · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/bolt/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bolt

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, ice, lightning, neutral

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/toon.fx.json)

長さ  1 s
フェーズ  anticipation → travel → impact → linger

## Realistic

lightning

```js
fx.play('projectile/bolt:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/bolt/realistic.fx.json)

長さ  1.5 s
フェーズ  anticipation → travel → impact → linger

### 素材の出典

- [textures/flipbooks/k6lite/electric_arc_c_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_c_s702.png.provenance.json)

## 関連エフェクト

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/orb/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/bouncing/index.md)
- [projectile/disc · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/disc/index.md)
- [projectile/lance · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/lance/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
