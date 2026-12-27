# Chill · Status effect | Tavlei FX

Chill · Status effect · Toon · Ice · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/chill/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  status/chill

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

ice, neutral

```js
const handle = fx.loop('status/chill:ice', [0,1,0], { style: 'toon' })
```

`handle.stop()`

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/chill/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/status/chill/toon.fx.json)

Длительность  2.4 s
Фазы  loop → outro → proc

### Происхождение ресурсов

- [textures/toon/frost_shard.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_shard.png.provenance.json)
- [textures/toon/frost_puff.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_puff.png.provenance.json)
- [textures/toon/frost_flake.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/toon/frost_flake.png.provenance.json)

## Похожие эффекты

- [status/freeze · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/freeze/index.md)
- [status/airborne · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/airborne/index.md)
- [status/armor_break · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/armor_break/index.md)
- [status/berserk · Status effect](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/status/berserk/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
