# Sand · Surface impact | Tavlei FX

Sand · Surface impact · Toon · Earth · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/sand/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  impact_surface/sand

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth

```js
fx.play('impact_surface/sand:earth', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/sand/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/impact_surface/sand/toon.fx.json)

長さ  1.3 s
フェーズ  impact → linger → dissipation

### 素材の出典

- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)

## 関連エフェクト

- [impact_surface/dirt · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/dirt/index.md)
- [impact_surface/mud · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/mud/index.md)
- [impact_surface/bullet · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/bullet/index.md)
- [impact_surface/concrete · Surface impact](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/impact_surface/concrete/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
