# Wall · Zone / ground hazard | Tavlei FX

Wall · Zone / ground hazard · Toon / Realistic · Dark · Fire · Holy · Ice · Nature · Poison · Water · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/wall/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  zone/wall

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

dark, fire, holy, ice, nature, poison, water

```js
const handle = fx.loop('zone/wall:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/wall/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/wall/toon.fx.json)

Длительность  3.32 s
Фазы  intro → loop → outro

## Realistic

fire, ice, nature, poison, water

```js
const handle = fx.loop('zone/wall:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/wall/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/zone/wall/realistic.fx.json)

Длительность  6.41668679479659 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)
- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Похожие эффекты

- [zone/mine · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/mine/index.md)
- [zone/puddle · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/puddle/index.md)
- [zone/surface · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/surface/index.md)
- [zone/trap · Zone / ground hazard](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/zone/trap/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
