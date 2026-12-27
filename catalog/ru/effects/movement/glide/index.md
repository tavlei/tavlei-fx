# Glide · Movement polish | Tavlei FX

Glide · Movement polish · Toon · Wind · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/glide/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  movement/glide

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

wind

```js
const handle = fx.loop('movement/glide:wind', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/glide/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/movement/glide/toon.fx.json)

Длительность  3.05 s
Фазы  intro → loop → outro

### Происхождение ресурсов

- [textures/toon/leaf.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/leaf.png.provenance.json)

## Похожие эффекты

- [movement/double_jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/double_jump/index.md)
- [movement/hover · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/hover/index.md)
- [movement/jump · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/jump/index.md)
- [movement/sprint · Movement polish](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/movement/sprint/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
