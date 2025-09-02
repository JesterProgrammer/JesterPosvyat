import { sequelize } from './database.js';
import { User, Student, QRCode } from '../models/index.js';

export const setupDatabase = async () => {
  try {
    console.log('🔄 Инициализация базы данных...');
    
    // Проверяем подключение
    await sequelize.authenticate();
    console.log('✅ Подключение к базе данных установлено');
    
    // Синхронизируем модели
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✅ Модели синхронизированы');
    
    return true;
  } catch (error) {
    console.error('❌ Ошибка инициализации базы данных:', error);
    return false;
  }
};

export const seedDatabase = async () => {
  try {
    console.log('🔄 Заполнение базы данных тестовыми данными...');
    
    // Создаем тестового админа
    const adminExists = await User.findOne({ where: { email: 'admin@example.com' } });
    if (!adminExists) {
      await User.create({
        email: 'admin@example.com',
        username: 'admin',
        passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
        role: 'admin',
        isActive: true
      });
      console.log('✅ Админ пользователь создан');
    }
    
    console.log('✅ База данных заполнена');
    return true;
  } catch (error) {
    console.error('❌ Ошибка заполнения базы данных:', error);
    return false;
  }
};

export const resetDatabase = async () => {
  try {
    console.log('🔄 Сброс базы данных...');
    
    await sequelize.sync({ force: true });
    console.log('✅ База данных сброшена');
    
    // Заполняем тестовыми данными
    await seedDatabase();
    
    return true;
  } catch (error) {
    console.error('❌ Ошибка сброса базы данных:', error);
    return false;
  }
};

// Если файл запускается напрямую
if (process.argv[1].endsWith('init-db.js')) {
  const command = process.argv[2];
  
  switch (command) {
    case 'seed':
      await seedDatabase();
      break;
    case 'reset':
      await resetDatabase();
      break;
    default:
      await setupDatabase();
  }
  
  process.exit(0);
}