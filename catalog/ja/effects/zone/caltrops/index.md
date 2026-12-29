# Caltrops · Zone / ground hazard | Tavlei FX

Caltrops · Zone / ground hazard · Toon · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/caltrops/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/caltrops

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/zone/caltrops/events.json)

## Toon

physical

three.js

```js
const handle = fx.loop('zone/caltrops:physical', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("zone/caltrops", transform, element: "physical", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/caltrops/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/zone/caltrops/toon.fx.json)

長さ  2.7 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/puddle/index.md)
- [zone/sanctuary · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/sanctuary/index.md)
- [zone/slow_field · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/slow_field/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
