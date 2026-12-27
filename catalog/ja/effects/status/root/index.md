# Root · Status effect | Tavlei FX

Root · Status effect · Toon · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/root/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/root

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature

```js
const handle = fx.loop('status/root:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/root/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/root/toon.fx.json)

長さ  3.2 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [status/regen · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/regen/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
