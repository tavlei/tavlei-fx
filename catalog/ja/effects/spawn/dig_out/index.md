# Dig out · Spawn / appear | Tavlei FX

Dig out · Spawn / appear · Toon · Earth · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/dig_out/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  spawn/dig_out

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth

```js
fx.play('spawn/dig_out:earth', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/spawn/dig_out/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/spawn/dig_out/toon.fx.json)

長さ  1.3 s
フェーズ  anticipation → impact → dissipation

### 素材の出典

- [textures/toon/crack_lip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_lip.png.provenance.json)
- [textures/toon/crack_rim.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_rim.png.provenance.json)
- [textures/toon/crack_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/crack_core.png.provenance.json)

## 関連エフェクト

- [spawn/beam_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/beam_in/index.md)
- [spawn/dissolve_in · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/dissolve_in/index.md)
- [spawn/drop_pod · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/drop_pod/index.md)
- [spawn/poof · Spawn / appear](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/spawn/poof/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
