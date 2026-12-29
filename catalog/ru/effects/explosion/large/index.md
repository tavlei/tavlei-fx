# Large · Explosion | Tavlei FX

Large · Explosion · Stylized realistic / Realistic / Toon · Fire · Physical · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/large/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  explosion/large

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/explosion/large/events.json)

## Stylized realistic

fire

three.js

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'stylized_realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/large", transform.position, element: "fire", style: "stylized_realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/stylized_realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/stylized_realistic.fx.json)

Длительность  1.5 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/flipbooks/wan22/toon_fire_burst_s171.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/flipbooks/wan22/toon_fire_burst_s171.png.provenance.json)

## Realistic

fire

three.js

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/large", transform.position, element: "fire", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/realistic.fx.json)

Длительность  2.6 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_plume.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_plume.png.provenance.json)
- [textures/procedural/fireball_burst.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/fireball_burst.png.provenance.json)

## Toon

fire, neutral, physical

three.js

```js
fx.play('explosion/large:fire', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("explosion/large", transform.position, element: "fire", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/explosion/large/toon.fx.json)

Длительность  1.6 s
Фазы  anticipation → impact → hold → linger → dissipation

## Похожие эффекты

- [explosion/airburst · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/airburst/index.md)
- [explosion/barrel · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/barrel/index.md)
- [explosion/cluster · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/cluster/index.md)
- [explosion/delayed · Explosion](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/explosion/delayed/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
