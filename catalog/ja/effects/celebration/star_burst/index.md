# Star burst · Celebration / fireworks | Tavlei FX

Star burst · Celebration / fireworks · Toon · Fire · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/star_burst/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  celebration/star_burst

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/star_burst/events.json)

## Toon

fire, neutral

three.js

```js
fx.play('celebration/star_burst:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("celebration/star_burst", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/star_burst/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/star_burst/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → linger

## 関連エフェクト

- [celebration/coin_shower · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/coin_shower/index.md)
- [celebration/balloons · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/balloons/index.md)
- [celebration/confetti · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/confetti/index.md)
- [celebration/fireworks · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/fireworks/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
