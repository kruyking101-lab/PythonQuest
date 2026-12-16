# Карта кода Shadow of Refactoring

Область карты — интерактивный прототип Last-Outpost. Пути отсчитываются от корня. План перехода к модулям описан в [архитектуре](docs/architecture.md).

## Где искать изменения

| Задача | Файл | Точка входа |
|---|---|---|
| Оформление, адаптивная вёрстка, окна | outpost/index.html | style, header, panel, dialog |
| Контуры зданий и подписи | outpost/index.html | places, place(), places.forEach, SVG zones |
| Сюжет, условие, начальный код, подсказка | outpost/index.html | tasks, steps, openSite() |
| Текущая цель и путь между сценами | outpost/index.html | current(), advance(), advanceBack(), jump() |
| Ремонт, припасы, выбор совета | outpost/index.html | decide(), openSite(), refresh(), SVG repair |
| Прогресс и черновики | outpost/index.html | st, save(), ключ outpost-demo-01 |
| Дождь, ночь, свет и дым | outpost/index.html | paint(), glow(), обработчики weather и night |
| Запуск и остановка Python, тестовые данные | outpost/index.html | boot(), execute(), statusCode(), обработчик py.onmessage |
| Среда Python в отдельном потоке | class/worker.js | startPython(), загрузка встроенных файлов |
| Вывод, ошибки, проверка примеров | class/run.py | Console, program(), run_request() |
| Интерпретатор и лицензии | class/py/ | Pyodide, стандартная библиотека, license.txt, python.txt |
| Подготовка исполнителя | class/pack.cjs | создаёт /tmp/pyworker.js |
| Сборка автономного HTML | outpost/build.cjs | подставляет VILLAGE_IMAGE и WORKER_JS в шаблон |
| Фон поселения | generated_images/exec-9e3c69c2-5e70-4c7d-a795-9fa3afe60c63.png | координаты карты 1672 × 941 |
| Проверка учебной логики | tests/test_runner.py | тесты run_request() |
| Планы и диалоги | Shadow-Prologue-v2.md | сценарий и цели версий |

## Как проходит действие

Щелчок по области открывает openSite(). Номер места сверяется с steps. Кнопка проверки передаёт исходный текст и примеры исполнителю через execute(). В отдельном потоке class/worker.js вызывает run_request(). В случае успеха обработчик ответа обновляет st.step, а refresh() меняет карту, цель и сохранение.

## Связи, которые легко нарушить

- Номера в steps зависят от порядка places. Этапы 0–2 — ворота и кузница, 3 — учёт зерна, 4 — ремонт, 5 — совет, 6 — отправление, 7 — финал макета.
- Добавляя задание, сверь также проверки в execute(), сообщения после успеха в boot(), условия этапов в openSite() и refresh(). Протестируй старый прогресс.
- Числа запасов пока встречаются в нескольких местах. После отправления с 24 порциями остаётся 60, с 30 — 54. После ремонта в обоих случаях остаются 6 древесины и 4 камня.
- Last-Outpost.html — результат сборки. Старые эксперименты Shadow-Guard и другие версии деревни не входят в эту сборку.
