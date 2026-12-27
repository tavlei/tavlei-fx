# Poison · Status effect | Tavlei FX

Poison · Status effect · Toon / Realistic · Poison · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/poison/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/poison

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

neutral, poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

## Realistic

poison

```js
const handle = fx.loop('status/poison:poison', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/poison/realistic.fx.json)

Длительность  5 s
Фазы  loop → outro → proc

### Происхождение ресурсов

- [textures/procedural/poison_bubble.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/poison_bubble.png.provenance.json)

## Похожие эффекты

- [status/corrode · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/corrode/index.md)
- [status/plague · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/plague/index.md)
- [status/radiation · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/radiation/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
