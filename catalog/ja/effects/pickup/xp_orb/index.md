# Xp orb · Pickup / collectible | Tavlei FX

Xp orb · Pickup / collectible · Toon · Arcane · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/xp_orb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  pickup/xp_orb

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane

```js
const handle = fx.loop('pickup/xp_orb:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/xp_orb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/pickup/xp_orb/toon.fx.json)

長さ  1.6 s
フェーズ  loop → proc

## 関連エフェクト

- [pickup/gem · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/gem/index.md)
- [pickup/mana_orb · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/mana_orb/index.md)
- [pickup/ammo · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/ammo/index.md)
- [pickup/chest_open · Pickup / collectible](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/pickup/chest_open/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
