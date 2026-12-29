# Magnet trail · Pickup / collectible | Tavlei FX

Magnet trail · Pickup / collectible · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/magnet_trail/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/magnet_trail

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/pickup/magnet_trail/events.json)

## Toon

neutral

three.js

```js
fx.play('pickup/magnet_trail:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("pickup/magnet_trail", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/magnet_trail/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/pickup/magnet_trail/toon.fx.json)

長さ  1.5 s
フェーズ  impact → linger → dissipation

## 関連エフェクト

- [pickup/coin · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/coin/index.md)
- [pickup/collect_burst · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/collect_burst/index.md)
- [pickup/food · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/food/index.md)
- [pickup/key · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/key/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
