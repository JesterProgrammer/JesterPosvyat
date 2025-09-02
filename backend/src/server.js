import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import { setupDatabase } from './config/init-db.js';

// Загружаем переменные окружения
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false
})); // Безопасность

// Настройка CORS
app.use(cors({
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost:5173',
      'https://localhost:5173'
    ];
    
    // Разрешаем запросы без origin (например, мобильные приложения)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Не разрешено CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // лимит каждого IP до 100 запросов за windowMs
  message: {
    error: 'Слишком много запросов с этого IP, попробуйте позже.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Более строгий лимит для аутентификации
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // лимит до 5 попыток входа за 15 минут
  message: {
    error: 'Слишком много попыток входа, попробуйте позже.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Speed limiting для замедления подозрительных запросов
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000, // 15 минут
  delayAfter: 50, // разрешить 50 запросов без задержки
  delayMs: 500 // добавить 500ms задержки за каждый запрос после delayAfter
});

app.use('/api/', apiLimiter);
app.use('/api/', speedLimiter);
app.use('/api/auth/', authLimiter);

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev')); // Логирование
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Инициализация базы данных
setupDatabase().then(success => {
  if (success) {
    console.log('✅ База данных готова');
  } else {
    console.error('❌ Ошибка инициализации базы данных');
  }
});

// Базовый маршрут
app.get('/', (req, res) => {
  res.json({
    message: 'Student Tracker API',
    version: '1.0.0',
    status: 'running'
  });
});

// Health check для мониторинга
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// API маршруты
app.use('/api/auth', (await import('./routes/auth.js')).default);
app.use('/api/students', (await import('./routes/students.js')).default);
app.use('/api/qrcodes', (await import('./routes/qrcodes.js')).default);
app.use('/api/admin', (await import('./routes/admin.js')).default);

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error('❌ Ошибка сервера:', err);
  
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Внутренняя ошибка сервера',
      status: err.status || 500
    }
  });
});

// 404 обработчик
app.use('*', (req, res) => {
  res.status(404).json({
    error: {
      message: 'Маршрут не найден',
      status: 404
    }
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📱 API доступен по адресу: http://localhost:${PORT}`);
  console.log(`🔗 Документация: http://localhost:${PORT}/api/docs`);
});

export default app;
