# Slam · Ground slam / cracks | Tavlei FX

Slam · Ground slam / cracks · Toon / Realistic · Earth · Fire · Ice · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/slam/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  ground_slam/slam

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth, fire, ice, lightning

```js
fx.play('ground_slam/slam:earth', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/slam/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/slam/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → impact → linger

## Realistic

earth, fire, ice, lightning

```js
fx.play('ground_slam/slam:earth', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/slam/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/ground_slam/slam/realistic.fx.json)

長さ  3 s
フェーズ  anticipation → impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/ground_crack_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_a.png.provenance.json)
- [textures/procedural/ground_flash_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_a.png.provenance.json)
- [textures/procedural/ground_crack_a_seam.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_crack_a_seam.png.provenance.json)
- [textures/procedural/ground_flash_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/ground_flash_b.png.provenance.json)

## 関連エフェクト

- [ground_slam/crack · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/crack/index.md)
- [ground_slam/quake · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/quake/index.md)
- [ground_slam/spikes · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/spikes/index.md)
- [ground_slam/stomp · Ground slam / cracks](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/ground_slam/stomp/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
