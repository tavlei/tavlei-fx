# Breath · Cone / breath | Tavlei FX

Breath · Cone / breath · Toon / Realistic · Fire · Ice · Poison · Water · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/breath/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  cone/breath

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/toon.fx.json)

Длительность  2.75 s
Фазы  intro → loop → outro

## Realistic

fire, ice, poison, water, wind

```js
const handle = fx.loop('cone/breath:fire', [0,1,0], { style: 'realistic' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/cone/breath/realistic.fx.json)

Длительность  3.4 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/flipbooks/k6lite/flame_stream_r6_s801.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/k6lite/flame_stream_r6_s801.png.provenance.json)

## Похожие эффекты

- [cone/flamethrower · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/flamethrower/index.md)
- [cone/spray · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/spray/index.md)
- [cone/gust · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/gust/index.md)
- [cone/sonic · Cone / breath](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/cone/sonic/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
