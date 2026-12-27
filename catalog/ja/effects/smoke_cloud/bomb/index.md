# Bomb · Smoke / dust cloud | Tavlei FX

Bomb · Smoke / dust cloud · Toon / Realistic · Neutral · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/bomb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/bomb

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, poison

```js
fx.play('smoke_cloud/bomb:poison', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/bomb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/bomb/toon.fx.json)

長さ  2.4 s
フェーズ  anticipation → impact → linger → dissipation

## Realistic

neutral

```js
fx.play('smoke_cloud/bomb:neutral', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/bomb/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/smoke_cloud/bomb/realistic.fx.json)

長さ  2.6 s
フェーズ  impact → hold → linger → dissipation

### 素材の出典

- [textures/flipbooks/k6lite/smoke_puff_s22.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/smoke_puff_s22.png.provenance.json)

## 関連エフェクト

- [smoke_cloud/fumes · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/fumes/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/column/index.md)
- [smoke_cloud/dust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust/index.md)
- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/smoke_cloud/dust_trail/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
