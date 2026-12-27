# Curse · Status effect | Tavlei FX

Curse · Status effect · Toon · Dark · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/curse/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/curse

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

dark

```js
const handle = fx.loop('status/curse:dark', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/curse/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/curse/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro → proc

## 関連エフェクト

- [status/blind · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/blind/index.md)
- [status/doom · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/doom/index.md)
- [status/fear · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/fear/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
