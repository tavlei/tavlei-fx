# Crack · Ground slam / cracks | Tavlei FX

Crack · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/crack/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/crack

設定済みの fx で、毎フレーム fx.update(dt) に経過時間を秒単位で渡してください。ステータスの target は THREE.Object3D です。

Unity 6 URP プレビュー版。MonoBehaviour に Tavlei.Fx をインポートし、target には Transform を指定します。ブラウザーでの描画には three.js を使用します。

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[ゲーム内イベント · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/ground_slam/crack/events.json)

## Toon

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/crack:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/crack", transform.position, element: "earth", style: "toon");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/toon/crack_sharp_lip_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s1.png.provenance.json)
- [textures/toon/crack_sharp_rim_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s1.png.provenance.json)
- [textures/toon/crack_sharp_core_s1.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core_s1.png.provenance.json)
- [textures/toon/crack_sharp_lip_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip_s2.png.provenance.json)
- [textures/toon/crack_sharp_rim_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim_s2.png.provenance.json)
- [textures/toon/crack_sharp_core_s2.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core_s2.png.provenance.json)
- [textures/toon/crack_sharp_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_lip.png.provenance.json)
- [textures/toon/crack_sharp_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_rim.png.provenance.json)
- [textures/toon/crack_sharp_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_sharp_core.png.provenance.json)

## Realistic

earth, fire, ice, lightning

three.js

```js
fx.play('ground_slam/crack:earth', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("ground_slam/crack", transform.position, element: "earth", style: "realistic");
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/ground_slam/crack/realistic.fx.json)

長さ  2.6 s
フェーズ  anticipation → impact → linger → dissipation

### 素材の出典

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/ground_fissure_tile_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_tile_lip.png.provenance.json)
- [textures/procedural/ground_fissure_tile_depth.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_tile_depth.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)

## 関連エフェクト

- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/quake/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
