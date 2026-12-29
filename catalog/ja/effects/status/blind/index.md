# Blind · Status effect | Tavlei FX

Blind · Status effect · Toon · Dark · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/blind/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/blind

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/blind/events.json)

## Toon

dark

three.js

```js
const handle = fx.status(target, 'status/blind:dark', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/blind", seconds: 3f, element: "dark", style: "toon");
// On teardown, call handle.Remove();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/blind/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/blind/toon.fx.json)

長さ  2.25 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [status/curse · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/curse/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/doom/index.md)
- [status/fear · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/fear/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
