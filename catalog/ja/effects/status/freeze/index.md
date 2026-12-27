# Freeze · Status effect | Tavlei FX

Freeze · Status effect · Toon / Realistic · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/freeze/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/freeze

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice

```js
const handle = fx.loop('status/freeze:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/toon.fx.json)

長さ  2.4 s
フェーズ  loop → outro → proc

## Realistic

ice

```js
const handle = fx.loop('status/freeze:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/freeze/realistic.fx.json)

長さ  5 s
フェーズ  proc → loop → outro

### 素材の出典

- [textures/toon/solid.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/solid.png.provenance.json)
- [textures/procedural/freeze_chip.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/freeze_chip.png.provenance.json)

## 関連エフェクト

- [status/chill · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/chill/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
