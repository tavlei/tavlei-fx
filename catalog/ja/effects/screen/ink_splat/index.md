# Ink splat · Screen effect | Tavlei FX

Ink splat · Screen effect · Toon · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/ink_splat/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  screen/ink_splat

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

poison, water

```js
fx.play('screen/ink_splat:poison', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/ink_splat/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/screen/ink_splat/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → dissipation

## 関連エフェクト

- [screen/poison_haze · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/poison_haze/index.md)
- [screen/cracks · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/cracks/index.md)
- [screen/dizzy · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/dizzy/index.md)
- [screen/flash · Screen effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/screen/flash/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
