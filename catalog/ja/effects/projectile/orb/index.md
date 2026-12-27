# Orb · Projectile | Tavlei FX

Orb · Projectile · Toon / Realistic · Fire · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/orb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/orb

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, ice

```js
fx.play('projectile/orb:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orb/toon.fx.json)

長さ  2 s
フェーズ  anticipation → travel → impact → linger

## Realistic

lightning

```js
fx.play('projectile/orb:lightning', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orb/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/orb/realistic.fx.json)

長さ  2 s
フェーズ  anticipation → travel → impact → linger

### 素材の出典

- [textures/flipbooks/k6lite/plasma_ball_s571.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/plasma_ball_s571.png.provenance.json)

## 関連エフェクト

- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/cannonball/index.md)
- [projectile/comet · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/comet/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
