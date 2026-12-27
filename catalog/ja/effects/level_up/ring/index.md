# Ring · Level up | Tavlei FX

Ring · Level up · Toon / Realistic · Arcane · Holy · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/ring/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  level_up/ring

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, holy

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/toon.fx.json)

長さ  2 s
フェーズ  anticipation → impact → linger

## Realistic

holy

```js
fx.play('level_up/ring:holy', { at: [0,0,0], style: 'realistic' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/level_up/ring/realistic.fx.json)

長さ  2.2 s
フェーズ  anticipation → impact → linger

### 素材の出典

- [textures/flipbooks/k6lite/ring_ellipse_r5_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/ring_ellipse_r5_s701.png.provenance.json)

## 関連エフェクト

- [level_up/pillar · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/pillar/index.md)
- [level_up/evolve · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/evolve/index.md)
- [level_up/skill_unlock · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/skill_unlock/index.md)
- [level_up/stat_up · Level up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/level_up/stat_up/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
