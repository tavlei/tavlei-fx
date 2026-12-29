# Radiation · Status effect | Tavlei FX

Radiation · Status effect · Toon · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/radiation/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/radiation

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/radiation/events.json)

## Toon

poison

three.js

```js
const handle = fx.status(target, 'status/radiation:poison', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/radiation", seconds: 3f, element: "poison", style: "toon");
// On teardown, call handle.Remove();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/radiation/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/radiation/toon.fx.json)

長さ  2.45 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/plague/index.md)
- [status/poison · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/poison/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
