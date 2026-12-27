# Stat up · Level up | Tavlei FX

Stat up · Level up · Toon · Nature · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/stat_up/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/stat_up

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

nature, neutral

```js
fx.play('level_up/stat_up:neutral', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/stat_up/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/stat_up/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → linger

### 素材の出典

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## 関連エフェクト

- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/skill_unlock/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/evolve/index.md)
- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/pillar/index.md)
- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
