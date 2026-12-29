# Low health · Screen effect | Tavlei FX

Low health · Screen effect · Toon · Fire · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/low_health/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/low_health

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/screen/low_health/events.json)

## Toon

fire, neutral

three.js

```js
const handle = fx.loop('screen/low_health:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("screen/low_health", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/low_health/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/screen/low_health/toon.fx.json)

長さ  2.6 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [screen/heat_distortion · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/heat_distortion/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
