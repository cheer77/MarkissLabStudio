# Phase 07 · Frozen City
Статический аудит Razgon. ZIP прошёл проверку CRC. Все записи прочитаны для инвентаризации, код изучен выборочно, сторонние программы не запускались. Явного разрешения на перенос движка и рисунков не найдено. Лицензия шрифта в зависимостях не покрывает комплект. Canvas, сценарий, музыка и графика созданы отдельно. Канал Borninlore не просматривался.

## Как применены идеи

| Раздел Razgon | Соответствие в Lore и решение |
|---|---|
| survival-script, script-bible, structures, packaging | lore-storytelling, research и retention. Одно фантастическое допущение, замёрзший порт. Стук на 4 с возвращается на 36 с. Ожидание спасения перевёрнуто в конце. Персики дают комическую паузу. Заголовок обещает 30 дней, в кадре показаны выбранные дни. |
| new-video, make-animated-video, story-breakdown | init, plan, check и граф сцен Lore. Добавлена проверка действия по глаголам и реакции на каждой склейке. Временная разметка теста задана вручную. |
| video-styles, craft-bible | Контраст одного тёплого силуэта с холодной средой, затем инверсия на станции. survival-flat даёт принцип счётчика, flat-explainer — крупную предметную вставку, map-story — маршрут, cartoon-cutout — порядок перекрытий. razgon-stickman пригоден для проверки поз, doodle для разметки, object-toons для смены эмоций, blank для чистого старта. Копии пакетов не добавлялись. |
| director-pass, motion, skeleton, rig-flat, rig2d | В дополнение к Lore motion и stage создан stageKit. Параметры движения зависят от времени. Голова поворачивается смещением маски и скрытием дальнего глаза. Ноги и руки работают в противофазе. Есть сгибание, прыжок, падение и запаздывание шарфа. Фиксации стопы, универсального решателя контактов и отдельных профильных рисунков пока нет. |
| characters, rig-cutout, rig-doodle, rig-faceobj, ink, flat, doodle, toons | Один процедурный актёр с вариантами цвета, жеста и лица. Примитивы line, poly, dot, box формируют силуэты. Сменные семейства, импорт марионеток и планеты не переносились. |
| survival, hud, ui2d, map, flags | route и gauge для маршрута и ресурсов. В фильме дни, часы, запасы и световой код. География условная, без геоданных и флагов. |
| fx2d, player, core | Снег и дождь, ореол, планы города с разной скоростью, поворот камеры, плавный разгон и торможение, световая перебивка. Смаз бега имитирует сдвинутая копия кадра. Полноценная временная выборка и LUT не реализованы. |
| assets, clips, stylepack, three-kit | В штатном Lore есть SHA-256 ресурсов, пресеты и сегменты. Художественный тест рисует прямо в Canvas отдельным скриптом, без импорта видео и 3D. |
| video-sound, music, dsp, sfx, mix | Собственная партитура с арпеджио, ветром, сигналом, стуком и шагами. Музыка отступает около 35–39 с. Микс теста отдельный, штатные шины Lore не менялись. |
| render-video, render-qc, render.mjs, tools | Для штатного пути сохранены кеш сцен, проверка хеша, FFmpeg и Whisper. В тесте прямая передача JPEG в FFmpeg, проверка после AAC. Аналоги экспорта частей, нарезки листов, транскрипции внешних клипов и установки набора не добавлялись. |
| Примеры | reaction-time сопоставляет бытовую сцену и объяснение, survival-demo — среду и показатели, cutout-demo — сменные детали. flat-demo, doodle-demo, map-demo и toons-demo показывают разделение стилей. Эти примеры изучены по структуре файлов, без визуального воспроизведения. |

## Художественная проверка
Доступная римская фикстура содержит 516 кадров и 6 сцен. Здесь 1620 кадров и 17 планов. Средняя длина выросла с 2,87 до 3,18 с. Смена масштаба от ботинок к гавани и от стекла к толпе поддерживает раскрытие. Повторы башни, одинаковая массовка, скольжение ног и обрезка силуэта при падении требуют доработки. Превосходство по плавности над полным фильмом не измерялось. Визуальный контроль по контактным листам, без непрерывного ручного просмотра.

## Инвентарь ZIP
Путь, байты и первые 16 знаков SHA-256.

- `.claude-plugin/plugin.json` 787 37696c3352082540
- `README.md` 4002 15293af34a285d00
- `skills/make-animated-video/SKILL.md` 16181 957b35d5dcc82b5b
- `skills/make-animated-video/kit/audio/dsp.py` 6328 b5831a3817216ef0
- `skills/make-animated-video/kit/audio/mix.py` 7130 d9948bf9ec8b9112
- `skills/make-animated-video/kit/audio/music.py` 11613 a24ae17616b9255e
- `skills/make-animated-video/kit/audio/sfx.py` 19201 379e929abff7fa49
- `skills/make-animated-video/kit/engine/assets.js` 2624 8f67bd3b44e75ffb
- `skills/make-animated-video/kit/engine/characters.js` 2134 4f497a744fb52d92
- `skills/make-animated-video/kit/engine/clips.js` 3129 ebba4d03380c9a15
- `skills/make-animated-video/kit/engine/core.js` 11202 e58dae4a7a1bbdd9
- `skills/make-animated-video/kit/engine/doodle.js` 11556 89fbb30698e12a7a
- `skills/make-animated-video/kit/engine/flags.js` 11972 14633d274f88b41a
- `skills/make-animated-video/kit/engine/flat.js` 14299 93bbe41e54600bf5
- `skills/make-animated-video/kit/engine/fx2d.js` 16539 a1953d416cf0fe5d
- `skills/make-animated-video/kit/engine/hud.js` 6563 19b8905bca8d9aeb
- `skills/make-animated-video/kit/engine/ink.js` 5311 a14be88f63b5b9b3
- `skills/make-animated-video/kit/engine/map.js` 14446 8ab2444b1fe9f95d
- `skills/make-animated-video/kit/engine/motion.js` 8230 ad9537a66c582737
- `skills/make-animated-video/kit/engine/player.js` 17249 3456c4d3a936061b
- `skills/make-animated-video/kit/engine/rig-cutout.js` 8359 e612714abdee8a30
- `skills/make-animated-video/kit/engine/rig-doodle.js` 13285 be117150ea579689
- `skills/make-animated-video/kit/engine/rig-faceobj.js` 12043 5bd1cd5440031369
- `skills/make-animated-video/kit/engine/rig-flat.js` 19229 3347d6d2a79e3735
- `skills/make-animated-video/kit/engine/rig2d.js` 21683 da1cf72abe5172d7
- `skills/make-animated-video/kit/engine/skeleton.js` 8137 c035a96e251df52e
- `skills/make-animated-video/kit/engine/stylepack.js` 1519 110c6ff22ac2212a
- `skills/make-animated-video/kit/engine/survival.js` 37587 888e50466ddca605
- `skills/make-animated-video/kit/engine/three-kit.js` 16307 076a7c045c14cadf
- `skills/make-animated-video/kit/engine/toons.js` 4831 287207cbd250639a
- `skills/make-animated-video/kit/engine/ui2d.js` 13284 46bdc216f79c9f68
- `skills/make-animated-video/kit/examples/cutout-demo/assets/boss/angry.svg` 2755 ebd3620decd387ce
- `skills/make-animated-video/kit/examples/cutout-demo/assets/boss/idle.svg` 2747 43c812e584d7bf6e
- `skills/make-animated-video/kit/examples/cutout-demo/assets/boss/rig.json` 247 68b20f453a4ee91d
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/arm_lower.svg` 452 684da8f120f15400
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/arm_upper.svg` 453 a0c07ece20444b87
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/eyes_angry.svg` 461 1dfa46bc4120535d
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/eyes_closed.svg` 212 c3757e7075f54432
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/eyes_happy.svg` 212 df46f905fe7b58ee
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/eyes_open.svg` 366 ef7f58cb88ed0932
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/eyes_sad.svg` 462 9679832777d16175
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/eyes_wide.svg` 366 5154efa79fd0d55e
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/foot.svg` 373 eeef9f1da9a83824
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/hand.svg` 367 d66a0bdd5ab29060
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/head.svg` 1136 eaaef29dde7e2dbf
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/leg_lower.svg` 453 7df8fa4a33c14a2b
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/leg_upper.svg` 454 e9e24757b0ab17e1
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/mouth_closed.svg` 190 a5c5735cf33b2e16
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/mouth_frown.svg` 189 3a3e33efb5718578
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/mouth_mid.svg` 222 9079d43ff588d051
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/mouth_o.svg` 181 a4aef7af9ccd988e
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/mouth_open.svg` 351 0ee9d0dd4135b059
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/mouth_smile.svg` 190 dc18b734384be4a6
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/rig.json` 2225 107c878ea08f039d
- `skills/make-animated-video/kit/examples/cutout-demo/assets/ray/torso.svg` 851 eda2a3260eecf968
- `skills/make-animated-video/kit/examples/cutout-demo/config.json` 399 b7f4dca41cacd6f7
- `skills/make-animated-video/kit/examples/cutout-demo/scenes/shots/01_cutout.js` 4142 382f97da12da7873
- `skills/make-animated-video/kit/examples/cutout-demo/story/shots.json` 1581 feadd7a4e9a8c770
- `skills/make-animated-video/kit/examples/doodle-demo/config.json` 383 320672b7d5c6feab
- `skills/make-animated-video/kit/examples/doodle-demo/scenes/cast.js` 506 f899c33fcfdaf584
- `skills/make-animated-video/kit/examples/doodle-demo/scenes/sets/savanna.js` 934 f3a2630756bfdc3d
- `skills/make-animated-video/kit/examples/doodle-demo/scenes/shots/01_demo.js` 5708 883e73a7fff06d99
- `skills/make-animated-video/kit/examples/doodle-demo/story/shots.json` 1919 31b8ec11d209d83c
- `skills/make-animated-video/kit/examples/flat-demo/config.json` 404 e095231957136c6c
- `skills/make-animated-video/kit/examples/flat-demo/scenes/shots/01_flat.js` 5247 9fede11b7b3498e2
- `skills/make-animated-video/kit/examples/flat-demo/story/shots.json` 1935 c9df4348741e8e46
- `skills/make-animated-video/kit/examples/map-demo/config.json` 390 7f4d0287aa4c52d0
- `skills/make-animated-video/kit/examples/map-demo/scenes/shots/01_map.js` 4505 afc3c49857aec146
- `skills/make-animated-video/kit/examples/map-demo/story/shots.json` 1987 69a54a633753199b
- `skills/make-animated-video/kit/examples/reaction-time/config.json` 438 5cbf7fc025d7629a
- `skills/make-animated-video/kit/examples/reaction-time/scenes/cast.js` 509 43705f2176c3245f
- `skills/make-animated-video/kit/examples/reaction-time/scenes/sets/cafe.js` 4610 a6e9277b0a3e7b88
- `skills/make-animated-video/kit/examples/reaction-time/scenes/sets/lab.js` 2883 5ed0d94269d297a5
- `skills/make-animated-video/kit/examples/reaction-time/scenes/shots/01_cafe.js` 10488 58363c86b97b4423
- `skills/make-animated-video/kit/examples/reaction-time/scenes/shots/02_orbit3d.js` 2715 4deda02436941a09
- `skills/make-animated-video/kit/examples/reaction-time/scenes/shots/03_explain.js` 7309 c52e808ed1ceea78
- `skills/make-animated-video/kit/examples/reaction-time/story/bible.md` 1106 e5a8027e07355a84
- `skills/make-animated-video/kit/examples/reaction-time/story/shots.json` 3936 e6d48e6599830d1c
- `skills/make-animated-video/kit/examples/survival-demo/config.json` 391 17d6583d6e0008de
- `skills/make-animated-video/kit/examples/survival-demo/scenes/sets/places.js` 4693 58de85942a8ca440
- `skills/make-animated-video/kit/examples/survival-demo/scenes/shots/01_demo.js` 7060 ea2d1fd350be8d74
- `skills/make-animated-video/kit/examples/survival-demo/story/shots.json` 2881 4dd93f3de0e484d6
- `skills/make-animated-video/kit/examples/toons-demo/config.json` 395 4f827e21010a94c9
- `skills/make-animated-video/kit/examples/toons-demo/scenes/shots/01_toons.js` 3947 5697fda635997d4c
- `skills/make-animated-video/kit/examples/toons-demo/story/shots.json` 1439 7bc52297df21b959
- `skills/make-animated-video/kit/package-lock.json` 5612 4268132acfeccb86
- `skills/make-animated-video/kit/package.json` 702 7298372bcf4b1b40
- `skills/make-animated-video/kit/player.html` 422 bcec243e446e9aca
- `skills/make-animated-video/kit/render.mjs` 14106 6f9f9b82e32b4991
- `skills/make-animated-video/kit/stylepacks/blank/bible.md` 1738 ba0e3310a4869061
- `skills/make-animated-video/kit/stylepacks/blank/style.json` 4409 c6bc8836c9beacb5
- `skills/make-animated-video/kit/stylepacks/cartoon-cutout/bible.md` 4121 6d99fe89ed228ee7
- `skills/make-animated-video/kit/stylepacks/cartoon-cutout/style.json` 4687 18411a123f26c440
- `skills/make-animated-video/kit/stylepacks/doodle/bible.md` 5188 7a0bb64ac3c854c9
- `skills/make-animated-video/kit/stylepacks/doodle/style.json` 5005 719f1b82d9b48edb
- `skills/make-animated-video/kit/stylepacks/flat-explainer/bible.md` 5172 f6bb6417e1e61062
- `skills/make-animated-video/kit/stylepacks/flat-explainer/style.json` 6026 04a1692671f06271
- `skills/make-animated-video/kit/stylepacks/map-story/bible.md` 4456 17b201854fd5b21e
- `skills/make-animated-video/kit/stylepacks/map-story/style.json` 4478 600d9be94872673a
- `skills/make-animated-video/kit/stylepacks/object-toons/bible.md` 2892 2ec6fe5d337a363a
- `skills/make-animated-video/kit/stylepacks/object-toons/style.json` 3168 a767bdfa29846643
- `skills/make-animated-video/kit/stylepacks/razgon-stickman/bible.md` 7646 94006a48e934a0b9
- `skills/make-animated-video/kit/stylepacks/razgon-stickman/style.json` 7969 dea036b4f48b0403
- `skills/make-animated-video/kit/stylepacks/survival-flat/bible.md` 8074 d2f4778830ed4c24
- `skills/make-animated-video/kit/stylepacks/survival-flat/style.json` 6372 ea3bba96abbbb18c
- `skills/make-animated-video/kit/tools/beats.py` 4075 e3971fd6ecf91ffc
- `skills/make-animated-video/kit/tools/clip_frames.py` 2898 a9d1a28eb443717f
- `skills/make-animated-video/kit/tools/common.py` 2647 d9b40728d5e03e13
- `skills/make-animated-video/kit/tools/doctor.py` 3920 393dcfe1cf007fe9
- `skills/make-animated-video/kit/tools/export_parts.py` 4991 82393d8e43e3a436
- `skills/make-animated-video/kit/tools/new_project.py` 3114 2bf4cc2d4b7277e8
- `skills/make-animated-video/kit/tools/pack_render.py` 12053 77ce7af2f9af8579
- `skills/make-animated-video/kit/tools/packs.py` 5595 2e6e64b5daaddbd2
- `skills/make-animated-video/kit/tools/parse_script.py` 5025 bea28f09cff5fe9d
- `skills/make-animated-video/kit/tools/puppet.py` 6689 b94ec07fcef3c1dd
- `skills/make-animated-video/kit/tools/refs.py` 8594 0502e50a9e211bea
- `skills/make-animated-video/kit/tools/sheet_cut.py` 5693 1c3ae29faa92795d
- `skills/make-animated-video/kit/tools/transcribe.py` 9990 4da7cff0b6ccc16f
- `skills/make-animated-video/kit/tools/verify_kit.py` 7682 7c8907ef10c4dfcf
- `skills/make-animated-video/references/assets.md` 11170 44d1f0a0d06ee106
- `skills/make-animated-video/references/craft-bible.md` 5678 ed8828ca830e753d
- `skills/make-animated-video/references/director-pass.md` 5845 19351b0dafffbe21
- `skills/make-animated-video/references/engine-api.md` 16768 845c7f1232da4ea6
- `skills/make-animated-video/references/install.md` 5377 8e47a9bbe2c03018
- `skills/make-animated-video/references/render-qc.md` 8773 7e42011a3dee6928
- `skills/make-animated-video/references/sound-design.md` 3475 cb13a1b1495446d5
- `skills/make-animated-video/references/story-breakdown.md` 2298 1c07909d4470999d
- `skills/make-animated-video/references/story-formats.md` 3622 d80d6e5c422e07d8
- `skills/make-animated-video/references/style-from-refs.md` 7079 62e23c46d268b210
- `skills/make-animated-video/references/style-packs.md` 6563 7cd3cfb4aa966e12
- `skills/new-video/SKILL.md` 4973 6f36f5413c8a2aaf
- `skills/render-video/SKILL.md` 4674 26bcb1e4609e4e60
- `skills/survival-script/SKILL.md` 7567 f9680d40832b4bf8
- `skills/survival-script/references/catastrophe-facts.md` 3945 e101816931d058d2
- `skills/survival-script/references/packaging.md` 2604 3906d88f54b181ed
- `skills/survival-script/references/script-bible.md` 8006 b9e5e23e08ed5092
- `skills/survival-script/references/structures.md` 2772 03f3c6fe08b5a20f
- `skills/video-sound/SKILL.md` 3455 f62f111f30f93aea
- `skills/video-styles/SKILL.md` 4459 33e50c2fbfaf42bb
