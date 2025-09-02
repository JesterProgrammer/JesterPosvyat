import User from './User.js';
import Student from './Student.js';
import QRCode from './QRCode.js';

// Определяем ассоциации между моделями
export const setupAssociations = () => {
  // User -> Student (One-to-One)
  User.hasOne(Student, {
    foreignKey: 'uid',
    sourceKey: 'uid',
    as: 'studentProfile'
  });

  Student.belongsTo(User, {
    foreignKey: 'uid',
    targetKey: 'uid',
    as: 'user'
  });

  // Student -> QRCode (One-to-Many)
  Student.hasMany(QRCode, {
    foreignKey: 'participantId',
    sourceKey: 'participantId',
    as: 'qrCodes'
  });

  QRCode.belongsTo(Student, {
    foreignKey: 'participantId',
    targetKey: 'participantId',
    as: 'student'
  });

  console.log('✅ Ассоциации моделей настроены');
};

// Экспортируем все модели
export { User, Student, QRCode };

// Функция для инициализации всех моделей
export const initializeModels = async () => {
  try {
    // Настраиваем ассоциации
    setupAssociations();
    
    console.log('✅ Модели инициализированы');
    return true;
  } catch (error) {
    console.error('❌ Ошибка инициализации моделей:', error);
    return false;
  }
};

export default {
  User,
  Student,
  QRCode,
  setupAssociations,
  initializeModels
};
