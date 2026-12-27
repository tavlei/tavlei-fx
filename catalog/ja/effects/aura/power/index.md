# Power · Aura | Tavlei FX

Power · Aura · Toon · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/power/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/power

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, fire, holy, ice, lightning, nature

```js
const handle = fx.loop('aura/power:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/power/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/power/toon.fx.json)

長さ  3 s
フェーズ  intro → loop → outro

## 関連エフェクト

- [aura/buff · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/buff/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/flame/index.md)
- [aura/halo · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/halo/index.md)
- [aura/ring · Aura](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/aura/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
