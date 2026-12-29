# Leaves · Weather | Tavlei FX

Leaves · Weather · Toon / Realistic · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/leaves/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/leaves

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weather/leaves/events.json)

## Toon

nature

three.js

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'toon' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/leaves", transform, element: "nature", style: "toon");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/toon.fx.json)

長さ  5.2 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Realistic

nature

three.js

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'realistic' })
// On teardown, call handle.stop()
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
var handle = Fx.Loop("weather/leaves", transform, element: "nature", style: "realistic");
// On teardown, call handle.Stop();
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weather/leaves/realistic.fx.json)

長さ  5.4 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/procedural/far_leaves.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/far_leaves.png.provenance.json)
- [textures/procedural/leaf_tumble_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_a.png.provenance.json)
- [textures/procedural/leaf_tumble_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_b.png.provenance.json)

## 関連エフェクト

- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/petals/index.md)
- [weather/spores · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/spores/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
