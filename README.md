# 💻 LaptopShop — Магазин ноутбуков

Практические занятия 7–10 по дисциплине «Фронтенд и бэкенд разработка».

Полноценное веб-приложение: магазин ноутбуков с авторизацией через JWT-токены.

---

## 🗂 Структура проекта

```
laptop-shop/
├── backend/             # Node.js + Express API
│   ├── index.js         # Сервер, все маршруты
│   └── package.json
├── frontend/            # React приложение
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── index.js          # Axios клиент + interceptors
│   │   ├── components/
│   │   │   └── Navbar.js         # Шапка сайта
│   │   ├── context/
│   │   │   └── AuthContext.js    # Глобальное состояние пользователя
│   │   ├── pages/
│   │   │   ├── CatalogPage.js    # Список ноутбуков
│   │   │   ├── ProductPage.js    # Детальная страница + редактирование
│   │   │   ├── LoginPage.js      # Вход
│   │   │   ├── RegisterPage.js   # Регистрация
│   │   │   └── ProfilePage.js    # Профиль пользователя
│   │   ├── App.js                # Роутинг
│   │   └── index.js              # Точка входа
│   └── package.json
└── README.md
```

---

## 🚀 Быстрый запуск

### 1. Установка зависимостей

**Бэкенд:**
```bash
cd backend
npm install
```

**Фронтенд:**
```bash
cd frontend
npm install
```

### 2. Запуск

Открой **два терминала**:

**Терминал 1 — бэкенд (порт 3001):**
```bash
cd backend
node index.js
```

**Терминал 2 — фронтенд (порт 3000):**
```bash
cd frontend
npm start
```

Открой браузер: [http://localhost:3000](http://localhost:3000)

---

## 📡 API маршруты

| Маршрут | Метод | Доступ | Описание |
|---|---|---|---|
| `/api/auth/register` | POST | Публичный | Регистрация пользователя |
| `/api/auth/login` | POST | Публичный | Вход в систему |
| `/api/auth/refresh` | POST | Публичный | Обновление пары токенов |
| `/api/auth/me` | GET | 🔒 Токен | Текущий пользователь |
| `/api/products` | GET | Публичный | Список ноутбуков |
| `/api/products/:id` | GET | 🔒 Токен | Ноутбук по id |
| `/api/products` | POST | 🔒 Токен | Создать ноутбук |
| `/api/products/:id` | PUT | 🔒 Токен | Обновить ноутбук |
| `/api/products/:id` | DELETE | 🔒 Токен | Удалить ноутбук |

---

## 👤 Сущности

### Пользователь
```json
{
  "id": "abc123",
  "email": "user@email.com",
  "first_name": "Иван",
  "last_name": "Иванов",
  "password": "хешируется через bcrypt"
}
```

### Товар (Ноутбук)
```json
{
  "id": "xyz789",
  "title": "Apple MacBook Air M2",
  "category": "Apple",
  "description": "13.6\", чип M2, 8 ГБ RAM...",
  "price": 119990
}
```

---

## 🔐 Реализованные концепции

- **Хеширование паролей** — bcrypt с 10 раундами (Практика 7)
- **JWT-токены** — access + refresh токены (Практика 8)
- **Refresh-механизм** — автоматическое обновление токенов с ротацией (Практика 9)
- **Фронтенд на React** — interceptors в Axios для автоматической подстановки токенов (Практика 10)

---

## 🛠 Технологии

**Бэкенд:** Node.js, Express, bcrypt, jsonwebtoken, nanoid, cors

**Фронтенд:** React 18, React Router v6, Axios
