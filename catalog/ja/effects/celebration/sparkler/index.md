# Sparkler · Celebration / fireworks | Tavlei FX

Sparkler · Celebration / fireworks · Toon · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/sparkler/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  celebration/sparkler

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/celebration/sparkler/events.json)

## Toon

fire

three.js

```js
const handle = fx.loop('celebration/sparkler:fire', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("celebration/sparkler", transform, element: "fire", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/sparkler/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/celebration/sparkler/toon.fx.json)

長さ  1.6 s
フェーズ  loop

### 素材の出典

- [textures/toon/pillar_solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/pillar_solid.png.provenance.json)

## 関連エフェクト

- [celebration/star_burst · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/star_burst/index.md)
- [celebration/coin_shower · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/coin_shower/index.md)
- [celebration/balloons · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/balloons/index.md)
- [celebration/confetti · Celebration / fireworks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/celebration/confetti/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
