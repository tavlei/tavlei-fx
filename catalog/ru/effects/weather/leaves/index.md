# Leaves · Weather | Tavlei FX

Leaves · Weather · Toon / Realistic · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/leaves/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weather/leaves

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

nature

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/toon.fx.json)

Длительность  5.2 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Realistic

nature

```js
const handle = fx.loop('weather/leaves:nature', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weather/leaves/realistic.fx.json)

Длительность  5.4 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/far_leaves.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/far_leaves.png.provenance.json)
- [textures/procedural/leaf_tumble_a.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_a.png.provenance.json)
- [textures/procedural/leaf_tumble_b.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/leaf_tumble_b.png.provenance.json)

## Похожие эффекты

- [weather/petals · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/petals/index.md)
- [weather/spores · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/spores/index.md)
- [weather/ash · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/ash/index.md)
- [weather/aurora · Weather](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weather/aurora/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
