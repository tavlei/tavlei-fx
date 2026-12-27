# Shock · Status effect | Tavlei FX

Shock · Status effect · Toon / Realistic · Lightning · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/shock/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/shock

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

lightning

```js
const handle = fx.loop('status/shock:lightning', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/shock/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/shock/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

## Realistic

lightning

```js
const handle = fx.loop('status/shock:lightning', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/shock/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/shock/realistic.fx.json)

Длительность  5 s
Фазы  loop → outro → proc

### Происхождение ресурсов

- [textures/flipbooks/k6lite/electric_arc_s562.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/electric_arc_s562.png.provenance.json)

## Похожие эффекты

- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)
- [status/bleed · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/bleed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
