# MarkissLabStudio

Локальная студия познавательных мультфильмов Markiss Lab. [Правила](AGENTS.md) · [Архитектура](ARCHITECTURE.md) · [Skill](.agents/skills/markiss-lab-cartoon/SKILL.md) · [Пресет](presets/markiss-lab-cartoon-v1/STYLE.md).

## Новый вертикальный выпуск

Работай из корня. Выбери свободное имя вместо lab-01. После init заполни script.md английскими репликами, настрой config.json и добавь рисунки при необходимости. После plan проверь storyboard.json и ручные позы. После check просмотри review-листы, timeline.json и mix.wav, проверь метки локальным Whisper. Команду render запускай только для выпуска с новым именем результата.

```sh
npm run markiss -- init projects/lab-01
npm run markiss -- plan projects/lab-01
npm run markiss -- check projects/lab-01
npm run markiss -- render projects/lab-01
```

Готовые MP4 находятся в results/. Для восстановления на другой машине потребуются локальные зависимости, Chromium, [голосовое окружение и модели](tools/markiss-voice/README.md). Git не заменяет резервные копии исключённых материалов. Архивный [Gravity](projects/markiss-lab-001-gravity/CATALOG.md) имеет собственную сборку.

