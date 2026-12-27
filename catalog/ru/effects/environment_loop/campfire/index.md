# Campfire · Environment loop | Tavlei FX

Campfire · Environment loop · Stylized realistic / Realistic / Toon · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/campfire/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  environment_loop/campfire

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Stylized realistic

fire

```js
const handle = fx.loop('environment_loop/campfire:fire', [0,1,0], { style: 'stylized_realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/stylized_realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/stylized_realistic.fx.json)

Длительность  4.2 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/toon_fire_loop_s71.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/toon_fire_loop_s71.png.provenance.json)

## Realistic

fire

```js
const handle = fx.loop('environment_loop/campfire:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/realistic.fx.json)

Длительность  5.26668679479659 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/fire_torch_a_s702.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/fire_torch_a_s702.png.provenance.json)

## Toon

fire

```js
const handle = fx.loop('environment_loop/campfire:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/environment_loop/campfire/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro

## Похожие эффекты

- [environment_loop/brazier · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/brazier/index.md)
- [environment_loop/burning_wreck · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/burning_wreck/index.md)
- [environment_loop/candle · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/candle/index.md)
- [environment_loop/embers · Environment loop](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/environment_loop/embers/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
