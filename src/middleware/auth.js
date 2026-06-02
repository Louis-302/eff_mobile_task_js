const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Проверка наличия валидного токена
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Формат: Bearer TOKEN

  if (!token) return res.status(401).json({ message: 'Access denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    
    if (!user) return res.status(401).json({ message: 'User not found' });
    if (!user.isActive) return res.status(403).json({ message: 'User account is blocked' });

    req.user = user; // Добавляем пользователя в объект запроса
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Проверка роли
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access forbidden: insufficient role' });
    }
    next();
  };
};

module.exports = { authenticateToken, authorizeRole };