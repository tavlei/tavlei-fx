# Flashbang · Nova / shockwave ring | Tavlei FX

Flashbang · Nova / shockwave ring · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/flashbang/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  nova/flashbang

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/nova/flashbang/events.json)

## Toon

neutral

three.js

```js
fx.play('nova/flashbang:neutral', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("nova/flashbang", transform.position, element: "neutral", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/flashbang/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/nova/flashbang/toon.fx.json)

長さ  1.7 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [nova/sonic · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/sonic/index.md)
- [nova/pulse · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/pulse/index.md)
- [nova/ring · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/ring/index.md)
- [nova/shard · Nova / shockwave ring](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/nova/shard/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
