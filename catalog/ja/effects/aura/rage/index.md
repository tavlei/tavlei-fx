# Rage · Aura | Tavlei FX

Rage · Aura · Toon / Realistic · Blood · Fire · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/rage/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/rage

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

blood, fire, neutral

```js
const handle = fx.loop('aura/rage:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/rage/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/rage/toon.fx.json)

長さ  2 s
フェーズ  loop

## Realistic

fire

```js
const handle = fx.loop('aura/rage:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/rage/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/rage/realistic.fx.json)

長さ  4 s
フェーズ  loop

### 素材の出典

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## 関連エフェクト

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/wings/index.md)
- [aura/runes · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/runes/index.md)
- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/flame/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
