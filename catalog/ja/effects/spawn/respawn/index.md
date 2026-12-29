# Respawn · Spawn / appear | Tavlei FX

Respawn · Spawn / appear · Toon · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/respawn/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/respawn

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/respawn/events.json)

## Toon

holy

three.js

```js
fx.play('spawn/respawn:holy', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/respawn", transform.position, element: "holy", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/respawn/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/respawn/toon.fx.json)

長さ  1.1 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/beam_in/index.md)
- [spawn/dig_out · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/dig_out/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/dissolve_in/index.md)
- [spawn/drop_pod · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/drop_pod/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
