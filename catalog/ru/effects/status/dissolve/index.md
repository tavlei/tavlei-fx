# Dissolve · Status effect | Tavlei FX

Dissolve · Status effect · Toon · Fire · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/dissolve/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/dissolve

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire

```js
const handle = fx.loop('status/dissolve:fire', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/dissolve/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/dissolve/toon.fx.json)

Длительность  2.3 s
Фазы  loop → outro → proc

## Похожие эффекты

- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)
- [status/burn · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/burn/index.md)
- [status/madness · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/madness/index.md)
- [status/overheat · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/overheat/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
