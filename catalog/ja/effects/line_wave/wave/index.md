# Wave · Line / wave | Tavlei FX

Wave · Line / wave · Toon · Earth · Fire · Ice · Lightning · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wave/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  line_wave/wave

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/line_wave/wave/events.json)

## Toon

earth, fire, ice, lightning, water, wind

three.js

```js
fx.play('line_wave/wave:water', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("line_wave/wave", from: transform, to: target, element: "water", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/wave/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/line_wave/wave/toon.fx.json)

長さ  1.9 s
フェーズ  anticipation → travel → impact → linger → dissipation

## 関連エフェクト

- [line_wave/fissure · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/fissure/index.md)
- [line_wave/geysers · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/geysers/index.md)
- [line_wave/tidal · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/tidal/index.md)
- [line_wave/wall · Line / wave](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/line_wave/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
