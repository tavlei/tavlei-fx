# Resist · Impact / hit | Tavlei FX

Resist · Impact / hit · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/resist/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact/resist

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/impact/resist/events.json)

## Toon

neutral

three.js

```js
fx.play('impact/resist:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("impact/resist", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/impact/resist/toon.fx.json)

長さ  0.41 s
フェーズ  impact → dissipation

## 関連エフェクト

- [impact/blunt · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/blunt/index.md)
- [impact/critical · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/critical/index.md)
- [impact/flash · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/flash/index.md)
- [impact/spark · Impact / hit](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact/spark/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
