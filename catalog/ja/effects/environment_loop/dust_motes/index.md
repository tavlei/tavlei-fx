# Dust motes · Environment loop | Tavlei FX

Dust motes · Environment loop · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/dust_motes/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/dust_motes

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
const handle = fx.loop('environment_loop/dust_motes:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/dust_motes/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/dust_motes/toon.fx.json)

長さ  4.3 s
フェーズ  loop

### 素材の出典

- [textures/toon/stripes.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/stripes.png.provenance.json)
- [textures/toon/orb.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/orb.png.provenance.json)

## 関連エフェクト

- [environment_loop/chimney_smoke · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/chimney_smoke/index.md)
- [environment_loop/light_shafts · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/light_shafts/index.md)
- [environment_loop/campfire · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/campfire/index.md)
- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/environment_loop/brazier/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
