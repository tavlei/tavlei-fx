# Poison · Status effect | Tavlei FX

Poison · Status effect · Toon / Realistic · Poison · three.js WebGL プレビュー

[プレビューを開く](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/poison/) · [導入ガイド](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/poison

設定済みの fx で呼び出してください。毎フレーム fx.update(dt) に経過時間を秒単位で渡します。

## Toon

neutral, poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.json)

長さ  2.4 s
フェーズ  loop → outro → proc

## Realistic

poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[ソース](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.ts) · [FXIR ファイル](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.json)

長さ  5 s
フェーズ  loop → outro → proc

### 素材の出典

- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)

## 関連エフェクト

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/plague/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ja/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
