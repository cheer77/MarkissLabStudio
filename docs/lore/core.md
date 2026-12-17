# Lore Production Core · Phase 02

Локальная подготовка сюжетных 2D-роликов на Node.js 24. Прямыми зависимостями Lore являются Zod, Sharp, GSAP и Playwright. Для Lore запускать из корня:

```sh
npm run lore -- init projects/echo-demo lore-shorts-v1
npm run lore -- init projects/bay-demo lore-longform-v1
npm run lore -- validate projects/echo-demo
npm run lore -- plan projects/echo-demo
npm run lore -- check projects/bay-demo
npm run test:lore
```

Для проверки без создания проекта использовать tests/fixtures/lore-test-shorts или tests/fixtures/lore-test-longform. Это отдельные планы истории о звуке и отражении. Шаблоны содержат редкие тестовые фразы и описания вместо готовых иллюстраций. Длинные удержания нужны для проверки шкалы, художественный темп не оценивался.

## Команды

Для покадровых проб см. [рисованные экспозиции](cel-core.md). Они используют отдельный вход `npm run lore -- cels projects/<id> validate` и не публикуются автоматически.

- init принимает только новый projects/<id> с латинскими буквами, цифрами, дефисом или подчёркиванием, первый знак буквенно-цифровой. Создаёт src, images, audio, work и render. Профиль выбирается по реестру. Копия template.json становится src/project.json.
- validate читает проект, проверяет схему, связи, интервалы, пути и SHA-256 файлов. Не создаёт отчётов. Код выхода 0 означает корректный план, 1 — ошибку. Валидация не декодирует медиа.
- check выполняет те же проверки, пишет timeline.json и jobs.json в уникальный temporary/<id>/lore-*. Это структурная проверка Phase 02 без браузера, TTS и видео.
- plan дополнительно собирает board.draft.json из глав, сцен и сценария. diff.json содержит added, changed, removed относительно необязательного src/board.json (массив строк черновика с уникальными id). При отсутствии ручной версии все сцены новые. Не перезаписывает board или storyboard. Редактор переносит утверждённые правки в project.json. Отдельные edit.json и script-файлы не требуются.
- Тесты сохраняют изолированные CLI-фикстуры в work тестового Shorts. Пустые каталоги Git не переносит. CLI при необходимости создаст work при планировании.

## Формат версии 1

Исполняемые схемы находятся в [schema.mjs](../../tools/lore/schema.mjs), связи в [compile.mjs](../../tools/lore/compile.mjs). Примеры [Long Form](../../presets/lore-longform-v1/template.json) и [Shorts](../../presets/lore-shorts-v1/template.json). Неизвестные поля запрещены. Идентификаторы начинаются с латинской буквы, далее допустимы буквы, цифры, точка, дефис и подчёркивание. ID уникальны внутри своего типа по всему проекту.

| Поле | Правило |
|---|---|
| schemaVersion, presetId, seed, width, height, fps, sampleRate | Версия 1, фиксированные размеры профиля, 30 fps и 48 кГц. Seed целый неотрицательный. Независимые profile.json определяют границы и отступы. |
| chapters → scenes → shots | Главы содержат абсолютные in/out, сцена задаёт frames, планы покрывают её локальный диапазон [0,frames) подряд. Все интервалы полуоткрытые. Компилятор выдаёт абсолютные startFrame/endFrame на всех трёх уровнях. |
| characters, assets | Персонажу нужны name, design и массив ID изображений. У ассета id, kind image/audio, source, rights, path в images/ или audio/ и sha256 в нижнем регистре. Имена файлов латинские без пробелов, одно расширение. Ссылки за пределы проекта и симлинки запрещены. Общий реестр библиотеки отложен. |
| shot | action, layers изображений и cast персонажей. camera.x/y в диапазоне 0–1, zoom положительный. animation содержит target из layers/cast, property и keys. frame локален для плана, value числовой. Два канала одной цели с одинаковым свойством запрещены. |
| script | Английские реплики id, scene, text, inSample/outSample от начала сцены, по порядку, без наложений. Разрешено пересечение границы плана в пределах сцены. В timeline.slots координаты абсолютные. |
| sounds | id, asset аудио, bus music/ambience/sfx, gainDb от −96 до 12 и абсолютные inSample/outSample. Допускаются одновременные эффекты. |
| tracks | Уникальные канонические locale. Для en обязателен am_fenrir и пустой lines, текст берётся из script. Для других языков lines содержит пары id/text для всех реплик. voice может быть null на этапе планирования, recording ссылается на аудио. subtitles задают line, text и абсолютные inSample/outSample по порядку. Пустые титры допустимы в черновике. |

## Контракт пересборки

[graph.mjs](../../tools/lore/graph.mjs) выдаёт упорядоченные узлы id, key, requires. Ключ SHA-256 зависит от канонических входов и ключей родителей. Немая сцена не зависит от языка. Изменение перевода обновляет voice, mix и mux своей локали. Отдельные captions не входят в mux. Изменение общей подложки затрагивает все миксы. pending(jobs, verified) принимает Map из ID в уже проверенный ключ и возвращает список требуемых узлов. Это план работ. Рендерер дополняет логические ключи версиями среды и кодека и проверяет физические квитанции. В Phase 03 реализованы [захват, физический кэш и техническая сборка](visual-engine.md). Для озвучки утверждённого MP4 используйте [команду audio](audio.md).

См. [план](implementation-roadmap.md), [навыки](skills-audit.md) и [целевую архитектуру](production-architecture.md).

## Phase 10

[Adventure и локальные кинопробы](adventure.md) — отдельная команда Lore с покадровым расчётом 30/60 FPS, двумя форматами камеры и раздельным кэшем изображения и речи.
