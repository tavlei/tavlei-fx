# Invulnerable · Status effect | Tavlei FX

Invulnerable · Status effect · Toon · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/invulnerable/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/invulnerable

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

holy

```js
const handle = fx.loop('status/invulnerable:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/invulnerable/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/invulnerable/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [status/bless · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/bless/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
