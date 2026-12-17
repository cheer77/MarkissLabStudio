# Архитектура MarkissLabStudio

## Production-слой

Lore — единственный движок студии. `tools/lore/cli.mjs` управляет циклом `init → validate → plan → check → render → publish`.

Проект хранит воспроизводимые исходники в `projects/<id>/`. Производные timeline, jobs, кэш сцен, голоса, миксы, контактные листы и логи создаются в `temporary/<id>/`. После QC `publish` создаёт `results/<safe-youtube-title>/` и запрещает перезапись.

## Форматы

- `lore-longform-v1`: 1920×1080, 30 FPS, 9–11 минут.
- `lore-shorts-v1`: 1080×1920, 30 FPS, до 45 секунд.
- `lore-preview-v1`: структурный preview-профиль.

Сцены описываются в `src/project.json`; схема и граф зависимостей находятся в `tools/lore/schema.mjs`, `compile.mjs` и `graph.mjs`. Визуальный рендер выполняется через локальный Playwright/Chromium и FFmpeg. Сцены кэшируются по хэшу входов и версии среды.

## Анимация и звук

Универсальная библиотека 2D-анимаций находится в `library/animations/`. Lore использует локальные motion/stage-модули, GSAP и Sharp. Английская дорожка синтезируется локальным Kokoro `am_fenrir`, а Whisper выполняет независимую проверку слов и тайминга. Музыка и SFX проходят отдельный микс и проверку пиков после AAC.

## Регрессия

Регрессионные фикстуры: `tests/fixtures/lore-test-longform`, `tests/fixtures/lore-test-shorts` и визуальная фикстура `tests/fixtures/lore-rome`. Запуск: `npm run test:lore`.

Старые character-rigging, Blender, Adobe Animate и Markiss Lab Cartoon-пайплайны удалены из production-дерева. Lore-исходники и локальные модели сохраняются отдельно от Git.
