# Roll · Dash / blink trail | Tavlei FX

Roll · Dash / blink trail · Toon · Earth · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/roll/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  dash/roll

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/dash/roll/events.json)

## Toon

earth, neutral

three.js

```js
fx.play('dash/roll:earth', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("dash/roll", from: transform, to: target, element: "earth", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/roll/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/dash/roll/toon.fx.json)

長さ  1.1 s
フェーズ  anticipation → travel → impact → dissipation

## 関連エフェクト

- [dash/afterimage · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/afterimage/index.md)
- [dash/air_dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/air_dash/index.md)
- [dash/charge · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/charge/index.md)
- [dash/dash · Dash / blink trail](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/dash/dash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
