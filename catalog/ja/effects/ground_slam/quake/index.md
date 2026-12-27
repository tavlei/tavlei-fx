# Quake · Ground slam / cracks | Tavlei FX

Quake · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/quake/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/quake

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth, fire, ice, lightning

```js
fx.play('ground_slam/quake:earth', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/toon.fx.json)

長さ  1.3 s
フェーズ  anticipation → impact → hold → dissipation

### 素材の出典

- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## Realistic

earth, fire, ice, lightning

```js
fx.play('ground_slam/quake:earth', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/quake/realistic.fx.json)

長さ  3.6 s
フェーズ  anticipation → impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/ground_crack_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_b.png.provenance.json)
- [textures/procedural/ground_fissure.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure.png.provenance.json)
- [textures/procedural/ground_fissure_seam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_fissure_seam.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)

## 関連エフェクト

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/crack/index.md)
- [ground_slam/slam · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/slam/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
