# Vertical · Magic circle / rune | Tavlei FX

Vertical · Magic circle / rune · Toon · Arcane · Dark · Fire · Holy · Ice · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/vertical/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  magic_circle/vertical

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, fire, holy, ice, nature

```js
const handle = fx.loop('magic_circle/vertical:arcane', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/magic_circle/vertical/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/magic_circle/vertical/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [magic_circle/ground · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/ground/index.md)
- [magic_circle/sigil · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/sigil/index.md)
- [magic_circle/summon · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/summon/index.md)
- [magic_circle/ritual · Magic circle / rune](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/magic_circle/ritual/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
