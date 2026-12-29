# Hex · Shield / barrier | Tavlei FX

Hex · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/hex/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/hex

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/shield/hex/events.json)

## Toon

arcane, fire, holy, ice, lightning, nature, tech

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('shield/hex:tech', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("shield/hex", transform, element: "tech", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/shield/hex/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/bubble/index.md)
- [shield/hit_ripple · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/hit_ripple/index.md)
- [shield/recharge · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/recharge/index.md)
- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/dome/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
