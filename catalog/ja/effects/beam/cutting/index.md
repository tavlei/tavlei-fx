# Cutting · Beam / laser | Tavlei FX

Cutting · Beam / laser · Toon · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/cutting/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  beam/cutting

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/beam/cutting/events.json)

## Toon

fire

three.js

```js
fx.play('beam/cutting:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("beam/cutting", from: transform, to: target, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/cutting/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/beam/cutting/toon.fx.json)

長さ  1.8 s
フェーズ  anticipation → release → hold → dissipation

## 関連エフェクト

- [beam/laser · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/laser/index.md)
- [beam/pillar · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pillar/index.md)
- [beam/pulse · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/pulse/index.md)
- [beam/ray · Beam / laser](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/beam/ray/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
