# Ash · Weather | Tavlei FX

Ash · Weather · Toon / Realistic · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/ash/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/ash

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/ash/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('weather/ash:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/ash", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/toon.fx.json)

長さ  5.2 s
フェーズ  intro → loop → outro

## Realistic

fire

three.js

```js
const handle = fx.loop('weather/ash:fire', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/ash", transform, element: "fire", style: "realistic");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/ash/realistic.fx.json)

長さ  5.4 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/procedural/weather_ash_flakes_soft.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes_soft.png.provenance.json)
- [textures/procedural/weather_ash_flakes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes.png.provenance.json)

## 関連エフェクト

- [weather/heat_haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/heat_haze/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/aurora/index.md)
- [weather/fog · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/fog/index.md)
- [weather/haze · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/haze/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
