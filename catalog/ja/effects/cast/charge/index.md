# Charge · Cast / charge-up | Tavlei FX

Charge · Cast / charge-up · Toon / Realistic · Arcane · Dark · Earth · Fire · Holy · Ice · Lightning · Nature · Poison · Water · Wind · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/charge/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  cast/charge

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

arcane, dark, earth, fire, holy, ice, lightning, nature, poison, water, wind

```js
const handle = fx.loop('cast/charge:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/charge/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/charge/toon.fx.json)

長さ  2.3 s
フェーズ  intro → loop → outro

## Realistic

lightning

```js
const handle = fx.loop('cast/charge:lightning', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/charge/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cast/charge/realistic.fx.json)

長さ  5.2 s
フェーズ  intro → loop → outro

### 素材の出典

- [textures/flipbooks/k6lite/plasma_ball_s573.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/plasma_ball_s573.png.provenance.json)

## 関連エフェクト

- [cast/channel · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/channel/index.md)
- [cast/ground_gather · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/ground_gather/index.md)
- [cast/hand_flash · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/hand_flash/index.md)
- [cast/overhead_orb · Cast / charge-up](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/cast/overhead_orb/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
