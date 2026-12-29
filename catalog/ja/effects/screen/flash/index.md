# Flash · Screen effect | Tavlei FX

Flash · Screen effect · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/flash

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/flash/events.json)

## Toon

neutral

three.js

```js
fx.play('screen/flash:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("screen/flash", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/flash/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/flash/toon.fx.json)

長さ  0.66 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/low_health · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/low_health/index.md)
- [screen/speed_lines · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/speed_lines/index.md)
- [screen/transition · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/transition/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
