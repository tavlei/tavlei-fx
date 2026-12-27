# Smoke trail · Weapon trail / enchant | Tavlei FX

Smoke trail · Weapon trail / enchant · Toon · Fire · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/smoke_trail/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/smoke_trail

Вызовите метод у настроенного объекта fx. Передавайте в fx.update(dt) время в секундах один раз за кадр.

## Toon

fire, neutral

```js
fx.play('weapon_trail/smoke_trail:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Код](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/smoke_trail/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/a2b3bc19ec6e58b3c914b08ab798c7395aad7623/effects/weapon_trail/smoke_trail/toon.fx.json)

Длительность  1.2 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [weapon_trail/enchant · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/enchant/index.md)
- [weapon_trail/glow · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/glow/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/spark_drag · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/spark_drag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
