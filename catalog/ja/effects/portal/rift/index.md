# Rift · Portal | Tavlei FX

Rift · Portal · Toon · Arcane · Dark · Holy · Tech · Void · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/rift/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  portal/rift

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/portal/rift/events.json)

## Toon

arcane, dark, holy, tech, void

three.js

```js
const handle = fx.loop('portal/rift:arcane', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("portal/rift", transform, element: "arcane", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/rift/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/portal/rift/toon.fx.json)

長さ  3.5 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [portal/ground · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/ground/index.md)
- [portal/vertical · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/vertical/index.md)
- [portal/mirror · Portal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/portal/mirror/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
