import express from 'express';
import { StudentService } from '../services/StudentService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Получение профиля студента (защищенный маршрут)
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const { uid } = req.user;
    
    const student = await StudentService.findByUid(uid);
    if (!student) {
      return res.status(404).json({
        error: 'Студент не найден'
      });
    }

    res.json({
      student: {
        uid: student.uid,
        participantId: student.participantId,
        fullName: student.fullName,
        email: student.email,
        roomNumber: student.roomNumber,
        age: student.age,
        photoUrl: student.photoUrl,
        willParticipate: student.willParticipate,
        willDrink: student.willDrink,
        status: student.status,
        checkedIn: student.checkedIn,
        checkInTime: student.checkInTime
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения профиля:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении профиля'
    });
  }
});

// Обновление профиля студента
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { uid } = req.user;
    const { fullName, roomNumber, age, willParticipate, willDrink } = req.body;

    const profileData = {
      fullName,
      roomNumber,
      age: age ? parseInt(age) : undefined,
      willParticipate,
      willDrink
    };

    const updatedStudent = await StudentService.updateProfile(uid, profileData);

    res.json({
      message: 'Профиль успешно обновлен',
      student: {
        uid: updatedStudent.uid,
        participantId: updatedStudent.participantId,
        fullName: updatedStudent.fullName,
        email: updatedStudent.email,
        roomNumber: updatedStudent.roomNumber,
        age: updatedStudent.age,
        photoUrl: updatedStudent.photoUrl,
        willParticipate: updatedStudent.willParticipate,
        willDrink: updatedStudent.willDrink,
        status: updatedStudent.status
      }
    });

  } catch (error) {
    console.error('❌ Ошибка обновления профиля:', error);
    res.status(500).json({
      error: 'Ошибка сервера при обновлении профиля'
    });
  }
});

// Загрузка фотографии
router.post('/photo', authMiddleware, async (req, res) => {
  try {
    const { uid } = req.user;
    const { photoUrl } = req.body;

    if (!photoUrl) {
      return res.status(400).json({
        error: 'URL фотографии обязателен'
      });
    }

    await StudentService.updateProfile(uid, { photoUrl });

    res.json({
      message: 'Фотография успешно загружена',
      photoUrl
    });

  } catch (error) {
    console.error('❌ Ошибка загрузки фотографии:', error);
    res.status(500).json({
      error: 'Ошибка сервера при загрузке фотографии'
    });
  }
});

// Получение QR-кода студента
router.get('/qrcode', authMiddleware, async (req, res) => {
  try {
    const { uid } = req.user;
    
    const student = await StudentService.findByUid(uid);
    if (!student) {
      return res.status(404).json({
        error: 'Студент не найден'
      });
    }

    // Здесь можно добавить генерацию QR-кода для студента
    // или вернуть существующий QR-код

    res.json({
      message: 'QR-код получен',
      participantId: student.participantId,
      eventId: student.eventId
    });

  } catch (error) {
    console.error('❌ Ошибка получения QR-кода:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении QR-кода'
    });
  }
});

// Получение всех студентов (только для админов)
router.get('/', authMiddleware, async (req, res) => {
  try {
    // Проверяем роль пользователя
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Доступ запрещен'
      });
    }

    const { limit = 100, offset = 0, status, search } = req.query;

    let students;
    if (search) {
      students = await StudentService.searchStudents(search);
    } else if (status) {
      students = await StudentService.getStudentsByStatus(status);
    } else {
      students = await StudentService.getAllStudents(parseInt(limit), parseInt(offset));
    }

    res.json({
      students: students.map(student => ({
        uid: student.uid,
        participantId: student.participantId,
        fullName: student.fullName,
        email: student.email,
        roomNumber: student.roomNumber,
        age: student.age,
        status: student.status,
        checkedIn: student.checkedIn,
        checkInTime: student.checkInTime,
        registeredAt: student.registeredAt
      })),
      total: students.length
    });

  } catch (error) {
    console.error('❌ Ошибка получения студентов:', error);
    res.status(500).json({
      error: 'Ошибка сервера при получении студентов'
    });
  }
});

// Отметка студента (check-in)
router.post('/:participantId/checkin', authMiddleware, async (req, res) => {
  try {
    const { participantId } = req.params;
    const { uid, role } = req.user;

    // Проверяем роль пользователя
    if (role !== 'admin') {
      return res.status(403).json({
        error: 'Доступ запрещен'
      });
    }

    const checkedInStudent = await StudentService.checkInStudent(participantId, uid);

    res.json({
      message: 'Студент успешно отмечен',
      student: {
        participantId: checkedInStudent.participantId,
        fullName: checkedInStudent.fullName,
        checkedIn: checkedInStudent.checkedIn,
        checkInTime: checkedInStudent.checkInTime,
        checkedInBy: checkedInStudent.checkedInBy
      }
    });

  } catch (error) {
    console.error('❌ Ошибка отметки студента:', error);
    res.status(500).json({
      error: 'Ошибка сервера при отметке студента'
    });
  }
});

export default router;
