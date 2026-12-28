# Confusion · Status effect | Tavlei FX

Confusion · Status effect · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/confusion/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/confusion

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

## Toon

arcane

three.js

```js
const handle = fx.status(target, 'status/confusion:arcane', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/confusion", seconds: 3f, element: "arcane", style: "toon");
// On teardown, call handle.Remove();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/confusion/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/confusion/toon.fx.json)

長さ  2.5 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/charm · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/charm/index.md)
- [status/enlarge · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/enlarge/index.md)
- [status/shrink · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/shrink/index.md)
- [status/silence · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/silence/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
