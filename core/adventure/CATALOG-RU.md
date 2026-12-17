# Adventure · библиотека движений и эффектов

[Видеокаталог](../../tests/movement-library/Movement%20Library%20Preview.mp4) показывает движения с 00:00, стили с 00:30, оружие с 00:38 и поверхности с 00:40. Пример независимой сцены находится в [preview.cjs](../../tests/movement-library/preview.cjs).

## Подключение

В файле `projects/<id>/src/scene.cjs` подключите один модуль. Время задаётся в секундах, угол в радианах, ось Y направлена вниз. `origin` задаёт точку на полу. Для рисования нужен контекст Canvas 2D Adventure.

```js
const A = require('../../../core/adventure/index.cjs')
const lead = {style:'Pip', origin:[400,580], direction:1, scale:.92}
function frame(c, t) {
  const p = A.pose('flyingKick', t, {
    ...lead, duration:.8, speed:1.1, amplitude:1.05, force:1.2,
    height:113, distance:220, variant:1, target:[660,390]
  })
  A.draw(c, p, {skin:'pip', time:t})
}
```

`direction` принимает 1 или −1. Фактическое время движения равно `duration / speed`. Для атаки `target` задаёт точку контакта на середине движения. В остальных клипах это конечные X таза и уровень опоры. `variant` меняет дугу атак, глубину уклона или отскок при падении. Проверяйте досягаемость цели с учётом масштаба. `A.plant(frames)` фиксирует стопы на массиве поз, `A.cap(p, 175)` ограничивает растяжение. Обе функции меняют переданные позы.

## 60 движений

| Группа | Имена для A.pose |
| --- | --- |
| Перемещение | walk, run, sprint, dash, slide, suddenStop, jump, longJump, wallJump, landing, hardLanding, roll, dive, recovery, stumble |
| Акробатика | frontFlip, backFlip, sideFlip, cartwheel, handspring, aerialTwist, wallRun, vault, rebound |
| Удары | jab, cross, hook, uppercut, elbowStrike, kneeStrike, frontKick, sideKick, spinningKick, flyingKick, sweep, legTrip |
| Захваты и защита | grab, lift, throw, counterThrow, block, parry, dodge, duck, backbend, catchWeapon, disarm, counterAttack |
| Реакции | lightHit, heavyHit, knockback, lossOfBalance, trip, fallForward, fallBackward, groundBounce, slideOnGround, wallImpact, stunned, getUp |

Дополнительно есть стойка `idle`. Профили `A.styles` включают Pip, Kit, Acrobat, Grappler, Ninja, Archer, Spearman и Heavy. Стойка и темп применяются при расчёте позы. Поля `combo`, `weakness`, `reaction` и `recovery` служат подсказками для постановки.

## Комбинации и контакты

```js
const combo = A.sequence([['parry',{duration:.4}], ['cross',{duration:.55}]], {style:'Kit'})
const fight = A.choreograph({
  a:{style:'Kit',origin:[330,580]}, b:{style:'Heavy',origin:[505,580],direction:-1}
}, [
  {id:'a',at:0,name:'jab'},
  {id:'a',at:.25,name:'grab',interrupt:true,
   bind:{to:'b',zone:'hands',joint:0,start:.45,end:.7}},
  {id:'b',at:.46,name:'stumble'}
])
const {a,b} = fight(.5)
const {actor,victim} = A.grapple('counterThrow', .4, {...lead,duration:1})
```

В `choreograph` можно задать массив участников в `id`. `bind` связывает выбранную конечность с точкой или частью тела. Для парных grab, lift, throw и counterThrow вызов `grapple` рассчитывает обе позы. Блокировку стоп выполняйте до финального захвата. Дальние перемещения между клипами задавайте через `origin` или `A.move`.

## Оружие, поверхности и звук

```js
const w = A.weapon('nunchaku', {origin:[440,402], omega:8, time:.3, scale:.75})
A.hold(a, w, [1])  // [0,1] для двух рук
const hit = w.hit(b.head, 48)
const loose = A.release(w, {velocity:[190,-125], spin:6, floor:580}, .45)
const shot = A.arrow([80,220],[810,220],[550,80,105,250],720,'glass',1.6)
const damage = A.damage([shot.event], .8)
const stereo = A.sound([{...shot.event, pitch:1.1, timbre:.9, gain:.25, pan:.4}], 2)
```

- `A.types` содержит spear, staff, bow, arrow, shield и nunchaku. `A.drawWeapon(c, shot.sample(t))` рисует стрелу с остановкой и затухающей вибрацией. При промахе событие равно null.
- `A.surfaces` содержит glass, wood, metal, stone, ice, earth, snow и ui. Сохраняйте события попаданий в сцене. `A.damage` возвращает степень сжатия и признак разрушения. Сцене принадлежит решение, когда скрыть объект.
- `A.effect(c, e, t)` рисует трещины или частицы по событию `A.impact(time, point, material, force, direction)`. Для иных эффектов задайте `kind` со значением impact, dust, shards или brake. Дополнительно доступны `A.speed`, `A.smear` и `A.trail`.
- `A.clock(t, hits, [[2,3,.5]])` замедляет действие и учитывает паузы `stop`. Камера `A.camera(c,t,keys,{events,track,weight})` принимает ключи [время, x, y, масштаб, поворот]. Сохраняйте и восстанавливайте контекст вокруг кадра.
- `A.sound` выдаёт чередующиеся стереосэмплы Float32, по умолчанию 48 кГц. В `A.banks` входят swish, whip, arrow, spin, draw, light, heavy, kick, land, fall, steel, glass, break, pop, boing, gasp, grunt, wood и snow.

Проверка из корня проекта выполняется командой `node --test core/adventure/library.test.mjs`. Для нового тестового рендера в `tests/movement-library` выполните `node render.mjs grid05`, затем `node audio.cjs grid05 ../../temporary/movement-library/grid05-audio.mp4`. Используйте свободное имя дубля.
