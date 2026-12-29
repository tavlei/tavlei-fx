# Dissolve in · Spawn / appear | Tavlei FX

Dissolve in · Spawn / appear · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/dissolve_in/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/dissolve_in

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/spawn/dissolve_in/events.json)

## Toon

arcane, neutral

three.js

```js
fx.play('spawn/dissolve_in:arcane', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("spawn/dissolve_in", transform.position, element: "arcane", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/dissolve_in/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/spawn/dissolve_in/toon.fx.json)

長さ  1.2 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/beam_in/index.md)
- [spawn/dig_out · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/dig_out/index.md)
- [spawn/drop_pod · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/drop_pod/index.md)
- [spawn/poof · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/poof/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
