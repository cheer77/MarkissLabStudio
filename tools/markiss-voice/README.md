# Markiss Lab · локальная голосовая проба

Постоянный голос Markiss Lab Bot — [Kokoro am_fenrir](../../assets/voices/markiss-lab-bot/voice.json). Пресет запускает его автоматически. Для ручной пробы из корня MarkissLabStudio используй следующую команду. [Сравнение и лицензии](../../assets/voices/markiss-lab-bot/REPORT.md).

```sh
.cache/markiss-tts/bin/python -B tools/markiss-voice/voice.py am_fenrir tools/markiss-voice/audition.json .cache/audition-new.wav --speed 1 --pitch 0
```

Выбери am_puck, am_fenrir, am_michael, bryce или joe. Вход — массив объектов с text, например [тестовая реплика](audition.json) или storyboard.json проекта. Каждая строка синтезируется отдельно. Параметры строки — pause (секунды после фразы), pitch (полутона), speed (множитель темпа), delivery (plain, bright, curious, excited, oops, comic). Это режиссура темпом, высотой, уровнем и паузами. Нативного переключателя эмоций у этих моделей нет. Флаг --markiss задаёт фонетическую запись имени для движка. Оригинальный текст остаётся в JSON. Синтезируй короткими фразами, проверяй произношение и ударения.

При voice = null пресет сам берёт метки из fenrir.json. Для слитных слов проверяй метод encoder+phoneme-match. В режиме внешнего WAV без меток модели подсветка приблизительная. Файлы WAV и JSON защищены от перезаписи.

## Восстановление

Для автономной работы нужны FFmpeg, .cache/markiss-tts и models/markiss-tts. Веса и виртуальное окружение локальные и не входят в Git. Для переноса используй Python 3.12 на Apple Silicon, [зафиксированные версии](requirements.lock) и [контрольные суммы](models.sha256). Используй интерпретатор напрямую, без активации окружения. ONNX и ml_dtypes входят в основной список зависимостей. Для переноса нужны локальные копии пакетов, моделей и FFmpeg. Проверка файлов из корня студии — `shasum -a 256 -c tools/markiss-voice/models.sha256`. Не передавай материалы внешним сервисам.
