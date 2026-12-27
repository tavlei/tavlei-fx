# Crackle · Weapon trail / enchant | Tavlei FX

Crackle · Weapon trail / enchant · Toon · Lightning · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/crackle/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/crackle

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

lightning

```js
fx.play('weapon_trail/crackle:lightning', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/crackle/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/crackle/toon.fx.json)

長さ  0.85 s
フェーズ  anticipation → travel → impact → dissipation

### 素材の出典

- [textures/toon/bolt_b_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_out.png.provenance.json)
- [textures/toon/bolt_b_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_body.png.provenance.json)
- [textures/toon/bolt_b_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_b_core.png.provenance.json)
- [textures/toon/bolt_a_out.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_out.png.provenance.json)
- [textures/toon/bolt_a_body.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_body.png.provenance.json)
- [textures/toon/bolt_a_core.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/bolt_a_core.png.provenance.json)

## 関連エフェクト

- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/enchant/index.md)
- [weapon_trail/glow · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/glow/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/motion_blur · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/weapon_trail/motion_blur/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
