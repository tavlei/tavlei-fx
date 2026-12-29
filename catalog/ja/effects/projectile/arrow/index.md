# Arrow · Projectile | Tavlei FX

Arrow · Projectile · Toon / Realistic · Fire · Ice · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/arrow/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  projectile/arrow

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/projectile/arrow/events.json)

## Toon

fire, ice, neutral, physical

three.js

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/arrow", from: transform, to: target, element: "physical", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/toon.fx.json)

長さ  1 s
フェーズ  anticipation → travel → impact → linger

## Realistic

fire, ice, physical

three.js

```js
fx.play('projectile/arrow:physical', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("projectile/arrow", from: transform, to: target, element: "physical", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/projectile/arrow/realistic.fx.json)

長さ  1.6 s
フェーズ  anticipation → travel → impact → linger

## 関連エフェクト

- [projectile/boomerang · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/boomerang/index.md)
- [projectile/cannonball · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/cannonball/index.md)
- [projectile/grenade · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/grenade/index.md)
- [projectile/missile · Projectile](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/projectile/missile/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
