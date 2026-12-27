# Frost edge · Screen effect | Tavlei FX

Frost edge · Screen effect · Toon · Ice · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/frost_edge/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/frost_edge

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

ice

```js
const handle = fx.loop('screen/frost_edge:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/frost_edge/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/frost_edge/toon.fx.json)

長さ  4.8 s
フェーズ  loop → outro

## 関連エフェクト

- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/index.md)
- [screen/heat_distortion · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/heat_distortion/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
