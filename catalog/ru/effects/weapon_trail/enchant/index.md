# Enchant · Weapon trail / enchant | Tavlei FX

Enchant · Weapon trail / enchant · Toon · Fire · Ice · Lightning · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/enchant/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  weapon_trail/enchant

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/weapon_trail/enchant/events.json)

## Toon

fire, ice, lightning, physical

three.js

```js
fx.play('weapon_trail/enchant:fire', { from: [-1,1,0], to: [1,1,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("weapon_trail/enchant", from: transform, to: target, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weapon_trail/enchant/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/weapon_trail/enchant/toon.fx.json)

Длительность  0.85 s
Фазы  anticipation → travel → impact → dissipation

## Похожие эффекты

- [weapon_trail/glow · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/glow/index.md)
- [weapon_trail/ribbon · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/ribbon/index.md)
- [weapon_trail/smoke_trail · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/smoke_trail/index.md)
- [weapon_trail/spark_drag · Weapon trail / enchant](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/weapon_trail/spark_drag/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
