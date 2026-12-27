# Trap · Zone / ground hazard | Tavlei FX

Trap · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/trap/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/trap

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

dark, fire, holy, ice, nature, poison, water

```js
const handle = fx.loop('zone/trap:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/toon.fx.json)

長さ  2.3000000000000003 s
フェーズ  intro → loop → outro

## Realistic

ice

```js
const handle = fx.loop('zone/trap:ice', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/trap/realistic.fx.json)

長さ  5.5 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/magic_rune_a_s701.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/magic_rune_a_s701.png.provenance.json)

## 関連エフェクト

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/surface/index.md)
- [zone/wall · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/zone/wall/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
