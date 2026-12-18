---
name: markiss-animation-direction
description: Режиссура Moonstep V3 в MarkissLabStudio. Применяй для мультфильмов, сцен по промпту, проб, ригов, персонажей, движений, предметов, боёв, камеры и контроля анимации Blender.
---

# Режиссура анимации

1. Сформулируй, что зритель должен заметить первым, чьё решение меняет сцену и где оставить паузу. Используй оригинальные действия. Изучи [принципы](references/animation-principles.md) и [характеры](references/character-direction.md).
2. До создания движения прочти [библиотеку](references/motion-library.md), запусти `python3 studio.py motion preferences` и `python3 studio.py motion search`. Сначала адаптируй имеющееся. Заблокированные версии исключи. Отделяй постановку эпизода от параметров повторного применения.
3. Подготовь план по действиям и кадрам в temporary/<имя>/animation-plan.json. Работай с [биомеханикой](references/biomechanics.md), [физикой](references/physics.md), [переходами](references/transitions.md) и [камерой](references/cinematography.md).
4. Подключи по задаче [ходьбу](references/locomotion.md), [акробатику](references/acrobatics.md), [бой](references/combat.md), [оружие](references/weapons.md), [предметы](references/object-interactions.md), [партнёров](references/character-interactions.md), [животных](references/animal-animation.md), [мимику](references/facial-animation.md), [игру](references/acting.md).
5. Проверь план командой `python3 studio.py motion check ИМЯ`. Для звука обязательно прочитай [markiss-sound-direction](../markiss-sound-direction/SKILL.md) и привязывай атаки к маркерам плана. Собери через `python3 studio.py ИМЯ --build`. Следуй [контролю качества](references/quality-control.md). Исправь причину дефекта, повтори проверку и перенеси исправление в ядро, если ошибка общая. Выпуск и художественные решения оставь Александру.
