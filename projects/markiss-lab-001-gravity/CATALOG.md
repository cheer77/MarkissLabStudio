# Markiss Lab 001 · What If Gravity Disappeared for 5 Seconds?

Профиль — markiss-lab-cartoon-v1 · Markiss Lab Bot · Kokoro am_fenrir.

[Паспорт материалов и координаты](catalog.json) · [Проверочный лист](objects-preview.png)

## Оригиналы

Для повторной нарезки нужен полный комплект в `src/images/` по `catalog.json`. Ссылки ниже ведут к проверенным копиям фонов. Для просмотра и сборки из готовых спрайтов нарезка не нужна.

- [backgrounds/city-zero-gravity.png](images/city-zero-gravity.png) · 941×1672 · Город с парящими людьми и предметами. Общий план.
- [backgrounds/earth.png](images/earth.png) · 941×1672 · Земля на фоне звёзд. Космический план.
- [backgrounds/ocean-atmosphere.png](images/ocean-atmosphere.png) · 941×1672 · Побережье, дети, капли и атмосфера. Общий план.
- `objects/books.png` (оригинал отсутствует) · 1254×1254 · Стопка из трёх книг. Книги перекрывают друг друга.
- `objects/coffee-mug.png` (оригинал отсутствует) · 1254×1254 · Жёлтая кружка с кофе.
- `objects/pencils.png` (оригинал отсутствует) · 1254×1254 · Веер из пяти карандашей с перекрытием.
- `objects/lab-tools.png` (оригинал отсутствует) · 1254×1254 · Лабораторные принадлежности и капля из пипетки.
- `objects/water-droplets.png` (оригинал отсутствует) · 1254×1254 · Десять капель разных форм.

## Независимые PNG

- [books](images/books.png) · 996×1016 · Стопка из трёх книг. Книги перекрывают друг друга.
- [coffee-mug](images/coffee-mug.png) · 1080×946 · Жёлтая кружка с кофе.
- [pencils](images/pencils.png) · 1062×1112 · Веер из пяти карандашей с перекрытием.
- [flask](images/flask.png) · 303×406 · Колба
- [beaker](images/beaker.png) · 320×369 · Мерный стакан
- [test-tube-rack](images/test-tube-rack.png) · 521×351 · Штатив с тремя пробирками
- [microscope](images/microscope.png) · 385×520 · Микроскоп
- [pipette](images/pipette.png) · 189×329 · Пипетка
- [goggles](images/goggles.png) · 413×237 · Защитные очки
- [burner](images/burner.png) · 274×403 · Горелка с пламенем
- [petri-dish](images/petri-dish.png) · 305×197 · Чашка Петри
- [pipette-drop](images/pipette-drop.png) · 58×71 · Капля из пипетки
- [screwdriver](images/screwdriver.png) · 294×411 · Отвёртка
- [wrench](images/wrench.png) · 306×395 · Гаечный ключ
- [atom](images/atom.png) · 328×358 · Модель атома
- [magnet](images/magnet.png) · 319×324 · Магнит
- [drop-01](images/drop-01.png) · 254×461 · Капля — вытянутая справа
- [drop-02](images/drop-02.png) · 125×113 · Капля — маленькая сверху
- [drop-03](images/drop-03.png) · 348×320 · Капля — овальная слева
- [drop-04](images/drop-04.png) · 549×741 · Капля — крупная центральная
- [drop-05](images/drop-05.png) · 330×304 · Капля — наклонная слева
- [drop-06](images/drop-06.png) · 235×224 · Капля — круглая справа
- [drop-07](images/drop-07.png) · 274×394 · Капля — нижняя слева
- [drop-08](images/drop-08.png) · 94×82 · Капля — малая справа
- [drop-09](images/drop-09.png) · 424×234 · Капля — приплюснутая снизу
- [drop-10](images/drop-10.png) · 121×108 · Капля — маленькая снизу

## Параллакс

- [images/lab-far.png](images/lab-far.png) · atom, magnet, flask
- [images/lab-near.png](images/lab-near.png) · goggles, wrench, pipette, pipette-drop
- [images/water-far.png](images/water-far.png) · drop-02, drop-06, drop-08, drop-10
- [images/water-near.png](images/water-near.png) · drop-03, drop-04, drop-07, drop-09

Слои RGBA 941×1672. В labLayer укажи имя файла без images/. Для workbench подготовлены lab-far и lab-near, для main — water-far и water-near. Штатный пресет принимает один labLayer за сцену. Для одновременного движения нескольких планов потребуется отдельная проектная композиция.

sourceRect хранит x, y, ширину и высоту в пикселях исходного листа. Поворот и движение задаются отдельно. Фоны сведены в один план. Для вертикального кадра используй их целиком, квадратная карточка обрежет края. Голос и Бот подключаются из пресета.
