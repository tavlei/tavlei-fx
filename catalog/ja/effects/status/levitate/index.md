# Levitate · Status effect | Tavlei FX

Levitate · Status effect · Toon · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/levitate/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/levitate

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/status/levitate/events.json)

## Toon

wind

three.js

```js
const handle = fx.status(target, 'status/levitate:wind', { seconds: 3, style: 'toon' })
// On teardown, call handle.remove()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Status(transform, "status/levitate", seconds: 3f, element: "wind", style: "toon");
// On teardown, call handle.Remove();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/levitate/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/status/levitate/toon.fx.json)

長さ  2 s
フェーズ  loop → proc

### 素材の出典

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## 関連エフェクト

- [status/haste · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/haste/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
