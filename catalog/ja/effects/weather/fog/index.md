# Fog · Weather | Tavlei FX

Fog · Weather · Toon / Realistic · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/fog/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/fog

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/fog/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/fog", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/fog/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/fog/toon.fx.json)

長さ  24.5 s
フェーズ  intro → loop → outro

## Realistic

neutral

three.js

```js
const handle = fx.loop('weather/fog:neutral', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/fog", transform, element: "neutral", style: "realistic");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/fog/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/fog/realistic.fx.json)

長さ  9.5 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/haze/index.md)
- [weather/shooting_stars · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/shooting_stars/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
