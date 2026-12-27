# Swarm · Summon | Tavlei FX

Swarm · Summon · Toon · Nature · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/swarm/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/swarm

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature, poison

```js
fx.play('summon/swarm:nature', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/swarm/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/swarm/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/rise/index.md)
- [summon/totem · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/totem/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/clone/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
