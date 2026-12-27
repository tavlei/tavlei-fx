# Missile · Projectile | Tavlei FX

Missile · Projectile · Toon / Realistic · Fire · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/missile/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/missile

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

fire, physical

```js
fx.play('projectile/missile:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/toon.fx.json)

長さ  1.25 s
フェーズ  anticipation → travel → impact → linger

## Realistic

fire, physical

```js
fx.play('projectile/missile:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/projectile/missile/realistic.fx.json)

長さ  2.8 s
フェーズ  anticipation → travel → impact → linger

### 素材の出典

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/debris_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/debris_burst.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## 関連エフェクト

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
