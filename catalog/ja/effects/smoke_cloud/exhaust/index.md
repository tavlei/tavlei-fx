# Exhaust · Smoke / dust cloud | Tavlei FX

Exhaust · Smoke / dust cloud · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/exhaust/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/exhaust

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/exhaust/events.json)

## Toon

neutral

three.js

```js
fx.play('smoke_cloud/exhaust:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/exhaust", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/exhaust/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/exhaust/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → linger → dissipation

## 関連エフェクト

- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/fumes · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/fumes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
