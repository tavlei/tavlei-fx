# Bouncing · Projectile | Tavlei FX

Bouncing · Projectile · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/bouncing/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/bouncing

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/bouncing/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, poison, water

three.js

```js
fx.play('projectile/bouncing:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/bouncing", from: transform, to: target, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bouncing/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bouncing/toon.fx.json)

長さ  1 s
フェーズ  anticipation → travel → impact → linger

## Realistic

fire, ice, lightning, poison, water

three.js

```js
fx.play('projectile/bouncing:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/bouncing", from: transform, to: target, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bouncing/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/bouncing/realistic.fx.json)

長さ  2 s
フェーズ  anticipation → travel → impact → linger

## 関連エフェクト

- [projectile/orb · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/orb/index.md)
- [projectile/arrow · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/arrow/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/cannonball/index.md)
- [projectile/comet · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/comet/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
