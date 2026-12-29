# Orbiting · Projectile | Tavlei FX

Orbiting · Projectile · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/orbiting/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/orbiting

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/orbiting/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, poison, water

three.js

```js
fx.play('projectile/orbiting:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/orbiting", from: transform, to: target, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orbiting/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orbiting/toon.fx.json)

長さ  1.05 s
フェーズ  anticipation → travel → impact → linger

## Realistic

fire, ice, lightning, poison, water

three.js

```js
fx.play('projectile/orbiting:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/orbiting", from: transform, to: target, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orbiting/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/orbiting/realistic.fx.json)

長さ  1.8 s
フェーズ  anticipation → travel → impact → linger

### 素材の出典

- [textures/flipbooks/k6lite/electric_arc_s562.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_s562.png.provenance.json)

## 関連エフェクト

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/arrow/index.md)
- [projectile/bouncing · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/bouncing/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/cannonball/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
