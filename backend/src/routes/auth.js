import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Student } from '../models/index.js';
import { QRCodeService } from '../services/QRCodeService.js';

const router = express.Router();

// Регистрация студента по коду активации
router.post('/register', async (req, res) => {
  try {
    const { activationCode, email, fullName, roomNumber, age, willParticipate, willDrink } = req.body;

    if (!activationCode || !email || !fullName || !roomNumber || !age) {
      return res.status(400).json({
        error: 'Не все обязательные поля заполнены'
      });
    }

    // Проверяем код активации
    const qrCode = await QRCodeService.findByActivationCode(activationCode);
    if (!qrCode) {
      return res.status(400).json({
        error: 'Неверный код активации'
      });
    }

    if (qrCode.status !== 'scanned') {
      return res.status(400).json({
        error: 'QR-код не был отсканирован организатором'
      });
    }

    // Создаем студента
    const studentData = {
      uid: `user_${Date.now()}`,
      activationCode,
      email,
      fullName,
      roomNumber,
      age: parseInt(age),
      willParticipate,
      willDrink,
      status: 'completed',
      eventId: qrCode.eventId,
      participantId: qrCode.participantId,
      registeredAt: new Date()
    };

    const student = await Student.create(studentData);

    // Активируем QR-код
    await QRCodeService.activateQRCode(activationCode);

    // Генерируем JWT токен
    const token = jwt.sign(
      { 
        uid: student.uid, 
        participantId: student.participantId,
        role: 'student' 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Студент успешно зарегистрирован',
      student: {
        uid: student.uid,
        participantId: student.participantId,
        fullName: student.fullName,
        email: student.email,
        status: student.status
      },
      token
    });

  } catch (error) {
    console.error('❌ Ошибка регистрации:', error);
    res.status(500).json({
      error: 'Ошибка сервера при регистрации'
    });
  }
});

// Вход студента
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email и пароль обязательны'
      });
    }

    // Находим студента
    const student = await Student.findOne({
      where: { email }
    });

    if (!student) {
      return res.status(401).json({
        error: 'Студент не найден'
      });
    }

    // Проверяем пароль (если есть)
    if (student.passwordHash) {
      const isValidPassword = await bcrypt.compare(password, student.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Неверный пароль'
        });
      }
    }

    // Обновляем время последнего входа
    await student.update({
      lastLogin: new Date()
    });

    // Генерируем JWT токен
    const token = jwt.sign(
      { 
        uid: student.uid, 
        participantId: student.participantId,
        role: 'student' 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Вход выполнен успешно',
      student: {
        uid: student.uid,
        participantId: student.participantId,
        fullName: student.fullName,
        email: student.email,
        status: student.status
      },
      token
    });

  } catch (error) {
    console.error('❌ Ошибка входа:', error);
    res.status(500).json({
      error: 'Ошибка сервера при входе'
    });
  }
});

// Проверка токена
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        error: 'Токен не предоставлен'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Находим студента
    const student = await Student.findOne({
      where: { uid: decoded.uid }
    });

    if (!student) {
      return res.status(401).json({
        error: 'Студент не найден'
      });
    }

    res.json({
      valid: true,
      student: {
        uid: student.uid,
        participantId: student.participantId,
        fullName: student.fullName,
        email: student.email,
        status: student.status
      }
    });

  } catch (error) {
    console.error('❌ Ошибка проверки токена:', error);
    res.status(401).json({
      error: 'Неверный токен'
    });
  }
});

export default router;
