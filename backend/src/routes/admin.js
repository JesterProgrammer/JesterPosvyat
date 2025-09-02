import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { StudentService } from '../services/StudentService.js';
import { QRCodeService } from '../services/QRCodeService.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Вход админа
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email и пароль обязательны'
      });
    }

    // Находим админа
    const admin = await User.findOne({
      where: { 
        email,
        role: 'admin'
      }
    });

    if (!admin) {
      return res.status(401).json({
        error: 'Админ не найден'
      });
    }

    if (!admin.isActive) {
      return res.status(401).json({
        error: 'Аккаунт деактивирован'
      });
    }

    // Проверяем пароль
    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Неверный пароль'
      });
    }

    // Обновляем время последнего входа
    await admin.update({
      lastLogin: new Date()
    });

    // Генерируем JWT токен
    const token = jwt.sign(
      { 
        uid: admin.id, 
        email: admin.email,
        role: 'admin' 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Вход выполнен успешно',
      admin: {
        id: admin.id,
        email: admin.email,
        username: admin.username,
        role: admin.role
      },
      token
    });

  } catch (error) {
    console.error('❌ Ошибка входа админа:', error);
    res.status(500).json({
      error: 'Ошибка сервера при входе'
    });
  }
});

// Получить статистику (только админы)
router.get('/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const studentStats = await StudentService.getStats();
    const qrCodes = await QRCodeService.getAllQRCodes();
    
    const qrStats = {
      total: qrCodes.length,
      generated: qrCodes.filter(qr => qr.status === 'generated').length,
      scanned: qrCodes.filter(qr => qr.status === 'scanned').length,
      activated: qrCodes.filter(qr => qr.status === 'activated').length
    };

    res.json({
      students: studentStats,
      qrCodes: qrStats,
      summary: {
        totalStudents: studentStats.total,
        checkedInStudents: studentStats.checkedIn,
        totalQRCodes: qrStats.total
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения статистики:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении статистики'
    });
  }
});

// Создать нового админа (только супер-админы)
router.post('/create', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({
        error: 'Все поля обязательны'
      });
    }

    // Проверяем, что пользователь не существует
    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        error: 'Пользователь с таким email уже существует'
      });
    }

    // Хэшируем пароль
    const passwordHash = await bcrypt.hash(password, 10);

    // Создаем админа
    const admin = await User.create({
      email,
      username,
      passwordHash,
      role: 'admin',
      isActive: true
    });

    res.status(201).json({
      message: 'Админ успешно создан',
      admin: {
        id: admin.id,
        email: admin.email,
        username: admin.username,
        role: admin.role
      }
    });

  } catch (error) {
    console.error('❌ Ошибка создания админа:', error);
    res.status(500).json({
      error: 'Ошибка сервера при создании админа'
    });
  }
});

// Получить всех админов
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const admins = await User.findAll({
      where: { role: 'admin' },
      attributes: ['id', 'email', 'username', 'role', 'isActive', 'createdAt', 'lastLogin']
    });

    res.json({
      admins: admins.map(admin => ({
        id: admin.id,
        email: admin.email,
        username: admin.username,
        role: admin.role,
        isActive: admin.isActive,
        createdAt: admin.createdAt,
        lastLogin: admin.lastLogin
      }))
    });

  } catch (error) {
    console.error('❌ Ошибка получения админов:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении админов'
    });
  }
});

// Деактивировать/активировать админа
router.patch('/users/:id/toggle', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await User.findByPk(id);
    if (!admin) {
      return res.status(404).json({
        error: 'Админ не найден'
      });
    }

    await admin.update({
      isActive: !admin.isActive
    });

    res.json({
      message: `Админ ${admin.isActive ? 'активирован' : 'деактивирован'}`,
      admin: {
        id: admin.id,
        email: admin.email,
        isActive: admin.isActive
      }
    });

  } catch (error) {
    console.error('❌ Ошибка переключения статуса админа:', error);
    res.status(500).json({
      error: 'Ошибка сервера при переключении статуса'
    });
  }
});

export default router;