# Drop · Summon | Tavlei FX

Drop · Summon · Toon · Arcane · Dark · Holy · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/drop/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  summon/drop

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, holy, nature

```js
fx.play('summon/drop:arcane', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/drop/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/summon/drop/toon.fx.json)

長さ  1.8 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [summon/rise · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/rise/index.md)
- [summon/totem · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/totem/index.md)
- [summon/clone · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/clone/index.md)
- [summon/elemental_form · Summon](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/summon/elemental_form/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
