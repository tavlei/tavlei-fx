# Thorns · Status effect | Tavlei FX

Thorns · Status effect · Toon · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/thorns/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/thorns

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/thorns/events.json)

## Toon

nature

three.js

```js
const handle = fx.status(target, 'status/thorns:nature', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/thorns", seconds: 3f, element: "nature", style: "toon");
// On teardown, call handle.Remove();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/thorns/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/thorns/toon.fx.json)

長さ  3 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/regen/index.md)
- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/root/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
