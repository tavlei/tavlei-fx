# Spray · Cone / breath | Tavlei FX

Spray · Cone / breath · Toon / Realistic · Fire · Ice · Poison · Water · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/spray/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/spray

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/spray:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/spray/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/spray/toon.fx.json)

Длительность  2.75 s
Фазы  intro → loop → outro

## Realistic

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/spray:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/spray/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/spray/realistic.fx.json)

Длительность  3.6 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)

## Похожие эффекты

- [cone/breath · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/breath/index.md)
- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/flamethrower/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/gust/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/sonic/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
