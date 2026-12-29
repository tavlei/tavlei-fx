# Collect burst · Pickup / collectible | Tavlei FX

Collect burst · Pickup / collectible · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/collect_burst/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/collect_burst

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/collect_burst/events.json)

## Toon

neutral

three.js

```js
const handle = fx.loop('pickup/collect_burst:neutral', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("pickup/collect_burst", transform, element: "neutral", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/collect_burst/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/collect_burst/toon.fx.json)

長さ  1.6 s
フェーズ  loop → proc

## 関連エフェクト

- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/coin/index.md)
- [pickup/food · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/food/index.md)
- [pickup/key · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/key/index.md)
- [pickup/magnet_trail · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/magnet_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
