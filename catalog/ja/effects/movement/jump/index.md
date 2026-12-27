# Jump · Movement polish | Tavlei FX

Jump · Movement polish · Toon · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/jump/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/jump

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

wind

```js
fx.play('movement/jump:wind', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/jump/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/jump/toon.fx.json)

長さ  0.9 s
フェーズ  anticipation → release → dissipation

## 関連エフェクト

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/glide/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/hover/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
