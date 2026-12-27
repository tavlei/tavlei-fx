# Wading · Movement polish | Tavlei FX

Wading · Movement polish · Toon · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/wading/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/wading

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

water

```js
fx.play('movement/wading:water', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/wading/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/wading/toon.fx.json)

長さ  1.3 s
フェーズ  impact → dissipation

## 関連エフェクト

- [movement/footstep · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/footstep/index.md)
- [movement/swim · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/swim/index.md)
- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/double_jump/index.md)
- [movement/glide · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/movement/glide/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
