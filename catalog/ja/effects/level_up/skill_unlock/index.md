# Skill unlock · Level up | Tavlei FX

Skill unlock · Level up · Toon · Arcane · Neutral · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/skill_unlock/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/skill_unlock

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, neutral

```js
fx.play('level_up/skill_unlock:arcane', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/skill_unlock/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/skill_unlock/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → hold → dissipation

## 関連エフェクト

- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/pillar/index.md)
- [level_up/ring · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/ring/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/evolve/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
