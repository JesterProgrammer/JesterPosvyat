# 🚀 Student Tracker Backend API

Backend API для системы учёта студентов с использованием Express.js, Sequelize и MariaDB.

## 📋 Технологии

- **Node.js** - среда выполнения
- **Express.js** - веб-фреймворк
- **Sequelize** - ORM для работы с базой данных
- **MariaDB/MySQL** - база данных
- **JWT** - аутентификация
- **bcryptjs** - хеширование паролей
- **multer** - загрузка файлов

## 🏗️ Структура проекта

```
backend/
├── src/
│   ├── config/          # Конфигурация БД
│   ├── models/          # Модели Sequelize
│   ├── routes/          # API маршруты
│   ├── services/        # Бизнес-логика
│   ├── middleware/      # Middleware
│   └── server.js        # Основной сервер
├── package.json         # Зависимости
├── env.example          # Пример переменных окружения
└── README.md            # Документация
```

## 🚀 Быстрый запуск

### 1. Установка зависимостей
```bash
cd backend
npm install
```

### 2. Настройка переменных окружения
```bash
cp env.example .env
# Заполните необходимые переменные
```

### 3. Запуск в режиме разработки
```bash
npm run dev
```

### 4. Запуск в продакшене
```bash
npm start
```

## 🔧 Конфигурация

### Переменные окружения

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `PORT` | Порт сервера | `3001` |
| `NODE_ENV` | Окружение | `development` |
| `FRONTEND_URL` | URL фронтенда для CORS | `http://localhost:5173` |
| `DB_HOST` | Хост базы данных | `localhost` |
| `DB_PORT` | Порт базы данных | `3306` |
| `DB_USERNAME` | Имя пользователя БД | `root` |
| `DB_PASSWORD` | Пароль БД | - |
| `DB_NAME` | Имя базы данных | `student_tracker` |
| `JWT_SECRET` | Секретный ключ JWT | - |

## 📡 API Endpoints

### Аутентификация (`/api/auth`)

- `POST /register` - Регистрация студента
- `POST /login` - Вход студента
- `GET /verify` - Проверка токена

### Студенты (`/api/students`)

- `GET /profile` - Получение профиля (защищенный)
- `PUT /profile` - Обновление профиля (защищенный)
- `POST /photo` - Загрузка фотографии (защищенный)
- `GET /qrcode` - Получение QR-кода (защищенный)
- `GET /` - Получение всех студентов (только админ)
- `POST /:id/checkin` - Отметка студента (только админ)

### QR-коды (`/api/qrcodes`)

- `POST /generate` - Генерация QR-кода
- `POST /scan` - Сканирование QR-кода
- `GET /` - Получение всех QR-кодов

### Администрация (`/api/admin`)

- `POST /login` - Вход администратора
- `GET /dashboard` - Панель управления
- `POST /students/bulk` - Массовые операции

## 🔐 Аутентификация

API использует JWT токены для аутентификации. Для защищенных маршрутов добавьте заголовок:

```
Authorization: Bearer <your-jwt-token>
```

## 📊 База данных

### Модели

- **User** - пользователи системы
- **Student** - профили студентов
- **QRCode** - QR-коды участников

### Связи

- User ↔ Student (One-to-One)
- Student ↔ QRCode (One-to-Many)

## 🛠️ Разработка

### Скрипты

```bash
# Запуск в режиме разработки
npm run dev

# Сборка проекта
npm run build

# Инициализация БД
npm run db:init

# Сброс БД (только dev)
npm run db:reset
```

### Логирование

Сервер использует Morgan для логирования HTTP запросов и встроенное логирование для ошибок.

## 🚨 Безопасность

- **Helmet** - защита заголовков
- **CORS** - настройка доступа
- **JWT** - безопасная аутентификация
- **bcryptjs** - хеширование паролей
- **Валидация** - проверка входных данных

## 📝 Примеры использования

### Регистрация студента

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "activationCode": "1234",
    "email": "student@example.com",
    "fullName": "Иван Иванов",
    "roomNumber": "101",
    "age": 20,
    "willParticipate": "yes",
    "willDrink": "no"
  }'
```

### Получение профиля

```bash
curl -X GET http://localhost:3001/api/students/profile \
  -H "Authorization: Bearer <your-jwt-token>"
```

## 🔄 Миграции

Для управления схемой базы данных используйте Sequelize CLI:

```bash
npm install -g sequelize-cli
sequelize init
sequelize migration:generate --name create-students-table
sequelize db:migrate
```

## 📚 Дополнительные ресурсы

- [Express.js Documentation](https://expressjs.com/)
- [Sequelize Documentation](https://sequelize.org/)
- [JWT Documentation](https://jwt.io/)
- [MariaDB Documentation](https://mariadb.org/documentation/)
