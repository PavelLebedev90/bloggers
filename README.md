# Bloggers

Backend-сервис для управления блогами и постами. Express + MongoDB + TypeScript.

## Стек

- Node.js, Express 5
- MongoDB (драйвер `mongodb@7`), `mongodb-memory-server` для тестов
- TypeScript, Zod (валидация)
- JWT и JWE (`jose`) — аутентификация, `argon2` — хеширование паролей
- Nodemailer + Handlebars — отправка email с подтверждением регистрации
- Jest + Supertest (e2e-тесты)
- Swagger (OpenAPI-документация)

## Требования

- Node.js ≥ 20.19
- pnpm 10
- Docker (для локального MongoDB)

## Быстрый старт

### 1. Установить зависимости

```bash
pnpm install
```

### 2. Настроить переменные окружения

Из корня проекта создайте `.env` из шаблона. Команда генерирует пароль Basic Auth и отдельные секреты для хеширования паролей, JWT и JWE. Существующий `.env` защищён от перезаписи.

```bash
node <<'NODE'
const { randomBytes } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');

const secrets = {
  AUTH_PASSWORD: randomBytes(24).toString('base64url'),
  PEPPER: randomBytes(32).toString('hex'),
  JWT_SECRET: randomBytes(32).toString('base64url'),
  JWE_KEYS: `${new Date().toISOString().slice(0, 7)}:${randomBytes(32).toString('base64url')}`,
};
const config = readFileSync('.env.example', 'utf8').replace(
  /^(AUTH_PASSWORD|PEPPER|JWT_SECRET|JWE_KEYS)=$/gm,
  (_, name) => `${name}=${secrets[name]}`,
);
writeFileSync('.env', config, { flag: 'wx', mode: 0o600 });
NODE
```

Для отправки писем укажите данные своего SMTP-сервера в `.env`. Значений из шаблона достаточно для запуска сервера и проверки маршрутов без отправки писем.

| Переменная                                | Назначение                                                                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `BASE_PATH`                               | Префикс всех маршрутов API (например, `/api`)                                                                                    |
| `AUTH_LOGIN` / `AUTH_PASSWORD`            | Basic Auth для операций записи (create/update/delete) над блогами, постами и пользователями                                      |
| `MONGO_PATH` / `MONGO_DB_NAME`            | Подключение к локальной базе для разработки                                                                                      |
| `MONGO_PATH_PROD` / `MONGO_DB_NAME_PROD`  | Продакшн-подключение (MongoDB Atlas). На проде (Vercel) задаётся через Environment Variables в панели проекта, а не через `.env` |
| `PEPPER`                                  | Секрет для хеширования паролей (argon2), 64 hex-символа (32 байта)                                                               |
| `JWT_SECRET`                              | Секрет для подписи JWT access-токена, base64url-строка (32 байта)                                                                |
| `JWE_KEYS`                                | Набор ключей для шифрования JWE-сессии вида `YYYY-MM:key,...` (поддержка ротации ключей по месяцам)                              |
| `SMTP_USER` / `SMTP_PASS`                 | Креды SMTP-аккаунта для отправки писем (для Gmail — App Password, а не обычный пароль)                                           |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | Параметры SMTP-подключения (по умолчанию `smtp.gmail.com:465`, secure=true)                                                      |
| `SMTP_FROM`                               | Адрес отправителя в письмах (по умолчанию равен `SMTP_USER`)                                                                     |
| `SMTP_CONFIRMATION_URL`                   | Базовый URL фронтенда для ссылки подтверждения email в письме (по умолчанию `http://localhost:3000`)                             |

### 3. Запустить в режиме разработки

```bash
pnpm dev
```

Локальный MongoDB (Docker-контейнер `bloggers-mongo`, см. `docker-compose.yml`) поднимается автоматически перед стартом сервера. Сервер поднимется на `http://localhost:3000`, подключаясь к `MONGO_PATH`.

## Документация API

Swagger UI доступен по адресу `{BASE_PATH}` (по умолчанию `http://localhost:3000/api/#`), JSON-спецификация — `{BASE_PATH}/swagger.json`.

### Основные маршруты

| Метод  | Путь                                     | Auth   | Описание                                            |
| ------ | ---------------------------------------- | ------ | --------------------------------------------------- |
| GET    | `/api/blogs`                             | —      | Список блогов                                       |
| GET    | `/api/blogs/:id`                         | —      | Блог по id                                          |
| GET    | `/api/blogs/:blogId/posts`               | —      | Список постов блога                                 |
| POST   | `/api/blogs/:blogId/posts`               | Basic  | Создать пост в блоге                                |
| POST   | `/api/blogs`                             | Basic  | Создать блог                                        |
| PUT    | `/api/blogs/:id`                         | Basic  | Обновить блог                                       |
| DELETE | `/api/blogs/:id`                         | Basic  | Удалить блог                                        |
| GET    | `/api/posts`                             | —      | Список постов                                       |
| GET    | `/api/posts/:id`                         | —      | Пост по id                                          |
| GET    | `/api/posts/:postId/comments`            | —      | Список комментариев к посту                         |
| POST   | `/api/posts/:postId/comments`            | Bearer | Добавить комментарий к посту                        |
| POST   | `/api/posts`                             | Basic  | Создать пост                                        |
| PUT    | `/api/posts/:id`                         | Basic  | Обновить пост                                       |
| DELETE | `/api/posts/:id`                         | Basic  | Удалить пост                                        |
| GET    | `/api/comments/:id`                      | —      | Комментарий по id                                   |
| PUT    | `/api/comments/:id`                      | Bearer | Обновить свой комментарий                           |
| DELETE | `/api/comments/:id`                      | Bearer | Удалить свой комментарий                            |
| GET    | `/api/users`                             | Basic  | Список пользователей (пагинация, поиск, сортировка) |
| POST   | `/api/users`                             | Basic  | Создать пользователя                                |
| DELETE | `/api/users/:id`                         | Basic  | Удалить пользователя                                |
| GET    | `/api/auth/me`                           | Bearer | Текущий пользователь (JWT)                          |
| GET    | `/api/auth/me/jwe`                       | Bearer | Текущий пользователь (JWE-сессия)                   |
| POST   | `/api/auth/login`                        | —      | Логин по login/email и паролю, выдаёт JWT           |
| POST   | `/api/auth/login/jwe`                    | —      | Логин по login/email и паролю, выдаёт JWE-токен     |
| POST   | `/api/auth/registration`                 | —      | Регистрация нового пользователя                     |
| POST   | `/api/auth/registration-confirmation`    | —      | Подтверждение регистрации по коду из письма         |
| POST   | `/api/auth/registration-email-resending` | —      | Повторная отправка письма с кодом подтверждения     |
| DELETE | `/api/testing/all-data`                  | —      | Очистить всю базу (только для тестов)               |

## Тесты

E2E-тесты используют `mongodb-memory-server` .

```bash
pnpm test
```

## Прочие команды

```bash
pnpm typecheck    # проверка типов
pnpm lint         # eslint
pnpm format       # форматирование prettier
pnpm build        # сборка в dist/
pnpm start        # запуск собранной версии (NODE_ENV=production)
pnpm dev:tunnel   # поднять cloudflared-туннель к локальному серверу (требует Docker, сервер должен быть запущен на :3000)
```
