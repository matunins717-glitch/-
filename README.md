# Газпроект Сервис Автоматики - веб-сайт аренды спецтехники

Полноценный fullstack-проект на React + Express + SQLite с JWT-аутентификацией, личным кабинетом, корзиной, заказами, отзывами и админ-панелью.

## Стек

- Frontend: React 18, React Router DOM v6, Axios, Context API
- Backend: Node.js, Express, REST API
- DB: SQLite3 (файл `/app/data/database.sqlite`)
- Auth: JWT access/refresh + bcrypt
- Docker: `frontend` + `backend`
- Стили: CSS Modules (глобальные правила через `:global`)

## Структура

- `backend/src/api` - маршруты (`/api/auth`, `/api/items`, `/api/cart`, `/api/orders`, `/api/reviews`, `/api/admin`)
- `backend/src/middleware` - `checkAuth`, `checkAdmin`
- `backend/src/db` - инициализация SQLite и seed-данных
- `frontend/src/components` - UI-компоненты и protected routes
- `frontend/src/pages` - страницы сайта
- `frontend/src/services` - API-сервисы
- `frontend/src/contexts` - контексты пользователя и корзины
- `frontend/src/hooks` - вспомогательные hooks
- `frontend/src/api` - Axios-клиент

## Быстрый запуск

```bash
docker-compose up --build
```

После запуска:

- Frontend: [http://localhost:3001](http://localhost:3001)
- API через тот же адрес: [http://localhost:3001/api/health](http://localhost:3001/api/health)

## Дефолтный администратор

- Email: `admin@gazproekt.local`
- Пароль: `Admin12345`

## Примечания

- SQLite хранится в Docker volume `sqlite_data`, поэтому данные сохраняются между перезапусками.
- Если порты заняты, можно задать свои:
  - `FRONTEND_PORT=3100 docker-compose up --build`
- Для локальной разработки без Docker:
  - backend: `cd backend && npm install && npm run dev`
  - frontend: `cd frontend && npm install && npm run dev`
