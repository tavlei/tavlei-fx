# Afterimage · Dash / blink trail | Tavlei FX

Afterimage · Dash / blink trail · Toon · Arcane · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/afterimage/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/afterimage

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/afterimage/events.json)

## Toon

arcane, neutral

three.js

```js
fx.play('dash/afterimage:arcane', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("dash/afterimage", from: transform, to: target, element: "arcane", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/afterimage/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/afterimage/toon.fx.json)

長さ  1.1 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/air_dash/index.md)
- [dash/charge · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/charge/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/dash/index.md)
- [dash/leap · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/leap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
