# Regen · Status effect | Tavlei FX

Regen · Status effect · Toon / Realistic · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/regen/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/regen

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature

```js
const handle = fx.loop('status/regen:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/toon.fx.json)

長さ  2.6 s
フェーズ  loop → outro → proc

## Realistic

nature

```js
const handle = fx.loop('status/regen:nature', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/realistic.fx.json)

長さ  5 s
フェーズ  loop → outro → proc

### 素材の出典

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## 関連エフェクト

- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/root/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
