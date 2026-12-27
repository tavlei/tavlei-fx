# Arrow · Projectile | Tavlei FX

Arrow · Projectile · Toon / Realistic · Fire · Ice · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/arrow/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/arrow

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, ice, neutral, physical

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/toon.fx.json)

長さ  1 s
フェーズ  anticipation → travel → impact → linger

## Realistic

fire, ice, physical

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/arrow/realistic.fx.json)

長さ  1.6 s
フェーズ  anticipation → travel → impact → linger

## 関連エフェクト

- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/boomerang/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/grenade/index.md)
- [projectile/missile · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/missile/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
