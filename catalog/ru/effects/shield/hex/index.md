# Hex · Shield / barrier | Tavlei FX

Hex · Shield / barrier · Toon · Arcane · Fire · Holy · Ice · Lightning · Nature · Tech · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/hex/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  shield/hex

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, fire, holy, ice, lightning, nature, tech

```js
const handle = fx.loop('shield/hex:tech', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/hex/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/shield/hex/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro → proc

## Похожие эффекты

- [shield/bubble · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/bubble/index.md)
- [shield/hit_ripple · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/hit_ripple/index.md)
- [shield/recharge · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/recharge/index.md)
- [shield/dome · Shield / barrier](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/shield/dome/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
