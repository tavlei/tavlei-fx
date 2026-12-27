# Chill · Status effect | Tavlei FX

Chill · Status effect · Toon · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/chill/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/chill

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice, neutral

```js
const handle = fx.loop('status/chill:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/chill/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/chill/toon.fx.json)

長さ  2.4 s
フェーズ  loop → outro → proc

### 素材の出典

- [textures/toon/frost_shard.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_shard.png.provenance.json)
- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)
- [textures/toon/frost_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_flake.png.provenance.json)

## 関連エフェクト

- [status/freeze · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/freeze/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
