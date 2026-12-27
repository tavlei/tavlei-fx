# Revive · Heal | Tavlei FX

Revive · Heal · Toon · Holy · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/revive/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  heal/revive

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

holy, nature

```js
fx.play('heal/revive:holy', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/revive/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/heal/revive/toon.fx.json)

長さ  2.2 s
フェーズ  telegraph → anticipation → impact → dissipation

## 関連エフェクト

- [heal/bloom · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/bloom/index.md)
- [heal/burst · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/burst/index.md)
- [heal/ring · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/ring/index.md)
- [heal/mana_restore · Heal](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/heal/mana_restore/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
