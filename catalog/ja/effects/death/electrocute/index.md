# Electrocute · Death / disintegrate | Tavlei FX

Electrocute · Death / disintegrate · Toon · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/electrocute/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  death/electrocute

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

lightning, neutral

```js
fx.play('death/electrocute:lightning', { at: [0,0,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/electrocute/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/death/electrocute/toon.fx.json)

長さ  1.5 s
フェーズ  anticipation → impact → linger → dissipation

### 素材の出典

- [textures/toon/bolt_a_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_out.png.provenance.json)
- [textures/toon/bolt_a_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_body.png.provenance.json)
- [textures/toon/bolt_a_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_core.png.provenance.json)
- [textures/toon/bolt_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_out.png.provenance.json)
- [textures/toon/bolt_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_body.png.provenance.json)
- [textures/toon/bolt_b_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_core.png.provenance.json)

## 関連エフェクト

- [death/disintegrate · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/disintegrate/index.md)
- [death/ash · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/ash/index.md)
- [death/burn_away · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/burn_away/index.md)
- [death/crumble · Death / disintegrate](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/death/crumble/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
