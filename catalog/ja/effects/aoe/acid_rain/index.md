# Acid rain · Area burst at a point | Tavlei FX

Acid rain · Area burst at a point · Toon · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/acid_rain/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/acid_rain

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/acid_rain/events.json)

## Toon

poison

three.js

```js
fx.play('aoe/acid_rain:poison', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/acid_rain", transform.position, element: "poison", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/acid_rain/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/acid_rain/toon.fx.json)

長さ  2.5 s
フェーズ  anticipation → impact → hold → linger → dissipation

## 関連エフェクト

- [aoe/bramble · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/bramble/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/eruption/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
