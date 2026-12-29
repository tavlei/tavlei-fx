# Ritual · Magic circle / rune | Tavlei FX

Ritual · Magic circle / rune · Toon / Realistic · Fire · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/ritual/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/ritual

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/magic_circle/ritual/events.json)

## Toon

fire, nature

three.js

```js
fx.play('magic_circle/ritual:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/ritual", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/toon.fx.json)

長さ  2.1 s
フェーズ  anticipation → hold → dissipation

## Realistic

fire, nature

three.js

```js
fx.play('magic_circle/ritual:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("magic_circle/ritual", transform.position, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/magic_circle/ritual/realistic.fx.json)

長さ  5.6 s
フェーズ  anticipation → hold → dissipation

### 素材の出典

- [textures/procedural/zone_surface_veins.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/zone_surface_veins.png.provenance.json)
- [textures/flipbooks/k6lite/magic_rune_a_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/magic_rune_a_s701.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/leaf_tumble_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_a.png.provenance.json)

## 関連エフェクト

- [magic_circle/seal · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/seal/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/sigil/index.md)
- [magic_circle/vertical · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/vertical/index.md)
- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/ground/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
