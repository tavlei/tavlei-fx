# Wings · Aura | Tavlei FX

Wings · Aura · Realistic / Toon · Fire · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/wings/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/wings

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Realistic

fire

```js
const handle = fx.loop('aura/wings:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/realistic.fx.json)

長さ  4.6 s
フェーズ  intro → loop

### 素材の出典

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Toon

fire, holy, neutral

```js
const handle = fx.loop('aura/wings:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/wings/toon.fx.json)

長さ  2.4 s
フェーズ  loop

## 関連エフェクト

- [aura/runes · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/runes/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/halo/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
