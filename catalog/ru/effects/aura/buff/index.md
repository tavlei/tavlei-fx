# Buff · Aura | Tavlei FX

Buff · Aura · Toon · Arcane · Dark · Fire · Holy · Ice · Lightning · Nature · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/buff/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  aura/buff

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

arcane, dark, fire, holy, ice, lightning, nature

```js
const handle = fx.loop('aura/buff:holy', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/buff/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/aura/buff/toon.fx.json)

Длительность  3 s
Фазы  intro → loop → outro

## Похожие эффекты

- [aura/wings · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/wings/index.md)
- [aura/flame · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/flame/index.md)
- [aura/power · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/power/index.md)
- [aura/ring · Aura](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/aura/ring/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
