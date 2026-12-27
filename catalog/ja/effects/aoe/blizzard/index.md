# Blizzard · Area burst at a point | Tavlei FX

Blizzard · Area burst at a point · Toon · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/blizzard/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aoe/blizzard

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice

```js
fx.play('aoe/blizzard:ice', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/blizzard/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aoe/blizzard/toon.fx.json)

長さ  2.4 s
フェーズ  telegraph → impact → linger → dissipation

### 素材の出典

- [textures/toon/frost_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_flake.png.provenance.json)
- [textures/toon/frost_shard.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_shard.png.provenance.json)

## 関連エフェクト

- [aoe/cage · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/cage/index.md)
- [aoe/circle · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/circle/index.md)
- [aoe/eruption · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/eruption/index.md)
- [aoe/spikes · Area burst at a point](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aoe/spikes/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
