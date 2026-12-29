# Glide · Movement polish | Tavlei FX

Glide · Movement polish · Toon · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/glide/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/glide

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/movement/glide/events.json)

## Toon

wind

three.js

```js
// target is a child Object3D on the actor.
const handle = fx.loop('movement/glide:wind', target, { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("movement/glide", transform, element: "wind", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/glide/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/movement/glide/toon.fx.json)

長さ  3.05 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 関連エフェクト

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/double_jump/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/hover/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/jump/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
