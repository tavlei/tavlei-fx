# Ping · In-world UI | Tavlei FX

Ping · In-world UI · Toon · Holy · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/ping/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  world_ui/ping

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/world_ui/ping/events.json)

## Toon

holy, neutral

three.js

```js
fx.play('world_ui/ping:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("world_ui/ping", transform.position, element: "holy", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/ping/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/world_ui/ping/toon.fx.json)

長さ  1.1 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [world_ui/highlight · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/highlight/index.md)
- [world_ui/quest_marker · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/quest_marker/index.md)
- [world_ui/selection_ring · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/selection_ring/index.md)
- [world_ui/waypoint · In-world UI](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/world_ui/waypoint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
