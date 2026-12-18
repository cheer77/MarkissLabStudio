# MarkissLabStudio · Blender V3

Локальная студия 2D-анимации Moonstep. Проверено на macOS с Blender 5.3.1, Python 3.14 и FFmpeg с libx264 и ffprobe. Для запуска нужен Python 3.11 или выше. Blender ищется в PATH и в /Applications/Blender.app. Переменная BLENDER задаёт путь к исполняемому файлу.

## Рабочий процесс

| Путь | Назначение |
|---|---|
| `core/blender/` | Риги, движения, сборка сцен, камера, эффекты, проверки, звук и рендер |
| `core/audio/` | Поиск, права, локальный каталог, план, сведение, контроль звука |
| `projects/<имя>/` | Исходники конкретного ролика, включая scene.blend или scene.json |
| `temporary/<имя>/` | Тесты, сборки, исходные сцены проб, кадры, звук, черновик, логи и отчёты |
| `results/<имя>/` | Финальный MP4, английские SRT, обложки и youtube.md |
| `studio.py` | Точка входа для сборки и рендера |
| `AGENTS.md`, `.gitignore` | Правила работы и исключения Git |

Из корня запускай `python3 studio.py video-name` для scene.blend. Флаг `--scene projects/video-name/shot.blend` выбирает другой исходник. Флаг `--build` собирает новую редактируемую сцену из animation-plan.json и сразу делает черновик. Для импорта старых описаний V3 из scene.json без плана используй отдельный флаг `--legacy-build`. Исходная проверка core-validation хранится локально. Для повторной сборки старых звуковых сцен сначала подготовь план и мастер по новым правилам. Рабочие папки не переносятся через Git.

В сцене нужны активная камера, таймлайн 60 FPS и проверенный внешний мастер при наличии звука. Существующие звуковые дорожки секвенсора используются как ориентир при постановке и исключены из выходного микса. Упакуй ресурсы в .blend. Видеомонтаж в секвенсоре не поддерживается. Скрипт не сохраняет изменения в исходный .blend. Каждый запуск получает новую папку кадров и лог studio.log. После декодирования и проверки параметров рабочий MP4 появляется по пути `temporary/<имя>/<имя>.mp4`. Сохрани этот каталог до утверждения. Файл draft.json связывает черновик с исходником по SHA-256.

| Профиль | Размер и частота | Сглаживание | Кодирование |
|---|---|---|---|
| По умолчанию | 1920×1080 × 50% = 960×540, 60 FPS | FXAA | H.264 CRF 19, veryfast |
| Утверждённый финал | 1920×1080 × 100%, 60 FPS | 32 выборки | H.264 CRF 16, slow |

Оба профиля сохраняют все кадры, физику и тайминг. Звук при наличии сводится в стерео AAC 48 кГц, 256 кбит/с. Только после прямого «Окей, это финал» и проверок из AGENTS.md допустима команда `python3 studio.py video-name --final "Окей, это финал"`. Она заново рендерит согласованный .blend. Изменённый исходник или MP4 требуют нового черновика и согласования. Непустая папка результата защищена. Тест core-validation всегда остаётся черновиком.

## Новые постановки по промпту

Проектный навык [$markiss-animation-direction](.agents/skills/markiss-animation-direction/SKILL.md) обязателен по AGENTS.md. Для проверки вызови его в Codex с запросом «Подбери движения Кита для прыжка и покажи расчёт при высоте 170 и расстоянии 364». Ожидай чтения предпочтений, поиска в Motion Library и расчёта 70 кадров при g = 1000. Правила из 17 разделов применяются по задаче. В качестве учебного ориентира для тайминга и читаемости использованы [уроки Алана Беккера](https://www.youtube.com/watch?v=uDqjIdI4bF4). Постановка, сцены и персонажи студии оригинальные.

Codex раскладывает сюжет на действия, выбирает уже доступные клипы и пишет краткую партитуру brief.json. Команда plan разворачивает её в `temporary/<имя>/animation-plan.json` без замены существующего плана. Внешняя языковая модель в CLI не вызывается. Минимальный пример для temporary/step-demo/brief.json

```json
{
  "cameraKeys": [[1, 0, 130, 760]],
  "actors": [{
    "model": "Pip", "origin": [-160, 0],
    "actions": [
      {"motion":"stride","frames":105,"parameters":{"steps":6,"distance":320,"entry":2,"exit":0}},
      {"motion":"stance","frames":55,"emotion":"doubt","transition":9}
    ]
  }]
}
```

```sh
python3 studio.py motion preferences
python3 studio.py motion search прыжок --rig Kit
python3 studio.py motion search --category acrobatics --parameter distance
python3 studio.py motion flight 170 364
python3 studio.py motion plan step-demo temporary/step-demo/brief.json
python3 studio.py motion check step-demo
python3 studio.py step-demo --build
python3 studio.py motion review step-demo
python3 studio.py motion index step-demo
```

Проверяй постановку до рендера. Кадры включительно от 1, координаты — единицы рига, Y вверх. У каждого актёра id, model, начальная XY origin и при необходимости at=[0,0,Z], mirror. Отражается вся траектория вместе с начальным X. Масштаб для планов единичный. У актёров одинаковая общая длительность. cameraKeys задаёт номер кадра, центр XY и ширину. Для мгновенной смены плана поставь два соседних ключа. Фоны sundown, bridge и alpine. Препятствия задаются словарём set.obstacles с полями x, width и height. Указывай ключ препятствия в parameters.obstacle при прыжке. Полные локальные примеры лежат в temporary/the-stolen-fish и temporary/motion-reuse-validation после создания проб. Все постановочные данные эпизодов остаются вне Git.

Для новых планов `motion plan` задаёт `parameters.mechanics = 2` у действий `stride`, `vault`, `shoulder-roll`, `tabby`, `prowl` и `pounce`. План без этого поля воспроизводится с исходной механикой. Для переноса старой постановки сделай отдельную копию, включи версию 2 в нужных действиях и пересверь опоры и звуковые маркеры.

- У `stride` задай distance, steps, начальную и конечную скорости entry и exit в единицах за кадр. Подготовку к отталкиванию задаёт push. В версии 2 выбери `gait` из `walk` и `run`. Параметр `first` задаёт первую движущуюся ногу (0 — дальняя, 1 — ближняя), `rhythm` содержит по одному положительному весу длительности на шаг. Меняй их для каждого партнёра. Длительность разгона и торможения `ramp` задаётся в кадрах, размах рук `arm_scale` — коэффициентом от 0 до 1,5.
- Перед `pounce` используй `tabby` с `launch: true` и кривой `compress`. После прыжка запланируй `tabby` с `land: true` и оставь 28 кадров для последовательной амортизации. Проверь каждую лапу отдельно в `world-qc.json` внутри папки сборки.
- В `cues.json` у отдельного звука можно задать частоту среза `highpass_hz` от 20 до 1200 Гц. По умолчанию используется 35 Гц. Измеряй изменение громкости шагов после фильтрации.
- Для `vault` и `pounce` задай height, distance и при необходимости rise для высоты посадки, tuck для группировки. Команда plan рассчитает дискретный интервал полёта и горизонтальную velocity в единицах в секунду. При прямой правке плана используй motion flight с --rise. Несовместимые длительность, скорость и высота блокируются. Разгон и торможение задавай в соседних действиях. У `shoulder-roll` настрой distance, entry, exit и absorption. Коэффициенты отклика зависят от surface.
- `stance` и `slip-under` используют lean, sink, look и траектории hand.Near, hand.Far относительно таза. Выбери emotion из ACT в solve.py. `low-sweep` использует hit в кадрах от начала и reach. `unbalance` принимает массу mass, импульс impulse, задержку отрыва release и угловую скорость spin. В checks задай impact с actor, channel, other, target, radius, reaction, event и frames. Сверяй первый контакт, планируй реакцию после него. Для воды задай water с level, mass и outline из радиусов контрольных точек.
- У `tabby` анимируются ears, turn, look, blink, tilt, sit, voice, nod, compress. Кривые управляющих значений — пары [смещение кадра, значение]. Для `prowl` задай distance и stride. При замене рига проверь соответствие видимой геометрии и опор.
- Для `grip-transfer` укажи в props общий объект с id, model, at, size, mass, inertia, material и anchors в локальной системе оси. Для Spear используется библиотечный риг, для рисованного предмета shapes из пар [цвет, вершины]. Задай route из интервалов start/end и keys в формате [смещение кадра, x, y, угол в радианах], необязательные follow и channel. Для полёта добавь flights с start, end и turns. В grips задай motion, actor, channel, anchor, start, end, approach и release. Перекрой хваты партнёров для передачи. У каждого свой якорь. Масса и инерция предмета служат постановочными данными, траектория удержания задаётся режиссёром.
- Переход transition гасит разницу положения и скорости свободных каналов за указанное количество кадров. Стопы и лапы решаются отдельно, хват последним. На смене стороны опоры добавляй шаг. Произвольные отрезки старых клипов могут потребовать переходных поз. Для сохранения художественного сгиба старые ключи без хвата остаются исходными.
- Включи sound и подготовь temporary/<имя>/cues.json. Прикрепляй звуки по marker и length. В действиях sound задаёт пары [смещение от начала, имя]. Номера вычисленных контактов читай из motion-report.json. При --build каждый раз выполняются планирование, сведение, проверка лицензий и звука в автономном режиме. После изменения числа шагов проверь смысл порядковых номеров. Проверенный мастер подключается при кодировании.
- Команда check формирует scene.json, tracks.json и motion-report.json. Стандартные limits в quality.py задают допуски на сдвиг, уровень, длины, прыжки координат, скорость, ускорение и хват. Для обязательных опор добавь checks типа support с frames, actor, channel, height и radius. Для кадрирования используй frame с margin. Для поимки используй catch с object, offset и event. Внутри Blender сборщик сверяет XY контроллеров и маркеры с планом и пишет build-*/world-qc.json. Команда review проверяет черновик и делает в qc/ листы и замедления для кадров из review и замечаний. Успех проверки данных не определяет художественное качество.

### Расширение и решения

Единый индекс строится из Clips.json, Motion.json, motion/library.json и файлов *.motion.json. Получить JSON можно через motion index. Поиск работает по словам, категориям, параметрам, ригам, статусам и русским синонимам. Для старых диапазонов Technical Passed означает структурную совместимость каналов и диапазона. Моменты неподвижности в них требуют подтверждения контакта с поверхностью. Для генераторов длительность и фазы в индексе типовые, фактические границы появляются при расчёте плана.

Для добавления ключей подготовь JSON с новым id, целым version, rig, category, description, phases, contacts, sound и samples. Нужны полные позы V3 при 60 FPS с началом корня X = 0. Необязательны dependencies и objects. Запусти `python3 studio.py motion add путь.json`. Для новой процедурной техники добавь запись в library.json и реализацию в solve.py. Не изменяй одобренную версию на месте. Проверь новое движение в сцене и с изменённой геометрией. Для каждого изменения проверяй связанные генераторы.

Решения и заметки хранятся в core/blender/motion/direction.json. Статусы меняются через `python3 studio.py motion rate ID "Technical Passed" "Основание"` и затем Pending Approval. Команды для Approved, Rejected и Deprecated используй по явному решению Александра. До технической проверки одобрение заблокировано. Approved сохраняет снимок определения и исходных ключей или кода в approved/. Изменение кода генераторов требует повторной проверки. Rejected и Deprecated блокируют выбор в планах. Команда `python3 studio.py motion prefer КЛЮЧ "Комментарий"` записывает постоянное замечание для следующей сессии Codex. Пожелания одного эпизода оставляй в его плане. При утверждении скопируй авторский план, исходную сцену и материалы в projects/<имя>/.

## Библиотека Moonstep V3

В Markiss-Cast.blend доступны коллекции ML_Pip, ML_Kit, ML_Markiss, ML_Ember и ML_Spear. Используй Append → Collection и контроллер ROOT с одинаковым масштабом по X и Y. Камера ортографическая, смотрит с +Z на плоскость XY. Режим Workbench, Flat, Material, Standard.

Motion.json содержит 900 отсчётов для каждой модели. Clips.json задаёт 26 именованных диапазонов. Исходники ригов в rig/ сохраняют построение дуг, сгибы, опору лап и кинематику хвата. Для проверки регенерации запускай Blender в отдельном фоновом процессе с `-b --factory-startup --python-exit-code 1 -P core/blender/rig/library.py`. Полученные модель и банк останутся в temporary/core-validation/rig-*. Сравни их с утверждёнными перед заменой.

Прежний формат V3 для --legacy-build в projects/video-name/scene.json

```json
{
  "name": "video-name", "frames": 140,
  "camera": [545, 120, 685], "stage": "sundown",
  "actors": [
    {"model":"Ember","actions":[{"at":1,"clip":"Ember.fall","origin":"shot"}]},
    {"model":"Markiss","at":[0,0,44],"actions":[{"at":1,"clip":"Markiss.trip","origin":"shot"}]}
  ],
  "contacts": [{"actor":1,"channel":"Paw.3","frames":[27,72],"tolerance":0.1}],
  "markers": [[27,"Foothold"],[103,"Landing"]]
}
```

- Нумерация кадров начинается с 1. У актёра at задаёт XYZ, mirror отражает по X, scale меняет размер. У действия at задаёт кадр начала. Доступны clip или включительный range, speed, offset по X, reverse, ground для Travel. Значение origin по умолчанию local центрирует начальную позицию по X. Для синхронной пары используй shot, общий старт, темп и трансформацию. После смены ролей перепроверь кисти, направление взгляда и опору.
- У двуногих Hip, Chest, Bend, Head, Knee, Foot, Elbow и Hand управляют позой. Near и Far обозначают стороны. У Маркиза Travel перемещает тело. Joint, Wrist и Paw управляют четырьмя лапами. Tail.0–17 управляют хвостом. У копья общая ось Pole. Контакты задаются при постановке. Автоматического решателя столкновений нет.
- contacts проверяет неподвижную опору в мировых координатах. Для хвата добавь поле spear с индексом актёра-копья. Индексы актёров начинаются с 0. Превышение tolerance останавливает сборку. Проверь силуэты до и после контакта, перенос веса, инерцию и амортизацию.
- camera задаёт X, Y и ширину. cameraKeys принимает список четверок [кадр, X, Y, ширина]. followCat следует за первым актёром-котом. Для фона используй sundown с параллаксом или цвета sky и floor. В effects передавай события [тип, кадр, X, Y, сила] с типом impact или dust. Поле wind задаёт число летящих листьев. В trails можно указать [индекс актёра, канал, начало, конец] для штриха по траектории конечности.
- Для звуковой сцены укажи `"sound": true` и добавь маркеры. Старые поля audio и foley теперь требуют отдельного лицензированного плана. Исходный foley.py сохранён, его синтез исключён из сборки. При рендере подключается только проверенный master.wav.

## Локальный звук

В core/blender/audio находятся voice.json, синтез речи, разметка слов и проверка Whisper. Локальные models/, .venv/ (Python 3.12), .whisper/, samples/ и sfx/ остаются на машине. Для переноса нужны локальные веса, файлы звуков и окружение с версиями из requirements.lock. Проверь веса командой `shasum -a 256 -c models.sha256` из каталога audio.

Для реплик подготовь массив JSON с полями text, delivery и pause в секундах. Синтезируй из корня в существующую временную папку. WAV и одноимённый JSON защищены от перезаписи.

```sh
audio=core/blender/audio
"$audio/.venv/bin/python" -B "$audio/voice.py" am_fenrir projects/video-name/lines.json temporary/video-name/voice.wav
"$audio/.venv/bin/python" -B "$audio/verify.py" temporary/video-name/voice.wav temporary/video-name/heard.json en
```

Проверяй распознавание по авторскому тексту. Whisper не заменяет субтитры.

## Звуковая режиссура

Обязательный навык [$markiss-sound-direction](.agents/skills/markiss-sound-direction/SKILL.md) разбирает промпт и сценарий. Codex выбирает и проверяет источники, режиссирует паузы и готовит список cues. Python сравнивает доступные записи по параметрам, рассчитывает привязки и сводит выбранные слои. Движок использует существующее окружение core/blender/audio/.venv с NumPy, FFmpeg с libmp3lame и ffprobe. Если окружение отсутствует, нужен NumPy в основном Python. Отдельные сервисы не запускаются.

### Поиск и предпочтения

Постоянное хранилище по умолчанию находится в ~/Music/MarkissLab. Для переноса скопируй всё дерево за пределы проекта и задай MARKISS_AUDIO_HOME. SQLite, относительные пути, оригиналы, подтверждения и история находятся вместе. Обновляй библиотеку из одного процесса за раз.

```sh
python3 studio.py audio list
python3 studio.py audio preferences
python3 studio.py audio search "snow" --category sfx
python3 studio.py audio search "" --category music --energy 0.9 --bpm 120 --seconds 10
python3 studio.py audio find "sword swing" --category sfx
python3 studio.py audio verify
python3 studio.py audio reindex
```

Команда verify сверяет целостность и права. reindex сохраняет резервный SQLite рядом и строит индекс из licenses/<id>/record.json. Для потерянного оригинала восстанови файл по относительному пути из резервной копии и выполни verify. Идентификаторы образованы из SHA-256. Заново выбранный источник или дубликат не добавляется второй раз. История учитывает сборки, включая тестовые. Автооценка BPM приблизительна.

Только после явной оценки владельца примени `python3 studio.py audio rate ID Preferred --rating 5 --note "Комментарий"`. Возможны Untested, Approved, Preferred и Rejected. Вместо ID допускаются voice:Pip, direction:video-name и ключи вида music:cyberpunk, sfx:sword, ambience:wind по подкатегории. Отклонённые записи не подбираются. Отклонение режиссуры блокирует её повторное применение под тем же именем до смены статуса.

### Пополнение библиотеки и права

**Made using Openverse. Not endorsed or certified by Openverse.** [Условия API](https://docs.openverse.org/terms_of_service). Поиск find сначала проверяет локальные совпадения. Только при отсутствии подходящих записей он делает один запрос к Openverse без ключа. Анонимные лимиты задаёт сервис. При исчерпании остановись, для повышенных лимитов нужна регистрация приложения Openverse. Платные тарифы и прямые запросы к [Freesound API](https://freesound.org/docs/api/terms_of_use.html) исключены. [Jamendo API](https://devportal.jamendo.com/api_terms_of_use) не подключён из-за условий коммерческого использования.

Внешний отбор ограничен записями с публичной страницей автора и явно указанным HQ MP3 на Freesound. Это сжатые файлы. Проверяй [условия портала и п. 6 о правах на записи](https://freesound.org/help/tos_web/), не используй сам портал в коммерческих сервисах. Для каждой позиции проверь первичность, описание автора и сторонние сэмплы. Если доступ или права сомнительны, не импортируй. Команда `python3 studio.py audio fetch request.json` после сравнения кандидатов повторяет локальный поиск и проверяет страницу, ID, автора, ссылку файла и CC0. Для request.json задай query, original_url, openverse_id, category, subcategory, tags (массив), mood, energy (0–1), review (итог проверки), при необходимости seconds и bpm. Не отправляй в запросах частные сценарии, ключи или персональные данные.

Для локальной записи, голоса или файла из [официальной YouTube Audio Library](https://support.google.com/youtube/answer/3376882?hl=en) используй `python3 studio.py audio import FILE metadata.json SOURCE_PROOF TERMS_PROOF`. В YouTube Studio нужен вход и штатное скачивание с фильтром без атрибуции. Прямых загрузок из видео нет. Расширение голосов, включая возможный будущий ElevenLabs, предусмотрено через импорт готового разрешённого файла. Платных запросов нет.

Для metadata.json необходимы строковые source, source_id, title, author, original_url, license, version, license_url, review, category, subcategory, mood, credit, список tags и число energy. Для category допустимы music, ambience, sfx, animals и characters. Подкатегории и теги свободные. Укажи логические free, commercial_sync, monetization и verified только после проверки. Они должны быть истинными. Обязательны документальные доказательства. Программа проверяет поля, наличие и хеши документов. Смысл внешних договоров, скриншотов и права на голос проверяет режиссёр.

Допустимые значения license в порядке приоритета — CC0 (1.0), YouTube Audio Library, Reviewed для других подтверждённых лицензий и CC BY (4.0, только музыка). Для CC указывай канонический HTTPS URL Creative Commons с завершающим слешем. Для первых трёх attribution должен быть false, credit пуст. Для CC BY установи attribution в true и скопируй полный текст с автором, названием, обеими ссылками и указанием правок на английском (edited). Не более одной такой композиции в выпуске. CC0 не исключает претензии третьих лиц и Content ID.

### Сцена и сведение

Пример cues.json для сцены с маркерами из примера выше. Укажи в scene.json поле sound. Для отдельного аудиотеста без сцены задай frames и start вместо marker.

```json
{
  "frames": 140,
  "cues": [
    {"type":"sfx","query":"wood creak","scene":1,"marker":"Foothold","length":34,
     "description":"Board bends under a paw","material":"wood","subject":"Markiss","pan":0.2},
    {"type":"sfx","query":"body impact","scene":1,"marker":"Landing","length":37,
     "description":"Ember lands","material":"wood","subject":"Ember","offset":0.46,"priority":9}
  ],
  "pauses":[{"type":"silence","start":65,"end":100}],
  "youtube":{"title":"The Last Step","description":"One loose board stands between Ember and a very patient cat.","hashtags":["#Animation","#MarkissLab"]}
}
```

```sh
python3 studio.py audio plan video-name projects/video-name/cues.json
python3 studio.py audio mix video-name
python3 studio.py audio licenses video-name
python3 studio.py audio check video-name
python3 studio.py audio qc temporary/video-name/master.mp3
python3 studio.py audio --offline mix video-name
```

- Укажи asset_id или query с категорией, настроением mood, energy и bpm по необходимости. Порядок событий задаёт выбор вариантов. При изменении тайминга повтори plan и mix. Для точного повтора используй ранее полученный audio-plan.json и mix без повторного подбора.
- Диапазоны start/end включительны от 1, length в кадрах, offset и fade_in/fade_out в секундах. Для привязки используй marker или нулевой индекс contact в проверенных contacts сцены. lead_frames запускает замах до контакта. Для ручного .blend задавай одновременно имя маркера и его номер кадра start. Проверка Blender сравнит привязку перед первым кадром. Совпадение изображения и атаки записи дополнительно проверяй вручную.
- Дорожки music, dialogue, narration, characters, sfx и ambience сохраняются в stems/. Для речи требуется text. Для реального кошачьего голоса используй category animals, subcategory cat и дорожку characters. Настраивай volume_db (целевой пик фрагмента до пространственных поправок), pan и pan_end от −1 до 1, distance (1 вблизи), acoustics (outside, room, hall, cave), priority от 0 до 10. Укажи относительные mass, speed, size и force с базой 1 либо явную intensity. automation задаёт пары [секунды, изменение дБ]. Для кроссфейда наложи два фрагмента с противоположными фейдами. Для пауз выбери silence, comic или music_stop.
- Сведение использует float32, 48 кГц, стерео, автоматическое приглушение под речь и приоритетные события, EQ, компрессию и лимитер. Контроль измеряет LUFS, LRA, true peak, моно и число декодированных сэмплов. Разборчивость дополнительно проверь на слух. При наличии речи сверь Whisper. Изменение плана, прав, сцены или мастера требует проверки и нового черновика.
- Только после согласования финала формируется youtube.md из поля youtube и обязательных упоминаний. Для немой сцены подготовь такой же объект в projects/<имя>/youtube.json. Технический список не публикуется. Аудиотест остаётся в temporary/audio-library-test/. Локальная пересборка обеих демонстраций на этом Mac выполняется через `python3 studio.py audio --offline demo audio-library-test` с сохранёнными preview.json и audio-plan.json.

### Combat V1 в Moonstep V3

План с `"native": true` использует исходные коллекции Markiss-Cast. Для каждого бойца укажи уникальный `id`, модель, глубину `at[2]`, направление `mirror`, стиль `style`, цель `target`, состояние `state` и собственную последовательность действий. Необязательный словарь `palette` заменяет цвета только у экземпляра. Глубину выбирай с учётом внутренних слоёв конкретной модели.

В Blender коллекция `V3 • имя` содержит риг. Выдели контроллер и открой Action Editor или Graph Editor. В Action `V3 / имя / канал` основные ключи обозначены Keyframe, промежуточные точки кривой Безье обозначены Breakdown. Для изменения опоры перемести цель Lock в коллекции IK plants либо измени интервал влияния Copy Location. Согласуй с ней локальную траекторию и пересчитай колени и локти. Риг V3 использует плоские кривые конечностей и решение IK при сборке. Изменение одной кривой в редакторе не запускает повторный расчёт всей хореографии.

- `guard-phrase` принимает `poses` в формате пар из номера кадра от нуля и имени позы из `motion/combat.py`. Параметр `reverse` разворачивает жест, `kick` управляет дугой свободной ноги, `side` выбирает ногу. Для выхода из переката под оружием предусмотрен `shoulder-roll` с `low_exit`.
- Для `tuck-flip` укажи направление вращения `spin` (1 или −1) и смещение `distance`. Подготовь выход на толчок с `push_frames`, равным длине прыжка минус один. Для `back-handspring` проверь опоры обеих кистей. Для `deck-fall` сначала задай точку контакта и начало реакции.
- Формы лука, стрелы, звеньев и расчёт шарниров находятся в `motion/weapons.py`. Маршрут с `sampled` содержит один ключ на кадр. Массив `widths` задаёт длину сегмента тетивы по X. Копьё использует штатный контроллер Pole.
- В `combat_contacts` укажи источник и канал, локальное смещение, цель и её канал, совместный радиус, первый кадр касания, маркер и кадр начала реакции. Для ожидаемого блока reaction может быть null. Проверка выполняется по трекам и повторно по матрицам Blender.

Сохраняй ручные правки в отдельной копии в projects. Команда `--build` заново собирает постановку из плана. Для проверки отредактированного файла используй `--scene` и согласуй маркеры с миксом.
