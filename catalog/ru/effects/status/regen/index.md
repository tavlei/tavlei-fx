# Regen · Status effect | Tavlei FX

Regen · Status effect · Toon / Realistic · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/regen/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/regen

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

nature

```js
const handle = fx.loop('status/regen:nature', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/toon.fx.json)

Длительность  2.6 s
Фазы  loop → outro → proc

## Realistic

nature

```js
const handle = fx.loop('status/regen:nature', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/regen/realistic.fx.json)

Длительность  5 s
Фазы  loop → outro → proc

### Происхождение ресурсов

- [textures/flipbooks/k6lite/heal_sparkle_r5_s705.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/heal_sparkle_r5_s705.png.provenance.json)

## Похожие эффекты

- [status/root · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/root/index.md)
- [status/thorns · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/thorns/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
