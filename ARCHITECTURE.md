# MarkissLabStudio

Студия Markiss Lab работает локально. [Запуск](README.md) · [Правила](AGENTS.md) · [Skill](.agents/skills/markiss-lab-cartoon/SKILL.md).

## Штатная сборка

- [studio.mjs](presets/markiss-lab-cartoon-v1/studio.mjs) запускается через npm run markiss. init создаёт проект с src, images, audio, work и render. plan преобразует script.md в storyboard.json. Далее используется storyboard. Профиль v1 фиксирует 1080×1920, 30 FPS, 30–45 секунд и 48 кГц.
- [Голос](tools/markiss-voice/README.md) использует .cache/markiss-tts/bin/python и models/markiss-tts. Kokoro am_fenrir выдаёт WAV и метки из энкодера. Независимая сверка Whisper остаётся отдельным шагом.
- check создаёт новый каталог work/markiss-* с таймлайном, миксом и контактными листами. Canvas и GSAP используют Playwright и локальный Chromium из .cache/browser. Сеть страницы отключена. Для английского текста проверь pose и environment вручную, словари рассчитаны преимущественно на русский.
- render повторяет check, затем [рендерер](tools/render.mjs) и FFmpeg кодируют видео и добавляют звук. FFprobe проверяет параметры, FFmpeg декодирует результат. После проверки немой MP4 переносится в рабочий каталог. Финальный файл остаётся в results/. HyperFrames для этого пути не требуется.

## Воспроизводимость

На этой машине проверены Node.js 24.22.1, Python 3.12, FFmpeg и FFprobe. Версии пакетов записаны в package-lock.json и [requirements.lock](tools/markiss-voice/requirements.lock). Для локальной проверки используй `npm ls --offline --depth=0` и `shasum -a 256 -c tools/markiss-voice/models.sha256`. Чистая установка отдельно не проверена.

Git исключает зависимости, модели, секреты, результаты, рабочие рендеры и WAV выпусков. При переносе восстанови также каталоги projects и results, аудио и локальный кэш из резервной копии либо подготовь совместимое окружение. Эталонные записи и звуки библиотеки остаются в составе исходных ресурсов.

## Gravity 001

[Отдельный код](projects/markiss-lab-001-gravity/render.mjs) использует 35 FPS, 1575 кадров, work/index.html, audio/master-voice.json и локальный audio/mix.wav. Даже --check перезаписывает рабочие кадры. Не используй его как тест штатного пресета. В опубликованном MP4 сохранился исторический логотип.

[Каталог](projects/markiss-lab-001-gravity/CATALOG.md) описывает подготовленные PNG и контрольные суммы оригиналов. prepare.cjs нужен только для повторной нарезки и требует полного комплекта src/images/. Пять исходных листов предметов отсутствуют. Три фона доступны в images/. Перед запуском нужна отдельная рабочая копия.
