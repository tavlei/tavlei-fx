# Legendary · Loot beam (rarity) | Tavlei FX

Legendary · Loot beam (rarity) · Toon · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/legendary/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  loot_beam/legendary

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral

```js
const handle = fx.loop('loot_beam/legendary:neutral', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/loot_beam/legendary/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/loot_beam/legendary/toon.fx.json)

長さ  2.8 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [loot_beam/common · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/common/index.md)
- [loot_beam/epic · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/epic/index.md)
- [loot_beam/rare · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/rare/index.md)
- [loot_beam/uncommon · Loot beam (rarity)](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/loot_beam/uncommon/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
