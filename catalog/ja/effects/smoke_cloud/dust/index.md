# Dust · Smoke / dust cloud | Tavlei FX

Dust · Smoke / dust cloud · Toon / Realistic · Earth · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/dust

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth, neutral

```js
fx.play('smoke_cloud/dust:earth', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/dust/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/dust/toon.fx.json)

長さ  2.1 s
フェーズ  impact → linger → dissipation

## Realistic

earth, neutral

```js
fx.play('smoke_cloud/dust:earth', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/dust/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/dust/realistic.fx.json)

長さ  3.6 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/procedural/smoke_billow.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_billow.png.provenance.json)
- [textures/procedural/dust_kick.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/dust_kick.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## 関連エフェクト

- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust_trail/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/column/index.md)
- [smoke_cloud/exhaust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/exhaust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
