# Ray · Beam / laser | Tavlei FX

Ray · Beam / laser · Toon / Realistic · Arcane · Dark · Fire · Holy · Lightning · Tech · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/ray/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/ray

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/ray/events.json)

## Toon

arcane, dark, fire, holy, lightning, tech

three.js

```js
fx.play('beam/ray:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/ray", from: transform, to: target, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/toon.fx.json)

長さ  1.94 s
フェーズ  anticipation → release → hold → dissipation

## Realistic

fire, lightning

three.js

```js
fx.play('beam/ray:fire', { from: [-1,1,0], to: [1,1,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/ray", from: transform, to: target, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/ray/realistic.fx.json)

長さ  3.4 s
フェーズ  anticipation → release → impact → hold → dissipation → linger

## 関連エフェクト

- [beam/cutting · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/index.md)
- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/laser/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pulse/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
