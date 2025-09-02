import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        error: 'Токен не предоставлен'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Добавляем информацию о пользователе в req
    req.user = decoded;
    
    next();
  } catch (error) {
    console.error('❌ Ошибка аутентификации:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Токен истек'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Неверный токен'
      });
    }
    
    return res.status(401).json({
      error: 'Ошибка аутентификации'
    });
  }
};

// Middleware для проверки роли админа
export const adminMiddleware = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Доступ запрещен. Требуются права администратора.'
    });
  }
  next();
};

// Middleware для проверки роли студента
export const studentMiddleware = (req, res, next) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      error: 'Доступ запрещен. Требуются права студента.'
    });
  }
  next();
};
