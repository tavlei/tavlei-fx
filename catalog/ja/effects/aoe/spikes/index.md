# Spikes · Area burst at a point | Tavlei FX

Spikes · Area burst at a point · Toon / Realistic · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/spikes/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/spikes

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/aoe/spikes/events.json)

## Toon

arcane, dark, fire, holy, ice, lightning, nature, poison

three.js

```js
fx.play('aoe/spikes:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/spikes", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/toon/spike_band.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/spike_band.png.provenance.json)

## Realistic

fire, ice, lightning, nature, poison

three.js

```js
fx.play('aoe/spikes:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("aoe/spikes", transform.position, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/aoe/spikes/realistic.fx.json)

長さ  2.6 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/flipbooks/k6lite/fire_burst_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_burst_r6_s801.png.provenance.json)
- [textures/procedural/rock_facets.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_facets.png.provenance.json)
- [textures/procedural/leaf_torn.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_torn.png.provenance.json)

## 関連エフェクト

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/cage/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/eruption/index.md)
- [aoe/firestorm · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/firestorm/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
