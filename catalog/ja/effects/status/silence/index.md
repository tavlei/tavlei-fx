# Silence · Status effect | Tavlei FX

Silence · Status effect · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/silence/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/silence

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/silence/events.json)

## Toon

arcane

three.js

```js
const handle = fx.status(target, 'status/silence:arcane', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/silence", seconds: 3f, element: "arcane", style: "toon");
// On teardown, call handle.Remove();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/silence/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/silence/toon.fx.json)

長さ  2.6 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/charm/index.md)
- [status/confusion · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/confusion/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/shrink/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
