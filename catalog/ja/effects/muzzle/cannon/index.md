# Cannon · Muzzle flash | Tavlei FX

Cannon · Muzzle flash · Toon / Realistic · Fire · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/cannon/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  muzzle/cannon

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/muzzle/cannon/events.json)

## Toon

fire, physical

three.js

```js
fx.play('muzzle/cannon:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/cannon", from: transform, to: target, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/cannon/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/cannon/toon.fx.json)

長さ  0.6 s
フェーズ  impact → dissipation

## Realistic

fire, physical

three.js

```js
fx.play('muzzle/cannon:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("muzzle/cannon", from: transform, to: target, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/cannon/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/muzzle/cannon/realistic.fx.json)

長さ  2 s
フェーズ  impact → dissipation

## 関連エフェクト

- [muzzle/laser · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/laser/index.md)
- [muzzle/magic · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/magic/index.md)
- [muzzle/musket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/musket/index.md)
- [muzzle/rocket · Muzzle flash](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/muzzle/rocket/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
