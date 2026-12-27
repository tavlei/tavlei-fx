# Black hole · Vortex / tornado | Tavlei FX

Black hole · Vortex / tornado · Realistic / Toon · Dark · Void · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/black_hole/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  vortex/black_hole

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Realistic

void

```js
const handle = fx.loop('vortex/black_hole:void', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/black_hole/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/black_hole/realistic.fx.json)

長さ  5.5 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/void_tendrils_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/void_tendrils_r5_s705.png.provenance.json)

## Toon

dark, void

```js
const handle = fx.loop('vortex/black_hole:dark', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/black_hole/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/vortex/black_hole/toon.fx.json)

長さ  2.95 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/procedural/whirl_wide_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_wide_up.png.provenance.json)
- [textures/procedural/whirl_thin_up.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/whirl_thin_up.png.provenance.json)

## 関連エフェクト

- [vortex/tornado · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/tornado/index.md)
- [vortex/whirlpool · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/whirlpool/index.md)
- [vortex/fire_whirl · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/fire_whirl/index.md)
- [vortex/whirlwind · Vortex / tornado](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/vortex/whirlwind/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
