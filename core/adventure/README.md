# Lore Adventure 10.2

Один вход из корня MarkissLabStudio. Node 24, локальные зависимости студии, FFmpeg с libx264, ffprobe. Озвучка через .cache/markiss-tts/bin/python и tools/lore/audio/voice.py. Сетевые сервисы не нужны.

## Новый выпуск

Для свободного идентификатора:

```bash
npm run lore -- adventure projects/courier-test init wide
for op in validate plan check; do
  npm run lore -- adventure projects/courier-test "$op" wide 640 30 || exit 1
done
npm run lore -- adventure projects/courier-test render wide 640 30 test
```

Команда init создаёт каркас с двухсекундной сценой робота, не меняет существующую папку. Для 9:16 выберите portrait и ширину 360 или 1080. Замените демонстрационные материалы своими в src. Манифест adventure.json называет stage, story, board и profile. Для первых проб со старым stage.cjs редакция 10.2 включается явно через LORE_ADVENTURE_EDITION=phase102. Старое поведение без переменной и phase101 сохранено. Вывод новой редакции идёт в temporary/<id>/phase102/. Не указывайте уже занятые имена.

## Сборка с речью

```bash
for op in validate plan check; do
  npm run lore -- adventure projects/trio-proof "$op" wide 1920 30 || exit 1
done
npm run lore -- adventure projects/trio-proof render wide 1920 30 next-take
npm run lore -- adventure projects/trio-proof voice wide 1920 30 next-take
```

Для The Red Dot замените trio-proof на red-dot и wide 1920 на portrait 1080 во всех шагах. Команда voice сохраняет немую картинку и добавляет версию с суффиксом -fenrir.mp4 и -fenrir.en.srt. Используются английские строки story.json, указания voice-cues.json и партитура score.json. Параметры phrases задают начало, конец, период и базовую частоту, effects задают начало, длительность, начальную и конечную частоты, амплитуду, панораму и шум. Файл voice.json студии задаёт произношение. Авторское написание остаётся в SRT. Не используйте voice для проектов с готовым мастер-звуком. Для немой партитуры score.cjs сохранена команда score.

## Устройство

- adventure.mjs отвечает за шкалу, манифест, контрольные стадии, подпись, кодирование и сборку. В board.art перечисляйте местные визуальные зависимости. Ключ включает общие файлы CJS и JSON, камеры, визуальные события и окружение. Кэш восстанавливается по планам. После изменения картинки повторяйте весь цикл.
- profiles.json задаёт рамки Adventure отдельно от стандартных пресетов Lore. five — ровно 300 с, wide. Профиль proof ограничен 25–30 с, short — 45 с. Модель времени и камера находятся в motion.cjs. stage.cjs предоставляет Canvas, трансформацию, кухню и библиотеку реквизита. scene передаёт постановке время, функции рисования и текущий план.
- travelers.cjs и travelers.json задают общих человечков. pose.cjs задаёт локальные положения рук, направление, сгиб и глубину локтя. Длины проверяются с jointZ. Недостижимая цель вызывает ошибку. Перенос веса или шаг ставит автор сцены до контакта. markiss.cjs рисует полосатого кота поверх позы.
- voice.py использует штатный синтезатор, mix.py сводит в 48 кГц. verify_media.py принимает MP4, секунды, FPS, свободный путь JSON, опционально папку с takes.json и JSON независимого Whisper. Тесты запускаются через npm run test:lore или node --test core/adventure/*.test.mjs.
- CLI проверки рисует первый, средний и последний кадры каждого плана и сверяет обратную выборку. Эти проверки не оценивают комедийный ритм. Перед публикацией нужен отдельный просмотр и решение автора.
