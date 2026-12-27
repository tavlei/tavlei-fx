# Light shafts · Environment loop | Tavlei FX

Light shafts · Environment loop · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/light_shafts/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/light_shafts

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
const handle = fx.loop('environment_loop/light_shafts:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/light_shafts/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/light_shafts/toon.fx.json)

長さ  4 s
フェーズ  loop

### 素材の出典

- [textures/toon/stripes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/stripes.png.provenance.json)
- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)

## 関連エフェクト

- [environment_loop/chimney_smoke · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/chimney_smoke/index.md)
- [environment_loop/dust_motes · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/dust_motes/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
