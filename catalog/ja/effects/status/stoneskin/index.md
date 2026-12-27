# Stoneskin · Status effect | Tavlei FX

Stoneskin · Status effect · Toon · Earth · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/stoneskin/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/stoneskin

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

earth

```js
const handle = fx.loop('status/stoneskin:earth', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/stoneskin/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/stoneskin/toon.fx.json)

長さ  2.8000000000000003 s
フェーズ  loop → outro → proc

## 関連エフェクト

- [status/petrify · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/petrify/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
