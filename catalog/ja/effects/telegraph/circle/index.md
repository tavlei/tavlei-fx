# Circle · Telegraph / AoE indicator | Tavlei FX

Circle · Telegraph / AoE indicator · Toon · Fire · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/circle/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  telegraph/circle

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/telegraph/circle/events.json)

## Toon

fire, neutral

three.js

```js
fx.play('telegraph/circle:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("telegraph/circle", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/circle/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/telegraph/circle/toon.fx.json)

長さ  2.2 s
フェーズ  telegraph → dissipation

## 関連エフェクト

- [telegraph/arrow · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/arrow/index.md)
- [telegraph/charge_path · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/charge_path/index.md)
- [telegraph/cone · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/cone/index.md)
- [telegraph/cross · Telegraph / AoE indicator](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/telegraph/cross/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
