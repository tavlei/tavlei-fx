# Totem · Summon | Tavlei FX

Totem · Summon · Toon · Arcane · Dark · Holy · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/totem/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/totem

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, holy, nature

```js
fx.play('summon/totem:arcane', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/totem/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/totem/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [summon/drop · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/drop/index.md)
- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/rise/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
