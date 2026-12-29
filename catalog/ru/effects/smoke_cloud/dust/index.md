# Dust · Smoke / dust cloud | Tavlei FX

Dust · Smoke / dust cloud · Toon / Realistic · Earth · Neutral · Просмотр в WebGL на three.js

[Открыть в 3D](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/dust/) · [Подключение](https://github.com/tavlei/tavlei-fx#threejs)

ID  smoke_cloud/dust

Настройте fx и вызывайте fx.update(dt) один раз за кадр. Время указывайте в секундах. Для статусов target — объект THREE.Object3D.

Unity 6 URP в режиме превью. Подключите Tavlei.Fx в MonoBehaviour. Для target нужен Transform. В браузере используется three.js.

[Agent skill](https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx)

[Событие в игре · JSON](https://tavlei.github.io/tavlei-fx/catalog/en/effects/smoke_cloud/dust/events.json)

## Toon

earth, neutral

three.js

```js
fx.play('smoke_cloud/dust:earth', { at: [0,0,0], style: 'toon' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/dust", transform.position, element: "earth", style: "toon");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/dust/toon.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/dust/toon.fx.json)

Длительность  2.1 s
Фазы  impact → linger → dissipation

## Realistic

earth, neutral

three.js

```js
fx.play('smoke_cloud/dust:earth', { at: [0,0,0], style: 'realistic' })
```

[Unity 6 URP](https://github.com/tavlei/tavlei-fx#unity)

```csharp
Fx.Play("smoke_cloud/dust", transform.position, element: "earth", style: "realistic");
```

[Код](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/dust/realistic.fx.ts) · [Файл FXIR](https://github.com/tavlei/tavlei-fx/blob/6ed2143399718a275ba57ea0accb54ceb1afca2d/effects/smoke_cloud/dust/realistic.fx.json)

Длительность  3.6 s
Фазы  impact → hold → linger → dissipation

### Происхождение ресурсов

- [textures/procedural/smoke_billow.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/smoke_billow.png.provenance.json)
- [textures/procedural/dust_kick.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/dust_kick.png.provenance.json)
- [textures/procedural/rock_chips.png](https://tavlei.github.io/tavlei-fx/catalog/assets/textures/procedural/rock_chips.png.provenance.json)

## Похожие эффекты

- [smoke_cloud/dust_trail · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/dust_trail/index.md)
- [smoke_cloud/bomb · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/bomb/index.md)
- [smoke_cloud/column · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/column/index.md)
- [smoke_cloud/exhaust · Smoke / dust cloud](https://tavlei.github.io/tavlei-fx/catalog/ru/effects/smoke_cloud/exhaust/index.md)

[MIT](https://github.com/tavlei/tavlei-fx/blob/main/LICENSE) · [GitHub](https://github.com/tavlei/tavlei-fx)
