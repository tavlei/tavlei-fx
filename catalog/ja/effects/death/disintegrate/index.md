# Disintegrate · Death / disintegrate | Tavlei FX

Disintegrate · Death / disintegrate · Toon / Realistic · Fire · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/disintegrate/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/disintegrate

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/death/disintegrate/events.json)

## Toon

fire, lightning

three.js

```js
fx.play('death/disintegrate:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/disintegrate", transform.position, element: "fire", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/toon.fx.json)

長さ  1.6 s
フェーズ  impact → linger → dissipation

### 素材の出典

- [textures/toon/shard_a_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_out.png.provenance.json)
- [textures/toon/shard_a_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_rim.png.provenance.json)
- [textures/toon/shard_a_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_a_body.png.provenance.json)
- [textures/toon/shard_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_out.png.provenance.json)
- [textures/toon/shard_b_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_rim.png.provenance.json)
- [textures/toon/shard_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_b_body.png.provenance.json)
- [textures/toon/shard_c_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_out.png.provenance.json)
- [textures/toon/shard_c_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_rim.png.provenance.json)
- [textures/toon/shard_c_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/shard_c_body.png.provenance.json)

## Realistic

fire, lightning

three.js

```js
fx.play('death/disintegrate:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("death/disintegrate", transform.position, element: "fire", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/death/disintegrate/realistic.fx.json)

長さ  3.3 s
フェーズ  anticipation → impact → linger → dissipation

### 素材の出典

- [textures/procedural/smoke_column_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_a.png.provenance.json)
- [textures/procedural/smoke_column_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_column_b.png.provenance.json)
- [textures/procedural/weather_ash_flakes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/weather_ash_flakes.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/storm_bolt.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/storm_bolt.png.provenance.json)

## 関連エフェクト

- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/burn_away/index.md)
- [death/dissolve_out · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/dissolve_out/index.md)
- [death/melt · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/melt/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
