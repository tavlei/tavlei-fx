# Precast · Cast / charge-up | Tavlei FX

Precast · Cast / charge-up · Toon · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/precast/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/precast

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/cast/precast/events.json)

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('cast/precast:fire', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("cast/precast", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/precast/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/cast/precast/toon.fx.json)

長さ  2.6000000000000005 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/channel/index.md)
- [cast/charge · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/charge/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/hand_flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
