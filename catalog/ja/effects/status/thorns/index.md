# Thorns · Status effect | Tavlei FX

Thorns · Status effect · Toon · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/thorns/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/thorns

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature

```js
const handle = fx.loop('status/thorns:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/thorns/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/thorns/toon.fx.json)

長さ  3 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/regen/index.md)
- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/root/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
