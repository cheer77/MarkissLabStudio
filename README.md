# MarkissLabStudio

Локальная студия оригинальных сюжетных 2D-роликов Markiss Lab.

Новый production-стандарт:

- longform: 9–11 минут, 16:9, английская озвучка `am_fenrir`;
- Shorts: до 45 секунд, вертикальный формат, английская озвучка `am_fenrir`;
- единственный production-движок — Lore;
- промежуточные материалы хранятся в `temporary/<video-id>/`, публикация — в `results/<safe-youtube-title>/`.

## Основной цикл

```sh
npm run lore -- init projects/<id> lore-longform-v1
npm run lore -- validate projects/<id>
npm run lore -- plan projects/<id>
npm run lore -- check projects/<id>
npm run lore -- render projects/<id>
npm run lore -- publish projects/<id>
```

Для Shorts выберите `lore-shorts-v1`. Для структурного preview используйте `lore-preview-v1`.

Исходники проекта находятся в `projects/<id>/src`, `images` и `audio`. Lore-рендер использует локальный Chromium, Sharp, GSAP, Kokoro `am_fenrir` и независимую Whisper-проверку.

Регрессия запускается командой `npm run test:lore`.

