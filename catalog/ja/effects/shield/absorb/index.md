# Absorb · Shield / barrier | Tavlei FX

Absorb · Shield / barrier · Toon · Arcane · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/absorb/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/absorb

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, neutral, water

```js
fx.play('shield/absorb:arcane', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/absorb/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/absorb/toon.fx.json)

長さ  1.4 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/dome/index.md)
- [shield/break · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/break/index.md)
- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/bubble/index.md)
- [shield/hex · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/shield/hex/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
