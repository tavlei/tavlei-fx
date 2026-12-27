# Large · Explosion | Tavlei FX

Large · Explosion · Stylized realistic / Realistic / Toon · Fire · Physical · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/large/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/large

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Stylized realistic

fire

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'stylized_realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/stylized_realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/stylized_realistic.fx.json)

長さ  1.5 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/wan22/toon_fire_burst_s171.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/toon_fire_burst_s171.png.provenance.json)

## Realistic

fire

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/realistic.fx.json)

長さ  2.6 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## Toon

fire, neutral, physical

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/explosion/large/toon.fx.json)

長さ  1.6 s
フェーズ  anticipation → impact → hold → linger → dissipation

## 関連エフェクト

- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/cluster/index.md)
- [explosion/delayed · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/explosion/delayed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
