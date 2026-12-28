# Task Manager — РГР
Уляхин Михаил Дмитриевич, ИВ-523. Новый сценарий: завершение задачи с сохранением даты.

## Запуск (3 команды)
Нужен Node.js 22.13+ (рекомендуется 24 LTS).
```bash
npm ci
npm run dev
```
Открыть http://127.0.0.1:5173. API: http://127.0.0.1:3000/api/tasks.
База tasks.sqlite создаётся автоматически. Остановка: Ctrl+C.

## Проверка
```bash
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```
Для Linux при необходимости: npx playwright install --with-deps chromium.
Перед E2E остановить уже запущенный npm run dev: тесты сами поднимают сервер с временной БД в памяти.

## Защита за минуту
1. Создать задачу (название, описание, приоритет) → сохранить.
2. Нажать «Завершить» → статус «Выполнено» и дата.
3. Обновить страницу → результат остаётся в SQLite.
4. Показать server/src/tasks/service.ts, client/src/features/tasks/hooks.ts и тесты.
5. Показать npm test, npm run test:e2e и npm run typecheck.

## HTTP (лабораторная 9)
POST /api/tasks: {"title":"Пример","description":"","status":"todo","priority":2}
GET /api/tasks и GET /api/tasks/1
PUT /api/tasks/1: все четыре поля, PATCH /api/tasks/1: только изменяемые поля.
PATCH /api/tasks/1/complete: завершение. DELETE /api/tasks/1: удаление.
После POST/PUT/PATCH снова GET. Для 400 отправить пустое название.
Для демонстрации 500 остановить сервер, запустить с DEMO_FAILURE=1 (PowerShell: `$env:DEMO_FAILURE="1"; npm run dev`, Bash: `DEMO_FAILURE=1 npm run dev`); открыть задачи. Затем остановить и убрать переменную (PowerShell: `Remove-Item Env:DEMO_FAILURE`).

## Соответствие работам
- 1–2: страница «О проекте» и /labs/index.html: HTML/CSS, профиль, TODO без API. ФИО, группа, возраст 20 лет и фотография заполнены.
- 2–3: «Погода», OpenWeatherMap через сервер NestJS (на странице вводится только город), текущие характеристики, прогноз, история localStorage, обновление, уведомление об устаревании; модульный API, debounce в поиске задач, ошибки и кеш.
- 4: React/Vite, компоненты, props, useState, собственные хуки, алиасы, shared.
- 5–6: Axios с интерсепторами, Zustand для фильтров, Router, TanStack Query для HTTP, кеш, loading/error/empty/retry; ранний useEffect-запрос заменён query-hook по ЛР6.
- 7: strict, типы сущностей, unknown и runtime guards, Pick/Omit/Record, generic, ReactNode/ComponentProps; числовой ввод хранится строкой.
- 8: Jest (синхронные, асинхронные и серверные тесты), Playwright.
- 9: NestJS, SQLite, GET/POST/PUT/PATCH/DELETE, 400/404/500.
- РГР: PATCH завершения, timestamp, инвалидация кеша, тесты. Отчёт отдельным файлом.

Погода настроена в локальном файле .env: после распаковки достаточно ввести город. Ключ не передаётся фронтенду. При копировании проекта другим пользователям потребуется их собственный ключ в .env (шаблон .env.example).

Публикация: создать пустой репозиторий GitHub, загрузить содержимое проекта (без node_modules, dist, SQLite и .env с личным ключом). .env исключён из Git через .gitignore. Не загружайте личный ZIP с ключом в открытый доступ. Ссылку на собственный репозиторий приложить к сдаче.
