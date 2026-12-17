# Markiss Lab · Аудит Agent Skills

В Phase 02 созданы все 13 локальных навыков Lore из перечня ниже. Ведомость на диске отражает исходный срез Phase 01. [Текущий контракт](core.md).

16.12.2026 · [Технический аудит](architecture-audit.md) · [План](implementation-roadmap.md)

## Практическая проверка Phase 03

В каталоге Codex обнаружены все 13 имён Lore. Прочитаны инструкции координатора, исследования, сценария, удержания, раскадровки, постановки камеры, слоёв, анимации, монтажа, голоса и QC. Результаты проверены на проекте lore-rome. Отдельная локализация и полноценный саунд-дизайн не запускались. Автоматический выбор навыка для произвольного нового запроса не измерялся. Имеющихся инструкций достаточно, новых дублей нет.

## Область и решение

Сопоставлены доступный агенту список, имена и назначение локальных манифестов, системные каталоги и кэши. Это инвентаризация и оценка применимости. Присутствие файла на диске не доказывает активацию плагина. Сторонние сценарии не исполнялись. Полная ведомость обнаруженных имён приведена ниже.

| Активная группа | Решение |
|---|---|
| 13 Lore Skills | Сохранить как единственный локальный production-набор: исследование, storytelling, retention, storyboard, камера, ассеты, limited animation, voice, sound, editing, localization, QC и production. |
| Системные Codex | skill-creator полезен на этапе разработки навыков, skill-installer только после согласования. openai-docs и imagegen для локальной сборки не требуются. |
| Плагины сеанса | Figma и FigJam могут описывать композицию, Pages, Documents, PDF, Sheets и Slides — редакционные материалы. Sites, pets, template-creator, visualize и управление плагинами вне цепочки. video-understanding не заменяет локальное декодирование и Whisper. Сетевые интеграции не получают материалы студии. |
| Остальные копии | Внешние Codex/Claude Skills не входят в production. Старые Blender/Animate-материалы удалены из репозитория. |

## Официальные источники и совместимость

Проверены публичные репозитории. Ветки main изменяемы, списки и отдельные инструкции могут относиться к разным ревизиям. Перед возможным подключением закрепить конкретный commit, проверить команды на локальной версии и запретить сетевые обращения. Установленный npm-пакет HyperFrames сам по себе не регистрирует Agent Skills.

| Источник | Что использовать | Решение |
|---|---|---|
| Внешние motion/video frameworks | Не подключаются к Lore production. Детерминированность, Canvas, звук и публикация покрыты локальными `tools/lore` и FFmpeg. |
| hyperframes-creative, motion-graphics | Иерархия, темп и читаемость графики | Справочно для титров и схем. Не задают драматургию канала. |
| hyperframes-registry, media-use, music-to-video, pr-to-video, product-launch-video, remotion-to-hyperframes | Компоненты, внешние медиа, специализированные ролики и миграция | Не нужны для локального оригинального мультфильма. |
| [Remotion best practices](https://github.com/remotion-dev/skills/blob/main/skills/remotion-best-practices/SKILL.md), [набор навыков](https://github.com/remotion-dev/skills/tree/main/skills) | Маршрутизатор, remotion-markup, remotion-multimedia, remotion-render. Полезны вычисление состояния от номера кадра, границы последовательностей и разделение ресурсов. | React-композиции и среда Remotion отсутствуют. Перенести принципы в тесты seek. Установка добавит второй рендерер и отдельный набор зависимостей. |
| [remotion-captions](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/SKILL.md) | Расшифровка, отображение и анимация субтитров | Полезно как справочник для разбиения фраз. Применить собственный формат сэмплов, локальный Whisper и SRT/VTT. |
| remotion-create, remotion-docs, remotion-interactivity, remotion-maps, remotion-saas, remotion-studio, remotion-upgrade | Создание, документация и сопровождение проектов Remotion | Отложить до отдельного решения о React. |

**Обязательных сторонних Skills нет.** Для независимой сверки нужен программный инструмент Whisper с локальными весами. Официальные навыки не решают эту задачу автоматически.

## Предлагаемые навыки Lore

Создать в следующих фазах как короткие инструкции в .agents/skills с ограниченными правами записи. Один координатор lore-production читает project.json, выбирает профиль, проверяет предыдущие артефакты и останавливается на отсутствующем согласовании. Валидацию выполняет код. Навык не может самостоятельно принять материал, установить инструмент или публиковать выпуск.

| Навык | Вход → результат | Условие приёмки |
|---|---|---|
| lore-research | Вопрос и локальные источники → facts.json | У каждого утверждения есть источник, страница или цитируемый участок и степень уверенности. Вымысел помечен. |
| lore-storytelling | Факты, аудитория → outline и script.en | Герой делает выбор, механизм явления меняет исход, развязка отвечает на вопрос. |
| lore-retention | Черновик → карта вопросов, подсказок и ответов | Нет обещаний без ответа или повторов без новой информации. Гипотезы сверять с фактическим удержанием после выпуска. |
| lore-storyboard | Сценарий → board.draft.json | Стабильные ID, планы, ориентиры речи и список ресурсов. Ручной board защищён. |
| lore-cinematography | Board и формат → shot list | Проверены ось, взгляд, масштаб, запас панорамы и место субтитров. |
| lore-assets | Shot list и паспорт стиля → задания и реестр слоёв | Оригинальность, происхождение, права, прозрачность, размер, pivot и хэш. Рисование вручную либо одобренным локальным инструментом. |
| lore-limited-animation | Планы и слои → ключи и циклы | Читаемая поза, одно главное действие, одинаковый результат при повторном seek. |
| lore-voice-direction | Реплики и словарь → cue sheet и дубль EN | am_fenrir, паузы, имена, смысловые ударения, отчёт сверки Whisper. |
| lore-sound-design | События и библиотека → таблица SFX, музыка и атмосфера | Права, хвосты, разборчивость под речью, отдельные шины. |
| lore-editing | Дубли и планы → монтажная таблица | Склейки мотивированы, проверены аудиопереходы, длительность и границы кадров. |
| lore-localization | Зафиксированный монтаж и словарь → текст, VO и субтитры локали | Смысл и имена сохранены, реплики помещаются, визуальный мастер повторно используется. |
| lore-qc | Артефакты сборки → qc.json и лист ручного просмотра | Раздельные pass/fail/skipped, ошибки с ID и временем, пропуски обязательных проверок блокируют выпуск. |

## Ведомость на диске

Группировка по каталогу, повторяющиеся имена внутри группы свёрнуты. Каталог предложений Claude marketplaces и корзина исключены из установленных. Секреты и идентификаторы профилей не приводятся.

**.agents/skills** — файлов SKILL.md — 9, уникальных имён — 9.

Старые Blender/rigging/Markiss Skills удалены. На диске остаются только 13 Lore Skills.

**~/.codex/skills** — файлов SKILL.md — 7, уникальных имён — 7.

create-statusline, imagegen, match-settings-to-the-task, openai-docs, review-agent, skill-creator, skill-installer.

**~/.codex/plugins/cache** — файлов SKILL.md — 77, уникальных имён — 64.

artifact-template-analytics-dashboard, artifact-template-business-review, artifact-template-design-report, artifact-template-experiment-analysis, artifact-template-financial-budget, artifact-template-investment-committee-memo, artifact-template-legal-memorandum, artifact-template-market-trends-report, artifact-template-minimal-letterhead, artifact-template-operating-calendar, artifact-template-operating-review, artifact-template-project-kickoff, artifact-template-project-tracker, artifact-template-sales-pipeline, artifact-template-simple-dark-mode, artifact-template-simple-light-mode, artifact-template-strategy-memorandum, artifact-template-system-design, artifact-template-team-alignment, artifact-template-three-statement-forecast, computer-use, control-in-app-browser, create-pet, documents, excel-live-control, figma-3d-transforms, figma-add-prototyping, figma-code-connect, figma-code-workflows, figma-create-new-file, figma-design-to-code, figma-generate-design, figma-generate-diagram, figma-generate-library, figma-generative-plugins, figma-implement-motion, figma-shaders, figma-spec, figma-swiftui, figma-use, figma-use-figjam, figma-use-motion, figma-use-slides, figma-weave-workflows, gh-address-comments, gh-fix-ci, github, maintain-space, manage-schedules, organize-space, page-comments, pdf, pets, plugin-management, presentations, sites, sites-remix, spreadsheets, template-creator, update-pet, video-understanding, visualize, write-page, yeet.

**~/.claude/skills/synced** — файлов SKILL.md — 22, уникальных имён — 13.

built-in-browser, chrome-browser, computer-use, deep-research, docs, docx, google-workspace, import-memory, morning, pdf, pptx, skill-creator, xlsx.

**~/.claude/plugins/cache** — файлов SKILL.md — 15, уникальных имён — 15.

brainstorming, diagnosing-superpowers, dispatching-parallel-agents, executing-plans, finishing-a-development-branch, receiving-code-review, requesting-code-review, subagent-driven-development, systematic-debugging, test-driven-development, using-git-worktrees, using-superpowers, verification-before-completion, writing-plans, writing-skills.

**~/.claude/plugins/synced** — файлов SKILL.md — 90, уникальных имён — 15.

90-day-plan-builder, adoption-scorecard, ai-exposure-register, blocker-diagnosis, board-ai-update, board-narrative-coach, data-readiness-check, first-use-case-picker, fluency-assessment, full-adoption-cycle, quarterly-review, reporting-readiness-assessment, roi-calculator, tool-stack-audit, using-playbook.

Справочные каталоги старого Blender-направления удалены вместе с устаревшими проектами.
